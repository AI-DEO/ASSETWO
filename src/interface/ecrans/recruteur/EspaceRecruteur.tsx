import { Link } from 'react-router';
import { RAPPORTS } from '../rapports/EcranRapport';
import { libelles } from '../../../config/libelles';
import { TESTS } from '../../../donnees/modele';
import { nomComplet, passationDe } from '../../../donnees/profils';
import { useDonnees } from '../../contexte/ContexteDonnees';
import { EnTeteBleu } from '../../composants/EnTeteBleu';

/** Tableau de bord du membre Motival ou du client (version provisoire de l'étape 3, complétée à l'étape 7). */
export function EspaceRecruteur() {
  const { donnees, role } = useDonnees();
  const titre = role === 'client' ? libelles.recruteurTitre.client : libelles.recruteurTitre.membre;

  return (
    <>
      <EnTeteBleu />
      <div className="recruteur">
        <h1>{titre}</h1>
        <p className="recruteur__intro">{libelles.recruteurIntro}</p>
        {!donnees ? (
          <p>{libelles.chargement}</p>
        ) : (
          <>
            <section aria-labelledby="titre-campagnes">
              <h2 id="titre-campagnes">{libelles.campagnesEnCours}</h2>
              <ul className="recruteur__campagnes">
                {donnees.campagnes.map((c) => {
                  const poste = donnees.postes.find((p) => p.id === c.posteId);
                  const client = donnees.clients.find((cl) => cl.id === poste?.clientId);
                  return (
                    <li key={c.id} className="carte-campagne">
                      <p className="carte-campagne__client">{client?.nom}</p>
                      <h3>{c.nom}</h3>
                      <p className="carte-campagne__poste">{poste?.n}</p>
                      <p className="carte-campagne__compte">
                        {libelles.candidatsCompte(c.candidats.length)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </section>
            <section aria-labelledby="titre-vivier">
              <h2 id="titre-vivier">{libelles.vivier}</h2>
              <div className="tableau-defilant">
                <table className="tableau">
                  <thead>
                    <tr>
                      {libelles.colonnesVivier.map((c) => (
                        <th key={c} scope="col">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {donnees.personnes.map((p) => (
                      <tr key={p.id}>
                        <th scope="row">{nomComplet(p)}</th>
                        <td>{p.posteActuel}</td>
                        <td>
                          {TESTS.filter((t) => passationDe(donnees, p.id, t)?.etat === 'terminee')
                            .map((t) => libelles.testsCourts[t])
                            .join(' · ')}
                        </td>
                        <td>
                          <ul className="liens-rapports">
                            {RAPPORTS.filter(
                              (r) => passationDe(donnees, p.id, r.test)?.etat === 'terminee',
                            ).map((r) => (
                              <li key={r.id}>
                                <Link to={`/rapports/${r.id}/${p.id}`}>
                                  {r.titre}
                                  <span className="visuellement-cache"> : {nomComplet(p)}</span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </>
  );
}
