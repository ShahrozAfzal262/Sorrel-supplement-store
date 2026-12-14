import { useScrollProgress } from './useScrollProgress.js';
import { ramp, seg } from '../story/timeline.js';

export default function Lifestyle() {
  const ref = useScrollProgress((p, el) => {
    el.style.setProperty('--shut', 1 - seg(p, 0.02, 0.36));
    el.querySelectorAll('h2 b').forEach((word, i) => word.style.setProperty('--in', seg(p, 0.36 + i * 0.06, 0.44 + i * 0.06)));
    el.style.setProperty('--words', ramp(p, 0.34, 0.5));
  });
  return (
    <section className="lifestyle" ref={ref}>
      <div className="pin">
        <img className="blur" src="/images/laugh.webp" alt="" />
        <div className="frame"><img src="/images/laugh.webp" alt="A laughing man in a linen shirt holding a bottle of sorrel" /></div>
        <h2><b>Done</b> <b>before</b><br /><b>the</b> <b><em>kettle</em></b> <b>boils.</b></h2>
      </div>
    </section>
  );
}
