// The brand mark: leaves around a point.
export default function Sprig() {
  return (
    <svg className="sprig" viewBox="-50 -50 100 100" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M0 -5Q17 -29 0 -48Q-17 -29 0 -5Z" transform={`rotate(${i * 45})`} />
      ))}
    </svg>
  );
}
