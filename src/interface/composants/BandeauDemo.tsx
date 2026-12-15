import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { libelles } from '../../config/libelles';
import type { Role } from '../../donnees/modele';
import { useDonnees } from '../contexte/ContexteDonnees';

/** Page d'arrivée de chaque rôle. */
export const ACCUEIL_ROLE: Record<Role, string> = {
  candidat: '/',
  membre: '/recruteur',
  client: '/recruteur',
};

/**
 * Bandeau toujours visible en phase 1 (CLAUDE.md, § 3) : mentions « démonstration » et « non étalonné »,
 * sélecteur de rôle et réinitialisation de la démonstration.
 */
export function BandeauDemo() {
  const { store, role } = useDonnees();
  const naviguer = useNavigate();
  const [confirmer, setConfirmer] = useState(false);
  // Pendant un test : une seule chose à l'écran (docs/02), on ne garde que les mentions obligatoires.
  const pendantUnTest = useLocation().pathname.startsWith('/candidat/test/');

  const changerRole = (r: Role) => {
    void store.changerRole(r).then(() => naviguer(ACCUEIL_ROLE[r]));
  };
  const reinitialiser = () => {
    if (!confirmer) {
      setConfirmer(true);
      return;
    }
    setConfirmer(false);
    void store.effacerDonneesDemo().then(() => naviguer('/'));
  };

  return (
    <div className="bandeau-demo">
      <p className="bandeau-demo__mentions" role="note">
        <span>{libelles.bandeauDemo}</span>
        <span aria-hidden="true"> · </span>
        <span>{libelles.bandeauEtalonnage}</span>
      </p>
      {!pendantUnTest && (
        <div className="bandeau-demo__outils">
          <label className="bandeau-demo__role">
            <span>{libelles.voirEnTantQue}</span>
            <select value={role} onChange={(e) => changerRole(e.target.value as Role)}>
              {(Object.keys(libelles.roles) as Role[]).map((r) => (
                <option key={r} value={r}>
                  {libelles.roles[r]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="bandeau-demo__reinit"
            onClick={reinitialiser}
            onBlur={() => setConfirmer(false)}
            aria-label={
              confirmer
                ? libelles.reinitialiserConfirmer
                : `${libelles.reinitialiserCourt} ${libelles.reinitialiserSuite}`
            }
          >
            {confirmer ? (
              libelles.reinitialiserConfirmer
            ) : (
              <>
                {libelles.reinitialiserCourt}
                <span className="masque-mobile"> {libelles.reinitialiserSuite}</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
