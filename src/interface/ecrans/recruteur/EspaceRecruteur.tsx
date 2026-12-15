import { useState } from 'react';
import { Link } from 'react-router';
import { libelles } from '../../../config/libelles';
import { lr } from '../../../config/libelles-recruteur';
import { TESTS } from '../../../donnees/modele';
import { nomComplet, passationDe } from '../../../donnees/profils';
import { adequationPersonne, meilleureAdequation } from '../../../donnees/recrutement';
import { LienBouton } from '../../composants/Bouton';
import { EnTeteBleu } from '../../composants/EnTeteBleu';
import { useDonnees } from '../../contexte/ContexteDonnees';
import { RAPPORTS } from '../rapports/EcranRapport';
import { campagnesVisibles, PastilleAdequation, postesVisibles, pourcent } from './commun';

/** Tableau de bord du membre Motival ou du client : postes et campagnes, vivier (docs/07 § 3). */
export function EspaceRecruteur() {
  const { donnees, role } = useDonnees();
  const [onglet, setOnglet] = useState<'postes' | 'vivier'>('postes');
  const titre = role === 'client' ? libelles.recruteurTitre.client : libelles.recruteurTitre.membre;

  return (
    <>
      <EnTeteBleu />
      <div className="recruteur">
        <div className="recruteur__tete">
          <div>
            <h1>{titre}</h1>
            <p className="recruteur__intro">{libelles.recruteurIntro}</p>
          </div>
          <LienBouton vers="/recruteur/postes/nouveau" variante="vert">
            + {lr.nouveauPoste}
          </LienBouton>
        </div>
        <div className="onglets" role="tablist" aria-label={titre}>
          {(['postes', 'vivier'] as const).map((o) => (
            <button
              key={o}
              type="button"
              role="tab"
              id={`onglet-${o}`}
              aria-selected={onglet === o}
              aria-controls={`panneau-${o}`}
              onClick={() => setOnglet(o)}
            >
              {o === 'postes' ? lr.ongletPostes : lr.ongletVivier}
            </button>
          ))}
        </div>
        {!donnees ? (
          <p>{libelles.chargement}</p>
        ) : onglet === 'postes' ? (
          <section id="panneau-postes" role="tabpanel" aria-labelledby="onglet-postes">
            <ul className="recruteur__campagnes">
              {campagnesVisibles(donnees, role).map((c) => {
                const poste = donnees.postes.find((p) => p.id === c.posteId)!;
                const client = donnees.clients.find((cl) => cl.id === poste.clientId);
                const actifs = c.candidats.filter((x) => !x.refuse);
                const meilleure = Math.max(
                  -1,
                  ...actifs.map(
                    (x) => adequationPersonne(donnees, poste, x.personneId).global ?? -1,
                  ),
                );
                return (
                  <li key={c.id} className="carte-campagne">
                    <p className="carte-campagne__client">{client?.nom}</p>
                    <h2 className="carte-campagne__titre">
                      <Link to={`/recruteur/campagnes/${c.id}`}>{c.nom}</Link>
                    </h2>
                    <p className="carte-campagne__poste">{poste.n}</p>
                    <ul className="carte-campagne__colonnes">
                      {c.colonnes.map((col, i) => (
                        <li key={col + i}>
                          <strong>{actifs.filter((x) => x.colonne === i).length}</strong> {col}
                        </li>
                      ))}
                    </ul>
                    <p className="carte-campagne__compte">
                      {libelles.candidatsCompte(actifs.length)} · {lr.meilleure} :{' '}
                      {pourcent(meilleure < 0 ? null : meilleure)}
                    </p>
                    <div className="carte-campagne__actions">
                      <LienBouton vers={`/recruteur/campagnes/${c.id}`}>
                        {lr.ouvrirCampagne}
                      </LienBouton>
                      <LienBouton vers={`/recruteur/postes/${poste.id}`} variante="tertiaire">
                        {lr.modifierPoste}
                      </LienBouton>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : (
          <Vivier />
        )}
      </div>
    </>
  );
}

function Vivier() {
  const { donnees, role, store } = useDonnees();
  const [message, setMessage] = useState('');
  if (!donnees) return null;
  const postes = postesVisibles(donnees, role);
  const campagnes = campagnesVisibles(donnees, role);
  const personnes = donnees.personnes.filter((p) =>
    TESTS.some((t) => passationDe(donnees, p.id, t)?.etat === 'terminee'),
  );

  const ajouter = (personneId: string, campagneId: string) => {
    const c = campagnes.find((x) => x.id === campagneId);
    if (!c) return;
    void store
      .enregistrerCampagne({
        ...c,
        candidats: [
          ...c.candidats,
          { personneId, colonne: 0, refuse: false, ajouteLe: new Date().toISOString() },
        ],
      })
      .then(() => setMessage(lr.ajoute(c.nom)));
  };

  return (
    <section id="panneau-vivier" role="tabpanel" aria-labelledby="onglet-vivier">
      <p className="recruteur__intro">{lr.vivierAide}</p>
      <p role="status" className="recruteur__message">
        {message}
      </p>
      <div className="tableau-defilant">
        <table className="tableau">
          <thead>
            <tr>
              {lr.colonnesVivier.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {personnes.map((p) => {
              const m = meilleureAdequation(donnees, p.id, postes);
              const a = m ? adequationPersonne(donnees, m.poste, p.id) : null;
              return (
                <tr key={p.id}>
                  <th scope="row">{nomComplet(p)}</th>
                  <td>{p.posteActuel}</td>
                  <td>
                    {TESTS.filter((t) => passationDe(donnees, p.id, t)?.etat === 'terminee')
                      .map((t) => libelles.testsCourts[t])
                      .join(' · ')}
                  </td>
                  <td>
                    {m && a ? (
                      <>
                        <PastilleAdequation
                          global={a.global}
                          bande={a.bande}
                          incomplet={a.incomplet}
                        />{' '}
                        {m.poste.n}
                      </>
                    ) : (
                      '–'
                    )}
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
                  <td>
                    <select
                      aria-label={`${lr.ajouterA} ${nomComplet(p)}`}
                      value=""
                      onChange={(e) => ajouter(p.id, e.target.value)}
                    >
                      <option value="">{lr.ajouterA}</option>
                      {campagnes.map((c) => {
                        const deja = c.candidats.some((x) => x.personneId === p.id);
                        return (
                          <option key={c.id} value={c.id} disabled={deja}>
                            {c.nom}
                            {deja ? ` (${lr.dejaDans})` : ''}
                          </option>
                        );
                      })}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
