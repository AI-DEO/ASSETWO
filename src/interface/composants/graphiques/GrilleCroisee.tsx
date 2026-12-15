import { caseGrille, type TalentCroise } from '../../../domaine';
import { COULEURS_NIVEAUX, COULEURS_ZONES, FONDS_ZONES } from './palette';

/**
 * Grille 10 × 10 : axe horizontal Envie (motivations), axe vertical Aisance (personnalité).
 * Chaque talent est un bouton ; plusieurs talents dans la même case sont regroupés.
 */
export function GrilleCroisee({
  talents,
  selection,
  onSelection,
  libelle,
}: {
  talents: TalentCroise[];
  selection: string[] | null;
  onSelection: (noms: string[]) => void;
  libelle: string;
}) {
  const cell = 40;
  const N = 10;
  const W = cell * N;
  const cases = new Map<string, { x: number; y: number; t: TalentCroise[] }>();
  for (const t of talents) {
    const { x, y } = caseGrille(t);
    const k = `${x}-${y}`;
    const e = cases.get(k) ?? { x, y, t: [] };
    e.t.push(t);
    cases.set(k, e);
  }
  // Quadrants : [x de départ, y de départ (en cases depuis le haut), zone]
  const quadrants: [number, number, number][] = [
    [5, 0, 0],
    [0, 0, 1],
    [5, 5, 2],
    [0, 5, 3],
  ];
  return (
    <svg
      viewBox={`-2 -2 ${W + 4} ${W + 4}`}
      className="grille-croisee"
      role="group"
      aria-label={libelle}
    >
      {quadrants.map(([x, y, z]) => (
        <rect
          key={z}
          x={x * cell}
          y={y * cell}
          width={5 * cell}
          height={5 * cell}
          fill={FONDS_ZONES[z]}
        />
      ))}
      {Array.from({ length: N + 1 }, (_, i) => (
        <g key={i} stroke={i === 5 ? '#54595F' : '#D5DADD'} strokeWidth={i === 5 ? 2 : 1}>
          <line x1={i * cell} y1={0} x2={i * cell} y2={W} />
          <line x1={0} y1={i * cell} x2={W} y2={i * cell} />
        </g>
      ))}
      {[...cases.values()].map(({ x, y, t }) => {
        const px = (x - 0.5) * cell;
        const py = (N - y + 0.5) * cell;
        const noms = t.map((v) => v.nom);
        const choisi = selection?.join('|') === noms.join('|');
        const premier = t[0]!;
        return (
          <g
            key={`${x}-${y}`}
            className={`grille-croisee__point${choisi ? ' est-choisi' : ''}`}
            role="button"
            tabIndex={0}
            aria-pressed={choisi}
            aria-label={noms.join(', ')}
            onClick={() => onSelection(noms)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelection(noms);
              }
            }}
          >
            <circle
              cx={px}
              cy={py}
              r={15}
              fill={t.length > 1 ? '#070707' : COULEURS_NIVEAUX[premier.niveau]}
              stroke={choisi ? COULEURS_ZONES[premier.zone] : '#fff'}
              strokeWidth={choisi ? 4 : 2}
            />
            <text
              x={px}
              y={py + 5}
              textAnchor="middle"
              className="grille-croisee__texte"
              fill={t.length > 1 || premier.niveau < 2 ? '#fff' : '#070707'}
            >
              {t.length > 1 ? t.length : premier.nom.charAt(0)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
