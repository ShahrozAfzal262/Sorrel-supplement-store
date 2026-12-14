import { useEffect, useRef } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { FORMULA, PLANS, STORE, money, perDay } from '../data/product.js';
import Icon from './Icon.jsx';
import Sprig from './Sprig.jsx';

// The picture, then the white text. Both scroll like any other part of the page.
export default function Hero() {
  const { count, setOpen } = useCart();
  const intro = useRef(null);
  const name = STORE.name[0].toUpperCase() + STORE.name.slice(1);

  useEffect(() => {
    const nav = document.querySelector('.nav');
    // The picture shows its own menu, so the real one waits until that has scrolled away
    const check = () => nav?.toggleAttribute('data-away', intro.current.getBoundingClientRect().top > innerHeight * 0.8);
    check();
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    return () => {
      removeEventListener('scroll', check);
      removeEventListener('resize', check);
      nav?.removeAttribute('data-away');
    };
  }, []);

  return (
    <div className="opening" id="top">
      <section className="hero">
        <img className="backdrop" src="/images/hero.webp" alt="" />
        {/* Sizes are shares of the picture's width, so the words stay in place on it at any size */}
        <div className="picture">
          <img src="/images/hero.webp" alt={`${STORE.name} bottle with capsules around it, in front of a misty field`} />
          <div className="bar">
            <a className="brand" href="#top">{STORE.name}<i /></a>
            <a href="#story">How it works</a>
            <a href="#formula">Inside</a>
            <a href="#ritual">First month</a>
            <a href="#faq">FAQ</a>
            <a className="pay" href="#buy">Buy now <span>{money(PLANS.subscribe.price)}/mo</span></a>
            <button onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 12H4zM8.5 10V7a3.5 3.5 0 0 1 7 0v3" /></svg>
              <span>{count}</span>
            </button>
          </div>
          <p className="badge"><Sprig /> {STORE.name} {STORE.product}</p>
          <h1><span>One <br />capsule.</span> <span><em>meet</em> <br />{STORE.name}.</span></h1>
          <div className="label" aria-hidden="true"><b>{STORE.name}<i /></b><span>{STORE.product}</span><em>Just the one.</em></div>
          <p className="lead">{FORMULA.length} essential vitamins and minerals in one vegan capsule. Take it with breakfast, then get on with your day.</p>
          <a className="pay go" href="#buy">See the bottle <Icon name="arrow" /></a>
          <p className="hint"><i /> Scroll down</p>
        </div>
        <a className="button big tap" href="#buy">See the bottle <Icon name="arrow" /></a>
      </section>
      <section className="plain" ref={intro}>
        <p><b>{name}</b> is a <b>daily multivitamin</b> for people who want one simple habit: <b>{FORMULA.length} essential vitamins and minerals</b> in one <b>vegan capsule</b>, taken once a day.</p>
        <p>The <b>story below</b> shows nine bottles become one, how much of each nutrient you get, and <b>one capsule next to the whole shelf</b>. Then you pick a plan: <b>subscribe and save</b> ({money(PLANS.subscribe.price)} a month, or {perDay(PLANS.subscribe)} a day) or buy once, with express checkout and a 30-day money-back guarantee.</p>
      </section>
    </div>
  );
}
