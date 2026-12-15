import { libelles } from '../../config/libelles';

export type Choix = 'A' | 'B';

/**
 * Écran coupé en deux : A sur fond bleu, B sur fond blanc, pastille verte « ou » sur la couture.
 * Côte à côte sur ordinateur, l'un sous l'autre sur téléphone. Le clavier (1 / 2, ← / →) sera
 * branché à l'étape 4 ; les deux moitiés sont déjà de vrais boutons, atteignables au Tab.
 */
export function ChoixDuel({
  phraseA,
  phraseB,
  choix,
  onChoisir,
}: {
  phraseA: string;
  phraseB: string;
  choix?: Choix | null;
  onChoisir?: (c: Choix) => void;
}) {
  return (
    <div className="choix-duel">
      <button
        type="button"
        className={`choix-duel__moitie choix-duel__moitie--a${choix === 'A' ? ' est-choisi' : ''}`}
        aria-pressed={choix === 'A'}
        onClick={() => onChoisir?.('A')}
      >
        <span className="choix-duel__lettre">A</span>
        <span className="choix-duel__phrase">{phraseA}</span>
        <span className="choix-duel__touche" aria-hidden="true">
          ← {libelles.choisir} A
        </span>
      </button>
      <span className="choix-duel__ou" aria-hidden="true">
        {libelles.ou}
      </span>
      <button
        type="button"
        className={`choix-duel__moitie choix-duel__moitie--b${choix === 'B' ? ' est-choisi' : ''}`}
        aria-pressed={choix === 'B'}
        onClick={() => onChoisir?.('B')}
      >
        <span className="choix-duel__lettre">B</span>
        <span className="choix-duel__phrase">{phraseB}</span>
        <span className="choix-duel__touche" aria-hidden="true">
          {libelles.choisir} B →
        </span>
      </button>
    </div>
  );
}
