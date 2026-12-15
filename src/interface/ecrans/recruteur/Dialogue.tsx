import { useEffect, useId, useRef, type ReactNode } from 'react';

/**
 * Fenêtre modale accessible (élément <dialog> natif : focus piégé, Échap pour fermer).
 * `cote` = panneau latéral (fiche candidat).
 */
export function Dialogue({
  titre,
  onFermer,
  children,
  cote,
  libelleFermer,
}: {
  titre: string;
  onFermer: () => void;
  children: ReactNode;
  cote?: boolean;
  libelleFermer: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitre = useId();
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) {
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
    }
  }, []);
  return (
    <dialog
      ref={ref}
      className={`dialogue${cote ? ' dialogue--cote' : ''}`}
      aria-labelledby={idTitre}
      onCancel={(e) => {
        e.preventDefault();
        onFermer();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onFermer();
      }}
    >
      <div className="dialogue__tete">
        <h2 id={idTitre}>{titre}</h2>
        <button
          type="button"
          className="dialogue__fermer"
          onClick={onFermer}
          aria-label={libelleFermer}
        >
          ×
        </button>
      </div>
      <div className="dialogue__corps">{children}</div>
    </dialog>
  );
}
