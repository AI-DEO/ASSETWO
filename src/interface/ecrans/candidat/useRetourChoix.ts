import { useCallback, useEffect, useRef, useState } from 'react';

/** Durée pendant laquelle le choix s'illumine avant la question suivante (docs/02 : 150 ms). */
export const DUREE_RETOUR_MS = 150;

/** Affiche brièvement le choix fait, bloque les doubles clics, puis exécute la suite. */
export function useRetourChoix<T>() {
  const [enCours, setEnCours] = useState<T | null>(null);
  const minuteur = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(minuteur.current), []);
  const declencher = useCallback((valeur: T, suite: () => void) => {
    setEnCours(valeur);
    minuteur.current = window.setTimeout(() => {
      setEnCours(null);
      suite();
    }, DUREE_RETOUR_MS);
  }, []);
  return { enCours, declencher };
}
