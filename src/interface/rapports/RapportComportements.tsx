import cadre from '../../../data/rapports/cadre.json';
import {
  COMPORTEMENTS_CLES,
  quadrantComportement,
  TRAITS,
  type ResultatPersonnalite,
} from '../../domaine';
import {
  Couverture,
  ListeRapport,
  Matrice,
  Page,
  PageIntroduction,
  PageMethode,
  useRapport,
} from './Gabarit';

const T = cadre.comportements;
const nomTrait = (id: string) => TRAITS.find((t) => t.id === id)!.n;

/** Rapport 2 — 12 comportements clés en matrices 2 × 2 (docs/06). */
export function RapportComportements({ p }: { p: ResultatPersonnalite }) {
  const { candidat } = useRapport();
  const s = p.scores;
  return (
    <>
      <Couverture titre={T.titre} sousTitre={T.sousTitre} />
      <PageIntroduction
        paragraphes={T.intro[candidat ? 'candidat' : 'recruteur']}
        sommaire={COMPORTEMENTS_CLES.map((c) => c.n)}
      />
      {COMPORTEMENTS_CLES.map((m, i) => {
        const q = quadrantComportement(s, i);
        const c = m.q[q];
        // Affichage : haut-gauche = y élevé seul (2), haut-droite = les deux (0), bas-gauche = aucun (3), bas-droite = x seul (1)
        const ordre = [2, 0, 3, 1];
        return (
          <Page key={m.n} partie={i + 1} titre={m.n} sousTitre={m.s}>
            <Matrice
              axeY={
                <>
                  {m.yl}{' '}
                  <small>
                    {nomTrait(m.y)} : {s[m.y]}/10
                  </small>
                </>
              }
              axeX={
                <>
                  {m.xl}{' '}
                  <small>
                    {nomTrait(m.x)} : {s[m.x]}/10
                  </small>
                </>
              }
              cases={ordre.map((j) => m.q[j]![0])}
              active={ordre.indexOf(q)}
              detail={c[1]}
            />
            <div className="r-g2 r-g2--haut">
              <ListeRapport titre={T.comprendre} ton="ok" items={c[2]} />
              <ListeRapport titre={T.exces} ton="ko" items={c[3]} />
            </div>
          </Page>
        );
      })}
      <PageMethode paragraphes={T.methode} />
    </>
  );
}
