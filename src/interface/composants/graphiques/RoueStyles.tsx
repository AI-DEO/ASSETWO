import { STYLES } from '../../../domaine';

/** Roue des 8 styles (le 9e, « Polyvalent », est au centre). */
export function RoueStyles({ index }: { index: number }) {
  const c = 75;
  const r = 64;
  const secteurs = Array.from({ length: 8 }, (_, i) => {
    const a0 = ((-112.5 + i * 45) * Math.PI) / 180;
    const a1 = a0 + (45 * Math.PI) / 180;
    const d = `M${c} ${c}L${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)}A${r} ${r} 0 0 1 ${c + r * Math.cos(a1)} ${
      c + r * Math.sin(a1)
    }Z`;
    return (
      <path
        key={i}
        d={d}
        fill={i % 2 ? '#96BF0D' : '#005CA2'}
        opacity={i === index ? 1 : 0.18}
        stroke="#fff"
        strokeWidth="2"
      />
    );
  });
  return (
    <svg
      viewBox="0 0 150 150"
      className="roue"
      role="img"
      aria-label={`Roue des styles : ${STYLES[index]?.n ?? ''}`}
    >
      {secteurs}
      <circle cx={c} cy={c} r="22" fill={index === 8 ? '#005CA2' : '#fff'} stroke="#E3E6E8" />
    </svg>
  );
}
