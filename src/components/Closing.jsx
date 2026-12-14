import { PLANS, STORE, money } from '../data/product.js';
import Icon from './Icon.jsx';

export default function Closing() {
  return (
    <section className="closing">
      {[0, 1, 2].map((i) => <img key={i} src="/images/capsule.webp" alt="" loading="lazy" />)}
      <p className="eyebrow">Ready when you are</p>
      <h2>Tomorrow morning,<br /> take <em>one</em>, <br /><span>then finish your toast.</span></h2>
      <div>
        <a className="button big" href="#buy">Get {STORE.name}, {money(PLANS.subscribe.price)}/mo</a>
        <a className="button big plain" href="#faq">Read the FAQ</a>
      </div>
      <ul className="checks">
        {['Free shipping', '30-day money back', 'Cancel any time'].map((x) => <li key={x}><Icon name="check" />{x}</li>)}
      </ul>
    </section>
  );
}
