import { createContext, useContext, type ReactNode } from 'react';
import cadre from '../../../data/rapports/cadre.json';
import { accorder } from '../../domaine';
import type { Personne } from '../../donnees/modele';
import { genreAccord, nomComplet } from '../../donnees/profils';

export type VersionRapport = 'recruteur' | 'candidat';
const C = cadre.commun;

interface InfosRapport {
  personne: Personne;
  /** Date de fin de passation (ISO). */
  date?: string;
  version: VersionRapport;
}
const ContexteRapport = createContext<InfosRapport | null>(null);

/** Outils d'accord et d'infos pour les pages d'un rapport. */
export function useRapport() {
  const infos = useContext(ContexteRapport)!;
  const { personne } = infos;
  const nom = nomComplet(personne);
  const acc = (t: string) =>
    accorder(t.replaceAll('{nom}', nom), { prenom: personne.prenom, genre: genreAccord(personne) });
  return { ...infos, nom, acc, candidat: infos.version === 'candidat' };
}

export function dateLisible(iso?: string) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Document A4 : une suite de <section class="page">. Numéros de page par compteur CSS. */
export function DocumentRapport({
  infos,
  titre,
  children,
}: {
  infos: InfosRapport;
  titre: string;
  children: ReactNode;
}) {
  return (
    <ContexteRapport.Provider value={infos}>
      <article className="document" aria-label={titre}>
        {children}
      </article>
    </ContexteRapport.Provider>
  );
}

function Pied() {
  const { nom, date } = useRapport();
  return (
    <footer className="page__pied">
      <span>
        {nom}
        {date ? ` · ${dateLisible(date)}` : ''}
      </span>
      <span>{C.prototype}</span>
      <span className="page__numero" />
    </footer>
  );
}

export function Couverture({ titre, sousTitre }: { titre: string; sousTitre: string }) {
  const { nom, date, personne, candidat } = useRapport();
  return (
    <section className="page page--couverture">
      <div className="couverture__haut">
        <span className="couverture__pastille">
          <img src={`${import.meta.env.BASE_URL}brand/logo-motival.png`} alt="Réseau Motival" />
        </span>
        <p className="couverture__marque">Motival Profils</p>
      </div>
      <div className="couverture__titre">
        <p className="couverture__sous">{sousTitre}</p>
        <h1>{titre}</h1>
      </div>
      <div className="couverture__bas">
        <p className="couverture__nom">{nom}</p>
        {personne.posteActuel && <p>{personne.posteActuel}</p>}
        {date && (
          <p>
            {C.passeLe} {dateLisible(date)}
          </p>
        )}
        <p className="couverture__mentions">
          {C.prototype} · {C.demo} · {candidat ? C.versionCandidat : C.versionRecruteur}
        </p>
      </div>
    </section>
  );
}

/** Page de contenu : pastille « Partie N », titre, sous-titre, corps, pied. */
export function Page({
  partie,
  titre,
  sousTitre,
  children,
  pastille,
}: {
  partie?: number;
  titre: string;
  sousTitre?: string;
  children: ReactNode;
  /** Remplace « Partie N » (ex. « Introduction »). */
  pastille?: string;
}) {
  const { acc } = useRapport();
  return (
    <section className="page">
      <header className="page__tete">
        <span className="page__pastille">{pastille ?? `${C.partie} ${partie}`}</span>
        <h2>{acc(titre)}</h2>
        {sousTitre && <p className="page__sous-titre">{acc(sousTitre)}</p>}
      </header>
      <div className="page__corps">{children}</div>
      <Pied />
    </section>
  );
}

export function PageIntroduction({
  paragraphes,
  sommaire,
}: {
  paragraphes: string[];
  sommaire: string[];
}) {
  const { acc } = useRapport();
  return (
    <Page pastille={C.introduction} titre={C.sommaire}>
      <p className="rapport-chapeau">{acc(paragraphes[0]!)}</p>
      {paragraphes.slice(1).map((p) => (
        <p key={p}>{acc(p)}</p>
      ))}
      <ol className="sommaire">
        {sommaire.map((s) => (
          <li key={s}>{acc(s)}</li>
        ))}
      </ol>
    </Page>
  );
}

export function PageMethode({ paragraphes }: { paragraphes: string[] }) {
  return (
    <Page pastille={C.aPropos} titre={C.methode}>
      {paragraphes.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <p className="rapport-encadre">{C.decisionHumaine}</p>
    </Page>
  );
}

/** Liste à puces « pour » (vert) ou « contre » (orange). */
export function ListeRapport({
  titre,
  items,
  ton,
}: {
  titre: string;
  items: string[];
  ton: 'ok' | 'ko';
}) {
  const { acc } = useRapport();
  return (
    <div>
      <h3 className={`rapport-h3 rapport-h3--${ton}`}>{acc(titre)}</h3>
      <ul className="rapport-liste">
        {items.map((i) => (
          <li key={i}>{acc(i)}</li>
        ))}
      </ul>
    </div>
  );
}

/** Jauge horizontale 0-100 avec deux pôles. */
export function JaugeRapport({
  valeur,
  gauche,
  droite,
}: {
  valeur: number;
  gauche: string;
  droite: string;
}) {
  return (
    <div
      className="r-jauge"
      role="img"
      aria-label={`${gauche} ↔ ${droite} : ${Math.round(valeur)} sur 100`}
    >
      <div className="r-jauge__piste">
        <span style={{ left: `${Math.max(2, Math.min(98, valeur))}%` }} />
      </div>
      <div className="r-jauge__poles" aria-hidden="true">
        <span>{gauche}</span>
        <span>{droite}</span>
      </div>
    </div>
  );
}

/** Barre horizontale avec libellé et valeur. */
export function BarreRapport({
  libelle,
  pct,
  valeur,
  couleur,
}: {
  libelle: string;
  pct: number;
  valeur: string;
  couleur?: string;
}) {
  return (
    <div className="r-barre">
      <div className="r-barre__tete">
        <span>{libelle}</span>
        <strong>{valeur}</strong>
      </div>
      <div className="r-barre__piste" aria-hidden="true">
        <i style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: couleur }} />
      </div>
    </div>
  );
}

/** Matrice 2 × 2 : cases [haut-gauche, haut-droite, bas-gauche, bas-droite] ; la case active est mise en valeur. */
export function Matrice({
  axeX,
  axeY,
  cases,
  active,
  detail,
}: {
  axeX: ReactNode;
  axeY: ReactNode;
  /** Noms des 4 cases dans l'ordre d'affichage (haut-gauche, haut-droite, bas-gauche, bas-droite). */
  cases: string[];
  /** Index (dans `cases`) de la case de la personne. */
  active: number;
  detail?: string;
}) {
  const { acc } = useRapport();
  return (
    <div className="r-matrice">
      <div className="r-matrice__y">{axeY}</div>
      <div className="r-matrice__grille">
        {cases.map((c, i) => (
          <div
            key={c + i}
            className={`r-matrice__case${i === active ? ' est-active' : ''}`}
            aria-current={i === active}
          >
            <b>{acc(c)}</b>
            {i === active && detail && <span>{acc(detail)}</span>}
          </div>
        ))}
      </div>
      <div className="r-matrice__x">{axeX} →</div>
    </div>
  );
}
