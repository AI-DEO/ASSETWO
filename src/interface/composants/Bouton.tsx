import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';

export type VarianteBouton = 'vert' | 'bleu' | 'contour' | 'contour-clair' | 'tertiaire';

function classes(variante: VarianteBouton, large?: boolean) {
  return `bouton bouton--${variante}${large ? ' bouton--large' : ''}`;
}

type PropsBouton = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: VarianteBouton;
  large?: boolean;
};

/** Bouton d'action (vert = action principale sur fond bleu, bleu = action principale sur fond blanc). */
export function Bouton({
  variante = 'bleu',
  large,
  className,
  type = 'button',
  ...reste
}: PropsBouton) {
  return (
    <button type={type} className={`${classes(variante, large)} ${className ?? ''}`} {...reste} />
  );
}

type PropsLienBouton = {
  vers: string;
  variante?: VarianteBouton;
  large?: boolean;
  children: ReactNode;
};

/** Lien de navigation qui a l'apparence d'un bouton. */
export function LienBouton({ vers, variante = 'bleu', large, children }: PropsLienBouton) {
  return (
    <Link to={vers} className={classes(variante, large)}>
      {children}
    </Link>
  );
}
