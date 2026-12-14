import { useState } from 'react';
import { STORE, money } from '../data/product.js';
import { useCart } from '../context/CartContext.jsx';
import { useDialog } from './useDialog.js';
import Quantity from './Quantity.jsx';

export default function CartDrawer() {
  const { lines, count, total, max, open, setOpen, setQty } = useCart();
  const [notice, setNotice] = useState(false);
  const close = () => {
    setOpen(false);
    setNotice(false);
  };
  const dialog = useDialog(open, close);

  return (
    <dialog className="cart" aria-labelledby="cart-title" {...dialog}>
      <div className="sheet">
        <header>
          <h2 id="cart-title">Your cart</h2>
          <button className="close" onClick={close} aria-label="Close">×</button>
        </header>
        {count === 0 ? (
          <div className="empty">
            <p>Your cart is empty.</p>
            <a className="button big" href="#buy" onClick={close}>Choose a plan</a>
          </div>
        ) : (
          <>
            <ul>
              {lines.map(({ id, plan, qty }) => (
                <li key={id}>
                  <img src="/images/stone.webp" alt="" width="1000" height="1100" />
                  <div>
                    <h3>{STORE.name} {STORE.product.toLowerCase()}</h3>
                    <p>{plan.name}</p>
                    <Quantity name={plan.name} value={qty} max={max} onChange={(n) => setQty(id, n)} />
                  </div>
                  <b>{money(plan.price * qty)}</b>
                </li>
              ))}
            </ul>
            <footer>
              <p>30-day money-back guarantee on your first bottle.</p>
              {/* Connect your payment provider here. */}
              <button className="button big" onClick={() => setNotice(true)}>Check out, {money(total)}</button>
              <p role="status">{notice && 'Checkout is not connected in this demo. No order has been placed.'}</p>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
