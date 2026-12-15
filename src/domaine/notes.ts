/**
 * Outils de calcul communs aux trois tests.
 * Module PUR : aucune dépendance au navigateur, réutilisable côté serveur en phase 2.
 */

/** Borne une valeur entre min et max (inclus). */
export function borner(valeur: number, min: number, max: number): number {
  if (min > max) throw new RangeError(`borner : min (${min}) supérieur à max (${max})`);
  return Math.min(max, Math.max(min, valeur));
}

/**
 * Convertit une valeur continue en note entière de 1 à 10,
 * comme le font les fonctions compute() des prototypes (Math.round puis bornage).
 */
export function noteSur10(valeur: number): number {
  if (!Number.isFinite(valeur)) throw new RangeError('noteSur10 : valeur non numérique');
  return borner(Math.round(valeur), 1, 10);
}
