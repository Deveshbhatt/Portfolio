import { AdditiveBlending, ShaderMaterial } from 'three';

const haze = /* glsl */ `
  uniform vec3 uFog;
  uniform float uFogDensity;
  vec3 applyHaze(vec3 color, vec3 point) {
    float d = distance(point, cameraPosition);
    float amount = 1.0 - exp(-pow(d * uFogDensity, 1.7));
    amount += (1.0 - smoothstep(0.0, 26.0, point.y)) * smoothstep(70.0, 260.0, d) * 0.55;
    return mix(color, uFog, clamp(amount, 0.0, 0.84));
  }
`;

export const terrainMaterial = (uniforms) =>
  new ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vPoint;
      varying vec3 vNormalW;
      void main() {
        vPoint = position;
        vNormalW = normal;
        gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uLow, uRock, uSnow, uAmbient, uSun, uSunDirection, uLine;
      uniform float uLight;
      varying vec3 vPoint;
      varying vec3 vNormalW;
      ${haze}
      void main() {
        vec3 n = normalize(vNormalW);
        float facing = max(dot(n, uSunDirection), 0.0);
        float snow = smoothstep(32.0, 50.0, vPoint.y + (n.y - 0.62) * 34.0);
        vec3 color = mix(uLow, uRock, smoothstep(3.0, 34.0, vPoint.y));
        color = mix(color, uSnow, snow);
        color *= uAmbient + uSun * facing * 1.5 * uLight;

        // Map contour lines, fading out before they get too dense to read.
        float level = vPoint.y / 3.2;
        float width = fwidth(level);
        float line = 1.0 - smoothstep(0.0, 1.3, abs(fract(level - 0.5) - 0.5) / width);
        color = mix(color, uLine, line * 0.3 * (1.0 - smoothstep(0.12, 0.42, width)));

        gl_FragColor = vec4(applyHaze(color, vPoint), 1.0);
      }
    `,
  });

export const treeMaterial = (uniforms) =>
  new ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vPoint;
      varying vec3 vNormalW;
      void main() {
        vec4 world = instanceMatrix * vec4(position, 1.0);
        vPoint = world.xyz;
        vNormalW = normalize(mat3(instanceMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTree, uAmbient, uSun, uSunDirection;
      uniform float uLight;
      varying vec3 vPoint;
      varying vec3 vNormalW;
      ${haze}
      void main() {
        float facing = max(dot(normalize(vNormalW), uSunDirection), 0.0);
        vec3 color = uTree * (uAmbient + uSun * facing * 1.3 * uLight);
        gl_FragColor = vec4(applyHaze(color, vPoint), 1.0);
      }
    `,
  });

/** Round soft lights: stars, village windows and the lanterns along the road. */
export const glowMaterial = (uniforms) =>
  new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uPixelRatio, uTime, uScale, uAttenuate, uProgress;
      attribute float aSize, aSeed, aAt;
      varying float vStrength;
      void main() {
        vec4 view = viewMatrix * vec4(position, 1.0);
        float lit = smoothstep(aAt - 0.05, aAt, uProgress);
        vStrength = (0.75 + 0.25 * sin(uTime * 1.4 + aSeed * 40.0)) * mix(0.28, 1.0, lit);
        gl_PointSize = aSize * uScale * uPixelRatio * mix(1.0, 60.0 / max(-view.z, 1.0), uAttenuate) * mix(0.6, 1.0, lit);
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vStrength;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float glow = pow(max(1.0 - d, 0.0), 2.4) + smoothstep(0.24, 0.12, d);
        gl_FragColor = vec4(uColor, glow * vStrength * uOpacity);
      }
    `,
  });

export const roadMaterial = (uniforms) =>
  new ShaderMaterial({
    uniforms,
    transparent: true,
    vertexShader: /* glsl */ `
      varying float vAlong;
      varying vec3 vPoint;
      void main() {
        vAlong = uv.x;
        vPoint = position;
        gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uFog;
      uniform float uProgress, uOpacity;
      varying float vAlong;
      varying vec3 vPoint;
      void main() {
        float done = 1.0 - smoothstep(uProgress - 0.004, uProgress, vAlong);
        float head = exp(-pow((vAlong - uProgress) * 38.0, 2.0)) * done;
        float dash = step(0.45, fract(vAlong * 120.0));
        vec3 color = mix(uFog * 1.7, uColor + head * 0.4, done);
        float far = smoothstep(260.0, 120.0, distance(vPoint, cameraPosition));
        gl_FragColor = vec4(color, mix(dash * 0.5, 1.0, done) * uOpacity * far);
      }
    `,
  });

export const mistMaterial = (uniforms) =>
  new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vSeed;
      void main() {
        vUv = uv;
        vSeed = modelMatrix[3].z;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uFog;
      uniform float uTime, uMist;
      varying vec2 vUv;
      varying float vSeed;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      void main() {
        vec2 p = vUv * vec2(7.0, 2.6) + vec2(uTime * 0.035 + vSeed, vSeed * 0.3);
        float cloud = noise(p) * 0.6 + noise(p * 2.3) * 0.3 + noise(p * 5.1) * 0.1;
        float edge = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x) * smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.45, vUv.y);
        gl_FragColor = vec4(uFog, smoothstep(0.3, 0.8, cloud) * edge * uMist);
      }
    `,
  });
