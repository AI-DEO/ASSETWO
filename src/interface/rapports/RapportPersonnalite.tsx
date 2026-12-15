import cadre from '../../../data/rapports/cadre.json';
import {
  ALERTES,
  conditionsPersonnalite,
  dureeLisible,
  FAMILLES_TRAITS,
  LIGNES_TALENTS,
  NIVEAUX_TALENTS,
  pointsDeVigilance,
  STYLES,
  talentsPrincipaux,
  texteTheme,
  THEMES,
  TRAITS,
  type ResultatPersonnalite,
} from '../../domaine';
import {
  COULEURS_FAMILLES,
  COULEURS_NIVEAUX,
  TAILLES_NIVEAUX,
} from '../composants/graphiques/palette';
import { RoueStyles } from '../composants/graphiques/RoueStyles';
import {
  Couverture,
  JaugeRapport,
  ListeRapport,
  Page,
  PageIntroduction,
  PageMethode,
  useRapport,
} from './Gabarit';
import { Radar } from './graphiques';

const T = cadre.personnalite;
const fr = (v: number) => v.toFixed(1).replace('.', ',');

/** Rapport 1 — Personnalité, analyse complète (docs/06). */
export function RapportPersonnalite({ p }: { p: ResultatPersonnalite }) {
  const { acc, candidat } = useRapport();
  const s = p.scores;
  const cond = conditionsPersonnalite(p);
  const style = STYLES[p.style.index]!;
  const talents = talentsPrincipaux(p);
  const vigilance = pointsDeVigilance(p, !candidat);
  let n = 0;
  return (
    <>
      <Couverture titre={T.titre} sousTitre={T.sousTitre} />
      <PageIntroduction
        paragraphes={T.intro[candidat ? 'candidat' : 'recruteur']}
        sommaire={candidat ? T.sommaireCandidat : T.sommaire}
      />

      <Page partie={++n} titre={T.pages.conditions[0]!} sousTitre={T.pages.conditions[1]}>
        <div className="r-g2">
          <div className="r-carte">
            <h3 className="rapport-h3">{T.duree}</h3>
            <p className="r-grand">{dureeLisible(cond.minutes)}</p>
            <JaugeRapport valeur={cond.rapidite} gauche="Posée" droite="Rapide" />
            <p className="r-note">{T.dureeNote}</p>
          </div>
          <div className="r-carte">
            <h3 className="rapport-h3">{T.spontaneite}</h3>
            <p className="r-grand">{Math.round(cond.spontaneite)} %</p>
            <JaugeRapport valeur={cond.spontaneite} gauche="Réfléchie" droite="Spontanée" />
            <p className="r-note">{T.spontaneiteNote}</p>
          </div>
        </div>
        <div className="r-g3">
          {T.modes.map(([k, l, d]) => (
            <div key={k} className="r-tuile">
              <strong>{p.comptesModes[k as keyof typeof p.comptesModes]}</strong>
              <span>{l}</span>
              <small>
                {d} · {T.modesNote}
              </small>
            </div>
          ))}
        </div>
        <p>{T.modesLecture}</p>
      </Page>

      <Page partie={++n} titre={T.pages.style[0]!} sousTitre={T.pages.style[1]}>
        <div className="r-g2 r-g2--centre">
          <RoueStyles index={p.style.index} />
          <div>
            <p className="r-surtitre">{T.styleDominant}</p>
            <h3 className="r-titre-style">{acc(style.n)}</h3>
            <ul className="r-etiquettes">
              {style.k.map((k) => (
                <li key={k}>{acc(k)}</li>
              ))}
            </ul>
            <p>{acc(style.p)}</p>
          </div>
        </div>
        <p className="r-note">{T.styleNote}</p>
      </Page>

      <Page partie={++n} titre={T.pages.radar[0]!} sousTitre={T.pages.radar[1]}>
        <Radar
          titre="Profil radar des 20 traits"
          libelles={TRAITS.map((t) => t.n)}
          valeurs={TRAITS.map((t) => s[t.id]!)}
          familles={TRAITS.map((t) => t.f)}
        />
        <div className="r-legende">
          {FAMILLES_TRAITS.map((f, i) => (
            <span key={f.n}>
              <i style={{ background: COULEURS_FAMILLES[i] }} />
              {f.n}
            </span>
          ))}
        </div>
        <div className="r-g3">
          {T.niveaux.map(([a, b, c]) => (
            <div key={a} className="r-tuile">
              <strong>{a}</strong>
              <span>{b}</span>
              <small>{c}</small>
            </div>
          ))}
        </div>
      </Page>

      <Page
        partie={++n}
        titre={(candidat ? T.pages.syntheseCandidat : T.pages.synthese)[0]!}
        sousTitre={(candidat ? T.pages.syntheseCandidat : T.pages.synthese)[1]}
      >
        <div className="r-g2 r-g2--haut">
          <ListeRapport
            titre={T.talents}
            ton="ok"
            items={talents.length ? talents.map((t) => t.tal) : [T.aucunTalent]}
          />
          <ListeRapport
            titre={candidat ? T.pistes : T.vigilance}
            ton="ko"
            items={vigilance.length ? vigilance : [T.aucuneVigilance]}
          />
        </div>
      </Page>

      <Page partie={++n} titre={T.pages.analyse[0]!} sousTitre={T.pages.analyse[1]}>
        {THEMES.map((th) => (
          <div key={th.n} className="r-theme">
            <h3 className="rapport-h3">{th.n}</h3>
            <p className="r-question">{acc(th.q)}</p>
            <p>{acc(texteTheme(p, th).join(' '))}</p>
          </div>
        ))}
      </Page>

      <Page partie={++n} titre={T.pages.traits[0]!} sousTitre={T.pages.traits[1]}>
        <div className="r-familles">
          {FAMILLES_TRAITS.map((f, fi) => (
            <div key={f.n} className="r-famille">
              <h3 style={{ borderColor: COULEURS_FAMILLES[fi] }}>
                {f.n} <small>{fr(p.familles[fi]!)}</small>
              </h3>
              {TRAITS.filter((t) => t.f === fi).map((t) => (
                <div key={t.id} className="r-trait">
                  <span>{t.d}</span>
                  <div className="r-trait__piste" aria-hidden="true">
                    <i style={{ width: `${s[t.id]! * 10}%`, background: COULEURS_FAMILLES[fi] }} />
                  </div>
                  <b>{s[t.id]}</b>
                  <em
                    aria-label={
                      p.modes[t.id] === 'reflexe'
                        ? T.modeReflexe
                        : p.modes[t.id] === 'reflechi'
                          ? T.modeReflechi
                          : undefined
                    }
                  >
                    {p.modes[t.id] === 'reflexe' ? '⚡' : p.modes[t.id] === 'reflechi' ? '◷' : ''}
                  </em>
                </div>
              ))}
            </div>
          ))}
        </div>
        <p className="r-note">
          ⚡ {T.modeReflexe} · ◷ {T.modeReflechi}.
        </p>
      </Page>

      <Page partie={++n} titre={T.pages.talents[0]!} sousTitre={T.pages.talents[1]}>
        <div className="r-talents">
          {LIGNES_TALENTS.map((ligne, li) => (
            <div key={ligne} className="r-talents__ligne">
              <b>{ligne}</b>
              {p.talents
                .filter((t) => t.ligne === li)
                .map((t) => (
                  <div key={t.nom} className="r-talent">
                    <i
                      aria-hidden="true"
                      style={{
                        transform: `scale(${TAILLES_NIVEAUX[t.niveau]})`,
                        background: COULEURS_NIVEAUX[t.niveau],
                      }}
                    />
                    <span>{t.nom}</span>
                    <small>{NIVEAUX_TALENTS[t.niveau]![0]}</small>
                  </div>
                ))}
            </div>
          ))}
        </div>
        <div className="r-legende">
          {NIVEAUX_TALENTS.map(([nom], i) => (
            <span key={nom}>
              <i style={{ background: COULEURS_NIVEAUX[i] }} />
              {nom}
            </span>
          ))}
        </div>
        <p className="r-note">{T.talentsNote}</p>
      </Page>

      {!candidat && (
        <Page partie={n + 1} titre={T.pages.alertes[0]!} sousTitre={T.pages.alertes[1]}>
          <table className="r-table">
            <thead>
              <tr>
                {T.alertesColonnes.map((c) => (
                  <th key={c} scope="col">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {p.alertes.map((a, i) => (
                <tr key={a.nom}>
                  <th scope="row">
                    <b>{a.nom}</b>
                    <small>{ALERTES[i]!.d}</small>
                  </th>
                  {[0, 1, 2].map((l) => (
                    <td key={l} className={a.niveau === l ? `est-niveau-${l}` : ''}>
                      {a.niveau === l ? T.alertesColonnes[l + 1] : ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="r-g3">
            {T.alertesLegende.map(([a, b]) => (
              <div key={a} className="r-tuile">
                <span>{a}</span>
                <small>{b}</small>
              </div>
            ))}
          </div>
        </Page>
      )}

      <PageMethode paragraphes={T.methode} />
    </>
  );
}
