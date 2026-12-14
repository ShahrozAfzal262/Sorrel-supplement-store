import { MORNINGS } from '../data/product.js';
import Icon from './Icon.jsx';
import Sprig from './Sprig.jsx';
import { useReveal } from './useReveal.js';

// Cards pin one over the other as you scroll.
export default function Mornings() {
  const title = useReveal();
  return (
    <section className="mornings">
      <div className="lead">
        <p className="eyebrow">Reviews</p>
        <h2 className="rise" ref={title}><span>Notes from</span><span>the <em>kitchen.</em></span></h2>
        <p>What it is like to keep one bottle where nine used to stand.</p>
        <div className="people">
          <span>{[1, 2, 3, 4, 5, 6].map((n) => <img key={n} src={`/images/people/${n}.webp`} alt="" width="40" height="40" loading="lazy" />)}</span>
          <p>Early risers, snoozers and <b>everyone between.</b></p>
        </div>
        <a href="#buy">Pick a plan <Icon name="arrow" /></a>
      </div>
      <ul>
        {MORNINGS.map((m, i) => (
          <li key={m.tag} data-color={m.color} style={{ '--i': i }}>
            <div className="top"><b aria-hidden="true">“</b><span>{m.tag}</span></div>
            <blockquote>{m.text}</blockquote>
            <div className="by">
              <i aria-hidden="true">{m.name[0]}</i>
              <p><b>{m.name}</b><small>{m.note}</small></p>
              <Sprig />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
