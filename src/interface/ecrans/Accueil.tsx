import { libelles } from '../../config/libelles';

export function Accueil() {
  return (
    <>
      <section className="accueil__intro">
        <h1>{libelles.titreAccueil}</h1>
        <p className="chapo">{libelles.introAccueil}</p>
      </section>

      <section aria-labelledby="titre-tests">
        <h2 id="titre-tests">{libelles.sousTitreTests}</h2>
        <ul className="grille-cartes">
          {libelles.tests.map((test) => (
            <li key={test.id} className="carte">
              <h3>{test.titre}</h3>
              <p className="carte__duree">{test.duree}</p>
              <p>{test.description}</p>
              <span className="pastille">{libelles.bientot}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="encadre" aria-label="Utilisation des résultats">
        <p>{libelles.aideDecision}</p>
        <p>{libelles.confidentialite}</p>
      </section>
    </>
  );
}
