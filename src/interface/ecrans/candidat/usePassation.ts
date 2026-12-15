import { useCallback, useEffect, useRef, useState } from 'react';
import type { Passation, TestId } from '../../../donnees/modele';
import { useDonnees } from '../../contexte/ContexteDonnees';
import { etatDuTest, nouvellePassation } from './etat';

/**
 * Passation en cours du candidat pour un test : copie locale (affichage immédiat) + sauvegarde
 * automatique dans le DataStore après chaque modification (reprise exacte après fermeture).
 */
export function usePassation<P extends Passation>(test: TestId) {
  const { store, donnees } = useDonnees();
  const [passation, setPassation] = useState<P | null | undefined>(undefined);
  const initialise = useRef(false);

  useEffect(() => {
    if (!donnees || initialise.current) return;
    initialise.current = true;
    setPassation((etatDuTest(donnees, test).passation as P | undefined) ?? null);
  }, [donnees, test]);

  const enregistrer = useCallback(
    (p: P) => {
      setPassation(p);
      void store.enregistrerPassation(p);
    },
    [store],
  );

  /** Passation existante, ou nouvelle passation créée au premier besoin. */
  const obtenir = useCallback(
    (): P => passation ?? (nouvellePassation(test) as P),
    [passation, test],
  );

  return { passation, enregistrer, obtenir, charge: passation !== undefined };
}
