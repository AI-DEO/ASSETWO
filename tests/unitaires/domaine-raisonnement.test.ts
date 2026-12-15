// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  calculerRaisonnement,
  estimerTheta,
  genererProbleme,
  graineDeQuestion,
  niveauSuivant,
  noteDepuisTheta,
  rng,
  typeDeQuestion,
  type EntreeJournal,
  type Figure,
} from '../../src/domaine';
import { prototypeRaisonnement } from './outils/prototypes';

const proto = prototypeRaisonnement();
// Résultat brut d'un prototype (JavaScript non typé).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Brut = any;
const brut = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** Simule une passation complète, en suivant l'algorithme adaptatif du domaine. */
function passation(graine: number): EntreeJournal[] {
  const r = rng(graine);
  const capacite = r() * 4 - 2;
  const vitesse = r();
  const graineP = Math.floor(r() * 1e6);
  const journal: EntreeJournal[] = [];
  for (let i = 0; i < 12; i++) {
    const niveau = niveauSuivant(journal);
    const type = typeDeQuestion(i);
    const g = graineDeQuestion(graineP, i);
    const p = genererProbleme(niveau, g, type);
    const passe = r() < 0.08;
    const juste = !passe && r() < 1 / (1 + Math.exp(-(capacite - (niveau - 3))));
    const choix = passe ? -1 : juste ? p.ans : (p.ans + 1) % 6;
    journal.push({
      niveau,
      type,
      graine: g,
      choix,
      juste,
      passe,
      tempsS: Math.round((8 + vitesse * 35 + r() * 10) * 10) / 10,
    });
  }
  return journal;
}
const versProto = (j: EntreeJournal[]) =>
  j.map((x) => ({
    level: x.niveau,
    kind: x.type,
    seed: x.graine,
    c: x.choix,
    ok: x.juste,
    skip: x.passe,
    t: x.tempsS,
  }));

describe('raisonnement : identique au prototype', () => {
  it('générateur : mêmes problèmes pour 200 graines × 5 niveaux × 2 types', () => {
    for (let niveau = 1; niveau <= 5; niveau++)
      for (let g = 1; g <= 200; g++)
        for (const type of ['m', 's'] as const) {
          const attendu = brut(proto.makeItem(niveau, g * 7919, type)) as { opts: unknown[] };
          // Seule différence voulue : le prototype pouvait ne proposer que 5 réponses (corrigé, voir docs/decisions.md).
          if (attendu.opts.length < 6) continue;
          expect(genererProbleme(niveau, g * 7919, type)).toEqual(attendu);
        }
  });

  it.each([1, 42, 2026, 777, 31415])('passation complète, graine %i', (graine) => {
    const j = passation(graine);
    // Parcours adaptatif identique à chaque étape.
    for (let i = 0; i <= j.length; i++)
      expect(niveauSuivant(j.slice(0, i))).toBe(proto.nextLevel(versProto(j.slice(0, i))));
    const a = brut(proto.compute(versProto(j))) as Brut;
    const r = calculerRaisonnement(j);
    expect(r.theta).toBe(a.th);
    expect(r.note).toBe(a.n);
    expect(r.precision).toBe(a.prec);
    expect(r.medianeS).toBe(a.tm);
    expect(r.rapidite).toBe(a.speed);
    expect(r.rapide).toBe(a.fast);
    expect(r.precis).toBe(a.acc);
    expect(r.niveauHaut).toBe(a.hiLv);
    expect(r.justes).toBe(a.ok);
    expect(r.passees).toBe(a.skip);
    expect(r.niveauMaxReussi).toBe(a.maxOk);
    expect(r.reussiteTableaux).toBe(a.mat);
    expect(r.reussiteSuites).toBe(a.ser);
  });

  it('note : identique au prototype sur la plage de θ', () => {
    for (let t = -3; t <= 3; t += 0.05) expect(noteDepuisTheta(t)).toBe(proto.note(t));
  });
});

describe('raisonnement : propriétés', () => {
  it('θ croît avec le nombre de bonnes réponses', () => {
    let precedent = -Infinity;
    for (let k = 0; k <= 12; k++) {
      const j = Array.from({ length: 12 }, (_, i) => ({ niveau: 3, juste: i < k }));
      const t = estimerTheta(j);
      expect(t).toBeGreaterThan(precedent);
      precedent = t;
    }
  });

  it('θ = 0 donne une note de 5 ou 6', () => {
    expect([5, 6]).toContain(noteDepuisTheta(0));
  });

  it('premier problème au niveau 2', () => {
    expect(niveauSuivant([])).toBe(2);
  });

  it('génération déterministe et une seule bonne réponse parmi 6 (1 000 graines par niveau)', () => {
    const cle = (f: Figure) => [f.shape, f.count, f.fill, f.col].join('-');
    for (let niveau = 1; niveau <= 5; niveau++)
      for (let g = 1; g <= 1000; g++)
        for (const type of ['m', 's'] as const) {
          const p = genererProbleme(niveau, g, type);
          expect(genererProbleme(niveau, g, type)).toEqual(p);
          expect(p.opts).toHaveLength(6);
          const cles = p.type === 'm' ? p.opts.map(cle) : p.opts.map(String);
          expect(new Set(cles).size).toBe(6);
          if (p.type === 'm') expect(cle(p.opts[p.ans]!)).toBe(cle(p.grid[8]!));
        }
  });
});
