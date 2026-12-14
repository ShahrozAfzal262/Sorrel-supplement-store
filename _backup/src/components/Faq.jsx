import { FORMULA } from '../data/product.js';

const QUESTIONS = [
  ['What is in one capsule?', null],
  ['When should I take it?', 'Once a day with food and a glass of water. Vitamins A, D, E and K absorb better alongside some fat.'],
  ['Is it vegan?', 'Yes. The shell is plant-based and there is no gelatine.'],
  ['Can I take it with other supplements?', 'Compare the labels first. Doubling up on vitamin A, zinc, selenium or iodine can take you over the recommended limit.'],
  ['Who should ask a doctor first?', 'Anyone who is pregnant, nursing, under 18, managing a condition or taking medication. Vitamin K can affect blood thinners.'],
  ['How do refills work?', 'After the first bottle, a paper pouch arrives each month. Pour it into the bottle and compost the pouch.'],
  ['Can I cancel my subscription?', 'Yes. Move a delivery, skip one or cancel at any time before the next refill ships.'],
];

export default function Faq() {
  return (
    <section className="faq" id="faq">
      <div>
        <h2>Questions, <em>answered.</em></h2>
        <p>The short version of what people ask before their first bottle.</p>
      </div>
      <div>
        {QUESTIONS.map(([q, a], i) => (
          <details key={q} name="faq" open={i === 0}>
            <summary>{q}</summary>
            {a ? <p>{a}</p> : (
              <dl>{FORMULA.map(([name, amount]) => <div key={name}><dt>{name}</dt><dd>{amount}</dd></div>)}</dl>
            )}
          </details>
        ))}
      </div>
    </section>
  );
}
