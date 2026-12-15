import { useNavigate } from 'react-router';
import { lc } from '../../../config/libelles-candidat';
import { BarreSegments } from '../../composants/BarreSegments';
import { BoutonGrandTexte } from '../../composants/BoutonGrandTexte';
import { PastilleLogo } from '../../composants/PastilleLogo';

/** En-tête minimal pendant un test : logo, nom du test et compteur, A+, Pause ; barre de progression. */
export function EnTeteTest({
  titre,
  fait,
  total,
  compteur = true,
  pauseDesactivee,
  onPause,
}: {
  titre: string;
  fait: number;
  total: number;
  compteur?: boolean;
  pauseDesactivee?: boolean;
  onPause?: () => void;
}) {
  const naviguer = useNavigate();
  return (
    <header className="en-tete-test">
      <div className="en-tete-test__ligne">
        <PastilleLogo taille={40} />
        <p className="en-tete-test__titre">
          {titre}
          {compteur && (
            <span className="en-tete-test__compteur">
              <span>{' · '}</span>
              {Math.min(fait + 1, total)} / {total}
            </span>
          )}
        </p>
        <BoutonGrandTexte surFondBleu />
        <button
          type="button"
          className="en-tete-test__pause"
          disabled={pauseDesactivee}
          onClick={() => (onPause ? onPause() : naviguer('/candidat/tests'))}
        >
          <span aria-hidden="true">❚❚ </span>
          {lc.pause}
        </button>
      </div>
      <BarreSegments valeur={fait} total={total} libelle={`${titre} : progression`} />
    </header>
  );
}
