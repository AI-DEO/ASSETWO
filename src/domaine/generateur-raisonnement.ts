/**
 * Générateur déterministe de problèmes de raisonnement (tableaux de figures et suites de nombres).
 * Portage fidèle de reference/prototypes/raisonnement/gen.js : une graine donne toujours le même problème.
 * Les couleurs sont des INDICES (0, 1, 2) : l'interface les traduit dans la palette Motival.
 * Module PUR.
 */

export type Niveau = 1 | 2 | 3 | 4 | 5;
export type TypeProbleme = 'm' | 's';

/** Une figure : forme (0-4), nombre (1-4), remplissage (0 vide, 1 rayé, 2 plein), couleur (0-2). */
export interface Figure {
  shape: number;
  count: number;
  fill: number;
  col: number;
}
export interface ProblemeMatrice {
  type: 'm';
  level: number;
  /** 9 cases, la 9e (index 8) est la réponse à trouver. */
  grid: Figure[];
  opts: Figure[];
  /** Index de la bonne réponse dans opts. */
  ans: number;
  expl: string;
}
export interface ProblemeSuite {
  type: 's';
  level: number;
  /** 5 nombres montrés. */
  seq: number[];
  opts: number[];
  ans: number;
  expl: string;
}
export type Probleme = ProblemeMatrice | ProblemeSuite;

/** Générateur pseudo-aléatoire xorshift32 (identique au prototype). */
export function rng(graine: number): () => number {
  let s = graine >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

function melanger<T>(a: readonly T[], r: () => number): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [b[i], b[j]] = [b[j]!, b[i]!];
  }
  return b;
}

type Attribut = 'shape' | 'count' | 'fill' | 'col';
const ATTR: Attribut[] = ['shape', 'count', 'fill', 'col'];
const NOM_ATTR: Record<Attribut, string> = {
  shape: 'la forme',
  count: 'le nombre de figures',
  fill: 'le remplissage',
  col: 'la couleur',
};
interface Regle {
  type: 'prog' | 'dist' | 'row';
  vals: number[];
  dir: number;
}

export function genererMatrice(level: number, r: () => number): ProblemeMatrice {
  const nVar = [1, 1, 2, 2, 3][level - 1]! + (level === 5 && r() < 0.5 ? 1 : 0);
  const vars = melanger(ATTR, r).slice(0, Math.min(4, nVar));
  const base: Figure = {
    shape: Math.floor(r() * 5),
    count: 1 + Math.floor(r() * 2),
    fill: Math.floor(r() * 3),
    col: Math.floor(r() * 3),
  };
  const regles: Partial<Record<Attribut, Regle>> = {};
  for (const a of vars) {
    let type: Regle['type'];
    if (a === 'count') type = level <= 2 ? 'prog' : r() < 0.5 ? 'prog' : 'dist';
    else type = 'dist';
    if (level === 1 && a !== 'count') type = r() < 0.5 ? 'row' : 'dist';
    let vals: number[];
    if (a === 'shape') vals = melanger([0, 1, 2, 3, 4], r).slice(0, 3);
    else if (a === 'count') vals = [1, 2, 3];
    else vals = melanger([0, 1, 2], r);
    const dir = r() < 0.5 ? 1 : 2;
    regles[a] = { type, vals, dir };
  }
  const cellule = (i: number, j: number): Figure => {
    const c = { ...base };
    for (const a of Object.keys(regles) as Attribut[]) {
      const R = regles[a]!;
      if (R.type === 'prog') c.count = 1 + j + (level >= 4 ? i % 2 : 0);
      else if (R.type === 'row') c[a] = R.vals[i]!;
      else c[a] = R.vals[(j + R.dir * i) % 3]!;
    }
    return c;
  };
  const grid: Figure[] = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) grid.push(cellule(i, j));
  const ans = grid[8]!;
  const cle = (c: Figure) => [c.shape, c.count, c.fill, c.col].join('-');
  const vus = new Set([cle(ans)]);
  const opts: Figure[] = [ans];
  const reserve = melanger([...vars, ...vars, ...ATTR], r);
  let k = 0;
  let garde = 0;
  while (opts.length < 6 && garde++ < 200) {
    const a = reserve[k++ % reserve.length]!;
    const c = { ...ans };
    if (a === 'shape') c.shape = (c.shape + 1 + Math.floor(r() * 4)) % 5;
    else if (a === 'count') c.count = Math.max(1, Math.min(4, c.count + (r() < 0.5 ? -1 : 1)));
    else c[a] = (c[a] + 1 + Math.floor(r() * 2)) % 3;
    if (level >= 3 && r() < 0.3) {
      const b = vars[Math.floor(r() * vars.length)]!;
      if (b === 'fill' || b === 'col') c[b] = (c[b] + 1) % 3;
    }
    if (!vus.has(cle(c))) {
      vus.add(cle(c));
      opts.push(c);
    }
  }
  const ordre = melanger(
    opts.map((_, i) => i),
    r,
  );
  const expl = vars
    .map((a) => {
      const R = regles[a]!;
      if (R.type === 'prog')
        return level >= 4
          ? "le nombre de figures augmente de 1 d'une colonne à l'autre, avec un décalage d'une ligne sur deux"
          : "le nombre de figures augmente de 1 d'une colonne à l'autre";
      if (R.type === 'row') return NOM_ATTR[a] + ' est la même sur toute une ligne';
      return NOM_ATTR[a] + ' prend trois valeurs différentes sur chaque ligne et chaque colonne';
    })
    .join(' ; ');
  return {
    type: 'm',
    level,
    grid,
    opts: ordre.map((i) => opts[i]!),
    ans: ordre.indexOf(0),
    expl: 'Règle : ' + expl + '.',
  };
}

export function genererSuite(level: number, r: () => number): ProblemeSuite {
  let s: number[];
  let ex: string;
  const a0 = 2 + Math.floor(r() * 9);
  const k = 2 + Math.floor(r() * 7);
  const six = [0, 1, 2, 3, 4, 5];
  if (level === 1) {
    s = six.map((i) => a0 + k * i);
    ex = `on ajoute ${k} à chaque fois`;
  } else if (level === 2) {
    if (r() < 0.5) {
      const m = 2 + Math.floor(r() * 2);
      const b = 1 + Math.floor(r() * 4);
      s = [b];
      for (let i = 1; i < 6; i++) s.push(s[i - 1]! * m);
      ex = `on multiplie par ${m} à chaque fois`;
    } else {
      const st = 40 + Math.floor(r() * 60);
      s = six.map((i) => st - k * i);
      ex = `on retire ${k} à chaque fois`;
    }
  } else if (level === 3) {
    if (r() < 0.5) {
      const d = 1 + Math.floor(r() * 3);
      s = [a0];
      for (let i = 1; i < 6; i++) s.push(s[i - 1]! + d + i - 1);
      ex = `l'écart augmente de 1 à chaque fois (+${d}, +${d + 1}, +${d + 2}...)`;
    } else {
      const p = 2 + Math.floor(r() * 5);
      s = [a0];
      for (let i = 1; i < 6; i++) s.push(i % 2 ? s[i - 1]! + p : s[i - 1]! * 2);
      ex = `on alterne +${p} et ×2`;
    }
  } else if (level === 4) {
    if (r() < 0.5) {
      const b = 3 + Math.floor(r() * 5);
      const A = [a0, a0 + k, a0 + 2 * k];
      const B = [b * 3, b * 3 - 2, b * 3 - 4];
      s = [A[0]!, B[0]!, A[1]!, B[1]!, A[2]!, B[2]!];
      ex = `deux suites s'intercalent : l'une ajoute ${k}, l'autre retire 2`;
    } else {
      s = [a0];
      let d = 1 + Math.floor(r() * 2);
      for (let i = 1; i < 6; i++) {
        s.push(s[i - 1]! + d);
        d *= 2;
      }
      ex = "l'écart double à chaque fois";
    }
  } else {
    const t = Math.floor(r() * 3);
    if (t === 0) {
      const b = 1 + Math.floor(r() * 3);
      const c = 1 + Math.floor(r() * 3);
      s = [b, c];
      for (let i = 2; i < 6; i++) s.push(s[i - 1]! + s[i - 2]!);
      ex = 'chaque nombre est la somme des deux précédents';
    } else if (t === 1) {
      const o = Math.floor(r() * 5);
      s = [1, 2, 3, 4, 5, 6].map((n) => n * n + o);
      ex = `ce sont les carrés (1, 4, 9, 16...)${o ? ` augmentés de ${o}` : ''}`;
    } else {
      const d = 2 + Math.floor(r() * 2);
      s = [a0];
      let g = 1;
      for (let i = 1; i < 6; i++) {
        s.push(s[i - 1]! + g);
        g += d;
      }
      ex = `l'écart augmente de ${d} à chaque fois`;
    }
  }
  const ans = s[5]!;
  const montres = s.slice(0, 5);
  const ecart = s[4]! - s[3]!;
  const vus = new Set([ans]);
  const opts = [ans];
  const essais = [
    ans + 1,
    ans - 1,
    ans + 2,
    ans - 2,
    s[4]! + ecart,
    ans + ecart,
    ans * 2,
    ans - ecart,
    ans + 10,
    ans - 10,
    Math.round(ans * 1.5),
  ];
  for (const v of melanger(essais, r)) {
    if (opts.length >= 6) break;
    if (v > 0 && !vus.has(v)) {
      vus.add(v);
      opts.push(v);
    }
  }
  // Correctif (docs/decisions.md) : le prototype pouvait ne proposer que 5 réponses quand la réponse est petite.
  // On complète alors avec les entiers positifs suivants ; les problèmes qui avaient déjà 6 propositions ne changent pas.
  for (let v = ans + 3; opts.length < 6; v++) {
    if (!vus.has(v)) {
      vus.add(v);
      opts.push(v);
    }
  }
  const ordre = melanger(
    opts.map((_, i) => i),
    r,
  );
  return {
    type: 's',
    level,
    seq: montres,
    opts: ordre.map((i) => opts[i]!),
    ans: ordre.indexOf(0),
    expl: 'Règle : ' + ex + '. La réponse est ' + ans + '.',
  };
}

/** Génère le problème d'un niveau (1-5), d'une graine et d'un type (m = tableau, s = suite). */
export function genererProbleme(niveau: number, graine: number, type: TypeProbleme): Probleme {
  const r = rng(graine);
  return type === 's' ? genererSuite(niveau, r) : genererMatrice(niveau, r);
}
