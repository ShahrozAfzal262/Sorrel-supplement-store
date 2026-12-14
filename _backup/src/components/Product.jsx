import { useState } from 'react';
import { FORMULA, PLANS, STORE, money, perDay } from '../data/product.js';
import { useCart } from '../context/CartContext.jsx';
import Quantity from './Quantity.jsx';
import View3D from './View3D.jsx';

const GALLERY = [
  ['stone', `${STORE.name} bottle on a stone block in dappled light`],
  ['3d', `${STORE.name} bottle in 3D`],
  ['spill', 'Open bottle on its side with capsules on the table'],
  ['pouch', 'Compostable paper refill pouch'],
  ['bowl', 'Breakfast bowl with fruit and nuts'],
];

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
          {image === '3d'
            ? <><View3D alt={alt} background="#ecd9bf" /><p>Drag to turn</p></>
            : <img key={image} src={`/images/${image}.webp`} alt={alt} />}
        </div>
        <div className="thumbs">
          {GALLERY.map(([name, label], i) => (
            <button key={name} aria-pressed={i === shown} aria-label={label} onClick={() => setShown(i)}>
              <img src={`/images/${name === '3d' ? 'bottle' : name}.webp`} alt="" />
              {name === '3d' && <b>3D</b>}
            </button>
          ))}
        </div>
      </div>

      <div className="buy">
        <h2>Your whole shelf, <em>in one.</em></h2>
        <p>{FORMULA.length} essential vitamins and minerals in one vegan capsule. Take it with breakfast and the day is covered.</p>
        <ul className="tags">
          {[`${FORMULA.length} nutrients`, '1 capsule a day', 'Vegan', '30-day supply'].map((x) => <li key={x}>{x}</li>)}
        </ul>
        <fieldset>
          <legend className="sr">How would you like to buy?</legend>
          {Object.entries(PLANS).map(([id, p]) => (
            <label key={id}>
              <input type="radio" id={`plan-${id}`} name="plan" checked={plan === id} onChange={() => setPlan(id)} />
              <span>
                <b>{p.name}</b>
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
          <button className="button big" onClick={() => add(plan, qty)}>Add to cart, {money(PLANS[plan].price * qty)}</button>
        </div>
        <p className="promise">30-day money-back guarantee on your first bottle.</p>
      </div>
    </section>
  );
}
