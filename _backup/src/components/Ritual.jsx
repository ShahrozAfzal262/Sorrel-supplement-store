import { RITUAL } from '../data/product.js';
import { useScrollProgress } from './useScrollProgress.js';

export default function Ritual() {
  // The cards slide sideways under the title while the section is pinned.
  const ref = useScrollProgress((p, el) => {
    const track = el.querySelector('ol');
    const extra = track.scrollWidth - track.parentElement.clientWidth;
    track.style.transform = `translateX(${-Math.max(0, extra) * p}px)`;
  });
  return (
    <section className="ritual" id="ritual" ref={ref}>
      <div className="pin">
        <h2>Thirty <br />seconds <br />a <em>day.</em></h2>
        <div className="rail">
          <ol>
            {RITUAL.map((r) => (
              <li key={r.day}>
                <img src={`/images/${r.image}.webp`} alt="" loading="lazy" />
                <p className="day">Day {r.day}</p>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
