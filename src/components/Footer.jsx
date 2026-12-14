import { useState } from 'react';
import { STORE } from '../data/product.js';
import Payments from './Payments.jsx';
import Sprig from './Sprig.jsx';

const COLUMNS = [
  ['Shop', [['Daily multivitamin', '#buy'], ['Subscribe and save', '#buy'], ['Compare', '#compare']]],
  ['Learn', [['How it works', '#story'], ['Inside', '#formula'], ['First month', '#ritual']]],
  ['Help', [['FAQ', '#faq'], ['Money-back guarantee', '#faq'], ['Cancel a subscription', '#faq']]],
];
const POLICIES = ['Privacy policy', 'Terms and conditions', 'Shipping and returns', 'Contact us'];

export default function Footer() {
  const [joined, setJoined] = useState(false);
  const [policy, setPolicy] = useState('');
  return (
    <footer className="foot">
      <div className="cols">
        <div className="join">
          <h3>Get 15% off your first order</h3>
          {/* Connect your email service here. */}
          <form onSubmit={(ev) => { ev.preventDefault(); setJoined(true); }}>
            <input type="email" required placeholder="you@email.com" aria-label="Email address" autoComplete="email" />
            <button className="button">Join</button>
          </form>
          <p role="status">{joined ? 'Sign-up is not connected in this demo, so nothing was sent.' : 'No spam. Unsubscribe any time.'}</p>
          <p className="eyebrow">We accept</p>
          <Payments />
        </div>
        {COLUMNS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <p className="eyebrow">{title}</p>
            {links.map(([label, href]) => <a key={label} href={href}>{label}</a>)}
          </nav>
        ))}
        <div className="fine">
          <p className="eyebrow">The fine print</p>
          <div>{POLICIES.map((p) => <button key={p} onClick={() => setPolicy(p)}>{p}</button>)}</div>
          <p role="status">{policy && `${policy}: add your own text before you launch.`}</p>
        </div>
      </div>
      <p className="mark" aria-hidden="true">{STORE.name}<Sprig /></p>
      <p className="note">
        <span>Demo store. The brand, amounts and prices are samples.</span>
        <span>Food supplements do not replace a varied diet or treat any disease.</span>
        <a href="#top">Back to top ↑</a>
      </p>
    </footer>
  );
}
