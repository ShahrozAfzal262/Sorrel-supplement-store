import { PLANS, money } from '../data/product.js';
import Icon from './Icon.jsx';

const SAVE = Math.round((1 - PLANS.subscribe.price / PLANS.once.price) * 100);

// Plain text under the video
export default function About() {
  return (
    <section className="plain">
      <h2>Who is it for?</h2>
      <p><b>Busy mornings</b>, <b>crowded shelves</b> and <b>people who forget</b>. It is for anyone who would rather take one capsule than sort through separate bottles, wants to read <b>every amount on the label</b>, and likes the refill to arrive before the bottle is empty.</p>
      <h2>What makes it different?</h2>
      <p>Instead of a row of bottles, you keep one. You get a <b>first month laid out</b> from day one to day thirty, a clear <b>cost per day</b>, and a compostable refill pouch, so subscribing stays simple and honest.</p>
      <a className="banner" href="#buy"><span>Save {SAVE}% when you <em>subscribe</em></span><img src="/images/capsule.webp" alt="" /></a>
      <p>Ready to swap <b>nine bottles for one</b>?</p>
      <p>Start with 30 days for {money(PLANS.subscribe.price)}.<br />If it is not for you, we refund it.</p>
      <p><a href="#buy"><b>Choose your plan <Icon name="arrow" /></b></a></p>
    </section>
  );
}
