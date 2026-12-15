/**
 * Données de démonstration générées de façon DÉTERMINISTE (graine fixe) : clients, postes, campagnes,
 * personnes fictives et leurs réponses brutes simulées aux trois tests. Mêmes données à chaque chargement.
 * Les scores sont ensuite recalculés par le domaine, exactement comme pour une vraie passation.
 */
import candidatsJson from '../../data/candidats-fictifs.json';
import {
  genererProbleme,
  graineDeQuestion,
  ITEMS,
  LEVIERS,
  niveauSuivant,
  NOMBRE_QUESTIONS,
  PAIRES_MOTIVATIONS,
  PAIRES_PERSONNALITE,
  POSTES_TYPES,
  rng,
  TRAITS,
  typeDeQuestion,
  VERSION_MOTIVATIONS,
  VERSION_PERSONNALITE,
  VERSION_RAISONNEMENT,
  type EntreeJournal,
  type Genre,
  type Poste,
  type ReponseEchelle,
  type ReponsePaire,
} from '../domaine';
import {
  COLONNES_PAR_DEFAUT,
  type Avis,
  type Campagne,
  type Client,
  type Donnees,
  type Passation,
  type Personne,
  type PosteClient,
} from './modele';

export const GRAINE_DEMO = 11;
/** Date de référence fixe : les dates de la démo ne dépendent pas du jour de consultation. */
const REFERENCE = Date.UTC(2026, 11, 1, 9, 0, 0);
const jour = 24 * 3600 * 1000;
const date = (joursAvant: number, minutes = 0) =>
  new Date(REFERENCE - joursAvant * jour + minutes * 60000).toISOString();

const PERSONNES = candidatsJson.personnes as {
  prenom: string;
  nom: string;
  genre: Genre;
  poste: string;
}[];

/** Approximation d'une loi normale centrée réduite (somme de 3 uniformes). */
const normale = (r: () => number) => (r() + r() + r() - 1.5) * 2;

/** Simule 70 réponses au test de personnalité pour un profil latent (biais par trait). */
export function simulerPersonnalite(
  r: () => number,
  biais: Record<string, number>,
): ReponsePaire[] {
  return PAIRES_PERSONNALITE.map(([ta, ia, tb, ib]) => {
    const ua = biais[ta]! * ITEMS[ta]![ia]![1] + (r() - 0.5);
    const ub = biais[tb]! * ITEMS[tb]![ib]![1] + (r() - 0.5);
    let c: ReponsePaire['c'] = ua > ub ? 0 : 1;
    if (r() < 0.06) c = ua > 0.6 && ub > 0.6 ? 2 : 3;
    return { c, t: Math.round(1500 + r() * 7000) };
  });
}

/** Simule 90 réponses au test de motivations pour des préférences latentes par levier. */
export function simulerMotivations(
  r: () => number,
  pref: Record<string, number>,
): ReponseEchelle[] {
  return PAIRES_MOTIVATIONS.map(([la, , lb]) => {
    const d = pref[la]! - pref[lb]! + (r() - 0.5) * 1.2;
    const c: ReponseEchelle['c'] = d > 0.9 ? 0 : d > 0 ? 1 : d > -0.9 ? 2 : 3;
    return { c, t: Math.round(2000 + r() * 8000) };
  });
}

/** Simule une passation adaptative de raisonnement (capacité latente θ, vitesse 0-1). */
export function simulerRaisonnement(
  r: () => number,
  capacite: number,
  vitesse: number,
  graine: number,
): EntreeJournal[] {
  const journal: EntreeJournal[] = [];
  for (let i = 0; i < NOMBRE_QUESTIONS; i++) {
    const niveau = niveauSuivant(journal);
    const type = typeDeQuestion(i);
    const g = graineDeQuestion(graine, i);
    const p = genererProbleme(niveau, g, type);
    const passe = r() < 0.05;
    const juste = !passe && r() < 1 / (1 + Math.exp(-(capacite - (niveau - 3))));
    const choix = passe ? -1 : juste ? p.ans : (p.ans + 1 + Math.floor(r() * 5)) % 6;
    const tempsS = Math.round(Math.min(60, 7 + (1 - vitesse) * 35 + r() * 12) * 10) / 10;
    journal.push({ niveau, type, graine: g, choix, juste, passe, tempsS });
  }
  return journal;
}

/** Clients fictifs (aucune organisation réelle). */
const CLIENTS: Client[] = [
  { id: 'cl-coop', nom: "Coopérative Terres d'Exemple", secteur: 'Agrodistribution' },
  { id: 'cl-commune', nom: 'Commune de Val-Exemple', secteur: 'Collectivité' },
  { id: 'cl-tpe', nom: 'Exemple Services', secteur: 'TPE de services' },
];

/** Campagnes de démonstration : [index du poste type, client, nom]. */
const CAMPAGNES: [number, string, string][] = [
  [5, 'cl-coop', 'Technico-commercial secteur Nord'],
  [6, 'cl-coop', 'Conseiller productions végétales'],
  [7, 'cl-coop', 'Responsable du silo de Saint-Exemple'],
  [0, 'cl-commune', "Agent d'accueil de la mairie"],
  [1, 'cl-tpe', 'Commercial terrain'],
];

/** Génère l'ensemble des données de démonstration. */
export function genererDonneesDemo(): Donnees {
  const r = rng(GRAINE_DEMO);
  const personnes: Personne[] = [];
  const passations: Passation[] = [];

  PERSONNES.forEach((p, i) => {
    const id = `p${String(i + 1).padStart(2, '0')}`;
    // Les 12 premiers sont orientés vers les 5 postes du prototype, les 8 suivants vers les postes agricoles.
    const poste: Poste = i < 12 ? POSTES_TYPES[i % 5]! : POSTES_TYPES[5 + ((i - 12) % 3)]!;
    const joursAvant = 2 + Math.floor(r() * 25);
    personnes.push({
      id,
      prenom: p.prenom,
      nom: p.nom,
      genre: p.genre,
      posteActuel: p.poste,
      fictif: true,
      creeLe: date(joursAvant),
    });

    const biais: Record<string, number> = {};
    for (const t of TRAITS)
      biais[t.id] = normale(r) * 0.6 + (poste.p[t.id] === 'h' ? 0.5 + r() * 0.6 : 0);
    const pref: Record<string, number> = {};
    for (const l of LEVIERS)
      pref[l.id] = normale(r) * 0.7 + (poste.m.includes(l.id) ? 0.8 + r() * 0.8 : 0);
    const capacite = (poste.r - 5.5) / 2 + normale(r) * 0.8;
    const vitesse = r();
    const graine = Math.floor(r() * 1e6);

    const base = { personneId: id, etat: 'terminee' as const };
    passations.push({
      ...base,
      id: `${id}-personnalite`,
      test: 'personnalite',
      debut: date(joursAvant - 1, 0),
      fin: date(joursAvant - 1, 9),
      version: VERSION_PERSONNALITE,
      reponses: simulerPersonnalite(r, biais),
    });
    // Deux profils incomplets, pour montrer la mention « incomplet » côté recruteur.
    if (i !== 11)
      passations.push({
        ...base,
        id: `${id}-motivations`,
        test: 'motivations',
        debut: date(joursAvant - 1, 12),
        fin: date(joursAvant - 1, 23),
        version: VERSION_MOTIVATIONS,
        reponses: simulerMotivations(r, pref),
      });
    if (i !== 9)
      passations.push({
        ...base,
        id: `${id}-raisonnement`,
        test: 'raisonnement',
        debut: date(joursAvant - 1, 25),
        fin: date(joursAvant - 1, 38),
        version: VERSION_RAISONNEMENT,
        graine,
        tutorielVu: true,
        journal: simulerRaisonnement(r, capacite, vitesse, graine),
      });
  });

  const postes: PosteClient[] = CAMPAGNES.map(([iPoste, clientId], k) => ({
    ...structuredCloneSimple(POSTES_TYPES[iPoste]!),
    id: `po-${k + 1}`,
    clientId,
    source: 'type',
  }));

  const campagnes: Campagne[] = CAMPAGNES.map(([, , nom], k) => {
    // Chaque campagne reçoit 8 à 12 candidats, répartis dans les colonnes.
    const ordre = melangerDeterministe(
      personnes.map((p) => p.id),
      r,
    ).slice(0, 8 + Math.floor(r() * 5));
    return {
      id: `ca-${k + 1}`,
      posteId: `po-${k + 1}`,
      nom,
      colonnes: [...COLONNES_PAR_DEFAUT],
      creeLe: date(30 - k),
      candidats: ordre.map((personneId) => ({
        personneId,
        colonne: Math.min(4, Math.floor(r() * r() * 5)),
        refuse: false,
        ajouteLe: date(Math.floor(r() * 20)),
      })),
    };
  });

  const avis: Avis[] = [];
  const COMMENTAIRES = [
    'Échange agréable, à revoir avec le manager.',
    'Bonne connaissance du terrain, exemples concrets.',
    'Motivations à approfondir en entretien.',
    'Profil intéressant pour le poste.',
  ];
  campagnes.forEach((c) =>
    c.candidats
      .filter((x) => x.colonne >= 2)
      .forEach((x, j) =>
        avis.push({
          id: `av-${c.id}-${x.personneId}`,
          campagneId: c.id,
          personneId: x.personneId,
          auteur: 'membre',
          etoiles: (3 + Math.floor(r() * 3)) as Avis['etoiles'],
          commentaire: COMMENTAIRES[j % COMMENTAIRES.length]!,
          date: date(Math.floor(r() * 10)),
        }),
      ),
  );

  return {
    schema: 1,
    personnes,
    passations,
    clients: CLIENTS.map((c) => ({ ...c })),
    postes,
    campagnes,
    avis,
  };
}

function structuredCloneSimple<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

function melangerDeterministe<T>(a: readonly T[], r: () => number): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [b[i], b[j]] = [b[j]!, b[i]!];
  }
  return b;
}
