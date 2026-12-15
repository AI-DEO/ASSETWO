import { Link } from 'react-router';
import { libelles } from '../../config/libelles';

export function PageIntrouvable() {
  return (
    <section>
      <h1>{libelles.page404Titre}</h1>
      <p>{libelles.page404Texte}</p>
      <Link to="/" className="bouton">
        {libelles.retourAccueil}
      </Link>
    </section>
  );
}
