/** Outils numériques partagés par les modules de calcul (purs). */

/** Moyenne arithmétique ; 0 pour une liste vide. */
export function moyenne(valeurs: readonly number[]): number {
  return valeurs.length ? valeurs.reduce((a, b) => a + b, 0) / valeurs.length : 0;
}

/** Médiane « haute » utilisée par le prototype de personnalité (élément d'indice ⌊n/2⌋ après tri). */
export function medianeHaute(valeurs: readonly number[]): number | undefined {
  if (!valeurs.length) return undefined;
  const tri = [...valeurs].sort((a, b) => a - b);
  return tri[Math.floor(tri.length / 2)];
}

/** Médiane classique (moyenne des deux valeurs centrales si n est pair) ; 0 pour une liste vide. */
export function mediane(valeurs: readonly number[]): number {
  if (!valeurs.length) return 0;
  const tri = [...valeurs].sort((a, b) => a - b);
  const m = tri.length >> 1;
  return tri.length % 2 ? tri[m]! : (tri[m - 1]! + tri[m]!) / 2;
}

/** Borne entre 0 et 1. */
export function entre0et1(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/** Lit une valeur d'un dictionnaire de scores ; erreur explicite si elle manque. */
export function lire(scores: Readonly<Record<string, number>>, id: string): number {
  const v = scores[id];
  if (v === undefined) throw new RangeError(`Score manquant : « ${id} »`);
  return v;
}
