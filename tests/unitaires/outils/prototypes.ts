/**
 * Charge les fonctions de calcul des prototypes d'origine (reference/prototypes/) dans un bac à sable Node,
 * pour comparer leurs résultats à ceux du domaine. Seules les déclarations utiles sont extraites :
 * le reste des fichiers manipule le DOM.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

const racine = resolve(__dirname, '../../../reference/prototypes');
const lire = (f: string) => readFileSync(resolve(racine, f), 'utf8');

/** Extrait des déclarations de premier niveau (« const X=… » sur une ligne, ou « function X(…){ … } »). */
function extraire(source: string, noms: string[]): string {
  const lignes = source.split('\n');
  return noms
    .map((nom) => {
      const iConst = lignes.findIndex((l) => l.startsWith(`const ${nom}=`));
      if (iConst >= 0) return lignes[iConst];
      const iFn = lignes.findIndex((l) => l.startsWith(`function ${nom}(`));
      if (iFn < 0) throw new Error(`Déclaration introuvable : ${nom}`);
      if (lignes[iFn]!.trimEnd().endsWith('}')) return lignes[iFn];
      const fin = lignes.findIndex((l, i) => i > iFn && l === '}');
      return lignes.slice(iFn, fin + 1).join('\n');
    })
    .join('\n');
}

function executer<T>(code: string): T {
  return vm.runInNewContext(code, { Math, JSON, Set, Object, Array, Number, String }) as T;
}

export interface ProtoPersonnalite {
  compute(ans: unknown[]): Record<string, unknown>;
}
export function prototypePersonnalite(): ProtoPersonnalite {
  const code = [
    lire('personnalite/data.js'),
    lire('personnalite/items.js'),
    'let st={ans:[]};',
    extraire(lire('personnalite/app.js'), ['avg', 'clamp', 'compute']),
    '({compute:(ans)=>{st={ans};return compute()}})',
  ].join('\n');
  return executer(code);
}

export function prototypeMotivations(): ProtoPersonnalite {
  const code = [
    lire('motivations/data.js'),
    lire('motivations/pairs.js'),
    'let st={ans:[]};',
    extraire(lire('motivations/app.js'), ['avg', 'clamp', 'W4', 'share', 'compute']),
    '({compute:(ans)=>{st={ans};return compute()}})',
  ].join('\n');
  return executer(code);
}

export interface ProtoRaisonnement {
  makeItem(level: number, seed: number, kind: string): Record<string, unknown>;
  nextLevel(log: unknown[]): number;
  theta(log: unknown[]): number;
  note(th: number): number;
  compute(log: unknown[]): Record<string, unknown>;
}
export function prototypeRaisonnement(): ProtoRaisonnement {
  const gen = lire('raisonnement/gen.js').split('/* ---------- dessin')[0];
  const code = [
    gen,
    'let st={log:[]};',
    extraire(lire('raisonnement/app.js'), [
      'DIST',
      'BS',
      'avg',
      'med',
      'theta',
      'nextLevel',
      'PHI',
      'note',
      'compute',
    ]),
    '({makeItem,nextLevel,theta,note,compute:(log)=>{st={log};return compute()}})',
  ].join('\n');
  return executer(code);
}

export interface ProtoAdequation {
  JOBS: { n: string; p: Record<string, string>; m: string[]; r: number }[];
  compute(
    job: number,
    pers: Record<string, number>,
    moti: Record<string, number>,
    brain: number,
  ): Record<string, unknown>;
}
export function prototypeAdequation(): ProtoAdequation {
  const code = [
    lire('motivations/data.js'),
    'const MT=T;',
    lire('adequation/jobs.js'),
    'let st={};',
    extraire(lire('adequation/app.js'), ['avg', 'cl', 'fitP', 'compute']),
    '({JOBS,compute:(job,pers,moti,brain)=>{st={job,pers,moti,brain};return compute()}})',
  ].join('\n');
  return executer(code);
}

export interface ProtoProfilCroise {
  compute(
    pers: Record<string, number>,
    moti: Record<string, number> | null,
  ): Record<string, unknown>;
}
export function prototypeProfilCroise(): ProtoProfilCroise {
  const app = lire('profil-croise/app.js');
  const code = [
    lire('profil-croise/prelude.js'),
    'const PT=PERS.T,MT=MOTI.T;',
    app.slice(app.indexOf('const ENG='), app.indexOf('const LVC=')),
    extraire(app, ['MAD', 'avg', 'share', 'compute']),
    'let st={};',
    '({compute:(pers,moti)=>{st={pers,moti};return compute()}})',
  ].join('\n');
  return executer(code);
}
