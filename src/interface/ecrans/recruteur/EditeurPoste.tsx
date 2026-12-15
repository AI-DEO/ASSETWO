import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { libelles } from '../../../config/libelles';
import { lr } from '../../../config/libelles-recruteur';
import {
  criteresDiscriminatoires,
  FAMILLES_LEVIERS,
  FAMILLES_TRAITS,
  LEVIERS,
  POSTES_TYPES,
  posteDepuisAnnonce,
  TRAITS,
  type Poste,
} from '../../../domaine';
import { COLONNES_PAR_DEFAUT, type PosteClient } from '../../../donnees/modele';
import { nouvelIdentifiant } from '../../../donnees/identifiants';
import { Bouton, LienBouton } from '../../composants/Bouton';
import { Champ } from '../../composants/Champ';
import { EnTeteBleu } from '../../composants/EnTeteBleu';
import { useDonnees } from '../../contexte/ContexteDonnees';
import { CLIENT_DEMO } from './commun';

type Depart = 'type' | 'annonce' | 'vierge';
const VIERGE: Poste = { n: '', d: '', p: {}, m: [], r: 5 };
const copie = (p: Poste): Poste => ({ ...p, p: { ...p.p }, m: [...p.m] });

/** Création (type, annonce, vierge) ou modification d'un modèle de poste (docs/07 § 1). */
export function EditeurPoste() {
  const { posteId } = useParams();
  const { donnees } = useDonnees();
  if (!donnees) return <p>{libelles.chargement}</p>;
  const existant = posteId ? donnees.postes.find((p) => p.id === posteId) : undefined;
  if (posteId && !existant) return <Navigate to="/recruteur" replace />;
  return <Formulaire key={posteId ?? 'nouveau'} existant={existant} />;
}

function Formulaire({ existant }: { existant?: PosteClient }) {
  const { donnees, role, store } = useDonnees();
  const naviguer = useNavigate();
  const [depart, setDepart] = useState<Depart>('type');
  const [poste, setPoste] = useState<Poste>(existant ? copie(existant) : copie(POSTES_TYPES[0]!));
  const [clientId, setClientId] = useState(
    existant?.clientId ?? (role === 'client' ? CLIENT_DEMO : donnees!.clients[0]!.id),
  );
  const [annonce, setAnnonce] = useState('');
  const [analyse, setAnalyse] = useState(false);
  const [erreurs, setErreurs] = useState<string[]>([]);
  const alertes = criteresDiscriminatoires(`${poste.n}\n${poste.d}\n${annonce}`);
  const nbTraits = Object.keys(poste.p).length;

  const changerDepart = (d: Depart) => {
    setDepart(d);
    setAnalyse(false);
    if (d === 'vierge') setPoste(copie(VIERGE));
    if (d === 'type') setPoste(copie(POSTES_TYPES[0]!));
    if (d === 'annonce') setPoste({ ...copie(VIERGE), n: poste.n });
  };
  const sens = (id: string, s: string) =>
    setPoste((p) => {
      const q = { ...p.p };
      if (s) q[id] = s as 'h' | 'b';
      else delete q[id];
      return { ...p, p: q };
    });
  const basculerLevier = (id: string) =>
    setPoste((p) => ({
      ...p,
      m: p.m.includes(id) ? p.m.filter((x) => x !== id) : p.m.length < 5 ? [...p.m, id] : p.m,
    }));

  const enregistrer = async () => {
    const e: string[] = [];
    if (!poste.n.trim()) e.push(lr.erreurIntitule);
    if (nbTraits < 3) e.push(lr.erreurTraits);
    if (poste.m.length !== 5) e.push(lr.erreurLeviers);
    setErreurs(e);
    if (e.length) return;
    if (existant) {
      await store.enregistrerPoste({ ...existant, ...poste, clientId });
      void naviguer('/recruteur');
      return;
    }
    const id = nouvelIdentifiant('po');
    await store.enregistrerPoste({
      ...poste,
      id,
      clientId,
      source: depart === 'type' ? 'type' : depart === 'annonce' ? 'annonce' : 'manuel',
    });
    const campagneId = nouvelIdentifiant('ca');
    await store.enregistrerCampagne({
      id: campagneId,
      posteId: id,
      nom: lr.nouvelleCampagne(poste.n.trim()),
      colonnes: [...COLONNES_PAR_DEFAUT],
      candidats: [],
      creeLe: new Date().toISOString(),
    });
    void naviguer(`/recruteur/campagnes/${campagneId}`);
  };

  return (
    <>
      <EnTeteBleu />
      <form
        className="recruteur editeur-poste"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void enregistrer();
        }}
      >
        <h1>{existant ? lr.editeurTitreModif : lr.editeurTitreNouveau}</h1>

        {!existant && (
          <fieldset className="choix-depart">
            <legend>{lr.depart}</legend>
            {(['type', 'annonce', 'vierge'] as const).map((d) => (
              <label key={d} className={`choix-genre__option${depart === d ? ' est-choisi' : ''}`}>
                <input
                  type="radio"
                  name="depart"
                  checked={depart === d}
                  onChange={() => changerDepart(d)}
                />
                {lr.departs[d]}
              </label>
            ))}
          </fieldset>
        )}

        {!existant && depart === 'type' && (
          <div className="champ">
            <label className="champ__libelle" htmlFor="poste-type">
              {lr.posteType}
            </label>
            <select
              id="poste-type"
              className="champ__saisie"
              value={POSTES_TYPES.findIndex((p) => p.n === poste.n)}
              onChange={(e) => setPoste(copie(POSTES_TYPES[Number(e.target.value)]!))}
            >
              {POSTES_TYPES.map((p, i) => (
                <option key={p.n} value={i}>
                  {p.n}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="editeur-poste__ligne">
          <Champ
            libelle={lr.intitule}
            value={poste.n}
            onChange={(e) => setPoste({ ...poste, n: e.target.value })}
            required
          />
          <div className="champ">
            <label className="champ__libelle" htmlFor="poste-client">
              {lr.client}
            </label>
            <select
              id="poste-client"
              className="champ__saisie"
              value={clientId}
              disabled={role === 'client'}
              onChange={(e) => setClientId(e.target.value)}
            >
              {donnees!.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nom}
                </option>
              ))}
            </select>
          </div>
        </div>
        <Champ
          libelle={lr.description}
          value={poste.d}
          onChange={(e) => setPoste({ ...poste, d: e.target.value })}
        />

        {!existant && depart === 'annonce' && (
          <div className="champ">
            <label className="champ__libelle" htmlFor="annonce">
              {lr.annonce}
            </label>
            <textarea
              id="annonce"
              className="champ__saisie editeur-poste__annonce"
              rows={8}
              value={annonce}
              aria-describedby="annonce-aide"
              onChange={(e) => setAnnonce(e.target.value)}
            />
            <p id="annonce-aide" className="champ__aide">
              {lr.annonceAide}
            </p>
            <Bouton
              type="button"
              variante="bleu"
              onClick={() => {
                const s = posteDepuisAnnonce(poste.n, annonce);
                setPoste({ ...s, n: poste.n || s.n, d: poste.d || s.d });
                setAnalyse(true);
              }}
            >
              {lr.analyser}
            </Bouton>
            {analyse && <p role="status">{lr.analyseFaite}</p>}
          </div>
        )}

        {alertes.length > 0 && (
          <div className="alerte-discrimination" role="alert">
            <h2>⚠ {lr.alerteTitre}</h2>
            <p>{lr.alerteListe(alertes)}</p>
            <p>{lr.alerteTexte}</p>
          </div>
        )}

        <fieldset className="editeur-poste__bloc">
          <legend>{lr.traitsTitre}</legend>
          <p className="champ__aide">{lr.traitsAide}</p>
          <div className="editeur-poste__familles">
            {FAMILLES_TRAITS.map((f, fi) => (
              <div key={f.n}>
                <h3>{f.n}</h3>
                {TRAITS.filter((t) => t.f === fi).map((t) => (
                  <div key={t.id} className="sens-trait" role="radiogroup" aria-label={t.n}>
                    <span className="sens-trait__nom">{t.n}</span>
                    {(['h', 'b', ''] as const).map((s) => (
                      <label
                        key={s}
                        className={`sens-trait__choix${(poste.p[t.id] ?? '') === s ? ' est-choisi' : ''}`}
                      >
                        <input
                          type="radio"
                          name={`sens-${t.id}`}
                          checked={(poste.p[t.id] ?? '') === s}
                          onChange={() => sens(t.id, s)}
                        />
                        {lr.sens[s]}
                      </label>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="editeur-poste__bloc">
          <legend>{lr.leviersTitre}</legend>
          <p className="champ__aide" aria-live="polite">
            {lr.leviersAide(poste.m.length)}
          </p>
          <div className="editeur-poste__familles">
            {FAMILLES_LEVIERS.map((f, fi) => (
              <div key={f.n}>
                <h3>{f.n.replace('{il}', 'il')}</h3>
                {LEVIERS.filter((l) => l.f === fi).map((l) => (
                  <label
                    key={l.id}
                    className={`case-levier${poste.m.includes(l.id) ? ' est-choisi' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={poste.m.includes(l.id)}
                      disabled={!poste.m.includes(l.id) && poste.m.length >= 5}
                      onChange={() => basculerLevier(l.id)}
                    />
                    <span>
                      <b>{l.n}</b> <small>{l.d}</small>
                    </span>
                  </label>
                ))}
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="editeur-poste__bloc">
          <legend>{lr.raisonnementTitre}</legend>
          <input
            type="range"
            min={1}
            max={10}
            value={poste.r}
            aria-label={lr.raisonnementTitre}
            aria-valuetext={lr.raisonnementAide(poste.r)}
            onChange={(e) => setPoste({ ...poste, r: Number(e.target.value) })}
          />
          <p className="champ__aide">{lr.raisonnementAide(poste.r)}</p>
        </fieldset>

        {erreurs.length > 0 && (
          <ul className="editeur-poste__erreurs" role="alert">
            {erreurs.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
        <div className="editeur-poste__actions">
          <Bouton type="submit" variante="vert" large>
            {lr.enregistrer}
          </Bouton>
          <LienBouton vers="/recruteur" variante="tertiaire">
            {lr.annuler}
          </LienBouton>
        </div>
      </form>
    </>
  );
}
