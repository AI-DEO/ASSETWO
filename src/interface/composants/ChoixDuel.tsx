import { libelles } from '../../config/libelles';

export type Choix = 'A' | 'B';

/**
 * Écran coupé en deux : A sur fond bleu, B sur fond blanc, pastille verte « ou » sur la couture.
 * Côte à côte sur ordinateur, l'un sous l'autre sur téléphone.
 * - interactif (par défaut) : les deux moitiés sont des boutons ; le clavier est géré par l'écran de test.
 * - non interactif : simple affichage des deux situations (test de motivations, réponse sur une échelle).
 */
export function ChoixDuel({
  phraseA,
  phraseB,
  choix,
  onChoisir,
  interactif = true,
  indicesClavier = true,
}: {
  phraseA: string;
  phraseB: string;
  choix?: Choix | 'AB' | null;
  onChoisir?: (c: Choix) => void;
  interactif?: boolean;
  indicesClavier?: boolean;
}) {
  const moitie = (c: Choix, phrase: string) => {
    const choisi = choix === c || choix === 'AB';
    const classe = `choix-duel__moitie choix-duel__moitie--${c.toLowerCase()}${choisi ? ' est-choisi' : ''}`;
    const contenu = (
      <>
        <span className="choix-duel__lettre">{c}</span>
        <span className="choix-duel__phrase">{phrase}</span>
        {interactif && indicesClavier && (
          <span className="choix-duel__touche" aria-hidden="true">
            {c === 'A' ? `← ${libelles.choisir} A` : `${libelles.choisir} B →`}
          </span>
        )}
      </>
    );
    return interactif ? (
      <button type="button" className={classe} aria-pressed={choisi} onClick={() => onChoisir?.(c)}>
        {contenu}
      </button>
    ) : (
      <div className={`${classe} choix-duel__moitie--statique`}>{contenu}</div>
    );
  };
  return (
    <div className="choix-duel">
      {moitie('A', phraseA)}
      <span className="choix-duel__ou" aria-hidden="true">
        {libelles.ou}
      </span>
      {moitie('B', phraseB)}
    </div>
  );
}
