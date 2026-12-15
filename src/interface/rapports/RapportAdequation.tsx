import cadre from '../../../data/rapports/cadre.json';
import {
  fichesEntretien,
  LEVIERS,
  lectureAdequation,
  LIBELLES_BANDES,
  niveauLecture,
  niveauTrait,
  NORMES,
  SEUILS_LECTURE,
  THEMES,
  TRAITS,
  type FicheEntretien,
  type LectureAdequation,
  type ResultatAdequation,
  type TraitId,
} from '../../domaine';
import type { PosteClient } from '../../donnees/modele';
import { Anneau } from '../composants/graphiques/Anneau';
import {
  BarreRapport,
  Couverture,
  ListeRapport,
  Matrice,
  Page,
  PageIntroduction,
  PageMethode,
  useRapport,
} from './Gabarit';
import { HistogrammeNotes, Radar } from './graphiques';

const T = cadre.adequation;
const E = cadre.entretien;
const pct = (v: number) => `${Math.round(v * 100)} %`;
const trait = (id: TraitId) => TRAITS.find((t) => t.id === id)!;
const nomLevier = (id: string) => LEVIERS.find((l) => l.id === id)!.n;
/** Couleurs de lecture : forte (vert), intermédiaire (bleu), à approfondir (orange). */
const COULEURS_LECTURE = ['#96BF0D', '#005CA2', '#F16E00'];
const COULEUR_OK = '#96BF0D';
const COULEUR_EXPLORER = '#F16E00';
const COULEUR_SECONDAIRE = '#FFFFFF';
/** Affichage des matrices : haut-gauche = y seul (2), haut-droite = les deux (0), bas-gauche = aucun (3), bas-droite = x seul (1). */
const ORDRE = [2, 0, 3, 1];

export interface DonneesAdequation {
  poste: PosteClient;
  a: ResultatAdequation;
  /** Scores de personnalité (pour les matrices du guide d'entretien), ou null si le test manque. */
  scores: Readonly<Record<TraitId, number>> | null;
}

function AnneauAdequation({
  fit,
  titre,
  grand,
}: {
  fit: number | null | undefined;
  titre: string;
  grand?: boolean;
}) {
  const v = fit ?? null;
  return (
    <div className={`r-anneau${grand ? ' r-anneau--grand' : ''}`}>
      <Anneau
        valeurs={v === null ? [1] : [v, 1 - v]}
        couleurs={v === null ? ['#E3E6E8'] : [COULEURS_LECTURE[niveauLecture(v)]!, '#E3E6E8']}
        centre={v === null ? '–' : pct(v)}
        sousTitre=""
        libelle={`${titre} : ${v === null ? T.testManquant : pct(v)}`}
      />
      <span>{titre}</span>
    </div>
  );
}

/** Rapport 5 — Adéquation à un poste (docs/06, docs/07). Version consultant / recruteur uniquement. */
export function RapportAdequation({ poste, a, scores }: DonneesAdequation) {
  const { acc } = useRapport();
  const l = lectureAdequation(poste, a);
  const fiches = scores ? fichesEntretien(a, scores) : [];
  const cles = a.personnalite?.cles ?? [];
  const cle = (id: TraitId) => cles.find((k) => k.id === id);

  const listeTraits = (xs: { id: TraitId }[]) =>
    xs
      .slice(0, 3)
      .map((k) => trait(k.id).n.toLowerCase())
      .join(', ');
  const lead = [
    a.bande
      ? T.lead.bande
          .replace('{bande}', LIBELLES_BANDES[a.bande].toLowerCase())
          .replace('{poste}', poste.n.toLowerCase())
      : '',
    l.atouts.length ? T.lead.atouts.replace('{liste}', listeTraits(l.atouts)) : '',
    l.aExplorer.length
      ? T.lead.explorer.replace('{liste}', listeTraits(l.aExplorer))
      : a.personnalite
        ? T.lead.aucunEcart
        : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <Couverture titre={poste.n} sousTitre={T.sousTitre} />
      <PageIntroduction paragraphes={T.intro} sommaire={T.sommaire} />

      <Page partie={1} titre={T.pages.synthese[0]!} sousTitre={T.pages.synthese[1]}>
        <p className="r-poste">
          <b>{poste.n}</b> · {poste.d}
        </p>
        <div className="r-synthese-adequation">
          <AnneauAdequation
            fit={a.global}
            titre={a.bande ? LIBELLES_BANDES[a.bande] : T.testManquant}
            grand
          />
          <div className="r-anneaux">
            <AnneauAdequation fit={a.personnalite?.fit} titre="Personnalité" />
            <AnneauAdequation fit={a.motivations?.fit} titre="Motivations" />
            <AnneauAdequation fit={a.raisonnement?.fit} titre="Raisonnement" />
          </div>
        </div>
        <p className="rapport-chapeau">{acc(lead)}</p>
        {a.incomplet && <p className="r-note">{T.incomplet}</p>}
        <div className="r-carte">
          <h3 className="rapport-h3">{T.commentLire[0]}</h3>
          <p>{T.commentLire[1]}</p>
        </div>
      </Page>

      <Page partie={2} titre={T.pages.radar[0]!} sousTitre={T.pages.radar[1]}>
        {a.personnalite ? (
          <>
            <Radar
              titre={T.pages.radar[0]!}
              libelles={TRAITS.map((t) => t.n)}
              valeurs={TRAITS.map((t) => cle(t.id)?.score ?? scores?.[t.id] ?? 0)}
              familles={TRAITS.map((t) => t.f)}
              couleurs={TRAITS.map((t) => {
                const k = cle(t.id);
                return !k
                  ? COULEUR_SECONDAIRE
                  : k.fit >= SEUILS_LECTURE.enAdequation
                    ? COULEUR_OK
                    : COULEUR_EXPLORER;
              })}
              marques={TRAITS.map((t) => {
                const k = cle(t.id);
                return !k ? null : k.sens === 'h' ? 8 : 3;
              })}
            />
            <ul className="r-legende">
              <li>
                <i style={{ background: COULEUR_OK }} />
                {T.legende[0]}
              </li>
              <li>
                <i style={{ background: COULEUR_EXPLORER }} />
                {T.legende[1]}
              </li>
              <li>
                <i style={{ background: COULEUR_SECONDAIRE }} />
                {T.legende[2]}
              </li>
              <li>
                <i className="r-legende__losange" />
                {T.legende[3]}
              </li>
            </ul>
          </>
        ) : (
          <p className="rapport-encadre">{T.testManquant}</p>
        )}
      </Page>

      <Page partie={3} titre={T.pages.themes[0]!} sousTitre={T.pages.themes[1]}>
        {a.personnalite ? (
          THEMES.map((th) => {
            const ks = cles.filter((k) => th.ids.includes(k.id));
            if (!ks.length) return null;
            return (
              <div key={th.n} className="r-theme">
                <h3 className="rapport-h3">{th.n}</h3>
                {ks.map((k) => {
                  const t = trait(k.id);
                  const ok = k.fit >= SEUILS_LECTURE.enAdequation;
                  return (
                    <div key={k.id} className="r-trait-cle">
                      <p className="r-trait-cle__tete">
                        <b>{t.n}</b>
                        <span className={`r-etiquette r-etiquette--${ok ? 'ok' : 'ko'}`}>
                          {ok ? T.enAdequation : T.aExplorer}
                        </span>
                        <small>{k.sens === 'h' ? T.attenduHaut : T.attenduBas}</small>
                        <strong>{k.score}/10</strong>
                      </p>
                      <p>{acc(t.t[niveauTrait(k.score)])}</p>
                    </div>
                  );
                })}
              </div>
            );
          })
        ) : (
          <p className="rapport-encadre">{T.testManquant}</p>
        )}
      </Page>

      <Page partie={4} titre={T.pages.forces[0]!} sousTitre={T.pages.forces[1]}>
        {a.personnalite ? (
          <>
            <div className="r-g2 r-g2--haut">
              <ListeRapport
                titre={T.pointsForts}
                ton="ok"
                items={
                  l.atouts.length
                    ? l.atouts.map((k) => `${trait(k.id).n}. ${trait(k.id).tal}`)
                    : [T.aucunAtout]
                }
              />
              <ListeRapport
                titre={T.pointsDevelopper}
                ton="ko"
                items={
                  l.aExplorer.length
                    ? l.aExplorer.map(
                        (k) =>
                          `${trait(k.id).n}. ${k.sens === 'h' ? trait(k.id).vl : trait(k.id).vh}`,
                      )
                    : [T.aucunDevelopper]
                }
              />
            </div>
            <p className="r-note">{T.noteDevelopper}</p>
          </>
        ) : (
          <p className="rapport-encadre">{T.testManquant}</p>
        )}
      </Page>

      <PageMotivations a={a} l={l} />

      <Page partie={6} titre={T.pages.raisonnement[0]!} sousTitre={T.pages.raisonnement[1]}>
        {a.raisonnement ? (
          <>
            <div className="r-g2 r-g2--centre">
              <AnneauAdequation fit={a.raisonnement.fit} titre={T.adequationRaisonnement} />
              <p className="rapport-chapeau">
                {acc(
                  T.raisonnementLecture
                    .replace('{note}', String(a.raisonnement.note))
                    .replace('{attendu}', String(a.raisonnement.attendu)),
                )}{' '}
                {a.raisonnement.note >= a.raisonnement.attendu
                  ? T.raisonnementAtteint
                  : T.raisonnementEcart}
              </p>
            </div>
            <HistogrammeNotes
              repartition={NORMES.raisonnement.repartitionNotes}
              note={a.raisonnement.note}
            />
            <p className="r-note">{T.noteRaisonnement}</p>
          </>
        ) : (
          <p className="rapport-encadre">{T.testManquant}</p>
        )}
      </Page>

      <PagesEntretien fiches={fiches} l={l} debut={7} />
      <PageMethode paragraphes={T.methode} />
    </>
  );
}

function PageMotivations({ a, l }: { a: ResultatAdequation; l: LectureAdequation }) {
  const { acc } = useRapport();
  const m = a.motivations;
  return (
    <Page partie={5} titre={T.pages.motivations[0]!} sousTitre={T.pages.motivations[1]}>
      {m ? (
        <>
          <div className="r-g2 r-g2--centre">
            <AnneauAdequation fit={m.fit} titre={T.adequationMotivations} />
            <p className="rapport-chapeau">{acc(T.motivationsLecture[niveauLecture(m.fit)]!)}</p>
          </div>
          <h3 className="rapport-h3">{T.leviersOfferts}</h3>
          {m.cles.map((k) => (
            <BarreRapport
              key={k.id}
              libelle={nomLevier(k.id)}
              pct={k.score * 10}
              valeur={`${k.score}/10`}
              couleur={k.fit >= SEUILS_LECTURE.enAdequation ? COULEUR_OK : COULEUR_EXPLORER}
            />
          ))}
          <div className="r-g2 r-g2--haut r-espace">
            <ListeRapport
              titre={T.moteursSatisfaits}
              ton="ok"
              items={
                l.moteursSatisfaits.length
                  ? l.moteursSatisfaits.map((x) => `${x.n} : ${x.d.toLowerCase()}`)
                  : [T.aucunSatisfait]
              }
            />
            <ListeRapport
              titre={T.moteursPeuPresents}
              ton="ko"
              items={
                l.moteursPeuPresents.length
                  ? l.moteursPeuPresents.map((x) => `${x.n} : ${x.d.toLowerCase()}`)
                  : [T.tousPresents]
              }
            />
          </div>
        </>
      ) : (
        <p className="rapport-encadre">{T.testManquant}</p>
      )}
    </Page>
  );
}

/** Pages du guide d'entretien : consignes, une page par comportement clé, questions motivations, synthèse. */
export function PagesEntretien({
  fiches,
  l,
  debut,
  avecSynthese,
}: {
  fiches: FicheEntretien[];
  l: LectureAdequation;
  debut: number;
  avecSynthese?: boolean;
}) {
  const { acc } = useRapport();
  const s = (f: FicheEntretien) => f.comportement;
  return (
    <>
      <Page
        partie={debut}
        titre={E.pageIntro[0]!}
        sousTitre={E.pageIntro[1]!.replace('{n}', String(fiches.length))}
      >
        {fiches.length ? (
          <>
            <p className="rapport-chapeau">{E.consigne}</p>
            <ol className="sommaire">
              {fiches.map((f) => (
                <li key={f.index}>{s(f).n}</li>
              ))}
            </ol>
          </>
        ) : (
          <p className="rapport-encadre">{E.aucun}</p>
        )}
        <div className="r-g2 r-g2--haut r-espace">
          <ListeRapport titre={E.conseilsTitre} ton="ok" items={E.conseils} />
          <div className="r-carte">
            <h3 className="rapport-h3">{E.echelle[0]}</h3>
            <p>{E.echelle[1]}</p>
          </div>
        </div>
      </Page>

      {fiches.map((f, i) => {
        const c = s(f);
        const q = c.q[f.quadrant];
        const [question, rassurants, alertes] = f.question;
        const tx = trait(c.x);
        const ty = trait(c.y);
        return (
          <Page
            key={f.index}
            partie={debut + i + 1}
            titre={c.n}
            sousTitre={`${f.prioritaire ? E.prioritaire : E.aConfirmer} · ${c.s}`}
          >
            <div className="r-g2 r-g2--haut">
              <div className="r-carte r-carte--douce">
                <p className="r-surtitre">{E.suggestion}</p>
                <h3 className="rapport-h3">{acc(q[0])}</h3>
                <p>{acc(q[1])}</p>
              </div>
              <div className="r-matrice-compacte">
                <MatriceComportement fiche={f} />
              </div>
            </div>
            <p className="r-sous-note">
              {tx.n} · {ty.n}
            </p>
            <div className="r-question-guide">
              <p className="r-surtitre">{E.question}</p>
              <p>{question}</p>
            </div>
            <div className="r-g2 r-g2--haut">
              <Cases titre={E.rassurants} ton="ok" items={rassurants} />
              <Cases titre={E.alertes} ton="ko" items={alertes} />
            </div>
            <Notation nom={`note-${f.index}`} />
            <ZoneNotes />
          </Page>
        );
      })}

      {l.questionsMotivations.length > 0 && (
        <Page
          partie={debut + fiches.length + 1}
          titre={E.pageMotivations[0]!}
          sousTitre={E.pageMotivations[1]}
        >
          {l.questionsMotivations.map((x) => (
            <div key={x.levier.id} className="r-bloc-question">
              <div className="r-question-guide">
                <p className="r-surtitre">
                  {x.levier.n} · {x.score}/10
                </p>
                <p>{acc(x.levier.q)}</p>
                <p className="r-note">{E.relance}</p>
              </div>
              <Notation nom={`note-m-${x.levier.id}`} />
              <ZoneNotes lignes={3} />
            </div>
          ))}
        </Page>
      )}

      {avecSynthese && (
        <Page
          partie={debut + fiches.length + (l.questionsMotivations.length ? 2 : 1)}
          titre={E.synthese[0]!}
          sousTitre={E.synthese[1]}
        >
          {E.syntheseRubriques.map((r) => (
            <div key={r} className="r-bloc-question">
              <h3 className="rapport-h3">{r}</h3>
              <ZoneNotes lignes={4} />
            </div>
          ))}
        </Page>
      )}
    </>
  );
}

function MatriceComportement({ fiche }: { fiche: FicheEntretien }) {
  const c = fiche.comportement;
  return (
    <Matrice
      axeY={c.yl}
      axeX={c.xl}
      cases={ORDRE.map((j) => c.q[j]![0])}
      active={ORDRE.indexOf(fiche.quadrant)}
    />
  );
}

function Cases({ titre, ton, items }: { titre: string; ton: 'ok' | 'ko'; items: string[] }) {
  return (
    <fieldset className="r-cocher">
      <legend className={`rapport-h3 rapport-h3--${ton}`}>{titre}</legend>
      {items.map((v) => (
        <label key={v}>
          <input type="checkbox" />
          <span>{v}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Notation({ nom }: { nom: string }) {
  return (
    <fieldset className="r-notation">
      <legend>{E.note}</legend>
      {[1, 2, 3, 4].map((v) => (
        <label key={v}>
          <input type="radio" name={nom} value={v} />
          <span>{v}</span>
        </label>
      ))}
    </fieldset>
  );
}

function ZoneNotes({ lignes = 5 }: { lignes?: number }) {
  return (
    <label className="r-zone-notes">
      <span className="r-surtitre">{E.notes}</span>
      <textarea rows={lignes} />
    </label>
  );
}

/** Guide d'entretien seul, imprimable (docs/07) : couverture + pages d'entretien + synthèse. */
export function GuideEntretien({ poste, a, scores }: DonneesAdequation) {
  const l = lectureAdequation(poste, a);
  const fiches = scores ? fichesEntretien(a, scores) : [];
  return (
    <>
      <Couverture titre={poste.n} sousTitre={E.titre} />
      <PagesEntretien fiches={fiches} l={l} debut={1} avecSynthese />
    </>
  );
}
