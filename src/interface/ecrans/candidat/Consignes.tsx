import type { ReactNode } from 'react';
import { lc } from '../../../config/libelles-candidat';
import { Bouton } from '../../composants/Bouton';
import { EnTeteBleu } from '../../composants/EnTeteBleu';

/** Écran d'accueil d'un test : grand numéro, titre, durée, consigne, règles et bouton de départ. */
export function Consignes({
  numero,
  titre,
  duree,
  consigne,
  regles,
  touches,
  libelleBouton,
  onCommencer,
  children,
}: {
  numero: number;
  titre: string;
  duree: string;
  consigne: string;
  regles: readonly string[];
  touches?: string;
  libelleBouton: string;
  onCommencer: () => void;
  children?: ReactNode;
}) {
  return (
    <>
      <EnTeteBleu />
      <section className="consignes" aria-labelledby="titre-consignes">
        <div className="consignes__bandeau">
          <span className="consignes__chiffre" aria-hidden="true">
            {numero}
          </span>
          <div>
            <h1 id="titre-consignes">{titre}</h1>
            <p className="consignes__duree">
              <span className="visuellement-cache">{lc.dureeEstimee} : </span>
              {duree}
            </p>
          </div>
        </div>
        <div className="consignes__corps">
          <p className="consignes__consigne">{consigne}</p>
          <ul className="consignes__regles">
            {regles.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          {touches && (
            <p className="consignes__touches">
              <strong>{lc.raccourcis} : </strong>
              {touches}
            </p>
          )}
          {children}
          <Bouton large onClick={onCommencer} autoFocus>
            {libelleBouton}
          </Bouton>
        </div>
      </section>
    </>
  );
}
