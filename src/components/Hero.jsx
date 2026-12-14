import { useEffect, useRef } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { FORMULA, PLANS, STORE, money, perDay } from '../data/product.js';
import Icon from './Icon.jsx';
import Sprig from './Sprig.jsx';
import { useReveal } from './useReveal.js';

// The picture, then the white introduction. Both scroll like any other part of the page.
export default function Hero() {
  const { count, setOpen } = useCart();
  const intro = useRef(null);
  const title = useReveal();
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
      <section className="intro" ref={intro}>
        <p className="eyebrow">What is {STORE.name}?</p>
        <h2 className="rise" ref={title}>
          <span>{name} is one daily multivitamin: {FORMULA.length} essential vitamins and minerals in a single vegan capsule, taken <em>once a day.</em></span>
        </h2>
        <div>
          <p>Keep scrolling and nine bottles turn into one. You will see what goes into the capsule, how much of each nutrient you get, and how it compares with a full shelf.</p>
          <p>Then pick what suits you: subscribe and save at {money(PLANS.subscribe.price)} a month, which is {perDay(PLANS.subscribe)} a day, or buy one bottle for {money(PLANS.once.price)}. Express checkout, and 30 days to get your money back.</p>
        </div>
      </section>
    </div>
  );
}
