import { useEffect, useRef, useState } from 'react';

/** The sky, then the mountains. The hero name sits between the two. */
export function Backdrop({ steps }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const stepsRef = useRef(steps);
  const [state, setState] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Let the text paint first; the 3D code loads right after.
    const timer = setTimeout(async () => {
      try {
        const { createScene } = await import('./createScene.js');
        if (cancelled) return;
        const scene = await createScene(canvasRef.current, {
          reducedMotion,
          onReady: () => !cancelled && setState('ready'),
        });
        if (cancelled) return scene.dispose();
        sceneRef.current = scene;
        scene.setSteps(stepsRef.current);
      } catch (error) {
        console.warn('3D is not available, using the still mountains instead.', error);
        if (!cancelled) setState('still');
      }
    }, 60);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    stepsRef.current = steps;
    sceneRef.current?.setSteps(steps);
  }, [steps]);

  return (
    <div className="backdrop" data-state={state} aria-hidden="true">
      <div className="sky sky-dawn" />
      <div className="sky sky-night" />
      <div className="sky sky-morning" />
      <svg className="still-mountains" viewBox="0 0 1440 500" preserveAspectRatio="xMidYMax slice">
        <path fill="#b98fae" d="M0 260 180 150l130 90 190-150 120 95 130-125 150 140 140-80 190 110 210-60v330H0z" />
        <path fill="#5a5590" d="M0 330l220-110 160 80 210-70 190 90 220-120 180 90 260-60v270H0z" />
        <path fill="#1e3350" d="M0 400l300-60 320 50 380-40 440 30v120H0z" />
      </svg>
      <canvas ref={canvasRef} className="mountains" />
    </div>
  );
}
