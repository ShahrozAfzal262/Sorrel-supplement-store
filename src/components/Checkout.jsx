import { useEffect, useState } from 'react';
import { STORE, money } from '../data/product.js';
import { useCart } from '../context/CartContext.jsx';
import Icon from './Icon.jsx';
import Payments from './Payments.jsx';

const Field = ({ label, ...props }) => (
  <label className="field"><input placeholder=" " {...props} /><span>{label}</span></label>
);

// Shown at #checkout. Nothing typed here is stored or sent anywhere.
export default function Checkout() {
  const { lines, count, total } = useCart();
  const [notice, setNotice] = useState(false);
  useEffect(() => { scrollTo({ top: 0, behavior: 'instant' }); }, []);

  return (
    <div className="checkout">
      <header><a className="brand" href="#buy">{STORE.name}<i /></a><a href="#buy">Back to shop</a></header>
      {/* Connect your payment provider here. */}
      <form onSubmit={(ev) => { ev.preventDefault(); setNotice(true); }}>
        <h1 className="sr">Checkout</h1>
        <h2>Contact</h2>
        <Field label="Email" type="email" required autoComplete="email" />
        <label className="tickbox"><input type="checkbox" /> Email me with news and offers</label>
        <h2>Delivery</h2>
        <label className="field select">
          <select defaultValue="United States" autoComplete="country-name">
            {['United States', 'United Kingdom', 'Canada', 'Australia', 'Pakistan', 'United Arab Emirates'].map((c) => <option key={c}>{c}</option>)}
          </select>
          <span>Country/region</span>
        </label>
        <div className="two">
          <Field label="First name" required autoComplete="given-name" />
          <Field label="Last name" required autoComplete="family-name" />
        </div>
        <Field label="Address" required autoComplete="address-line1" />
        <Field label="Apartment, suite, etc. (optional)" autoComplete="address-line2" />
        <div className="three">
          <Field label="City" required autoComplete="address-level2" />
          <Field label="State" autoComplete="address-level1" />
          <Field label="ZIP code" required autoComplete="postal-code" />
        </div>
        <Field label="Phone (optional)" type="tel" autoComplete="tel" />
        <h2>Shipping method</h2>
        <p className="panel">Standard delivery, free</p>
        <h2>Payment</h2>
        <div className="panel"><Icon name="lock" /><p>Card details are entered on the next step, once a payment provider is connected.</p><Payments /></div>
        <button className="button big" disabled={count === 0}>Continue to payment</button>
        <p role="status">{notice && 'Payment is not connected in this demo. No order has been placed and nothing was sent.'}</p>
      </form>
      <aside>
        <h2 className="sr">Order summary</h2>
        {count === 0 && <p>Your cart is empty. <a href="#buy">Choose a plan</a></p>}
        <ul>
          {lines.map(({ id, plan, qty }) => (
            <li key={id}>
              <span><img src="/images/stone.webp" alt="" /><b>{qty}</b></span>
              <p>{STORE.name} {STORE.product.toLowerCase()}<small>{plan.name}</small></p>
              <p>{money(plan.price * qty)}</p>
            </li>
          ))}
        </ul>
        <dl>
          <div><dt>Subtotal</dt><dd>{money(total)}</dd></div>
          <div><dt>Shipping</dt><dd>Free</dd></div>
          <div className="sum"><dt>Total</dt><dd><small>{STORE.currency}</small> {money(total)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
