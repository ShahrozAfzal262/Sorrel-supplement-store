import { PLANS, money } from '../data/product.js';

export default function Closing() {
  return (
    <section className="closing">
      {[0, 1, 2].map((i) => <img key={i} src="/images/capsule.webp" alt="" loading="lazy" />)}
      <h2>Stop sorting supplements. Start <em>getting on with it,</em> one capsule at a time.</h2>
      <div>
        <a className="button big" href="#buy">Subscribe, {money(PLANS.subscribe.price)} a month</a>
        <a className="button big plain" href="#faq">Read the FAQ</a>
      </div>
    </section>
  );
}
