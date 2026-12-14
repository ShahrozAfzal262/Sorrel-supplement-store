import { useEffect, useRef, useState } from 'react';

// Shows public/images/bottle.webp, and swaps to the live 3D bottle once it loads.
// Turns gently by itself while on screen; drag to rotate.
export default function View3D({ alt, background }) {
  const box = useRef(null);
  const canvas = useRef(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const el = box.current;
    let draw = null;
    let raf = 0;
    let gone = false;
    let seen = false;
    let held = null;
    let offset = 0;
    let goal = 0;
    let clock = 0;
    let last = 0;

    const tick = (ms) => {
      if (gone) return;
      if (held === null) clock += Math.min(0.05, (ms - last) / 1000);
      last = ms;
      offset += (goal - offset) * 0.12;
      draw(canvas.current, 'bottle', { angle: offset + Math.sin(clock * 0.8) * 0.4, background });
      raf = seen ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(async ([entry]) => {
      seen = entry.isIntersecting;
      if (!seen || raf) return;
      raf = -1;
      try {
        draw ??= await (await import('../three/thumb.js')).getThumb();
        if (gone) return;
        last = performance.now();
        tick(last);
        setLive(true);
      } catch {
        raf = 0; // No WebGL: the image stays.
      }
    });
    io.observe(el);

    const down = (ev) => {
      el.setPointerCapture(ev.pointerId);
      held = ev.clientX;
    };
    const move = (ev) => {
      if (held === null) return;
      goal += (ev.clientX - held) * 0.012;
      held = ev.clientX;
    };
    const up = () => { held = null; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      gone = true;
      seen = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
  }, [background]);

  return (
    <div className="view3d" ref={box} data-live={live} style={{ background }}>
      <img src="/images/bottle.webp" width="1000" height="1100" alt={alt} draggable="false" />
      <canvas ref={canvas} width="1000" height="1100" aria-hidden="true" />
    </div>
  );
}
