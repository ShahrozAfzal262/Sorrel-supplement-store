import { useEffect, useRef } from 'react';

// Calls paint(0..1) as a tall section with a sticky child scrolls past.
export function useScrollProgress(paint) {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = 0;
      const box = ref.current.getBoundingClientRect();
      const room = Math.max(1, box.height - innerHeight);
      paint(Math.min(1, Math.max(0, -box.top / room)), ref.current);
    };
    const queue = () => { raf ||= requestAnimationFrame(run); };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    run();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', queue);
      removeEventListener('resize', queue);
    };
  }, []);
  return ref;
}
