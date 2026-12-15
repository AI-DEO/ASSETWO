import { Link } from 'react-router';
import { NOM_APPLICATION } from '../../config/application';
import { BoutonGrandTexte } from './BoutonGrandTexte';
import { PastilleLogo } from './PastilleLogo';

/** En-tête des pages intérieures : bande bleue, logo en pastille, bouton A+. */
export function EnTeteBleu({ titre }: { titre?: string }) {
  return (
    <header className="en-tete-bleu">
      <Link to="/" className="marque">
        <PastilleLogo taille={52} />
        <span className="marque__nom">{titre ?? NOM_APPLICATION}</span>
      </Link>
      <BoutonGrandTexte surFondBleu />
    </header>
  );
}
