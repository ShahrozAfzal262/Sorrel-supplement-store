export default function Quantity({ name, value, min = 0, max, onChange }) {
  return (
    <div className="qty" role="group" aria-label={`${name} quantity`}>
      <button onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="One less">−</button>
      <output>{value}</output>
      <button onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="One more">+</button>
    </div>
  );
}
