import cadre from '../../../data/rapports/cadre.json';
import {
  ACTIVITES,
  CULTURE,
  FAMILLES_LEVIERS,
  LEVIERS,
  leviersDeFamille,
  niveauLevier,
  orientationMotivations,
  POLES,
  STYLES_MANAGEMENT,
  type Levier,
  type ResultatMotivations,
} from '../../domaine';
import { COULEURS_FAMILLES } from '../composants/graphiques/palette';
import {
  BarreRapport,
  Couverture,
  JaugeRapport,
  ListeRapport,
  Page,
  PageIntroduction,
  PageMethode,
  useRapport,
} from './Gabarit';
import { Hexagone, Polaire } from './graphiques';

const T = cadre.motivations;
const levier = (id: string) => LEVIERS.find((l) => l.id === id)!;

/** Rapport 3 — Motivations (docs/06). Version candidat : sans questions d'entretien. */
export function RapportMotivations({ m }: { m: ResultatMotivations }) {
  const { acc, candidat } = useRapport();
  const s = m.scores;
  const top = m.ordre.slice(0, 3).map(levier);
  const top5 = m.ordre.slice(0, 5).map(levier);
  const bas = m.ordre.slice(-3).reverse().map(levier);
  const activites = ACTIVITES.map((a, i) => ({ ...a, i, pct: m.activites.pct[i]! })).sort(
    (a, b) => b.pct - a.pct,
  );
  const managers = STYLES_MANAGEMENT.map((x, i) => ({ ...x, pct: m.management.pct[i]! })).sort(
    (a, b) => b.pct - a.pct,
  );
  const culture = CULTURE.map((c, i) => ({ ...c, v: m.culture[i]! })).sort((a, b) => b.v - a.v);
  const alertes = (m.alertes.length ? m.alertes.map(levier) : top)
    .slice(0, 4)
    .map((l) => `${l.n} : ${l.al}`);
  const sommaire = candidat ? T.sommaire.slice(0, -1) : T.sommaire;
  let n = 0;

  const leviers = (liste: Levier[]) => (
    <div className="r-leviers">
      {liste.map((l) => (
        <div key={l.id} className="r-levier">
          <div className="r-levier__tete">
            <b>{l.n}</b>
            <small>{T.niveauxLevier[niveauLevier(s[l.id]!)]}</small>
            <strong>{s[l.id]}/10</strong>
          </div>
          <div className="r-trait__piste" aria-hidden="true">
            <i style={{ width: `${s[l.id]! * 10}%`, background: COULEURS_FAMILLES[l.f] }} />
          </div>
          <p>{acc(l.t[niveauLevier(s[l.id]!)])}</p>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <Couverture titre={T.titre} sousTitre={T.sousTitre} />
      <PageIntroduction
        paragraphes={T.intro[candidat ? 'candidat' : 'recruteur']}
        sommaire={sommaire}
      />

      <Page partie={++n} titre={T.pages.moteurs[0]!} sousTitre={T.pages.moteurs[1]}>
        <Polaire
          titre="Les 20 leviers de motivation"
          libelles={LEVIERS.map((l) => l.n)}
          valeurs={LEVIERS.map((l) => s[l.id]!)}
          familles={LEVIERS.map((l) => l.f)}
        />
        <div className="r-legende">
          {FAMILLES_LEVIERS.map((f, i) => (
            <span key={f.n}>
              <i style={{ background: COULEURS_FAMILLES[i] }} />
              {acc(f.n)}
            </span>
          ))}
        </div>
        <div className="r-g3">
          {top.map((l, i) => (
            <div key={l.id} className="r-tuile" style={{ borderTopColor: COULEURS_FAMILLES[l.f] }}>
              <small>
                {T.moteurN}
                {i + 1}
              </small>
              <span>{l.n}</span>
              <small>{l.d}</small>
            </div>
          ))}
        </div>
      </Page>

      <Page partie={++n} titre={T.pages.apercu[0]!} sousTitre={T.pages.apercu[1]}>
        <div className="r-carte">
          <h3 className="rapport-h3">{T.orientation}</h3>
          <JaugeRapport valeur={m.curseur} gauche={T.stabilite} droite={T.dynamisme} />
          <p>{acc(T.orientationTextes[orientationMotivations(m)]!)}</p>
        </div>
        <div className="r-g2 r-g2--haut">
          <div className="r-carte">
            <h3 className="rapport-h3">{acc(T.activitesTitre)}</h3>
            {activites.slice(0, 3).map((a) => (
              <BarreRapport
                key={a.n}
                libelle={a.n}
                pct={a.pct * 3}
                valeur={`${a.pct} %`}
                couleur={COULEURS_FAMILLES[a.p]}
              />
            ))}
          </div>
          <div className="r-carte">
            <h3 className="rapport-h3">{T.managementTitre}</h3>
            {managers.slice(0, 2).map((x) => (
              <p key={x.n}>
                <b>{x.n}</b> · {x.pct} %<br />
                <span className="r-note">{x.d}</span>
              </p>
            ))}
          </div>
        </div>
        <div className="r-carte">
          <h3 className="rapport-h3">{T.cultureTitre}</h3>
          <p>
            <b>{culture[0]!.n}</b> et <b>{culture[1]!.n}</b>. {culture[0]!.d}
          </p>
        </div>
      </Page>

      <Page partie={++n} titre={T.pages.attire[0]!} sousTitre={T.pages.attire[1]}>
        {leviers(leviersDeFamille(m, 0))}
      </Page>
      <Page partie={++n} titre={T.pages.facon[0]!} sousTitre={T.pages.facon[1]}>
        <h3 className="rapport-h3">{acc(FAMILLES_LEVIERS[1]!.n)}</h3>
        {leviers(leviersDeFamille(m, 1))}
        <h3 className="rapport-h3">{acc(FAMILLES_LEVIERS[2]!.n)}</h3>
        {leviers(leviersDeFamille(m, 2))}
      </Page>
      <Page partie={++n} titre={T.pages.sens[0]!} sousTitre={T.pages.sens[1]}>
        {leviers(leviersDeFamille(m, 3))}
      </Page>

      <Page partie={++n} titre={T.pages.energise[0]!} sousTitre={T.pages.energise[1]}>
        <div className="r-g3">
          {POLES.map((po, pi) => (
            <div key={po.n} className="r-pole" style={{ borderTopColor: COULEURS_FAMILLES[pi] }}>
              <p className="r-grand">{m.activites.poles[pi]} %</p>
              <h3 className="rapport-h3">{po.n}</h3>
              <p className="r-note">{po.d}</p>
              {activites
                .filter((a) => a.p === pi)
                .map((a) => (
                  <div key={a.n}>
                    <BarreRapport
                      libelle={a.n}
                      pct={a.pct * 3}
                      valeur={`${a.pct} %`}
                      couleur={COULEURS_FAMILLES[pi]}
                    />
                    <small className="r-note">{a.d}</small>
                  </div>
                ))}
            </div>
          ))}
        </div>
        <p className="r-note">{T.activitesNote}</p>
      </Page>

      <Page partie={++n} titre={T.pages.manager[0]!} sousTitre={T.pages.manager[1]}>
        {managers.map((x) => (
          <BarreRapport key={x.n} libelle={x.n} pct={x.pct * 2} valeur={`${x.pct} %`} />
        ))}
        <div className="r-g2 r-g2--haut">
          {managers.slice(0, 2).map((x, i) => (
            <div key={x.n} className="r-carte">
              <p className="r-surtitre">{i === 0 ? T.plusMotivant : T.complementaire}</p>
              <h3 className="rapport-h3">{x.n}</h3>
              <p>{x.d}</p>
              <ul className="rapport-liste">
                {x.x.map((y) => (
                  <li key={y}>{y}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="r-note">
          {T.moinsAdapte} <b>{managers[5]!.n}</b>. {managers[5]!.d}
        </p>
      </Page>

      <Page partie={++n} titre={T.pages.marche[0]!} sousTitre={T.pages.marche[1]}>
        <div className="r-g2 r-g2--haut">
          <ListeRapport titre={T.aConfier} ton="ok" items={top5.map((l) => l.ok)} />
          <ListeRapport titre={T.aLimiter} ton="ko" items={top5.map((l) => l.ko)} />
        </div>
        <div className="r-g2 r-g2--haut">
          <div className="r-carte">
            <h3 className="rapport-h3">{T.moinsMoteurs}</h3>
            <p className="r-note">{T.moinsMoteursNote}</p>
            <ul className="rapport-liste">
              {bas.map((l) => (
                <li key={l.id}>
                  <b>{l.n}</b> ({s[l.id]}/10)
                </li>
              ))}
            </ul>
          </div>
          <div className="r-carte">
            <h3 className="rapport-h3">{T.vigilance}</h3>
            <ul className="rapport-liste">
              {alertes.map((a) => (
                <li key={a}>{acc(a)}</li>
              ))}
            </ul>
          </div>
        </div>
      </Page>

      <Page partie={++n} titre={T.pages.culture[0]!} sousTitre={T.pages.culture[1]}>
        <Hexagone libelles={CULTURE.map((c) => c.n)} valeurs={m.culture} />
        <div className="r-g2 r-g2--haut">
          {culture.slice(0, 2).map((c) => (
            <div key={c.n} className="r-carte">
              <p className="r-surtitre">{T.cultureRecherchee}</p>
              <h3 className="rapport-h3">{c.n}</h3>
              <p>{c.d}</p>
            </div>
          ))}
        </div>
        <p className="r-note">
          {T.moinsAttirante} <b>{culture[5]!.n}</b>.
        </p>
      </Page>

      {!candidat && (
        <Page partie={n + 1} titre={T.pages.questions[0]!} sousTitre={T.pages.questions[1]}>
          {top5.map((l, i) => (
            <div key={l.id} className="r-question-entretien">
              <b className="r-question-entretien__num">{i + 1}</b>
              <div>
                <p className="r-surtitre">
                  {l.n} · {s[l.id]}/10
                </p>
                <p>{acc(l.q)}</p>
                <div className="r-cases">
                  {T.grilleQuestion.map((g) => (
                    <span key={g}>☐ {g}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </Page>
      )}

      <PageMethode paragraphes={T.methode} />
    </>
  );
}
