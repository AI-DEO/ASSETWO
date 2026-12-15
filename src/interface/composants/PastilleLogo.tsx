import { libelles } from '../../config/libelles';

/** Le logo Motival posé dans une pastille blanche (règle du design system sur fond bleu). */
export function PastilleLogo({ taille = 72 }: { taille?: number }) {
  return (
    <span className="pastille-logo" style={{ width: taille, height: taille }}>
      <img
        src={`${import.meta.env.BASE_URL}brand/logo-motival.png`}
        alt={libelles.logoAlt}
        width={Math.round(taille * 0.7)}
        height={Math.round(taille * 0.7)}
      />
    </span>
  );
}
