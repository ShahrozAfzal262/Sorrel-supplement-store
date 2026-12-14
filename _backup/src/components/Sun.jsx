// The brand mark: a small sun.
export default function Sun({ rays = 12 }) {
  return (
    <svg className="sun" viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="19" />
      {Array.from({ length: rays }, (_, i) => (
        <rect key={i} x="-3.5" y="-48" width="7" height="19" rx="3.5" transform={`rotate(${(i * 360) / rays})`} />
      ))}
    </svg>
  );
}
