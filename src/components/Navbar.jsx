import { PLANS, STORE, money } from '../data/product.js';
import { useCart } from '../context/CartContext.jsx';

// Story.jsx sets data-dark on the header while the wine-red scene is on screen.
export default function Navbar() {
  const { count, setOpen } = useCart();
  return (
    <header className="nav">
      <a className="brand" href="#top">{STORE.name}<i /></a>
      <nav aria-label="Main">
        <a href="#story">How it works</a>
        <a href="#formula">Inside</a>
        <a href="#ritual">First month</a>
        <a href="#faq">FAQ</a>
      </nav>
      <a className="button" href="#buy">Buy now <span>{money(PLANS.subscribe.price)}/mo</span></a>
      <button className="bag" onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 12H4zM8.5 10V7a3.5 3.5 0 0 1 7 0v3" /></svg>
        <span>{count}</span>
      </button>
    </header>
  );
}
