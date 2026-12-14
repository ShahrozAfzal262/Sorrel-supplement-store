import { useScrollProgress } from './useScrollProgress.js';

export default function Lifestyle() {
  const ref = useScrollProgress((p, el) => {
    const open = Math.min(1, p / 0.45);
    const ease = 1 - (1 - open) ** 3;
    el.style.setProperty('--shut', 1 - ease);
    el.style.setProperty('--words', Math.min(1, Math.max(0, (p - 0.35) / 0.25)));
  });
  return (
    <section className="lifestyle" ref={ref}>
      <div className="pin">
        <img className="blur" src="/images/morning.webp" alt="" />
        <div className="frame"><img src="/images/morning.webp" alt="A woman standing in a field at golden hour" /></div>
        <h2><span>Fewer bottles.</span><span><em>More</em> morning.</span></h2>
      </div>
    </section>
  );
}
