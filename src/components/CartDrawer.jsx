import { STORE, money } from '../data/product.js';
import { useCart } from '../context/CartContext.jsx';
import { useDialog } from './useDialog.js';
import Icon from './Icon.jsx';
import Quantity from './Quantity.jsx';

export default function CartDrawer() {
  const { lines, count, total, saving, max, open, setOpen, setQty } = useCart();
  const close = () => setOpen(false);
  const dialog = useDialog(open, close);
  const checkout = () => {
    close();
    location.hash = 'checkout';
  };

  return (
    <dialog className="cart" aria-labelledby="cart-title" {...dialog}>
      <div className="sheet">
        <header>
          <h2 id="cart-title">Your cart ({count})</h2>
          <button className="close" onClick={close} aria-label="Close">×</button>
        </header>
        <p className="ship"><Icon name="truck" /> Free shipping on every {STORE.name} order</p>
        {count === 0 ? (
          <div className="empty">
            <p>Your cart is empty.</p>
            <a className="button big" href="#buy" onClick={close}>Choose a plan</a>
          </div>
        ) : (
          <>
            <ul>
              {lines.map(({ id, plan, qty, was }) => (
                <li key={id}>
                  <img src="/images/stone.webp" alt="" width="1000" height="1100" />
                  <div>
                    <h3>{STORE.name} {STORE.product.toLowerCase()}</h3>
                    <p>{plan.name}</p>
                    <div className="edit">
                      <Quantity name={plan.name} value={qty} min={1} max={max} onChange={(n) => setQty(id, n)} />
                      <button onClick={() => setQty(id, 0)} aria-label={`Remove ${plan.name}`}>Remove</button>
                    </div>
                  </div>
                  <p className="price"><b>{money(plan.price * qty)}</b>{was > plan.price && <s>{money(was * qty)}</s>}</p>
                </li>
              ))}
            </ul>
            <footer>
              <dl>
                <div><dt>Subtotal</dt><dd>{money(total + saving)}</dd></div>
                <div><dt>Shipping</dt><dd>Free</dd></div>
                {saving > 0 && <div className="saved"><dt>Subscription saving</dt><dd>-{money(saving)}</dd></div>}
              </dl>
              <button className="button big" onClick={checkout}>Checkout <i /> {money(total)}</button>
              <p className="eyebrow">Or express checkout</p>
              <div className="express">
                {['Shop Pay', 'Apple Pay', 'G Pay'].map((x) => <button key={x} className="button dark" onClick={checkout}>{x}</button>)}
              </div>
              <p className="secure"><Icon name="lock" /> 30-day money-back guarantee</p>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
