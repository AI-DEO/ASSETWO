import { useEffect, useState } from 'react';
import { libelles } from '../../config/libelles';

/** Bouton « A+ » : agrandit tous les textes (classe .grand-texte sur <html>). */
export function BoutonGrandTexte({ surFondBleu = false }: { surFondBleu?: boolean }) {
  const [actif, setActif] = useState(() =>
    document.documentElement.classList.contains('grand-texte'),
  );

  useEffect(() => {
    document.documentElement.classList.toggle('grand-texte', actif);
  }, [actif]);

  return (
    <button
      type="button"
      className={`bouton-a-plus${surFondBleu ? ' bouton-a-plus--clair' : ''}`}
      aria-pressed={actif}
      aria-label={libelles.grandTexte}
      onClick={() => setActif((a) => !a)}
    >
      A+
    </button>
  );
}
