import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  ColorManagement,
  ConeGeometry,
  InstancedMesh,
  MathUtils,
  Mesh,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import { glowMaterial, mistMaterial, roadMaterial, terrainMaterial, treeMaterial } from './materials.js';
import { moods } from './moods.js';
import { buildTerrain, floats, heightAt, pathX, random } from './terrain.js';

ColorManagement.enabled = false;

const { clamp, damp, lerp, smoothstep } = MathUtils;
const ROAD_START = 14;
const ROAD_END = -205;
// Roughly where the tallest summit stands, used to frame the hero name.
const SUMMIT = { height: 127, z: -325 };
const uniform = (value) => ({ value });

function buildRoad() {
  const points = [];
  for (let z = ROAD_START; z >= ROAD_END; z -= 6) points.push(new Vector3(pathX(z), heightAt(pathX(z), z) + 0.5, z));
  return new CatmullRomCurve3(points);
}

function buildTrees(count, material) {
  const trees = new InstancedMesh(new ConeGeometry(0.85, 4.2, 6).translate(0, 1.9, 0), material, count);
  const dummy = new Object3D();
  for (let i = 0; i < count; i += 1) {
    const z = lerp(32, -250, random() ** 1.2);
    const side = random() < 0.5 ? -1 : 1;
    const x = pathX(z) + side * lerp(8, 46, random() ** 1.5);
    const size = lerp(0.55, 1.5, random());
    dummy.position.set(x, heightAt(x, z) - 0.3, z);
    dummy.scale.set(size, size * lerp(0.9, 1.4, random()), size);
    dummy.updateMatrix();
    trees.setMatrixAt(i, dummy.matrix);
  }
  trees.frustumCulled = false;
  return trees;
}

function lights(list, material) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', floats(list.flatMap((l) => l.at), 3));
  geometry.setAttribute('aSize', floats(list.map((l) => l.size), 1));
  geometry.setAttribute('aSeed', floats(list.map(() => random()), 1));
  geometry.setAttribute('aAt', floats(list.map((l) => l.step ?? -1), 1));
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return points;
}

/**
 * Draws one landscape that several page sections look into.
 * A section joins in with data-scene="hero | journey | contact". Nothing is drawn while none is on screen.
 */
export async function createScene(canvas, { reducedMotion, onReady }) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !small, powerPreference: 'high-performance' });
  let pixelRatio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);

  const shared = {
    uFog: uniform(new Color()),
    uFogDensity: uniform(0),
    uLow: uniform(new Color()),
    uRock: uniform(new Color()),
    uSnow: uniform(new Color()),
    uTree: uniform(new Color()),
    uLine: uniform(new Color()),
    uAmbient: uniform(new Color()),
    uSun: uniform(new Color()),
    uSunDirection: uniform(new Vector3()),
    uMist: uniform(0),
    uLight: uniform(reducedMotion ? 1 : 0),
    uTime: uniform(0),
    uPixelRatio: uniform(pixelRatio),
    uProgress: uniform(0),
  };
  const glow = (color, scale, attenuate) =>
    glowMaterial({
      ...shared,
      uColor: uniform(new Color(color)),
      uOpacity: uniform(1),
      uScale: uniform(scale),
      uAttenuate: uniform(attenuate),
    });

  const scene = new Scene();
  scene.matrixWorldAutoUpdate = true;
  const camera = new PerspectiveCamera(42, 1, 0.5, 900);

  const geometry = await buildTerrain(small ? 150 : 280, small ? 170 : 300);
  scene.add(new Mesh(geometry, terrainMaterial(shared)));
  scene.add(buildTrees(small ? 420 : 1100, treeMaterial(shared)));

  const mists = [-60, -120, -190, -270].map((z, i) => {
    const mist = new Mesh(new PlaneGeometry(340, 46), mistMaterial(shared));
    mist.position.set(i % 2 ? 24 : -24, 17 + i * 3, z);
    scene.add(mist);
    return mist;
  });

  // Only visible at night.
  const road = buildRoad();
  const roadMesh = new Mesh(
    new TubeGeometry(road, small ? 200 : 380, 0.3, 5),
    roadMaterial({ ...shared, uColor: uniform(new Color('#ffb938')), uOpacity: uniform(1) })
  );
  const stars = lights(
    Array.from({ length: small ? 260 : 620 }, () => {
      const angle = lerp(-1.25, 1.25, random());
      return { at: [Math.sin(angle) * 620, lerp(70, 430, random()), -Math.cos(angle) * 620], size: lerp(1.4, 4, random() ** 3) };
    }),
    glow('#dfe7ff', 1, 0)
  );
  const village = lights(
    Array.from({ length: small ? 70 : 150 }, () => {
      const z = lerp(0, -230, random());
      const x = pathX(z) + (random() < 0.5 ? -1 : 1) * lerp(12, 40, random());
      return { at: [x, heightAt(x, z) + 0.8, z], size: lerp(11, 22, random()) };
    }),
    glow('#ffc872', 1, 1)
  );
  const night = [roadMesh, stars, village];
  scene.add(...night);

  let lanterns = null;
  let stepCount = 0;
  const stepAt = (index) => (stepCount < 2 ? 0.5 : lerp(0.14, 0.9, index / (stepCount - 1)));

  function setSteps(count) {
    if (count === stepCount) return;
    stepCount = count;
    if (lanterns) {
      scene.remove(lanterns);
      lanterns.geometry.dispose();
      lanterns.material.dispose();
      lanterns = null;
    }
    if (!count) return;
    lanterns = lights(
      Array.from({ length: count }, (_, i) => {
        const point = road.getPointAt(stepAt(i));
        return { at: [point.x, point.y + 2.2, point.z], size: 46, step: stepAt(i) };
      }),
      glow('#ffb938', 1, 1)
    );
    wake();
  }

  /* Which section is looking in, and how far it has been scrolled */
  let mood = null;
  function setMood(name) {
    if (mood === name) return;
    mood = name;
    const m = moods[name];
    shared.uFog.value.set(m.fog);
    shared.uFogDensity.value = m.fogDensity;
    for (const key of ['low', 'rock', 'snow', 'tree', 'line', 'ambient', 'sun']) {
      shared[`u${key[0].toUpperCase()}${key.slice(1)}`].value.set(m[key]);
    }
    shared.uSunDirection.value.fromArray(m.sunDirection).normalize();
    shared.uMist.value = m.mist;
    for (const object of night) object.visible = m.night === 1;
    if (lanterns) (m.night ? scene.add(lanterns) : scene.remove(lanterns));
  }

  function findView() {
    const height = window.innerHeight;
    let best = null;
    for (const element of document.querySelectorAll('[data-scene]')) {
      const box = element.getBoundingClientRect();
      const visible = Math.min(box.bottom, height) - Math.max(box.top, 0);
      if (visible > 0 && (!best || visible > best.visible)) best = { element, box, visible };
    }
    if (!best) return null;
    return { name: best.element.dataset.scene, element: best.element, box: best.box, height };
  }

  const eye = new Vector3();
  const target = new Vector3();
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let progress = 0;
  let previous = null;

  const views = {
    hero(view) {
      setMood('dawn');
      const p = clamp(-view.box.top / view.box.height, 0, 1);
      const name = view.element.querySelector('h1');
      const size = parseFloat(getComputedStyle(name).fontSize);
      // Tilt the camera so the summits cover only the foot of the last line, whatever the name or screen.
      const summitY = name.offsetTop + name.offsetHeight - size * 0.3;
      const start = 44;
      const half = Math.tan(MathUtils.degToRad(camera.fov / 2));
      const toSummit = Math.atan((SUMMIT.height - 15) / (start - SUMMIT.z));
      const pitch = toSummit - Math.atan((1 - (2 * summitY) / view.height) * half);
      eye.set(pathX(26) * 0.2, 15 + p * 16, start - p * 34);
      target.set(0, 15 + Math.tan(pitch) * (start + 130) + p * 4, -130);
    },
    journey(view, dt) {
      setMood('night');
      // Match the road to the step nearest the middle of the screen.
      const steps = [...view.element.querySelectorAll('[data-step]')];
      const centres = steps.map((s) => {
        const box = s.getBoundingClientRect();
        return box.top + box.height / 2;
      });
      const middle = view.height * 0.5;
      let goal = 0;
      if (centres.length) {
        const passed = centres.findLastIndex((c) => c <= middle);
        if (passed === -1) goal = stepAt(0) * clamp(1 - (centres[0] - middle) / view.height, 0, 1);
        else if (passed === centres.length - 1) goal = lerp(stepAt(passed), 1, clamp((middle - centres[passed]) / view.height, 0, 1));
        else goal = lerp(stepAt(passed), stepAt(passed + 1), (middle - centres[passed]) / (centres[passed + 1] - centres[passed]));
      }
      progress = previous === 'journey' && !reducedMotion ? damp(progress, goal, 4.5, dt) : goal;
      shared.uProgress.value = progress;
      const z = lerp(ROAD_START, ROAD_END, progress);
      const ahead = z - 40;
      const wide = camera.aspect > 1;
      const back = z + (wide ? 78 : 42);
      const arrival = smoothstep(progress, 0.6, 1);
      eye.set(pathX(back) - (wide ? 3 : 0), (wide ? 23 : 15) + arrival * 6, back);
      // Wide screens keep the road to the right of the text.
      target.set(pathX(ahead) - (wide ? 13 : 0), (wide ? 11 : 9) + arrival * 18, ahead);
    },
    contact(view) {
      setMood('morning');
      const p = clamp((view.height - view.box.top) / (view.height * 1.6), 0, 1);
      eye.set(lerp(-22, -4, p), lerp(30, 44, p), lerp(-60, -100, p));
      target.set(4, lerp(46, 38, p), -330);
    },
  };

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = camera.aspect < 0.9 ? 56 : 42;
    camera.updateProjectionMatrix();
    wake();
  }

  /* Drop the resolution on devices that cannot keep up */
  let slow = 0;
  function watchSpeed(dt) {
    slow = dt > 1 / 32 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow < 24 || pixelRatio <= 0.75) return;
    slow = 0;
    pixelRatio = Math.max(0.75, pixelRatio - 0.35);
    shared.uPixelRatio.value = pixelRatio;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  }

  let frame = 0;
  let last = 0;
  let disposed = false;
  let started = false;

  function draw(now) {
    frame = 0;
    const view = findView();
    document.documentElement.dataset.view = view?.name ?? 'none';
    if (!view || document.hidden || disposed) {
      last = 0;
      previous = null;
      return;
    }
    const raw = last ? (now - last) / 1000 : 1 / 60;
    const dt = Math.min(raw, 0.1);
    last = now;

    views[view.name](view, dt);
    previous = view.name;
    if (!reducedMotion) {
      shared.uTime.value += dt;
      shared.uLight.value = damp(shared.uLight.value, 1, 1.3, dt);
      pointer.sx = damp(pointer.sx, pointer.x, 3, dt);
      pointer.sy = damp(pointer.sy, pointer.y, 3, dt);
      eye.x += pointer.sx * 2.4;
      eye.y -= pointer.sy * 1.2;
    }
    camera.position.copy(eye);
    camera.lookAt(target);
    for (const mist of mists) mist.quaternion.copy(camera.quaternion);
    renderer.render(scene, camera);

    if (!started) {
      started = true;
      onReady?.();
    }
    if (!reducedMotion) {
      if (raw < 0.25) watchSpeed(raw);
      frame = requestAnimationFrame(draw);
    }
  }

  function wake() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw);
  }

  const onPointer = (event) => {
    if (event.pointerType === 'touch') return;
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  };

  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('visibilitychange', wake);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    setSteps,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', wake);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', wake);
      scene.traverse((object) => {
        object.geometry?.dispose();
        object.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
