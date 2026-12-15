import { COULEURS_FAMILLES } from '../composants/graphiques/palette';

const fr = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',');

/** Radar à N branches (valeurs 0-10), une couleur par famille, lisible en noir et blanc (traits + points). */
export function Radar({
  libelles,
  valeurs,
  familles,
  titre,
  marques,
  couleurs,
}: {
  libelles: string[];
  valeurs: number[];
  familles: number[];
  titre: string;
  /** Valeurs de référence optionnelles (ex. attendu du poste) : polygone en pointillés si toutes
   * sont données, sinon un losange par branche renseignée. */
  marques?: (number | null)[];
  /** Couleur de chaque point (remplace la couleur de famille), ex. selon le poste. */
  couleurs?: string[];
}) {
  const n = libelles.length;
  const c = 210;
  const R = 140;
  const pt = (i: number, v: number) => {
    const a = (-90 + (360 / n) * i) * (Math.PI / 180);
    return [c + (R * v * Math.cos(a)) / 10, c + (R * v * Math.sin(a)) / 10] as const;
  };
  const poly = valeurs.map((v, i) => pt(i, v).join(',')).join(' ');
  return (
    <svg
      viewBox="-70 -10 560 440"
      className="r-radar"
      role="img"
      aria-label={`${titre} : ${libelles.map((l, i) => `${l} ${fr(valeurs[i]!)}`).join(', ')}`}
    >
      {[2, 4, 6, 8, 10].map((g) => (
        <polygon
          key={g}
          points={libelles.map((_, i) => pt(i, g).join(',')).join(' ')}
          fill="none"
          stroke={g === 10 ? '#9AA1A7' : '#E3E6E8'}
        />
      ))}
      {libelles.map((_, i) => {
        const [x, y] = pt(i, 10);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="#E3E6E8" />;
      })}
      {marques && marques.every((v) => v !== null) && (
        <polygon
          points={marques.map((v, i) => pt(i, v ?? 0).join(',')).join(' ')}
          fill="none"
          stroke="#B85400"
          strokeDasharray="5 4"
          strokeWidth="2"
        />
      )}
      <polygon points={poly} fill="rgba(0,92,162,.14)" stroke="#005CA2" strokeWidth="2.5" />
      {marques &&
        !marques.every((v) => v !== null) &&
        marques.map((v, i) => {
          if (v === null) return null;
          const [x, y] = pt(i, v);
          return (
            <rect
              key={`m${i}`}
              x={x - 5}
              y={y - 5}
              width="10"
              height="10"
              transform={`rotate(45 ${x} ${y})`}
              fill="#fff"
              stroke="#B85400"
              strokeWidth="2"
            />
          );
        })}
      {valeurs.map((v, i) => {
        const [x, y] = pt(i, v);
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="5"
            fill={couleurs?.[i] ?? COULEURS_FAMILLES[familles[i]!]}
            stroke="#070707"
            strokeWidth="1"
          />
        );
      })}
      {libelles.map((l, i) => {
        const [x, y] = pt(i, 11.6);
        const ancre = Math.abs(x - c) < 10 ? 'middle' : x > c ? 'start' : 'end';
        return (
          <text key={l} x={x} y={y + 4} textAnchor={ancre} className="r-radar__libelle">
            {l} <tspan fontWeight="700">{valeurs[i]}</tspan>
          </text>
        );
      })}
    </svg>
  );
}

/** Graphique polaire (secteurs) : un secteur par valeur, rayon = valeur / 10. */
export function Polaire({
  libelles,
  valeurs,
  familles,
  titre,
}: {
  libelles: string[];
  valeurs: number[];
  familles: number[];
  titre: string;
}) {
  const n = libelles.length;
  const c = 210;
  const R = 150;
  const arc = (i: number, r: number) => {
    const a0 = ((-90 + (360 / n) * i + 1) * Math.PI) / 180;
    const a1 = ((-90 + (360 / n) * (i + 1) - 1) * Math.PI) / 180;
    return `M${c} ${c}L${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)}A${r} ${r} 0 0 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)}Z`;
  };
  return (
    <svg
      viewBox="-70 -10 560 440"
      className="r-radar"
      role="img"
      aria-label={`${titre} : ${libelles.map((l, i) => `${l} ${valeurs[i]}`).join(', ')}`}
    >
      {[2.5, 5, 7.5, 10].map((g) => (
        <circle key={g} cx={c} cy={c} r={(R * g) / 10} fill="none" stroke="#E3E6E8" />
      ))}
      {valeurs.map((v, i) => (
        <path
          key={i}
          d={arc(i, (R * v) / 10)}
          fill={COULEURS_FAMILLES[familles[i]!]}
          stroke="#fff"
          strokeWidth="1.5"
        />
      ))}
      {libelles.map((l, i) => {
        const a = ((-90 + (360 / n) * (i + 0.5)) * Math.PI) / 180;
        const x = c + (R + 14) * Math.cos(a);
        const y = c + (R + 14) * Math.sin(a);
        const ancre = Math.abs(x - c) < 10 ? 'middle' : x > c ? 'start' : 'end';
        return (
          <text key={l} x={x} y={y + 4} textAnchor={ancre} className="r-radar__libelle">
            {l}
          </text>
        );
      })}
    </svg>
  );
}

/** Histogramme de la répartition de référence des notes, avec la tranche de la personne. */
export function HistogrammeNotes({ repartition, note }: { repartition: number[]; note: number }) {
  return (
    <div
      className="r-histo"
      role="img"
      aria-label={`Note ${note} sur 10 ; ${repartition[note - 1]} % de la population de référence obtient cette note`}
    >
      {repartition.map((v, i) => (
        <span
          key={i}
          className={i + 1 === note ? 'est-vous' : ''}
          style={{ height: `${v * 4.5}%` }}
        >
          <em>{v} %</em>
          <small>{i + 1}</small>
        </span>
      ))}
    </div>
  );
}

/** Parcours adaptatif : niveau (1-5) de chaque question, couleur et forme selon le résultat. */
export function Parcours({
  journal,
}: {
  journal: { niveau: number; juste: boolean; passe: boolean }[];
}) {
  const W = 560;
  const H = 180;
  const x = (i: number) => 30 + (i * (W - 50)) / Math.max(1, journal.length - 1);
  const y = (n: number) => H - 20 - ((n - 1) * (H - 40)) / 4;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="r-parcours"
      role="img"
      aria-label={`Parcours : ${journal.map((e, i) => `question ${i + 1} niveau ${e.niveau} ${e.juste ? 'réussie' : e.passe ? 'passée' : 'erreur'}`).join(', ')}`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <g key={n}>
          <line x1="24" x2={W - 10} y1={y(n)} y2={y(n)} stroke="#E3E6E8" />
          <text x="6" y={y(n) + 4} className="r-radar__libelle">
            {n}
          </text>
        </g>
      ))}
      <polyline
        points={journal.map((e, i) => `${x(i)},${y(e.niveau)}`).join(' ')}
        fill="none"
        stroke="#9AA1A7"
        strokeWidth="2"
      />
      {journal.map((e, i) =>
        e.juste ? (
          <circle
            key={i}
            cx={x(i)}
            cy={y(e.niveau)}
            r="8"
            fill="#96BF0D"
            stroke="#4F6B00"
            strokeWidth="2"
          />
        ) : e.passe ? (
          <circle
            key={i}
            cx={x(i)}
            cy={y(e.niveau)}
            r="7"
            fill="#fff"
            stroke="#54595F"
            strokeWidth="2"
          />
        ) : (
          <rect
            key={i}
            x={x(i) - 7}
            y={y(e.niveau) - 7}
            width="14"
            height="14"
            fill="#F16E00"
            stroke="#B85400"
            strokeWidth="2"
          />
        ),
      )}
    </svg>
  );
}

/** Hexagone (radar à 6 branches) pour la culture d'entreprise. */
export function Hexagone({ libelles, valeurs }: { libelles: string[]; valeurs: number[] }) {
  return (
    <Radar
      libelles={libelles}
      valeurs={valeurs.map((v) => Math.round(v * 10) / 10)}
      familles={valeurs.map(() => 1)}
      titre="Culture d'entreprise"
    />
  );
}
