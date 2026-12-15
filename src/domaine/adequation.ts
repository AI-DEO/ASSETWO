/**
 * Adéquation d'un profil à un poste, guide d'entretien et analyse d'annonce.
 * Logique reprise de reference/prototypes/adequation/app.js et recruteur/app.js — voir docs/07.
 * Les résultats sont une AIDE À LA DÉCISION : aucune bande ne signifie « inadapté » ni « à rejeter ».
 * Module PUR.
 */
import { entre0et1, moyenne } from './commun';
import {
  COMPORTEMENTS_CLES,
  CRITERES_DISCRIMINATOIRES,
  LEVIERS,
  MOTS_CLES_ANNONCE,
  NORMES,
  type ComportementCle,
  type LevierId,
  type Poste,
  type TraitId,
} from './referentiels';

const A = NORMES.adequation;

/** Adéquation d'un trait : attendu haut → (score − 2) / 6 ; attendu bas → (9 − score) / 6, borné 0-1. */
export function adequationTrait(score: number, sens: string): number {
  return sens === 'h' ? entre0et1((score - 2) / 6) : entre0et1((9 - score) / 6);
}

export interface ProfilPourAdequation {
  personnalite?: Readonly<Record<TraitId, number>> | null;
  motivations?: Readonly<Record<LevierId, number>> | null;
  raisonnement?: number | null;
}

export type Bande = 'forte' | 'intermediaire' | 'a-approfondir';
export const LIBELLES_BANDES: Record<Bande, string> = {
  forte: 'Adéquation forte',
  intermediaire: 'Adéquation intermédiaire',
  'a-approfondir': 'Adéquation à approfondir',
};

export interface ResultatAdequation {
  version: string;
  /** Vrai si au moins un des trois tests manque (poids renormalisés). */
  incomplet: boolean;
  personnalite: {
    fit: number;
    cles: { id: TraitId; sens: string; score: number; fit: number }[];
  } | null;
  motivations: {
    fit: number;
    cles: { id: LevierId; score: number; fit: number }[];
    top5: LevierId[];
    offerts: number;
  } | null;
  raisonnement: { fit: number; note: number; attendu: number } | null;
  /** Potentiel global 0-1, ou null si aucun test n'est disponible. */
  global: number | null;
  bande: Bande | null;
}

export function bandeAdequation(v: number): Bande {
  return v >= A.seuils.forte
    ? 'forte'
    : v >= A.seuils.intermediaire
      ? 'intermediaire'
      : 'a-approfondir';
}

export function calculerAdequation(poste: Poste, profil: ProfilPourAdequation): ResultatAdequation {
  const ps = profil.personnalite;
  const ms = profil.motivations;
  const b = profil.raisonnement;

  const personnalite = ps
    ? (() => {
        const cles = Object.entries(poste.p).map(([id, sens]) => {
          const score = ps[id] ?? 0;
          return { id, sens, score, fit: adequationTrait(score, sens) };
        });
        return { fit: moyenne(cles.map((k) => k.fit)), cles };
      })()
    : null;

  const motivations = ms
    ? (() => {
        const cles = poste.m.map((id) => {
          const score = ms[id] ?? 0;
          return { id, score, fit: entre0et1((score - 2) / 6) };
        });
        // Tri stable : à égalité, l'ordre des leviers de leviers.json est conservé (comme le prototype).
        const top5 = [...LEVIERS]
          .sort((x, y) => (ms[y.id] ?? 0) - (ms[x.id] ?? 0))
          .slice(0, 5)
          .map((l) => l.id);
        const offerts = top5.filter((id) => poste.m.includes(id)).length / 5;
        const fit = 0.7 * moyenne(cles.map((k) => k.fit)) + 0.3 * Math.min(1, offerts * 1.6);
        return { fit, cles, top5, offerts };
      })()
    : null;

  const raisonnement =
    b !== null && b !== undefined
      ? { fit: b >= poste.r ? 1 : entre0et1(1 - (poste.r - b) * 0.2), note: b, attendu: poste.r }
      : null;

  const parts: [number, number][] = [];
  if (personnalite) parts.push([A.poids.personnalite, personnalite.fit]);
  if (motivations) parts.push([A.poids.motivations, motivations.fit]);
  if (raisonnement) parts.push([A.poids.raisonnement, raisonnement.fit]);
  const sommePoids = parts.reduce((s, [p]) => s + p, 0);
  const global = parts.length ? parts.reduce((s, [p, v]) => s + p * v, 0) / sommePoids : null;

  return {
    version: `adequation-v1+${NORMES.version}`,
    incomplet: parts.length < 3,
    personnalite,
    motivations,
    raisonnement,
    global,
    bande: global === null ? null : bandeAdequation(global),
  };
}

/**
 * Comportements clés à explorer en entretien : ceux qui croisent au moins un trait attendu par le poste,
 * classés de l'adéquation moyenne la plus faible à la plus forte, 6 au plus.
 */
export function comportementsAExplorer(
  resultat: ResultatAdequation,
  maximum = 6,
): { comportement: ComportementCle; index: number; fit: number; prioritaire: boolean }[] {
  const cles = resultat.personnalite?.cles ?? [];
  return COMPORTEMENTS_CLES.map((c, index) => {
    const ks = cles.filter((k) => k.id === c.x || k.id === c.y);
    return { comportement: c, index, ks, fit: ks.length ? moyenne(ks.map((k) => k.fit)) : 2 };
  })
    .filter((x) => x.ks.length)
    .sort((a, b) => a.fit - b.fit)
    .slice(0, maximum)
    .map(({ comportement, index, fit }) => ({ comportement, index, fit, prioritaire: fit < 0.6 }));
}

/** Critères discriminatoires repérés dans un texte d'annonce (Code du travail, art. L1132-1). */
export function criteresDiscriminatoires(texte: string): string[] {
  return CRITERES_DISCRIMINATOIRES.filter(([motif, drapeaux]) =>
    new RegExp(motif, drapeaux).test(texte),
  ).map(([, , critere]) => critere);
}

/** Propose un modèle de poste à partir d'un intitulé et d'une annonce collée (à vérifier par un humain). */
export function posteDepuisAnnonce(intitule: string, annonce: string): Poste {
  const p: Record<TraitId, 'h'> = {};
  const m = new Set<LevierId>();
  for (const [motif, drapeaux, traits, leviers] of MOTS_CLES_ANNONCE) {
    const re = new RegExp(motif, drapeaux);
    if (re.test(annonce) || re.test(intitule)) {
      traits.forEach((id) => (p[id] = 'h'));
      leviers.forEach((id) => m.add(id));
    }
  }
  if (Object.keys(p).length < 3) for (const id of ['fia', 'coo', 'org']) p[id] = 'h';
  for (const id of ['equ', 'app', 'sec']) if (m.size < 4) m.add(id);
  return {
    n: intitule.trim(),
    d: annonce.trim().split(/[.\n]/)[0]!.slice(0, 140) || 'Poste créé dans la démonstration.',
    p: Object.fromEntries(Object.entries(p).slice(0, 7)),
    m: [...m].slice(0, 5),
    r: 5,
  };
}
