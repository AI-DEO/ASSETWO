import { useState, type ReactNode } from 'react';
import { Navigate } from 'react-router';
import espaceJson from '../../../../data/espace-candidat.json';
import { libelles } from '../../../config/libelles';
import { lc } from '../../../config/libelles-candidat';
import {
  accorder,
  ACTIVITES,
  CULTURE,
  FAMILLES_LEVIERS,
  FAMILLES_TRAITS,
  LEVIERS,
  LIGNES_TALENTS,
  managementAdopte,
  moyenne,
  NIVEAUX_TALENTS,
  NORMES,
  POLES,
  STYLES,
  STYLES_MANAGEMENT,
  TAGS_CULTURE,
  talentsCroises,
  TEXTES_NIVEAUX_TALENTS,
  TEXTES_RAISONNEMENT,
  THEMES,
  TRAITS,
  type ResultatMotivations,
  type ResultatPersonnalite,
  type ResultatRaisonnement,
  type TalentCroise,
} from '../../../domaine';
import type { Personne } from '../../../donnees/modele';
import { genreAccord, nomComplet, resultatsDe } from '../../../donnees/profils';
import { LienBouton } from '../../composants/Bouton';
import { EnTeteBleu } from '../../composants/EnTeteBleu';
import { Anneau } from '../../composants/graphiques/Anneau';
import { GrilleCroisee } from '../../composants/graphiques/GrilleCroisee';
import { BarrePct, Jauge } from '../../composants/graphiques/Jauge';
import {
  COULEURS_FAMILLES,
  COULEURS_NIVEAUX,
  COULEURS_ZONES,
  TAILLES_NIVEAUX,
} from '../../composants/graphiques/palette';
import { RoueStyles } from '../../composants/graphiques/RoueStyles';
import { useDonnees } from '../../contexte/ContexteDonnees';
import { RAPPORTS } from '../rapports/EcranRapport';
import { ID_CANDIDAT } from './etat';

const E = lc.espace;
const TEXTES = espaceJson;
const ZONES = [
  'Forces motrices',
  'Ressources mobilisables',
  'Leviers de progression',
  'Zones de vigilance',
];
const nomLevier = (id: string) => LEVIERS.find((l) => l.id === id)!;
const nomTrait = (id: string) => TRAITS.find((t) => t.id === id)!;
const fr = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',');

function allerA(id: string) {
  const el = document.getElementById(id);
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  el?.focus({ preventScroll: true });
}

/** Grand titre de section (« PROFIL », « MOTEURS », « LOGIQUE ») sur aplat de couleur. */
function GrandTitre({
  id,
  children,
  ton,
}: {
  id: string;
  children: ReactNode;
  ton: 'bleu' | 'vert' | 'bleu-clair';
}) {
  return (
    <h2 id={id} tabIndex={-1} className={`grand-titre grand-titre--${ton}`}>
      {children}
    </h2>
  );
}

export function EspaceCandidat() {
  const { donnees } = useDonnees();
  if (!donnees) return <p>{libelles.chargement}</p>;
  const moi = donnees.personnes.find((p) => p.id === ID_CANDIDAT);
  if (!moi) return <Navigate to="/candidat/identite" replace />;
  const r = resultatsDe(donnees, ID_CANDIDAT);
  return <ProfilCroise personne={moi} p={r.personnalite} m={r.motivations} b={r.raisonnement} />;
}

/** Page de synthèse du profil (réutilisable : la personne est désignée par « vous »). */
export function ProfilCroise({
  personne,
  p,
  m,
  b,
}: {
  personne: Personne;
  p?: ResultatPersonnalite;
  m?: ResultatMotivations;
  b?: ResultatRaisonnement;
}) {
  const nb = [p, m, b].filter(Boolean).length;
  const genre = genreAccord(personne);
  const acc = (t: string) => accorder(t, { prenom: personne.prenom, genre });
  const initiales = nomComplet(personne)
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <EnTeteBleu />
      <div className="espace">
        <header className="espace__bandeau">
          <span className="espace__avatar" aria-hidden="true">
            {initiales}
          </span>
          <div>
            <h1>{nomComplet(personne)}</h1>
            <p>
              {E.titre} · {E.evaluations(nb)}
            </p>
          </div>
          <div className="espace__actions">
            <a
              href="#mes-rapports"
              className="bouton bouton--vert"
              onClick={(e) => {
                e.preventDefault();
                allerA('mes-rapports');
              }}
            >
              {libelles.rapports.mesRapports}
            </a>
            <LienBouton vers="/candidat/tests" variante="contour-clair">
              {lc.retourTableau}
            </LienBouton>
          </div>
        </header>

        {!p ? (
          <p className="espace__vide">{E.pasDePersonnalite}</p>
        ) : (
          <Contenu p={p} m={m} b={b} acc={acc} />
        )}
        <MesRapports faits={{ personnalite: !!p, motivations: !!m, raisonnement: !!b }} />
        <p className="espace__usage">{TEXTES.usage}</p>
      </div>
    </>
  );
}

function Contenu({
  p,
  m,
  b,
  acc,
}: {
  p: ResultatPersonnalite;
  m?: ResultatMotivations;
  b?: ResultatRaisonnement;
  acc: (t: string) => string;
}) {
  const style = STYLES[p.style.index]!;
  const talents = talentsCroises(p.scores, m?.scores);
  const famillesM = m
    ? FAMILLES_LEVIERS.map((_, fi) =>
        moyenne(LEVIERS.filter((l) => l.f === fi).map((l) => m.scores[l.id]!)),
      )
    : [];
  const anneaux: { id: string; titre: readonly string[]; anneau: ReactNode; ok: boolean }[] = [
    {
      id: 'profil',
      titre: E.anneaux.personnalite,
      ok: true,
      anneau: (
        <Anneau
          valeurs={p.familles}
          couleurs={COULEURS_FAMILLES}
          centre={acc(style.n)}
          sousTitre={E.style}
          libelle={`${E.style} : ${acc(style.n)}. Familles : ${FAMILLES_TRAITS.map((f, i) => `${f.n} ${fr(p.familles[i]!)}`).join(', ')}`}
        />
      ),
    },
    {
      id: 'moteurs',
      titre: E.anneaux.motivations,
      ok: !!m,
      anneau: m ? (
        <Anneau
          valeurs={famillesM}
          couleurs={COULEURS_FAMILLES}
          centre={nomLevier(m.ordre[0]!).n}
          sousTitre={E.moteurUn}
          libelle={`${E.moteurUn} : ${nomLevier(m.ordre[0]!).n}`}
        />
      ) : (
        <Anneau
          valeurs={[1]}
          couleurs={['#E3E6E8']}
          centre={E.aFaire}
          sousTitre=""
          libelle={`${E.anneaux.motivations[0]} : ${E.aFaire}`}
        />
      ),
    },
    {
      id: 'logique',
      titre: E.anneaux.raisonnement,
      ok: !!b,
      anneau: b ? (
        <Anneau
          valeurs={[b.note, 10 - b.note]}
          couleurs={['#96BF0D', '#E3E6E8']}
          centre={`${b.note} / 10`}
          sousTitre={E.potentiel}
          libelle={`${E.potentiel} : ${b.note} sur 10`}
        />
      ) : (
        <Anneau
          valeurs={[1]}
          couleurs={['#E3E6E8']}
          centre={E.aFaire}
          sousTitre=""
          libelle={`${E.anneaux.raisonnement[0]} : ${E.aFaire}`}
        />
      ),
    },
  ];

  return (
    <>
      <section className="carte-espace" aria-labelledby="titre-synthese">
        <h2 id="titre-synthese" className="carte-espace__titre">
          {E.synthese}
        </h2>
        <p className="carte-espace__aide">{E.syntheseAide}</p>
        <div className="espace__anneaux">
          {anneaux.map((a) => (
            <button
              key={a.id}
              type="button"
              className="espace__anneau"
              onClick={() => (a.ok ? allerA(a.id) : undefined)}
              disabled={!a.ok}
            >
              {a.anneau}
              <span className="espace__anneau-titre">{a.titre[0]}</span>
              <small>{a.titre[1]}</small>
            </button>
          ))}
        </div>
        {(!m || !b) && (
          <p>
            {E.testsAFinir}{' '}
            <LienBouton vers="/candidat/tests" variante="tertiaire">
              {lc.retourTableau}
            </LienBouton>
          </p>
        )}
      </section>

      <GrandTitre id="profil" ton="bleu">
        {E.sectionProfil}
      </GrandTitre>
      <section className="carte-espace carte-espace--style" aria-label={E.style}>
        <RoueStyles index={p.style.index} />
        <div>
          <p className="surtitre">{E.style}</p>
          <h3 className="carte-espace__titre">{acc(style.n)}</h3>
          <ul className="etiquettes">
            {style.k.map((k) => (
              <li key={k}>{acc(k)}</li>
            ))}
          </ul>
          <p>{TEXTES.styles[p.style.index]}</p>
        </div>
      </section>

      <Comportements talents={talents} avecMotivations={!!m} />

      <section className="carte-espace" aria-labelledby="titre-forts">
        <h3 id="titre-forts" className="carte-espace__titre">
          {E.pointsForts}
        </h3>
        <p className="carte-espace__aide">{E.pointsFortsAide}</p>
        <div className="colonnes-3">
          {THEMES.map((th) => {
            const ids = [...th.ids].sort((x, y) => p.scores[y]! - p.scores[x]!).slice(0, 3);
            return (
              <div key={th.n} className="theme">
                <h4>{th.n}</h4>
                <ul>
                  {ids.map((id) => (
                    <li key={id}>{nomTrait(id).tal}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <h4 className="sous-titre">{E.motsCles}</h4>
        <ul className="etiquettes">
          {[...TRAITS]
            .sort((x, y) => p.scores[y.id]! - p.scores[x.id]!)
            .slice(0, 6)
            .map((t) => (
              <li key={t.id}>{t.n}</li>
            ))}
        </ul>
        <h4 className="sous-titre">{E.pistes}</h4>
        <ul className="pistes">
          {[...TRAITS]
            .sort((x, y) => p.scores[x.id]! - p.scores[y.id]!)
            .slice(0, 3)
            .map((t) => (
              <li key={t.id}>
                <strong>{t.n}</strong> {t.vl}
              </li>
            ))}
        </ul>
      </section>

      {m && <Moteurs p={p} m={m} />}
      {b && <Logique b={b} />}
    </>
  );
}

function Comportements({
  talents,
  avecMotivations,
}: {
  talents: TalentCroise[];
  avecMotivations: boolean;
}) {
  const [vue, setVue] = useState<'bulles' | 'grille'>(avecMotivations ? 'grille' : 'bulles');
  const [selection, setSelection] = useState<string[] | null>(null);
  const choisis = talents.filter((t) => selection?.includes(t.nom));
  return (
    <section className="carte-espace" aria-labelledby="titre-comportements">
      <div className="carte-espace__entete">
        <h3 id="titre-comportements" className="carte-espace__titre">
          {E.comportements}
        </h3>
        {avecMotivations && (
          <div className="bascule" role="group" aria-label={E.comportements}>
            <button type="button" aria-pressed={vue === 'bulles'} onClick={() => setVue('bulles')}>
              {E.vueBulles}
            </button>
            <button type="button" aria-pressed={vue === 'grille'} onClick={() => setVue('grille')}>
              {E.vueGrille}
            </button>
          </div>
        )}
      </div>
      <p className="carte-espace__aide">{vue === 'bulles' ? E.aideBulles : E.aideGrille}</p>

      {vue === 'bulles' ? (
        <>
          <ul className="legende-niveaux">
            {NIVEAUX_TALENTS.map(([n], i) => (
              <li key={n}>
                <span
                  className="pastille-niveau-couleur"
                  style={{ background: COULEURS_NIVEAUX[i] }}
                  aria-hidden="true"
                />
                <strong>{n}</strong> <small>{TEXTES_NIVEAUX_TALENTS[i]}</small>
              </li>
            ))}
          </ul>
          <div className="bulles">
            {LIGNES_TALENTS.map((ligne, li) => (
              <div key={ligne} className="bulles__ligne">
                <p className="bulles__nom-ligne">{ligne}</p>
                {talents
                  .filter((t) => t.ligne === li)
                  .map((t) => (
                    <button
                      key={t.nom}
                      type="button"
                      className={`bulle${selection?.[0] === t.nom ? ' est-choisie' : ''}`}
                      aria-pressed={selection?.[0] === t.nom}
                      aria-label={`${t.nom} : ${NIVEAUX_TALENTS[t.niveau]![0]}`}
                      onClick={() => setSelection([t.nom])}
                    >
                      <span className="bulle__cercle" aria-hidden="true">
                        <span
                          style={{
                            transform: `scale(${TAILLES_NIVEAUX[t.niveau]})`,
                            background: COULEURS_NIVEAUX[t.niveau],
                          }}
                        />
                      </span>
                      <span>{t.nom}</span>
                    </button>
                  ))}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="grille-zone">
          <div className="grille-zone__axe-y" aria-hidden="true">
            <span>{E.axeAisance[0]}</span>
            <span>{E.axeAisance[1]}</span>
          </div>
          <div>
            <GrilleCroisee
              talents={talents}
              selection={selection}
              onSelection={setSelection}
              libelle={E.aideGrille}
            />
            <div className="grille-zone__axe-x" aria-hidden="true">
              <span>{E.axeEnvie[0]}</span>
              <span>{E.axeEnvie[1]}</span>
            </div>
          </div>
        </div>
      )}

      <div className="detail-talent" aria-live="polite">
        {choisis.length === 0 ? (
          <p className="carte-espace__aide">{E.detailVide}</p>
        ) : (
          choisis.map((t) => (
            <div key={t.nom}>
              <h4>{t.nom}</h4>
              <p>
                <strong>{NIVEAUX_TALENTS[t.niveau]![0]}</strong> · {E.aisance} {fr(t.aisance)} / 10
                {avecMotivations && ` · ${E.envie} ${fr(t.envie)} / 10`}
              </p>
              {avecMotivations && (
                <p>
                  <strong style={{ color: COULEURS_ZONES[t.zone] }}>{ZONES[t.zone]}</strong> :{' '}
                  {TEXTES.zones[t.zone]}
                </p>
              )}
            </div>
          ))
        )}
      </div>

      {vue === 'grille' && (
        <>
          <h4 className="sous-titre">{E.lectureZones}</h4>
          <div className="zones">
            {ZONES.map((z, i) => {
              const liste = talents.filter((t) => t.zone === i);
              return (
                <div key={z} className="zone" style={{ borderColor: COULEURS_ZONES[i] }}>
                  <h5 style={{ color: COULEURS_ZONES[i] }}>{z}</h5>
                  <p>{TEXTES.zones[i]}</p>
                  <p className="zone__liste">
                    {liste.length ? liste.map((t) => t.nom).join(' · ') : E.aucunDansZone}
                  </p>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

function Moteurs({ p, m }: { p: ResultatPersonnalite; m: ResultatMotivations }) {
  const haut = m.ordre.slice(0, 3).map(nomLevier);
  const bas = m.ordre.slice(-3).reverse().map(nomLevier);
  const energie = m.curseur < 40 ? 0 : m.curseur > 60 ? 2 : 1;
  const activites = ACTIVITES.map((a, i) => ({ ...a, v: m.activites.pct[i]! }))
    .sort((x, y) => y.v - x.v)
    .slice(0, 3);
  const culture = CULTURE.map((c, i) => ({ ...c, v: m.culture[i]! })).sort((x, y) => y.v - x.v);
  const adopte = managementAdopte(p.scores);
  const mgA = STYLES_MANAGEMENT.map((s, i) => ({ ...s, v: adopte[i]! })).sort((x, y) => y.v - x.v);
  const mgR = STYLES_MANAGEMENT.map((s, i) => ({ ...s, v: m.management.pct[i]! })).sort(
    (x, y) => y.v - x.v,
  );
  return (
    <>
      <GrandTitre id="moteurs" ton="vert">
        {E.sectionMoteurs}
      </GrandTitre>
      <section className="carte-espace colonnes-2" aria-label={E.sectionMoteurs}>
        {[
          [E.motivePlus, haut, 'plus'],
          [E.motiveMoins, bas, 'moins'],
        ].map(([titre, liste, cle]) => (
          <div key={cle as string}>
            <h3 className="carte-espace__titre">{titre as string}</h3>
            <ul className={`moteurs moteurs--${cle as string}`}>
              {(liste as typeof haut).map((l) => (
                <li key={l.id}>
                  <strong>{l.n}</strong>
                  <span>{l.d}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <section className="carte-espace" aria-labelledby="titre-energie">
        <h3 id="titre-energie" className="carte-espace__titre">
          {E.energie}
        </h3>
        <Jauge valeur={m.curseur} gauche={E.stabilite} droite={E.mouvement} />
        <p>{TEXTES.energie[energie]}</p>
        <h4 className="sous-titre">{E.activites}</h4>
        <div className="colonnes-3">
          {activites.map((a) => (
            <div key={a.n} className="activite">
              <span className="surtitre">{POLES[a.p]!.n}</span>
              <span className="activite__pct">{a.v} %</span>
              <h5>{a.n}</h5>
              <p>{a.d}</p>
            </div>
          ))}
        </div>
        <h4 className="sous-titre">{E.environnement}</h4>
        <ul className="etiquettes etiquettes--vert">
          {culture
            .slice(0, 3)
            .flatMap((c) => TAGS_CULTURE[c.n] ?? [])
            .map((t) => (
              <li key={t}>{t}</li>
            ))}
        </ul>
      </section>
      <section className="carte-espace" aria-labelledby="titre-management">
        <h3 id="titre-management" className="carte-espace__titre">
          {E.management}
        </h3>
        <p className="carte-espace__aide">{E.managementAide}</p>
        <div className="colonnes-2">
          {[
            [E.adopte, mgA],
            [E.attendu, mgR],
          ].map(([t, liste]) => (
            <div key={t as string}>
              <p className="surtitre">{t as string}</p>
              <h4 className="management__nom">{(liste as typeof mgA)[0]!.n}</h4>
              {(liste as typeof mgA).slice(0, 2).map((s, i) => (
                <BarrePct
                  key={s.n}
                  libelle={s.n}
                  valeur={s.v}
                  detail={s.d}
                  couleur={i ? '#6FA8DC' : '#005CA2'}
                />
              ))}
            </div>
          ))}
        </div>
      </section>
      <section className="carte-espace" aria-labelledby="titre-culture">
        <h3 id="titre-culture" className="carte-espace__titre">
          {E.culture}
        </h3>
        {culture.map((c, i) => (
          <div key={c.n} className="barre-pct">
            <div className="barre-pct__tete">
              <span>{c.n}</span>
              <span className="barre-pct__etat">
                {i < 2 ? E.privilegiee : i > 3 ? E.secondaire : E.compatible}
              </span>
            </div>
            <div className="barre-pct__piste" aria-hidden="true">
              <span
                style={{
                  width: `${c.v * 10}%`,
                  background: i < 2 ? '#96BF0D' : i > 3 ? '#D5DADD' : '#6FA8DC',
                }}
              />
            </div>
          </div>
        ))}
      </section>
    </>
  );
}

function Logique({ b }: { b: ResultatRaisonnement }) {
  const rep = NORMES.raisonnement.repartitionNotes;
  const taches = TEXTES.taches[b.note >= 8 ? 2 : b.note >= 4 ? 1 : 0]!;
  return (
    <>
      <GrandTitre id="logique" ton="bleu-clair">
        {E.sectionLogique}
      </GrandTitre>
      <section className="carte-espace" aria-labelledby="titre-logique">
        <h3 id="titre-logique" className="carte-espace__titre">
          {E.raisonnementTitre}
        </h3>
        <p className="carte-espace__aide">{E.raisonnementAide(b.note)}</p>
        <div className="histogramme" role="img" aria-label={E.histogramme(b.note)}>
          {rep.map((v, i) => (
            <span
              key={i}
              className={i + 1 === b.note ? 'est-vous' : ''}
              style={{ height: `${v * 4.5}%` }}
            >
              <small>{i + 1}</small>
            </span>
          ))}
        </div>
        <div className="colonnes-3">
          <div className="carte-logique">
            <p className="surtitre">{E.taches}</p>
            <h4>{taches[0]}</h4>
            <p>{taches[1]}</p>
          </div>
          <div className="carte-logique">
            <p className="surtitre">{E.decision}</p>
            <h4>{TEXTES_RAISONNEMENT.approche.n[b.approche]}</h4>
            <p>{TEXTES.decision[b.approche]}</p>
          </div>
          <div className="carte-logique">
            <p className="surtitre">{E.apprentissage}</p>
            <h4>{TEXTES_RAISONNEMENT.apprentissage.n[b.apprentissage]}</h4>
            <p>{TEXTES.apprentissage[b.apprentissage]}</p>
          </div>
        </div>
      </section>
    </>
  );
}

/** Onglet « Mes rapports » : les 4 rapports individuels, en version candidat. */
function MesRapports({
  faits,
}: {
  faits: Record<'personnalite' | 'motivations' | 'raisonnement', boolean>;
}) {
  return (
    <section className="carte-espace" aria-labelledby="mes-rapports">
      <h2 id="mes-rapports" tabIndex={-1} className="carte-espace__titre">
        {libelles.rapports.mesRapports}
      </h2>
      <p className="carte-espace__aide">{libelles.rapports.mesRapportsAide}</p>
      <ul className="liste-rapports">
        {RAPPORTS.map((r) => (
          <li key={r.id}>
            <span className="liste-rapports__icone" aria-hidden="true">
              A4
            </span>
            <span className="liste-rapports__titre">{r.titre}</span>
            {faits[r.test] ? (
              <LienBouton
                vers={`/rapports/${r.id}/${ID_CANDIDAT}?version=candidat`}
                variante="bleu"
              >
                {libelles.rapports.ouvrir}
                <span className="visuellement-cache"> : {r.titre}</span>
              </LienBouton>
            ) : (
              <span className="liste-rapports__attente">{libelles.rapports.nonDisponible}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
