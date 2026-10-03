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
  const tRef = useRef(0);

  /**
   * Única puerta de entrada para mover la coordenada de reacción: escribe en
   * el ref y en el estado a la vez. El ref es la fuente de verdad para los
   * bucles de animación —el estado de React llega tarde para leerlo dentro
   * de un callback de rAF—, así que cualquier `setT` directo lo desincronizaría.
   */
  const setTValue = useCallback((value: number) => {
    tRef.current = value;
    setT(value);
  }, []);

  // los refs se actualizan en un efecto, nunca durante el render
  useEffect(() => {
    speedRef.current = speedFactor;
  }, [speedFactor]);

  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stop = useCallback(() => {
    setPlaying(false);
    lastTsRef.current = null;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
  }, []);

  const play = useCallback(() => {
    // si terminó, reiniciar desde el principio
    if (tRef.current >= 0.999) setTValue(0);
    setPlaying(true);
  }, [setTValue]);

  const reset = useCallback(() => {
    stop();
    setTValue(0);
  }, [stop, setTValue]);

  const seek = useCallback(
    (value: number) => {
      setTValue(clamp(value, 0, 1));
    },
    [setTValue],
  );

  const tweenTo = useCallback(
    (target: number) => {
      stop();
      // Leer el valor actual del ref, no el `t` del closure: `t` cambia en
      // cada frame, así que cualquier captura de `t` aqui quedaria congelada
      // en su valor inicial (0) y saltar a un paso reproduciria la
      // reaccion entera desde el reactivo en vez de desde donde estamos.
      const from = tRef.current;
      const start = performance.now();
      const dur = reduceMotion ? 1 : 500;
      const step = (now: number) => {
        const f = clamp((now - start) / dur, 0, 1);
        setTValue(lerp(from, target, smoothstep(f)));
        if (f < 1) rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [reduceMotion, stop, setTValue],
  );

  useEffect(() => {
    if (!playing) return;
    const loop = (now: number) => {
      if (lastTsRef.current === null) lastTsRef.current = now;
      const dt = now - lastTsRef.current;
      lastTsRef.current = now;
      const cur = tRef.current;
      const speed = speedRef.current ? speedRef.current(cur) : 1;
      const next = clamp(cur + (dt / DURATION_MS) * speed, 0, 1);
      setTValue(next);
      // los efectos van en el cuerpo del callback, nunca dentro de un
      // updater de setState: los updaters tienen que ser puros y en
      // StrictMode se invocan dos veces
      if (next >= 0.999) setPlaying(false);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastTsRef.current = null;
    };
  }, [playing, setTValue]);

  return { t, playing, play, stop, reset, seek, tweenTo };
}
