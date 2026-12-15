import { Link, Navigate } from 'react-router';
import { lc, TITRES_TESTS } from '../../../config/libelles-candidat';
import { libelles } from '../../../config/libelles';
import { BarreSegments } from '../../composants/BarreSegments';
import { EnTeteBleu } from '../../composants/EnTeteBleu';
import { useDonnees } from '../../contexte/ContexteDonnees';
import { etatDuTest, ID_CANDIDAT, ORDRE_TESTS } from './etat';

const TONS = ['vert', 'bleu-clair', 'blanc'] as const;

/** Tableau de bord des 3 tests : état, avancement, reprise là où on s'est arrêté. */
export function TableauTests() {
  const { donnees } = useDonnees();
  if (!donnees) return <p>{libelles.chargement}</p>;
  const moi = donnees.personnes.find((p) => p.id === ID_CANDIDAT);
  if (!moi) return <Navigate to="/candidat/identite" replace />;
  const etats = ORDRE_TESTS.map((t) => ({ test: t, ...etatDuTest(donnees, t) }));
  const tousFinis = etats.every((e) => e.etat === 'terminee');

  return (
    <>
      <EnTeteBleu />
      <section className="tableau-tests" aria-labelledby="titre-tableau">
        <div className="tableau-tests__entete">
          <h1 id="titre-tableau">{lc.tableauTitre(moi.prenom)}</h1>
          <p>{tousFinis ? lc.tousTermines : lc.tableauIntro}</p>
          <Link to="/candidat/identite" className="lien-discret">
            {lc.modifierIdentite}
          </Link>
        </div>
        <ol className="tableau-tests__liste">
          {etats.map((e, i) => {
            const detail = libelles.tests[i]!.detail;
            return (
              <li
                key={e.test}
                className={`bande-test bande-test--${TONS[i]} carte-test carte-test--${e.etat}`}
              >
                <span className="bande-test__chiffre" aria-hidden="true">
                  {i + 1}
                </span>
                <div className="carte-test__corps">
                  <h2 className="bande-test__titre">
                    <span className="visuellement-cache">Test {i + 1} : </span>
                    {TITRES_TESTS[e.test]}
                  </h2>
                  <p className="bande-test__detail">{detail}</p>
                  <p className="carte-test__etat">
                    <span className={`pastille-etat pastille-etat--${e.etat}`}>
                      {lc.etats[e.etat]}
                    </span>
                    {e.etat === 'en-cours' && <span> {lc.progression(e.fait, e.total)}</span>}
                  </p>
                  {e.etat === 'en-cours' && (
                    <BarreSegments
                      valeur={e.fait}
                      total={e.total}
                      libelle={`${TITRES_TESTS[e.test]} : progression`}
                    />
                  )}
                </div>
                {e.etat !== 'terminee' ? (
                  <Link
                    className="bouton bouton--bleu carte-test__action"
                    to={`/candidat/test/${e.test}`}
                  >
                    {e.etat === 'en-cours' ? lc.reprendreTest : lc.commencerTest}
                    <span className="visuellement-cache"> : {TITRES_TESTS[e.test]}</span>
                  </Link>
                ) : (
                  <span className="carte-test__fini" aria-hidden="true">
                    ✓
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        {etats.some((e) => e.etat === 'terminee') && (
          <div className="tableau-tests__profil">
            <Link className="bouton bouton--vert bouton--large" to="/candidat/espace">
              {lc.voirMonProfil} →
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
