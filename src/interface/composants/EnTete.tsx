import { Link } from 'react-router';
import { NOM_APPLICATION } from '../../config/application';
import { libelles } from '../../config/libelles';

export function EnTete() {
  return (
    <header className="en-tete">
      <div className="conteneur en-tete__ligne">
        <Link to="/" className="en-tete__marque">
          <img
            src={`${import.meta.env.BASE_URL}brand/logo-motival.png`}
            alt={libelles.logoAlt}
            width={56}
            height={55}
          />
          <span className="en-tete__nom">{NOM_APPLICATION}</span>
        </Link>
      </div>
    </header>
  );
}
