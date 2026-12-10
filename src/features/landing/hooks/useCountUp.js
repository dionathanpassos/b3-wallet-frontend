import { useEffect, useState } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function useCountUp(target, { duration = 1500, delay = 200 } = {}) {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let frameId;
    let startTime = null;
    const tick = (now) => {
      if (startTime === null) startTime = now;
      const progress = Math.min((now - startTime) / duration, 1);
      setValue(target * (1 - (1 - progress) ** 3));
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };
    const timerId = setTimeout(() => { frameId = requestAnimationFrame(tick); }, delay);
    return () => {
      clearTimeout(timerId);
      if (frameId !== undefined) cancelAnimationFrame(frameId);
    };
  }, [target, duration, delay]);

  return value;
}
