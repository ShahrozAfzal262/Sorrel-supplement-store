import { PLANS, SHELF, STORE, money } from '../data/product.js';
import Icon from './Icon.jsx';
import { useReveal } from './useReveal.js';

// [glass, cap] of each bottle on the plank
const BOTTLES = [
  ['#7a3d1c', '#f4f1ea'], ['#7a3d1c', '#23262b'], ['#f1eee8', '#2f62b5'], ['#7a3d1c', '#f4f1ea'], ['#f1eee8', '#2e8a55'],
  ['#f1eee8', '#cf3a2c'], ['#7a3d1c', '#f4f1ea'], ['#7a3d1c', '#23262b'], ['#f1eee8', '#23262b'],
];
const HEIGHTS = [60, 74, 80, 64, 88, 62, 72, 70, 92];
const ROWS = [
  ['Bottles to reorder', SHELF.length, 1],
  ['Lids to open', SHELF.length, 1],
  ['Refill dates', SHELF.length, 1],
  ['Vegan', 'Varies', 'Always'],
];

export default function Compare() {
  const title = useReveal();
  const old = useReveal('0px 0px -30% 0px');
  const fresh = useReveal('0px 0px -38% 0px');
  return (
    <section className="compare" id="compare">
      <p className="eyebrow">Do the maths</p>
      <h2 className="rise" ref={title}><span>Count the <em>lids.</em></span></h2>
      <p>What nine single supplements ask of you, next to one capsule.</p>
      <div className="cards">
        <article className="old" ref={old}>
          <div className="plank" aria-hidden="true">
            {SHELF.map((name, i) => (
              <span key={name} style={{ '--c': BOTTLES[i][0], '--lid': BOTTLES[i][1], '--h': `${HEIGHTS[i]}%`, '--i': i }}>
                <b>{name.replace('Vitamin ', '')}</b>
              </span>
            ))}
          </div>
          <h3 className="eyebrow">Separate bottles</h3>
          <p className="figure"><b>{SHELF.length}</b> pills a day</p>
          <dl>{ROWS.map(([k, v], i) => <div key={k} style={{ '--i': i }}><dt>{k}</dt><dd><Icon name="cross" />{v}</dd></div>)}</dl>
        </article>
        <span className="vs" aria-hidden="true">vs</span>
        <article className="new" ref={fresh}>
          <span className="tag">{SHELF.length - 1} fewer pills a day</span>
          <img src="/images/bottle.webp" alt="" loading="lazy" />
          <h3 className="eyebrow">{STORE.name} {STORE.product}</h3>
          <p className="figure"><b>1</b> capsule a day</p>
          <dl>{ROWS.map(([k, , v], i) => <div key={k} style={{ '--i': i }}><dt>{k}</dt><dd><Icon name="check" />{v}</dd></div>)}</dl>
          <a className="button big" href="#buy">Clear the shelf, {money(PLANS.subscribe.price)}/mo</a>
        </article>
      </div>
      <p className="foot-note">The shelf assumes one pill a day from each of nine single supplements.</p>
    </section>
  );
}
