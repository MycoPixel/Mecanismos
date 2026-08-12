import { useCallback, useEffect, useRef, useState } from 'react';
import { clamp, lerp, smoothstep } from './math';

const DURATION_MS = 7000;

/**
 * Controla la coordenada de reacción `t` (0 a 1): reproducción automática
 * (con velocidad variable vía `speedFactor`, para poder crear "mesetas"
 * lentas en estados de transición o intermedios), scrubbing manual, y
 * animación suave al saltar a un paso específico.
 */
export function usePlayback(speedFactor?: (t: number) => number) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const speedRef = useRef(speedFactor);
  speedRef.current = speedFactor;

  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stop = useCallback(() => {
    setPlaying(false);
    lastTsRef.current = null;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
  }, []);

  const play = useCallback(() => {
    setT((cur) => (cur >= 0.999 ? 0 : cur));
    setPlaying(true);
  }, []);

  const reset = useCallback(() => {
    stop();
    setT(0);
  }, [stop]);

  const seek = useCallback((value: number) => {
    setT(clamp(value, 0, 1));
  }, []);

  const tweenTo = useCallback(
    (target: number) => {
      stop();
      const start = performance.now();
      const from = t;
      const dur = reduceMotion ? 1 : 500;
      const step = (now: number) => {
        const f = clamp((now - start) / dur, 0, 1);
        setT(lerp(from, target, smoothstep(f)));
        if (f < 1) rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reduceMotion, stop],
  );

  useEffect(() => {
    if (!playing) return;
    const loop = (now: number) => {
      if (lastTsRef.current === null) lastTsRef.current = now;
      const dt = now - lastTsRef.current;
      lastTsRef.current = now;
      setT((cur) => {
        const speed = speedRef.current ? speedRef.current(cur) : 1;
        const next = clamp(cur + (dt / DURATION_MS) * speed, 0, 1);
        if (next >= 0.999) {
          setPlaying(false);
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastTsRef.current = null;
    };
  }, [playing]);

  return { t, playing, play, stop, reset, seek, tweenTo };
}
