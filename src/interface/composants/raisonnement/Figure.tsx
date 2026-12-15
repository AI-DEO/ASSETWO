import { useId } from 'react';
import type { Figure as FigureDonnee } from '../../../domaine';

/**
 * Couleurs Motival des figures : bien distinctes, y compris en niveaux de gris, et toujours doublées
 * d'une différence de remplissage (vide / rayé / plein) : la couleur n'est jamais le seul indice.
 */
export const COULEURS_FIGURES = [
  { trait: '#333333', fond: '#333333', nom: 'gris foncé' },
  { trait: '#005CA2', fond: '#005CA2', nom: 'bleu' },
  { trait: '#5E7A06', fond: '#96BF0D', nom: 'vert' },
] as const;
const FORMES = ['cercle', 'carré', 'triangle', 'losange', 'hexagone'];
const REMPLISSAGES = ['vide', 'rayé', 'plein'];
const POSITIONS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [
    [0.3, 0.5],
    [0.7, 0.5],
  ],
  3: [
    [0.5, 0.28],
    [0.28, 0.72],
    [0.72, 0.72],
  ],
  4: [
    [0.3, 0.3],
    [0.7, 0.3],
    [0.3, 0.7],
    [0.7, 0.7],
  ],
};

/** Description textuelle d'une case (lecteurs d'écran, corrigé). */
export function decrireFigure(f: FigureDonnee): string {
  const forme = FORMES[f.shape] ?? 'forme';
  return `${f.count} ${forme}${f.count > 1 ? 's' : ''} ${COULEURS_FIGURES[f.col]?.nom ?? ''}, ${REMPLISSAGES[f.fill] ?? ''}`;
}

/** Une case de figures en SVG (portage du dessin du prototype). */
export function Figure({ figure, taille = 100 }: { figure: FigureDonnee; taille?: number }) {
  const motif = useId().replace(/:/g, '');
  const S = taille;
  const c = COULEURS_FIGURES[figure.col] ?? COULEURS_FIGURES[0];
  const rr = S * (figure.count === 1 ? 0.3 : figure.count === 2 ? 0.18 : 0.16);
  const fond = figure.fill === 0 ? '#fff' : figure.fill === 2 ? c.fond : `url(#${motif})`;
  const commun = {
    fill: fond,
    stroke: c.trait,
    strokeWidth: 2.6,
    strokeLinejoin: 'round' as const,
  };
  const une = (x: number, y: number, k: number) => {
    switch (figure.shape) {
      case 0:
        return <circle key={k} cx={x} cy={y} r={rr} {...commun} />;
      case 1:
        return (
          <rect
            key={k}
            x={x - rr * 0.88}
            y={y - rr * 0.88}
            width={rr * 1.76}
            height={rr * 1.76}
            {...commun}
          />
        );
      case 2:
        return (
          <polygon
            key={k}
            points={`${x},${y - rr} ${x + rr * 0.95},${y + rr * 0.75} ${x - rr * 0.95},${y + rr * 0.75}`}
            {...commun}
          />
        );
      case 3:
        return (
          <polygon
            key={k}
            points={`${x},${y - rr} ${x + rr},${y} ${x},${y + rr} ${x - rr},${y}`}
            {...commun}
          />
        );
      default: {
        const p = [0, 1, 2, 3, 4, 5]
          .map((n) => {
            const a = (Math.PI / 3) * n;
            return `${x + rr * Math.cos(a)},${y + rr * Math.sin(a)}`;
          })
          .join(' ');
        return <polygon key={k} points={p} {...commun} />;
      }
    }
  };
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="figure" aria-hidden="true" focusable="false">
      <defs>
        <pattern
          id={motif}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="6" fill="#fff" />
          <line x1="0" y1="0" x2="0" y2="6" stroke={c.fond} strokeWidth="3" />
        </pattern>
      </defs>
      {(POSITIONS[figure.count] ?? POSITIONS[1]!).map(([x, y], k) => une(x * S, y * S, k))}
    </svg>
  );
}
