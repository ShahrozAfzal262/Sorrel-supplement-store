import { FORMULA } from '../data/product.js';
import Sun from './Sun.jsx';

const ROWS = [
  FORMULA.map(([name]) => name.replace('Vitamin ', '')).slice(0, 12),
  ['one a day', 'vegan', 'refillable glass', 'every amount on the label', 'no added sugar', 'made for mornings'],
];

export default function Marquee() {
  return (
    <section className="marquee" aria-label="What is inside">
      {ROWS.map((words, row) => (
        <div key={row} className="track">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1}>
              {words.map((w) => <li key={w}><Sun /> {w}</li>)}
            </ul>
          ))}
        </div>
      ))}
    </section>
  );
}
