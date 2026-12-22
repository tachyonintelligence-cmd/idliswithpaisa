// The house lettering: one word that accelerates from hairline and condensed to heavy and extended.
export default function Accel({ word, className = '' }) {
  const n = word.length - 1;
  return (
    <span className={`accel ${className}`}>
      <span className="sr">{word}</span>
      <span aria-hidden="true">
        {[...word].map((c, i) => {
          const t = i / n, e = t * t * (3 - 2 * t);
          return <span key={i} className="ch" style={{ '--w': Math.round(200 + 700 * e), '--d': Math.round(75 + 50 * e), '--v': Math.round(100 + 800 * e), '--i': i }}>{c}</span>;
        })}
      </span>
    </span>
  );
}
