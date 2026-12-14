import Burst from './Burst.jsx';

const ROWS = [
  ['Magnesium', 'Iodine', 'K2', 'Selenium', 'Vitamin D3', 'Zinc', 'B12', 'Folate', 'Biotin', 'Vitamin C'],
  ['with breakfast', 'plant-based shell', 'refill the same bottle', 'read every amount', 'no added sugar', 'thirty to a bottle'],
];

export default function Marquee() {
  return (
    <section className="marquee" aria-label="What is inside">
      {ROWS.map((words, row) => (
        <div key={row} className="track">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1}>
              {words.map((w) => <li key={w}><Burst /> {w}</li>)}
            </ul>
          ))}
        </div>
      ))}
    </section>
  );
}
