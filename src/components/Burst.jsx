// Dense starburst between the words of the marquee.
export default function Burst() {
  return (
    <svg className="sprig" viewBox="-50 -50 100 100" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d="M-1.2 -8L-4.2 -46Q0 -50 4.2 -46L1.2 -8Z" transform={`rotate(${i * 22.5})`} />
      ))}
    </svg>
  );
}
