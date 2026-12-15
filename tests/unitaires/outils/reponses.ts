/** Jeux de réponses pseudo-aléatoires reproductibles (graine fixe) pour les tests. */
import { rng } from '../../../src/domaine';

export function reponsesPersonnalite(graine: number, nombre = 70) {
  const r = rng(graine);
  const biais = Array.from({ length: 20 }, () => r() * 2.4 - 1.2);
  return Array.from({ length: nombre }, (_, i) => {
    const x = r() + biais[i % 20]! * 0.2;
    const c = (r() < 0.07 ? 2 : r() < 0.07 ? 3 : x > 0.5 ? 0 : 1) as 0 | 1 | 2 | 3;
    return { c, t: Math.round(1200 + r() * 9000) };
  });
}

export function reponsesMotivations(graine: number, nombre = 90) {
  const r = rng(graine);
  return Array.from({ length: nombre }, () => ({
    c: Math.floor(r() * 4) as 0 | 1 | 2 | 3,
    t: Math.round(1500 + r() * 8000),
  }));
}
