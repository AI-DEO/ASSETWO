import { useState } from 'react';
import { Link } from 'react-router';
import { lr } from '../../../config/libelles-recruteur';
import {
  accorder,
  comportementsAExplorer,
  LEVIERS,
  QUESTIONS_PAR_COMPORTEMENT,
  STYLES,
  TRAITS,
} from '../../../domaine';
import type { Avis, Campagne, PosteClient } from '../../../donnees/modele';
import { nouvelIdentifiant } from '../../../donnees/identifiants';
import { genreAccord, nomComplet, passationDe, resultatsDe } from '../../../donnees/profils';
import { adequationPersonne } from '../../../donnees/recrutement';
import { Bouton } from '../../composants/Bouton';
import { Anneau } from '../../composants/graphiques/Anneau';
import { useDonnees } from '../../contexte/ContexteDonnees';
import { RAPPORTS } from '../rapports/EcranRapport';
import { dateCourte, Etoiles, pourcent } from './commun';
import { Dialogue } from './Dialogue';

const nomTrait = (id: string) => TRAITS.find((t) => t.id === id)!.n;
const levier = (id: string) => LEVIERS.find((l) => l.id === id)!;

/** Anneau d'adéquation 0-1 (ou gris « Test non passé »). */
function AnneauFit({ titre, fit }: { titre: string; fit: number | null | undefined }) {
  const v = fit ?? null;
  return (
    <div className="fiche__anneau">
      <Anneau
        valeurs={v === null ? [1] : [v, 1 - v]}
        couleurs={
          v === null
            ? ['#E3E6E8']
            : [v >= 0.75 ? '#96BF0D' : v >= 0.55 ? '#005CA2' : '#F16E00', '#E3E6E8']
        }
        centre={v === null ? '–' : pourcent(v)}
        sousTitre=""
        libelle={`${titre} : ${v === null ? lr.testManquant : pourcent(v)}`}
      />
      <span>{titre}</span>
    </div>
  );
}

/** Fiche candidat (panneau latéral) dans une campagne (docs/07 § 3). */
export function FicheCandidat({
  campagne,
  poste,
  personneId,
  onFermer,
  onDeplacer,
  onRefuser,
  onReintegrer,
}: {
  campagne: Campagne;
  poste: PosteClient;
  personneId: string;
  onFermer: () => void;
  onDeplacer: (colonne: number) => void;
  onRefuser: () => void;
  onReintegrer: () => void;
}) {
  const { donnees, role, store } = useDonnees();
  const [etoiles, setEtoiles] = useState<number>(0);
  const [commentaire, setCommentaire] = useState('');
  const d = donnees!;
  const personne = d.personnes.find((p) => p.id === personneId)!;
  const c = campagne.candidats.find((x) => x.personneId === personneId)!;
  const r = resultatsDe(d, personneId);
  const a = adequationPersonne(d, poste, personneId);
  const acc = (t: string) => accorder(t, { prenom: personne.prenom, genre: genreAccord(personne) });
  const avis = d.avis.filter((x) => x.campagneId === campagne.id && x.personneId === personneId);
  const style = r.personnalite ? STYLES[r.personnalite.style.index]! : null;
  const questions = comportementsAExplorer(a, 4);

  const publier = () => {
    if (!etoiles) return;
    const nouvel: Avis = {
      id: nouvelIdentifiant('av'),
      campagneId: campagne.id,
      personneId,
      auteur: role,
      etoiles: etoiles as Avis['etoiles'],
      commentaire: commentaire.trim(),
      date: new Date().toISOString(),
    };
    void store.enregistrerAvis(nouvel).then(() => {
      setEtoiles(0);
      setCommentaire('');
    });
  };

  return (
    <Dialogue titre={nomComplet(personne)} onFermer={onFermer} cote libelleFermer={lr.fermer}>
      <p className="fiche__sous">{personne.posteActuel}</p>
      <div className="fiche__actions">
        <select
          aria-label={`${lr.deplacerVers} ${nomComplet(personne)}`}
          value={c.colonne}
          onChange={(e) => onDeplacer(Number(e.target.value))}
          disabled={c.refuse}
        >
          {campagne.colonnes.map((col, i) => (
            <option key={col + i} value={i}>
              {col}
            </option>
          ))}
        </select>
        {c.refuse ? (
          <Bouton variante="contour" onClick={onReintegrer}>
            {lr.reintegrer}
          </Bouton>
        ) : (
          <Bouton variante="contour" onClick={onRefuser}>
            {lr.refuser}
          </Bouton>
        )}
      </div>

      <div className="fiche__anneaux">
        <AnneauFit titre={lr.global} fit={a.global} />
        <AnneauFit titre={lr.parties[0]!} fit={a.personnalite?.fit} />
        <AnneauFit titre={lr.parties[1]!} fit={a.motivations?.fit} />
        <AnneauFit titre={lr.parties[2]!} fit={a.raisonnement?.fit} />
      </div>
      <p className="fiche__aide">{lr.aideDecision}</p>

      {style && (
        <section>
          <h3>{lr.quiEst(personne.prenom)}</h3>
          <p>
            <b>{acc(style.n)}</b> · {style.k.map(acc).join(' · ')}
          </p>
          <p>{acc(style.p)}</p>
        </section>
      )}

      {a.personnalite && (
        <section>
          <h3>{lr.traitsCles}</h3>
          <ul className="fiche__cles">
            {a.personnalite.cles.map((k) => (
              <li key={k.id}>
                <span>
                  {nomTrait(k.id)} <small>({lr.attendu[k.sens]})</small>
                </span>
                <span className="fiche__barre" aria-hidden="true">
                  <i style={{ width: `${k.fit * 100}%` }} />
                </span>
                <b>{k.score}/10</b>
              </li>
            ))}
          </ul>
        </section>
      )}

      {r.motivations && (
        <section>
          <h3>{lr.moteurs}</h3>
          <ul className="fiche__moteurs">
            {r.motivations.ordre.slice(0, 5).map((id) => (
              <li key={id}>
                <b>{levier(id).n}</b> {r.motivations!.scores[id]}/10
                {poste.m.includes(id) && (
                  <span className="fiche__offert">✓ {lr.offertParPoste}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {a.raisonnement && (
        <section>
          <h3>{lr.raisonnement}</h3>
          <p>{lr.raisonnementVs(a.raisonnement.note, a.raisonnement.attendu)}</p>
        </section>
      )}

      {questions.length > 0 && (
        <section>
          <h3>{lr.questions}</h3>
          <ol className="fiche__questions">
            {questions.map((q) => {
              const [question] = QUESTIONS_PAR_COMPORTEMENT[q.comportement.n] ?? [''];
              return (
                <li key={q.index}>
                  <b>{q.comportement.n}</b>
                  <p>{question}</p>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <section>
        <h3>{lr.rapports}</h3>
        <ul className="liens-rapports liens-rapports--fiche">
          {RAPPORTS.filter((x) => passationDe(d, personneId, x.test)?.etat === 'terminee').map(
            (x) => (
              <li key={x.id}>
                <Link to={`/rapports/${x.id}/${personneId}`}>{x.titre}</Link>
              </li>
            ),
          )}
          <li>
            <Link to={`/rapports/adequation/${personneId}?poste=${poste.id}`}>
              {lr.rapportAdequation}
            </Link>
          </li>
          <li>
            <Link to={`/rapports/entretien/${personneId}?poste=${poste.id}`}>
              {lr.guideEntretien}
            </Link>
          </li>
        </ul>
      </section>

      <section>
        <h3>{lr.historique}</h3>
        <p>
          {lr.ajouteLe(dateCourte(c.ajouteLe))}
          <br />
          {lr.etapeActuelle(c.refuse ? lr.refuses : campagne.colonnes[c.colonne]!)}
        </p>
      </section>

      <section>
        <h3>{lr.avis}</h3>
        {avis.length === 0 ? (
          <p>{lr.aucunAvis}</p>
        ) : (
          <ul className="fiche__avis">
            {avis.map((x) => (
              <li key={x.id}>
                <Etoiles note={x.etoiles} libelle={lr.noteSur5(x.etoiles)} />{' '}
                <small>
                  {lr.auteurs[x.auteur]} · {dateCourte(x.date)}
                </small>
                {x.commentaire && <p>{x.commentaire}</p>}
              </li>
            ))}
          </ul>
        )}
        <fieldset className="fiche__noter">
          <legend>{lr.votreNote}</legend>
          <div className="choix-etoiles">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className={n <= etoiles ? 'est-allumee' : ''}>
                <input
                  type="radio"
                  name="etoiles"
                  checked={etoiles === n}
                  onChange={() => setEtoiles(n)}
                />
                <span aria-hidden="true">★</span>
                <span className="visuellement-cache">{lr.noteSur5(n)}</span>
              </label>
            ))}
          </div>
          <label className="champ__libelle" htmlFor="avis-commentaire">
            {lr.commentaire}
          </label>
          <textarea
            id="avis-commentaire"
            className="champ__saisie"
            rows={3}
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
          />
          <Bouton variante="bleu" onClick={publier} disabled={!etoiles}>
            {lr.publierAvis}
          </Bouton>
        </fieldset>
      </section>
    </Dialogue>
  );
}
