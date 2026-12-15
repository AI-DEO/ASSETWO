/** Identifiant court et unique (suffisant pour la démonstration ; UUID côté serveur en phase 2). */
export function nouvelIdentifiant(prefixe: string): string {
  const alea = Math.random().toString(36).slice(2, 8);
  return `${prefixe}-${Date.now().toString(36)}${alea}`;
}
