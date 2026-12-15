import { libelles } from '../../config/libelles';
import { EnTeteBleu } from '../composants/EnTeteBleu';
import { LienBouton } from '../composants/Bouton';

export function PageIntrouvable() {
  return (
    <>
      <EnTeteBleu />
      <section className="page-simple">
        <p className="page-simple__chiffre" aria-hidden="true">
          404
        </p>
        <h1>{libelles.page404Titre}</h1>
        <p>{libelles.page404Texte}</p>
        <LienBouton vers="/">{libelles.retourAccueil}</LienBouton>
      </section>
    </>
  );
}
