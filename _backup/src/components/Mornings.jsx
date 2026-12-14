import { MORNINGS } from '../data/product.js';
import Sun from './Sun.jsx';

// Cards pin one over the other as you scroll.
export default function Mornings() {
  return (
    <section className="mornings">
      <div className="lead">
        <h2>Mornings,<br /><em>rewritten.</em></h2>
        <p>What changes when the whole shelf becomes one bottle.</p>
        <a href="#buy">Make the swap</a>
      </div>
      <ul>
        {MORNINGS.map((m, i) => (
          <li key={m.tag} data-color={m.color} style={{ '--i': i }}>
            <span>{m.tag}</span>
            <p>{m.text}</p>
            <Sun />
          </li>
        ))}
      </ul>
    </section>
  );
}
