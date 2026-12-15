import { useId, type InputHTMLAttributes } from 'react';

/** Champ de formulaire avec son libellé (toujours visible, jamais un simple placeholder). */
export function Champ({
  libelle,
  aide,
  ...reste
}: InputHTMLAttributes<HTMLInputElement> & { libelle: string; aide?: string }) {
  const id = useId();
  return (
    <div className="champ">
      <label htmlFor={id} className="champ__libelle">
        {libelle}
      </label>
      <input
        id={id}
        className="champ__saisie"
        aria-describedby={aide ? `${id}-aide` : undefined}
        {...reste}
      />
      {aide && (
        <p id={`${id}-aide`} className="champ__aide">
          {aide}
        </p>
      )}
    </div>
  );
}
