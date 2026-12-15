import { NOM_APPLICATION } from '../../config/application';
import { libelles } from '../../config/libelles';
import { BandeTest } from '../composants/BandeTest';
import { Bouton } from '../composants/Bouton';
import { BoutonGrandTexte } from '../composants/BoutonGrandTexte';
import { Feuille } from '../composants/Feuille';
import { PastilleLogo } from '../composants/PastilleLogo';

const TONS = ['vert', 'bleu-clair', 'blanc'] as const;

export function Accueil() {
  const [ligne1, debut2, motVert, fin2] = libelles.accrocheAccueil;

  function allerAuxTests() {
    const tests = document.getElementById('tests');
    tests?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    tests?.focus({ preventScroll: true });
  }

  return (
    <div className="accueil">
      <section className="accueil__heros" aria-labelledby="titre-accueil">
        <Feuille className="accueil__feuille" />
        <div className="accueil__haut">
          <span className="marque">
            <PastilleLogo taille={72} />
            <span className="marque__nom">{NOM_APPLICATION}</span>
          </span>
          <BoutonGrandTexte surFondBleu />
        </div>

        <div className="accueil__bloc">
          <p className="accueil__surtitre">{libelles.titreAccueil}</p>
          <h1 id="titre-accueil" className="accueil__titre">
            {ligne1} <br />
            {debut2}
            <span className="accueil__mot-vert">{motVert}</span> <br />
            {fin2.trim()}
          </h1>
          <p className="accueil__intro">{libelles.introAccueil}</p>
          <div className="accueil__actions">
            <Bouton variante="vert" large onClick={allerAuxTests}>
              {libelles.commencer}
            </Bouton>
            <details className="accueil__details">
              <summary>{libelles.quiVoitResultats}</summary>
              <p>{libelles.reponseResultats}</p>
            </details>
          </div>
          <p className="accueil__note">{libelles.aideDecision}</p>
        </div>
      </section>

      <section id="tests" tabIndex={-1} className="accueil__tests" aria-labelledby="titre-tests">
        <h2 id="titre-tests" className="visuellement-cache">
          {libelles.sousTitreTests}
        </h2>
        {libelles.tests.map((test, i) => (
          <BandeTest
            key={test.id}
            numero={i + 1}
            titre={test.titre}
            detail={test.detail}
            ton={TONS[i] ?? 'blanc'}
          />
        ))}
      </section>
    </div>
  );
}
