import { PLANS, SHELF, STORE, money } from '../data/product.js';

const SHELF_COLORS = ['#b8452b', '#2f5d8a', '#3f7a4a', '#d09a2c', '#6b4a8a', '#c65f7c', '#1f3a2e', '#8a5a33', '#e0622a'];
const ROWS = [
  ['Lids to open', SHELF.length, 1],
  ['Refill dates', SHELF.length, 1],
  ['Labels to read', SHELF.length, 1],
];

export default function Compare() {
  return (
    <section className="compare" id="compare">
      <h2>One capsule vs. <em>the shelf.</em></h2>
      <p>Nine bottles to keep track of, or one that covers them.</p>
      <div className="cards">
        <article className="old">
          <div className="plank" aria-hidden="true">
            {SHELF.map((name, i) => (
              <span key={name} style={{ '--c': SHELF_COLORS[i], '--h': `${[74, 88, 66, 92, 70, 84, 62, 90, 76][i]}%` }}>
                <b>{name.replace('Vitamin ', '').slice(0, 4)}</b>
              </span>
            ))}
          </div>
          <h3>Separate bottles</h3>
          <p className="figure"><s>{SHELF.length}</s> capsules a day</p>
          <dl>{ROWS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </article>
        <span className="vs" aria-hidden="true">vs</span>
        <article className="new">
          <img src="/images/bottle.webp" alt="" loading="lazy" />
          <h3>{STORE.name} {STORE.product.toLowerCase()}</h3>
          <p className="figure">1 capsule a day</p>
          <dl>
            {ROWS.map(([k, , v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            <div><dt>Cost a month</dt><dd>{money(PLANS.subscribe.price)}</dd></div>
          </dl>
          <a className="button big" href="#buy">Make the swap</a>
        </article>
      </div>
    </section>
  );
}
