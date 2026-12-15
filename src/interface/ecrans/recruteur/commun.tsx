import { LIBELLES_BANDES, type Bande } from '../../../domaine';
import type { Donnees, Personne, Role } from '../../../donnees/modele';
import { nomComplet } from '../../../donnees/profils';

/** Client de démonstration vu par le rôle « client ». */
export const CLIENT_DEMO = 'cl-coop';

/** Postes visibles selon le rôle : tous pour un membre Motival, ceux de son entreprise pour un client. */
export function postesVisibles(d: Donnees, role: Role) {
  return role === 'client' ? d.postes.filter((p) => p.clientId === CLIENT_DEMO) : d.postes;
}
export function campagnesVisibles(d: Donnees, role: Role) {
  const ids = new Set(postesVisibles(d, role).map((p) => p.id));
  return d.campagnes.filter((c) => ids.has(c.posteId));
}

export function initiales(p: Personne) {
  return nomComplet(p)
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export const pourcent = (v: number | null | undefined) =>
  v === null || v === undefined ? '–' : `${Math.round(v * 100)} %`;

export function dateCourte(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Pastille d'adéquation : couleur selon la bande, libellé toujours écrit (jamais la couleur seule). */
export function PastilleAdequation({
  global,
  bande,
  incomplet,
}: {
  global: number | null;
  bande: Bande | null;
  incomplet?: boolean;
}) {
  return (
    <span
      className={`pastille-adequation pastille-adequation--${bande ?? 'aucune'}`}
      title={bande ? LIBELLES_BANDES[bande] : undefined}
    >
      {pourcent(global)}
      {incomplet && <small> *</small>}
      <span className="visuellement-cache">{bande ? ` (${LIBELLES_BANDES[bande]})` : ''}</span>
    </span>
  );
}

/** Étoiles en lecture seule. */
export function Etoiles({ note, libelle }: { note: number | null; libelle: string }) {
  if (note === null) return <span className="etoiles etoiles--vide">{libelle}</span>;
  const n = Math.round(note);
  return (
    <span className="etoiles" role="img" aria-label={libelle}>
      {'★'.repeat(n)}
      <span aria-hidden="true" className="etoiles__vides">
        {'★'.repeat(5 - n)}
      </span>
    </span>
  );
}
