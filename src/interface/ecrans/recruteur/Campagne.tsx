import { useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import { libelles } from '../../../config/libelles';
import { lr } from '../../../config/libelles-recruteur';
import {
  accorder,
  COMPORTEMENTS_CLES,
  LEVIERS,
  pointsDeVigilance,
  STYLES,
  TRAITS,
} from '../../../domaine';
import type { Campagne as TCampagne, PosteClient } from '../../../donnees/modele';
import { genreAccord, nomComplet, resultatsDe } from '../../../donnees/profils';
import {
  adequationPersonne,
  csvCampagne,
  FILTRES_PAR_DEFAUT,
  lignesCampagne,
  type Filtres,
  type LigneCandidat,
  type Tri,
} from '../../../donnees/recrutement';
import { Bouton } from '../../composants/Bouton';
import { EnTeteBleu } from '../../composants/EnTeteBleu';
import { useDonnees } from '../../contexte/ContexteDonnees';
import { campagnesVisibles, Etoiles, initiales, PastilleAdequation, pourcent } from './commun';
import { Dialogue } from './Dialogue';
import { FicheCandidat } from './FicheCandidat';

const MAX_ETAPES = 10;

/** Campagne de recrutement en colonnes (docs/07 § 3). Aucun rejet automatique : tout déplacement est un geste humain. */
export function Campagne() {
  const { campagneId } = useParams();
  const { donnees, role } = useDonnees();
  if (!donnees) return <p>{libelles.chargement}</p>;
  const campagne = campagnesVisibles(donnees, role).find((c) => c.id === campagneId);
  if (!campagne) return <Navigate to="/recruteur" replace />;
  const poste = donnees.postes.find((p) => p.id === campagne.posteId)!;
  return <Tableau campagne={campagne} poste={poste} />;
}

function Tableau({ campagne, poste }: { campagne: TCampagne; poste: PosteClient }) {
  const { donnees, store } = useDonnees();
  const d = donnees!;
  const [params, setParams] = useSearchParams();
  const fiche = params.get('fiche');
  const [vue, setVue] = useState<'actifs' | 'refuses'>('actifs');
  const [tri, setTri] = useState<Tri>('adequation');
  const [filtres, setFiltres] = useState<Filtres>(FILTRES_PAR_DEFAUT);
  const [selection, setSelection] = useState<string[]>([]);
  const [refus, setRefus] = useState<string[] | null>(null);
  const [comparaison, setComparaison] = useState(false);
  const [anonyme, setAnonyme] = useState(true);
  const [nouvelleEtape, setNouvelleEtape] = useState('');
  const [survol, setSurvol] = useState<number | null>(null);
  const client = d.clients.find((c) => c.id === poste.clientId);

  const lignes = lignesCampagne(d, campagne, tri, filtres);
  const actives = lignes.filter((l) => !l.c.refuse);
  const refusees = lignes.filter((l) => l.c.refuse);
  const personne = (id: string) => d.personnes.find((p) => p.id === id)!;

  const modifier = (f: (c: TCampagne) => TCampagne) =>
    void store.enregistrerCampagne(f(structuredClone(campagne)));
  const deplacer = (ids: string[], colonne: number) =>
    modifier((c) => ({
      ...c,
      candidats: c.candidats.map((x) => (ids.includes(x.personneId) ? { ...x, colonne } : x)),
    }));
  const marquerRefus = (ids: string[], refuse: boolean) =>
    modifier((c) => ({
      ...c,
      candidats: c.candidats.map((x) => (ids.includes(x.personneId) ? { ...x, refuse } : x)),
    }));
  const basculer = (id: string) =>
    setSelection((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const ouvrirFiche = (id: string | null) => {
    const p = new URLSearchParams(params);
    if (id) p.set('fiche', id);
    else p.delete('fiche');
    setParams(p);
  };

  const exporter = () => {
    const csv = csvCampagne(d, campagne, {
      anonyme,
      entetes: lr.colonnesCsv,
      anonyme_: lr.anonyme,
      personnes: selection.length ? selection : undefined,
    });
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `Motival - ${campagne.nom}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const ajouterEtape = () => {
    const nom = nouvelleEtape.trim();
    if (!nom || campagne.colonnes.length >= MAX_ETAPES) return;
    // La nouvelle étape s'insère avant la dernière (« Embauche »).
    modifier((c) => {
      const pos = c.colonnes.length - 1;
      return {
        ...c,
        colonnes: [...c.colonnes.slice(0, pos), nom, ...c.colonnes.slice(pos)],
        candidats: c.candidats.map((x) =>
          x.colonne >= pos ? { ...x, colonne: x.colonne + 1 } : x,
        ),
      };
    });
    setNouvelleEtape('');
  };
  const supprimerEtape = (i: number) =>
    modifier((c) => ({
      ...c,
      colonnes: c.colonnes.filter((_, j) => j !== i),
      candidats: c.candidats.map((x) => (x.colonne > i ? { ...x, colonne: x.colonne - 1 } : x)),
    }));
  const renommerEtape = (i: number, nom: string) =>
    modifier((c) => ({ ...c, colonnes: c.colonnes.map((x, j) => (j === i ? nom : x)) }));

  const carte = (l: LigneCandidat) => {
    const p = personne(l.c.personneId);
    const r = resultatsDe(d, p.id);
    const style = r.personnalite
      ? accorder(STYLES[r.personnalite.style.index]!.n, { prenom: p.prenom, genre: genreAccord(p) })
      : null;
    const choisi = selection.includes(p.id);
    return (
      <li
        key={p.id}
        className={`carte-candidat${choisi ? ' est-choisie' : ''}`}
        draggable={!l.c.refuse}
        onDragStart={(e) => {
          e.dataTransfer.setData('text/plain', p.id);
          e.dataTransfer.effectAllowed = 'move';
        }}
      >
        <div className="carte-candidat__tete">
          <input
            type="checkbox"
            checked={choisi}
            onChange={() => basculer(p.id)}
            aria-label={lr.selectionner(nomComplet(p))}
          />
          <span className="carte-candidat__avatar" aria-hidden="true">
            {initiales(p)}
          </span>
          <button type="button" className="carte-candidat__nom" onClick={() => ouvrirFiche(p.id)}>
            {nomComplet(p)}
          </button>
          <PastilleAdequation
            global={l.adequation.global}
            bande={l.adequation.bande}
            incomplet={l.adequation.incomplet}
          />
        </div>
        <p className="carte-candidat__infos">
          {style ?? '–'}
          {l.adequation.incomplet && <span className="badge-incomplet">{lr.incomplet}</span>}
        </p>
        <div className="carte-candidat__pied">
          <Etoiles note={l.note} libelle={l.note === null ? lr.sansNote : lr.etoiles(l.note)} />
          {!l.c.refuse && (
            <select
              aria-label={`${lr.deplacerVers} ${nomComplet(p)}`}
              value=""
              onChange={(e) => deplacer([p.id], Number(e.target.value))}
            >
              <option value="">{lr.deplacerVers}</option>
              {campagne.colonnes.map((col, i) =>
                i === l.c.colonne ? null : (
                  <option key={col + i} value={i}>
                    {col}
                  </option>
                ),
              )}
            </select>
          )}
        </div>
      </li>
    );
  };

  const choixCases =
    filtres.comportement !== null
      ? COMPORTEMENTS_CLES[filtres.comportement]!.q.map((q) => q[0])
      : [];

  return (
    <>
      <EnTeteBleu />
      <div className="campagne">
        <div className="campagne__tete">
          <Link to="/recruteur" className="lien-discret">
            ← {lr.retourPostes}
          </Link>
          <p className="carte-campagne__client">{client?.nom}</p>
          <h1>{campagne.nom}</h1>
          <p className="campagne__poste">
            {poste.n} · <Link to={`/recruteur/postes/${poste.id}`}>{lr.modifierPoste}</Link>
          </p>
          <p className="fiche__aide">{lr.aideDecision}</p>
        </div>

        <div className="campagne__outils">
          <div className="onglets" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={vue === 'actifs'}
              onClick={() => setVue('actifs')}
            >
              {lr.actifs} ({actives.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={vue === 'refuses'}
              onClick={() => setVue('refuses')}
            >
              {lr.refuses} ({refusees.length})
            </button>
          </div>
          <label>
            {lr.trier}{' '}
            <select value={tri} onChange={(e) => setTri(e.target.value as Tri)}>
              {(Object.keys(lr.tris) as Tri[]).map((t) => (
                <option key={t} value={t}>
                  {lr.tris[t]}
                </option>
              ))}
            </select>
          </label>
          <details className="campagne__filtres">
            <summary>{lr.filtres}</summary>
            <div className="campagne__filtres-corps">
              <label>
                {lr.completude}{' '}
                <select
                  value={filtres.completude}
                  onChange={(e) =>
                    setFiltres({ ...filtres, completude: e.target.value as Filtres['completude'] })
                  }
                >
                  {(Object.keys(lr.completudes) as Filtres['completude'][]).map((k) => (
                    <option key={k} value={k}>
                      {lr.completudes[k]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {lr.noteMin}{' '}
                <select
                  value={filtres.noteMin}
                  onChange={(e) => setFiltres({ ...filtres, noteMin: Number(e.target.value) })}
                >
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n ? `${n} ★` : lr.aucun}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {lr.adequationMin}{' '}
                <select
                  value={filtres.adequationMin}
                  onChange={(e) =>
                    setFiltres({ ...filtres, adequationMin: Number(e.target.value) })
                  }
                >
                  {[0, 0.55, 0.75].map((n) => (
                    <option key={n} value={n}>
                      {n ? `${Math.round(n * 100)} %` : lr.aucun}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {lr.comportement}{' '}
                <select
                  value={filtres.comportement ?? ''}
                  onChange={(e) =>
                    setFiltres({
                      ...filtres,
                      comportement: e.target.value === '' ? null : Number(e.target.value),
                      caseComportement: null,
                    })
                  }
                >
                  <option value="">{lr.comportementTous}</option>
                  {COMPORTEMENTS_CLES.map((c, i) => (
                    <option key={c.n} value={i}>
                      {c.n}
                    </option>
                  ))}
                </select>
              </label>
              {filtres.comportement !== null && (
                <label>
                  {lr.caseTous}{' '}
                  <select
                    value={filtres.caseComportement ?? ''}
                    onChange={(e) =>
                      setFiltres({
                        ...filtres,
                        caseComportement: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                  >
                    <option value="">{lr.caseTous}</option>
                    {choixCases.map((n, i) => (
                      <option key={n} value={i}>
                        {n.replace(/\{[a-zA-Z]+\}/g, '')}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </details>
        </div>

        {selection.length > 0 && (
          <div className="barre-selection" role="region" aria-label={lr.actionsGroupees}>
            <strong>{lr.selection(selection.length)}</strong>
            {vue === 'actifs' && (
              <select
                aria-label={lr.deplacer}
                value=""
                onChange={(e) => deplacer(selection, Number(e.target.value))}
              >
                <option value="">{lr.deplacer}…</option>
                {campagne.colonnes.map((col, i) => (
                  <option key={col + i} value={i}>
                    {col}
                  </option>
                ))}
              </select>
            )}
            {vue === 'actifs' ? (
              <Bouton variante="contour" onClick={() => setRefus(selection)}>
                {lr.refuser}
              </Bouton>
            ) : (
              <Bouton
                variante="contour"
                onClick={() => {
                  marquerRefus(selection, false);
                  setSelection([]);
                }}
              >
                {lr.reintegrer}
              </Bouton>
            )}
            <Bouton
              variante="contour"
              onClick={() => setComparaison(true)}
              disabled={selection.length < 2 || selection.length > 3}
              title={lr.comparerAide}
            >
              {lr.comparer}
            </Bouton>
            <Bouton variante="tertiaire" onClick={() => setSelection([])}>
              {lr.annuler}
            </Bouton>
          </div>
        )}

        <div className="campagne__export">
          <label>
            <input
              type="checkbox"
              checked={anonyme}
              onChange={(e) => setAnonyme(e.target.checked)}
            />{' '}
            {lr.anonymiser}
          </label>
          <Bouton variante="contour" onClick={exporter}>
            {lr.exporter}
          </Bouton>
        </div>

        {vue === 'actifs' ? (
          <div className="colonnes-campagne">
            {campagne.colonnes.map((col, i) => {
              const ici = actives.filter((l) => l.c.colonne === i);
              return (
                <section
                  key={col + i}
                  className={`colonne-campagne${survol === i ? ' est-survolee' : ''}`}
                  aria-label={`${col} (${ici.length})`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setSurvol(i);
                  }}
                  onDragLeave={() => setSurvol(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setSurvol(null);
                    const id = e.dataTransfer.getData('text/plain');
                    if (id) deplacer([id], i);
                  }}
                >
                  <header className="colonne-campagne__tete">
                    <input
                      className="colonne-campagne__nom"
                      defaultValue={col}
                      aria-label={`${lr.renommer} ${col}`}
                      onBlur={(e) =>
                        e.target.value.trim() &&
                        e.target.value !== col &&
                        renommerEtape(i, e.target.value.trim())
                      }
                    />
                    <span className="colonne-campagne__compte">{ici.length}</span>
                    {ici.length === 0 &&
                      campagne.candidats.every((x) => x.colonne !== i) &&
                      campagne.colonnes.length > 2 && (
                        <button
                          type="button"
                          className="colonne-campagne__suppr"
                          onClick={() => supprimerEtape(i)}
                          aria-label={`${lr.supprimerEtape} ${col}`}
                        >
                          ×
                        </button>
                      )}
                  </header>
                  <ul className="colonne-campagne__cartes">
                    {ici.length ? (
                      ici.map(carte)
                    ) : (
                      <li className="colonne-campagne__vide">{lr.etapeVide}</li>
                    )}
                  </ul>
                </section>
              );
            })}
            <form
              className="colonne-campagne colonne-campagne--ajout"
              onSubmit={(e) => {
                e.preventDefault();
                ajouterEtape();
              }}
            >
              <label htmlFor="nouvelle-etape">{lr.nomEtape}</label>
              <input
                id="nouvelle-etape"
                value={nouvelleEtape}
                onChange={(e) => setNouvelleEtape(e.target.value)}
                disabled={campagne.colonnes.length >= MAX_ETAPES}
              />
              <Bouton
                type="submit"
                variante="contour"
                disabled={campagne.colonnes.length >= MAX_ETAPES}
              >
                + {lr.ajouterEtape}
              </Bouton>
              {campagne.colonnes.length >= MAX_ETAPES && <small>{lr.maxEtapes}</small>}
            </form>
          </div>
        ) : (
          <ul className="liste-refuses">
            {refusees.length ? refusees.map(carte) : <li>{lr.aucunCandidat}</li>}
          </ul>
        )}
      </div>

      {fiche && campagne.candidats.some((x) => x.personneId === fiche) && (
        <FicheCandidat
          campagne={campagne}
          poste={poste}
          personneId={fiche}
          onFermer={() => ouvrirFiche(null)}
          onDeplacer={(col) => deplacer([fiche], col)}
          onRefuser={() => setRefus([fiche])}
          onReintegrer={() => marquerRefus([fiche], false)}
        />
      )}
      {refus && (
        <Refus
          ids={refus}
          poste={poste}
          prenom={refus.length === 1 ? personne(refus[0]!).prenom : '{prénom}'}
          onFermer={() => setRefus(null)}
          onConfirmer={() => {
            marquerRefus(refus, true);
            setSelection([]);
            setRefus(null);
          }}
        />
      )}
      {comparaison && (
        <Comparaison ids={selection} poste={poste} onFermer={() => setComparaison(false)} />
      )}
    </>
  );
}

function Refus({
  ids,
  poste,
  prenom,
  onFermer,
  onConfirmer,
}: {
  ids: string[];
  poste: PosteClient;
  prenom: string;
  onFermer: () => void;
  onConfirmer: () => void;
}) {
  const [objet, setObjet] = useState(lr.refusModeleObjet(poste.n));
  const [message, setMessage] = useState(lr.refusModele(prenom, poste.n));
  return (
    <Dialogue titre={lr.refusTitre(ids.length)} onFermer={onFermer} libelleFermer={lr.fermer}>
      <p>{lr.refusAide}</p>
      <label className="champ__libelle" htmlFor="refus-objet">
        {lr.refusObjet}
      </label>
      <input
        id="refus-objet"
        className="champ__saisie"
        value={objet}
        onChange={(e) => setObjet(e.target.value)}
      />
      <label className="champ__libelle" htmlFor="refus-message">
        {lr.refusMessage}
      </label>
      <textarea
        id="refus-message"
        className="champ__saisie"
        rows={11}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />
      <div className="dialogue__actions">
        <Bouton variante="bleu" onClick={onConfirmer}>
          {lr.confirmerRefus}
        </Bouton>
        <Bouton variante="tertiaire" onClick={onFermer}>
          {lr.annuler}
        </Bouton>
      </div>
    </Dialogue>
  );
}

function Comparaison({
  ids,
  poste,
  onFermer,
}: {
  ids: string[];
  poste: PosteClient;
  onFermer: () => void;
}) {
  const { donnees } = useDonnees();
  const d = donnees!;
  return (
    <Dialogue titre={lr.comparaisonTitre} onFermer={onFermer} libelleFermer={lr.fermer}>
      <div
        className="comparaison"
        style={{ gridTemplateColumns: `repeat(${ids.length}, minmax(0, 1fr))` }}
      >
        {ids.map((id) => {
          const p = d.personnes.find((x) => x.id === id)!;
          const r = resultatsDe(d, id);
          const a = adequationPersonne(d, poste, id);
          const acc = (t: string) => accorder(t, { prenom: p.prenom, genre: genreAccord(p) });
          return (
            <div key={id} className="comparaison__colonne">
              <h3>{nomComplet(p)}</h3>
              <p className="comparaison__global">
                <PastilleAdequation global={a.global} bande={a.bande} incomplet={a.incomplet} />
              </p>
              <dl>
                <dt>{lr.parties[0]}</dt>
                <dd>{pourcent(a.personnalite?.fit)}</dd>
                <dt>{lr.parties[1]}</dt>
                <dd>{pourcent(a.motivations?.fit)}</dd>
                <dt>{lr.parties[2]}</dt>
                <dd>
                  {a.raisonnement
                    ? `${pourcent(a.raisonnement.fit)} · ${a.raisonnement.note}/10`
                    : '–'}
                </dd>
                <dt>{lr.style}</dt>
                <dd>{r.personnalite ? acc(STYLES[r.personnalite.style.index]!.n) : '–'}</dd>
                <dt>{lr.moteurs}</dt>
                <dd>
                  {r.motivations
                    ? r.motivations.ordre
                        .slice(0, 3)
                        .map((x) => LEVIERS.find((l) => l.id === x)!.n)
                        .join(', ')
                    : '–'}
                </dd>
                <dt>{lr.traitsCles}</dt>
                <dd>
                  {a.personnalite
                    ? a.personnalite.cles
                        .map((k) => `${TRAITS.find((t) => t.id === k.id)!.n} ${k.score}`)
                        .join(' · ')
                    : '–'}
                </dd>
                <dt>{lr.vigilance}</dt>
                <dd>
                  {r.personnalite ? (
                    <ul>
                      {pointsDeVigilance(r.personnalite)
                        .slice(0, 3)
                        .map((v) => (
                          <li key={v}>{acc(v)}</li>
                        ))}
                    </ul>
                  ) : (
                    '–'
                  )}
                </dd>
              </dl>
            </div>
          );
        })}
      </div>
    </Dialogue>
  );
}
