/**
 * Implémentation locale du DataStore (phase 1) : tout reste dans le navigateur (localStorage).
 * Au premier chargement, ou après « Réinitialiser la démonstration », les profils fictifs sont régénérés.
 */
import type { DataStore } from './DataStore';
import { genererDonneesDemo } from './demo';
import type { Donnees, Role } from './modele';

const CLE_DONNEES = 'motival-profils:donnees:v1';
const CLE_ROLE = 'motival-profils:role';

/** Stockage minimal (localStorage dans le navigateur, mémoire dans les tests ou si le stockage est bloqué). */
export interface StockageCleValeur {
  getItem(cle: string): string | null;
  setItem(cle: string, valeur: string): void;
  removeItem(cle: string): void;
}

export function stockageMemoire(): StockageCleValeur {
  const m = new Map<string, string>();
  return {
    getItem: (c) => m.get(c) ?? null,
    setItem: (c, v) => void m.set(c, v),
    removeItem: (c) => void m.delete(c),
  };
}

type Collection = 'personnes' | 'passations' | 'clients' | 'postes' | 'campagnes' | 'avis';

export class DataStoreLocal implements DataStore {
  private cache: Donnees | null = null;
  private ecouteurs = new Set<() => void>();

  constructor(private readonly stockage: StockageCleValeur) {}

  private charger(): Donnees {
    if (this.cache) return this.cache;
    try {
      const brut = this.stockage.getItem(CLE_DONNEES);
      if (brut) {
        const d = JSON.parse(brut) as Donnees;
        if (d.schema === 1) return (this.cache = d);
      }
    } catch {
      // Données illisibles : on repart des profils fictifs.
    }
    return (this.cache = genererDonneesDemo());
  }

  private sauver(d: Donnees) {
    this.cache = d;
    try {
      this.stockage.setItem(CLE_DONNEES, JSON.stringify(d));
    } catch {
      // Stockage plein ou bloqué : la session continue en mémoire.
    }
    this.ecouteurs.forEach((e) => e());
  }

  private remplacer<K extends Collection>(collection: K, element: Donnees[K][number]) {
    const d = this.charger();
    const liste = d[collection] as { id: string }[];
    const i = liste.findIndex((x) => x.id === (element as { id: string }).id);
    const nouvelle = i >= 0 ? liste.map((x, j) => (j === i ? element : x)) : [...liste, element];
    this.sauver({ ...d, [collection]: nouvelle });
  }

  async lire() {
    return this.charger();
  }
  async enregistrerPersonne(p: Donnees['personnes'][number]) {
    this.remplacer('personnes', p);
  }
  async enregistrerPassation(p: Donnees['passations'][number]) {
    this.remplacer('passations', p);
  }
  async enregistrerClient(c: Donnees['clients'][number]) {
    this.remplacer('clients', c);
  }
  async enregistrerPoste(p: Donnees['postes'][number]) {
    this.remplacer('postes', p);
  }
  async enregistrerCampagne(c: Donnees['campagnes'][number]) {
    this.remplacer('campagnes', c);
  }
  async enregistrerAvis(a: Donnees['avis'][number]) {
    this.remplacer('avis', a);
  }
  async supprimerAvis(id: string) {
    const d = this.charger();
    this.sauver({ ...d, avis: d.avis.filter((a) => a.id !== id) });
  }

  async lireRole(): Promise<Role> {
    const r = this.stockage.getItem(CLE_ROLE);
    return r === 'membre' || r === 'client' || r === 'candidat' ? r : 'candidat';
  }
  async changerRole(r: Role) {
    this.stockage.setItem(CLE_ROLE, r);
    this.ecouteurs.forEach((e) => e());
  }

  async effacerDonneesDemo() {
    this.stockage.removeItem(CLE_DONNEES);
    this.stockage.removeItem(CLE_ROLE);
    this.cache = null;
    this.sauver(genererDonneesDemo());
  }

  abonner(ecouteur: () => void) {
    this.ecouteurs.add(ecouteur);
    return () => void this.ecouteurs.delete(ecouteur);
  }
}
