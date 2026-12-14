import { useState } from 'react';
import { FORMULA, PLANS, STORE, money, perDay } from '../data/product.js';
import { useCart } from '../context/CartContext.jsx';
import Icon from './Icon.jsx';
import Payments from './Payments.jsx';
import Quantity from './Quantity.jsx';

const GALLERY = [
  ['stone', `${STORE.name} bottle on a stone block in dappled light`],
  ['spill', 'Open bottle on its side with capsules on warm stone'],
  ['glass', 'A glass of water on a table by the window'],
  ['flatlay', 'A bowl of berries, fruit and nuts'],
  ['pouch', 'Compostable paper refill pouch next to the bottle'],
];
const SAVE = Math.round((1 - PLANS.subscribe.price / PLANS.once.price) * 100);

export default function Product() {
  const [shown, setShown] = useState(0);
  const [plan, setPlan] = useState('subscribe');
  const [qty, setQty] = useState(1);
  const { add, max } = useCart();
  const [image, alt] = GALLERY[shown];

  return (
    <section className="product" id="buy">
      <div className="gallery">
        <div className="main">
          <span className="chip">30-day supply</span>
          <img key={image} src={`/images/${image}.webp`} alt={alt} />
        </div>
        <div className="thumbs">
          {GALLERY.map(([name, label], i) => (
            <button key={name} aria-pressed={i === shown} aria-label={label} onClick={() => setShown(i)}>
              <img src={`/images/${name}.webp`} alt="" />
            </button>
          ))}
        </div>
      </div>

      <div className="buy">
        <p className="eyebrow">{STORE.name} {STORE.product} · 30 capsules</p>
        <h2>The only bottle <br />on the <em>counter.</em></h2>
        <p>{FORMULA.length} essential vitamins and minerals in one vegan capsule. Take it with breakfast and get on with your day.</p>
        <ul className="tags">
          {[`${FORMULA.length} nutrients`, '1 capsule a day', 'Vegan', '30-day supply'].map((x) => <li key={x}>{x}</li>)}
        </ul>
        <fieldset>
          <legend className="sr">How would you like to buy?</legend>
          {Object.entries(PLANS).map(([id, p]) => (
            <label key={id}>
              <input type="radio" id={`plan-${id}`} name="plan" checked={plan === id} onChange={() => setPlan(id)} />
              <span>
                <b>{p.name}{id === 'subscribe' && <i>Save {SAVE}%</i>}</b>
                <small>{id === 'subscribe' ? 'Delivered monthly' : 'One 30-day bottle'}, {perDay(p)} a day</small>
                {p.notes.map((n) => <small className="tick" key={n}>{n}</small>)}
              </span>
              <span className="price">
                <b>{money(p.price)}</b>
                {id === 'subscribe' && <s>{money(PLANS.once.price)}</s>}
              </span>
            </label>
          ))}
        </fieldset>
        <div className="row">
          <Quantity name={STORE.name} value={qty} min={1} max={max} onChange={setQty} />
          <button className="button big" onClick={() => add(plan, qty)}>Add to cart <i /> {money(PLANS[plan].price * qty)}</button>
        </div>
        <button className="button big dark" onClick={() => { add(plan, qty, false); location.hash = 'checkout'; }}>
          <Icon name="bolt" /> Buy now <small>express checkout</small>
        </button>
        <div className="secure"><span><Icon name="lock" /> Secure checkout</span><Payments /></div>
        <ul className="trust">
          <li><Icon name="truck" /> Free shipping</li>
          <li><Icon name="shield" /> 30-day money back</li>
          <li><Icon name="leaf" /> Compostable refills</li>
        </ul>
      </div>
    </section>
  );
}
