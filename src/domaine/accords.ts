/**
 * Accords au féminin et au masculin dans les textes des rapports.
 * {P} = prénom, {il} / {lui} / {le} = pronoms ; puis, au féminin, remplacement mot à mot (data/feminisation.json).
 * Module PUR : renvoie du texte brut (l'échappement HTML est l'affaire de l'interface).
 */
import { FEMINISATION } from './referentiels';

export type Genre = 'f' | 'm';

export function accorder(texte: string, personne: { prenom: string; genre: Genre }): string {
  const f = personne.genre === 'f';
  let o = String(texte)
    .replace(/\{P\}/g, personne.prenom)
    .replace(/\{il\}/g, f ? 'elle' : 'il')
    .replace(/\{lui\}/g, f ? 'elle' : 'lui')
    .replace(/\{le\}/g, f ? 'la' : 'le');
  if (f) o = o.replace(/[A-Za-zÀ-ÿ]+/g, (mot) => FEMINISATION[mot] ?? mot);
  return o;
}
