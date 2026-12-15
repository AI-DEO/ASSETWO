import cadre from '../../../data/rapports/cadre.json';
import {
  bandeRaisonnement,
  genererProbleme,
  NORMES,
  TEXTES_RAISONNEMENT,
  type ResultatRaisonnement,
} from '../../domaine';
import { Figure } from '../composants/raisonnement/Figure';
import {
  Couverture,
  JaugeRapport,
  ListeRapport,
  Matrice,
  Page,
  PageIntroduction,
  PageMethode,
  useRapport,
} from './Gabarit';
import { HistogrammeNotes, Parcours } from './graphiques';

const T = cadre.raisonnement;
const A = TEXTES_RAISONNEMENT.approche;
const L = TEXTES_RAISONNEMENT.apprentissage;
const fr = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',');
/** Ordre d'affichage des 4 cases : haut-gauche, haut-droite, bas-gauche, bas-droite (axe y = 2e critère). */
const ORDRE = [2, 0, 3, 1];

/** Rapport 4 — Raisonnement (docs/06). */
export function RapportRaisonnement({ b }: { b: ResultatRaisonnement }) {
  const { acc, candidat } = useRapport();
  const moitie = Math.ceil(b.journal.length / 2);
  const appuis = b.appuis.map((c) => T.appuis[c]);
  const risques = b.risques.map((c) => T.risques[c]);
  let n = 0;

  const corrige = (debut: number, fin: number) => (
    <div className="r-corrige">
      {b.journal.slice(debut, fin).map((e, j) => {
        const i = debut + j;
        const pb = genererProbleme(e.niveau, e.graine, e.type);
        const etat = e.juste ? 0 : e.passe ? 2 : 1;
        return (
          <div key={i} className="r-corrige__item">
            <p className="r-corrige__tete">
              <b>{i + 1}</b> {T.niveau} {e.niveau} ·{' '}
              <span className={`r-etat-${etat}`}>{T.corrigeEtats[etat]}</span> · {fr(e.tempsS)} s
            </p>
            {pb.type === 'm' ? (
              <div className="r-corrige__figures">
                {pb.grid.slice(0, 8).map((f, k) => (
                  <Figure key={k} figure={f} taille={34} />
                ))}
                <span className="r-corrige__reponse">
                  <Figure figure={pb.opts[pb.ans]!} taille={34} />
                </span>
              </div>
            ) : (
              <p className="r-corrige__suite">
                {pb.seq.join(' · ')} · <b>{pb.opts[pb.ans]}</b>
              </p>
            )}
            <p className="r-note">{pb.expl}</p>
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      <Couverture titre={T.titre} sousTitre={T.sousTitre} />
      <PageIntroduction
        paragraphes={T.intro[candidat ? 'candidat' : 'recruteur']}
        sommaire={T.sommaire}
      />

      <Page partie={++n} titre={T.pages.potentiel[0]!} sousTitre={T.pages.potentiel[1]}>
        <p className="r-note-geante">
          <strong>{b.note}</strong>
          <span>/10</span>
        </p>
        <p className="rapport-chapeau r-centre">{acc(T.bandes[bandeRaisonnement(b)]!)}</p>
        <HistogrammeNotes repartition={NORMES.raisonnement.repartitionNotes} note={b.note} />
        <p className="r-note">{T.potentielNote}</p>
      </Page>

      <Page partie={++n} titre={T.pages.conditions[0]!} sousTitre={T.pages.conditions[1]}>
        <div className="r-g2">
          <div className="r-carte">
            <h3 className="rapport-h3">{T.rapidite}</h3>
            <p className="r-grand">{Math.round(b.medianeS)} s</p>
            <JaugeRapport valeur={b.rapidite} gauche="Posée" droite="Rapide" />
            <p className="r-note">{T.rapiditeNote}</p>
          </div>
          <div className="r-carte">
            <h3 className="rapport-h3">{T.precision}</h3>
            <p className="r-grand">{Math.round(b.precision * 100)} %</p>
            <JaugeRapport valeur={b.precision * 100} gauche="Faible" droite="Élevée" />
            <p className="r-note">{T.precisionNote}</p>
          </div>
        </div>
        <div className="r-g3">
          {[b.justes, b.passees, b.niveauMaxReussi || '–'].map((v, i) => (
            <div key={i} className="r-tuile">
              <strong>{v}</strong>
              <span>{T.tuiles[i]![0]}</span>
              <small>{T.tuiles[i]![1]}</small>
            </div>
          ))}
        </div>
        <h3 className="rapport-h3">{T.parcours}</h3>
        <Parcours journal={b.journal} />
        <div className="r-legende">
          <span>
            <i style={{ background: '#96BF0D', borderRadius: '50%' }} />
            {T.parcoursLegende[0]}
          </span>
          <span>
            <i style={{ background: '#F16E00' }} />
            {T.parcoursLegende[1]}
          </span>
          <span>
            <i style={{ background: '#fff', border: '2px solid #54595F', borderRadius: '50%' }} />
            {T.parcoursLegende[2]}
          </span>
        </div>
        <p className="r-note">{T.parcoursNote}</p>
      </Page>

      <Page partie={++n} titre={T.pages.agir[0]!} sousTitre={T.pages.agir[1]}>
        <Matrice
          axeX={T.axesAgir[0]}
          axeY={T.axesAgir[1]}
          cases={ORDRE.map((j) => A.n[j]!)}
          active={ORDRE.indexOf(b.approche)}
          detail={A.p[b.approche]}
        />
        <div className="r-g2 r-g2--haut">
          <ListeRapport titre={T.comprendre} ton="ok" items={A.c[b.approche]!} />
          <ListeRapport titre={T.surveiller} ton="ko" items={A.x[b.approche]!} />
        </div>
      </Page>

      <Page partie={++n} titre={T.pages.decision[0]!} sousTitre={T.pages.decision[1]}>
        <div className="r-g2 r-g2--haut">
          <ListeRapport
            titre={T.appuisTitre}
            ton="ok"
            items={appuis.length ? appuis : [T.aucunAppui]}
          />
          <ListeRapport
            titre={T.risquesTitre}
            ton="ko"
            items={risques.length ? risques : [T.aucunRisque]}
          />
        </div>
        <div className="r-carte">
          <h3 className="rapport-h3">{T.enPratique}</h3>
          <p>{acc(T.pratique[b.approche]!)}</p>
        </div>
      </Page>

      <Page partie={++n} titre={T.pages.apprentissage[0]!} sousTitre={T.pages.apprentissage[1]}>
        <Matrice
          axeX={T.axesApprendre[0]}
          axeY={T.axesApprendre[1]}
          cases={ORDRE.map((j) => L.n[j]!)}
          active={ORDRE.indexOf(b.apprentissage)}
          detail={L.p[b.apprentissage]}
        />
        <ListeRapport titre={T.accompagner} ton="ok" items={L.t[b.apprentissage]!} />
      </Page>

      <Page
        partie={++n}
        titre={T.pages.corrige[0]!}
        sousTitre={`${T.pages.corrige[1]} (1 à ${moitie})`}
      >
        {corrige(0, moitie)}
      </Page>
      <Page
        partie={n}
        titre={`${T.pages.corrige[0]} (suite)`}
        sousTitre={`${T.pages.corrige[1]} (${moitie + 1} à ${b.journal.length})`}
      >
        {corrige(moitie, b.journal.length)}
      </Page>

      <PageMethode paragraphes={T.methode} />
    </>
  );
}
