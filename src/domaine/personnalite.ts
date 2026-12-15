/**
 * Test de personnalité : 70 paires en choix forcé → 20 traits notés de 1 à 10.
 * Logique reprise à l'identique de reference/prototypes/personnalite/app.js (compute) — voir docs/03.
 * Module PUR.
 */
import { lire, medianeHaute, moyenne } from './commun';
import { noteSur10 } from './notes';
import {
  ALERTES,
  COMPORTEMENTS_CLES,
  FAMILLES_TRAITS,
  ITEMS,
  NIVEAUX_TALENTS,
  NORMES,
  PAIRES_PERSONNALITE,
  TALENTS,
  TRAITS,
  type TraitId,
} from './referentiels';

/** 0 = A, 1 = B, 2 = les deux, 3 = aucune. */
export type ChoixPaire = 0 | 1 | 2 | 3;
export interface ReponsePaire {
  c: ChoixPaire;
  /** Temps de réponse en millisecondes. */
  t: number;
}
export type ModeReponse = 'reflexe' | 'spontane' | 'reflechi';

export interface ResultatPersonnalite {
  version: string;
  complet: boolean;
  scores: Record<TraitId, number>;
  modes: Record<TraitId, ModeReponse>;
  comptesModes: Record<ModeReponse, number>;
  /** Moyenne des traits de chacune des 5 familles. */
  familles: number[];
  style: { index: number; X: number; Y: number; magnitude: number; angle: number };
  talents: { nom: string; ligne: number; ids: TraitId[]; valeur: number; niveau: number }[];
  alertes: { nom: string; valeur: number; niveau: 0 | 1 | 2 }[];
  dureeTotaleMs: number;
}

const N = NORMES.personnalite;
export const NOMBRE_PAIRES = PAIRES_PERSONNALITE.length;
export const VERSION_PERSONNALITE = `personnalite-ipip70-v1+${NORMES.version}`;

/** Niveau de lecture d'un trait : 0 « Peu mobilisé » (1-4), 1 « Mobilisable » (5-6), 2 « Naturel » (7-10). */
export function niveauTrait(score: number): 0 | 1 | 2 {
  return score <= 4 ? 0 : score <= 6 ? 1 : 2;
}
export const LIBELLES_NIVEAU_TRAIT = ['Peu mobilisé', 'Mobilisable', 'Naturel'] as const;

/** Texte de l'item IPIP d'une paire, côté A (0) ou B (1). */
export function itemDePaire(indexPaire: number, cote: 0 | 1): { trait: TraitId; texte: string } {
  const p = PAIRES_PERSONNALITE[indexPaire];
  if (!p) throw new RangeError(`Paire inconnue : ${indexPaire}`);
  const trait = cote === 0 ? p[0] : p[2];
  const item = ITEMS[trait]?.[cote === 0 ? p[1] : p[3]];
  if (!item) throw new RangeError(`Item introuvable pour la paire ${indexPaire}`);
  return { trait, texte: item[0] };
}

/**
 * Calcule le profil de personnalité.
 * @param reponses une réponse par paire, dans l'ordre des paires (null = non répondue)
 * @param options.partiel autoriser un calcul sur un test incomplet (résultat marqué complet = false)
 */
export function calculerPersonnalite(
  reponses: readonly (ReponsePaire | null | undefined)[],
  options: { partiel?: boolean } = {},
): ResultatPersonnalite {
  const repondues = PAIRES_PERSONNALITE.filter((_, i) => reponses[i]).length;
  const complet = repondues === NOMBRE_PAIRES;
  if (!complet && !options.partiel) {
    throw new RangeError(`Test incomplet : ${repondues} paires sur ${NOMBRE_PAIRES}`);
  }

  const acc: Record<TraitId, number> = {};
  const temps: Record<TraitId, number[]> = {};
  for (const t of TRAITS) {
    acc[t.id] = 0;
    temps[t.id] = [];
  }
  PAIRES_PERSONNALITE.forEach(([ta, ia, tb, ib], i) => {
    const r = reponses[i];
    if (!r) return;
    const t = Math.min(r.t, N.tempsMaxMs);
    const sensA = ITEMS[ta]![ia]![1];
    const sensB = ITEMS[tb]![ib]![1];
    const choisiA = r.c === 0 || r.c === 2;
    const choisiB = r.c === 1 || r.c === 2;
    acc[ta] = acc[ta]! + (choisiA ? sensA : -sensA);
    acc[tb] = acc[tb]! + (choisiB ? sensB : -sensB);
    temps[ta]!.push(t);
    temps[tb]!.push(t);
  });

  const scores: Record<TraitId, number> = {};
  const modes: Record<TraitId, ModeReponse> = {};
  for (const t of TRAITS) {
    const n = temps[t.id]!.length || 1;
    scores[t.id] = noteSur10(N.centre + (N.facteur * (acc[t.id]! / n)) / N.dispersion);
    const med = medianeHaute(temps[t.id]!) ?? N.medianeParDefautMs;
    modes[t.id] =
      med < N.seuilReflexeMs ? 'reflexe' : med > N.seuilReflechiMs ? 'reflechi' : 'spontane';
  }
  const comptesModes: Record<ModeReponse, number> = { reflexe: 0, spontane: 0, reflechi: 0 };
  for (const m of Object.values(modes)) comptesModes[m]++;

  const familles = FAMILLES_TRAITS.map((_, i) =>
    moyenne(TRAITS.filter((t) => t.f === i).map((t) => scores[t.id]!)),
  );

  return {
    version: VERSION_PERSONNALITE,
    complet,
    scores,
    modes,
    comptesModes,
    familles,
    style: calculerStyle(scores),
    talents: calculerTalents(scores),
    alertes: calculerAlertes(scores),
    dureeTotaleMs: reponses.reduce((s, r) => s + (r ? Math.min(r.t, N.tempsMaxMs) : 0), 0),
  };
}

const moy = (scores: Readonly<Record<TraitId, number>>, ids: readonly TraitId[]) =>
  moyenne(ids.map((id) => lire(scores, id)));

/**
 * Style personnel (9 styles) : X = orientation personnes ↔ tâches, Y = affirmation ↔ retenue.
 * Index 8 (« Polyvalent ») si le profil est peu marqué.
 */
export function calculerStyle(scores: Readonly<Record<TraitId, number>>) {
  const X = moy(scores, ['soc', 'bie', 'con', 'coo']) - moy(scores, ['org', 'pru', 'cur', 'fia']);
  const Y = moy(scores, ['aff', 'ene', 'amb']) - moy(scores, ['pru', 'mod']);
  const magnitude = Math.hypot(X, Y);
  const angle = ((Math.atan2(X, Y) * 180) / Math.PI + 360) % 360;
  const index = magnitude < N.seuilStylePolyvalent ? 8 : Math.round(angle / 45) % 8;
  return { index, X, Y, magnitude, angle };
}

/** Niveau de talent (0 = Signature … 4 = Peu présent) selon les seuils de rapports.json. */
export function niveauTalent(valeur: number): number {
  return NIVEAUX_TALENTS.findIndex(([, seuil]) => valeur >= seuil);
}

export function calculerTalents(scores: Readonly<Record<TraitId, number>>) {
  return TALENTS.map((t) => {
    const valeur = moy(scores, t.ids);
    return { nom: t.n, ligne: t.r, ids: t.ids, valeur, niveau: niveauTalent(valeur) };
  });
}

export function calculerAlertes(scores: Readonly<Record<TraitId, number>>) {
  const [s1, s2] = N.seuilsAlertes as [number, number];
  return ALERTES.map((a) => {
    const valeur = moyenne(
      a.ids.map(([id, sens]) => (sens > 0 ? lire(scores, id) : 11 - lire(scores, id))),
    );
    const niveau: 0 | 1 | 2 = valeur >= s2 ? 2 : valeur >= s1 ? 1 : 0;
    return { nom: a.n, valeur, niveau };
  });
}

/**
 * Case d'une personne dans chacune des 12 matrices de comportements clés.
 * 0 = x et y élevés, 1 = x seul, 2 = y seul, 3 = aucun (« élevé » = score ≥ 6).
 */
export function quadrantComportement(
  scores: Readonly<Record<TraitId, number>>,
  indexMatrice: number,
): 0 | 1 | 2 | 3 {
  const m = COMPORTEMENTS_CLES[indexMatrice];
  if (!m) throw new RangeError(`Comportement clé inconnu : ${indexMatrice}`);
  const hx = lire(scores, m.x) >= N.seuilTraitEleve;
  const hy = lire(scores, m.y) >= N.seuilTraitEleve;
  return hx && hy ? 0 : hx ? 1 : hy ? 2 : 3;
}
