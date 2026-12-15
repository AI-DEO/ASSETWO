import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { DataStore } from '../../donnees/DataStore';
import {
  DataStoreLocal,
  stockageMemoire,
  type StockageCleValeur,
} from '../../donnees/DataStoreLocal';
import type { Donnees, Role } from '../../donnees/modele';

interface ValeurContexte {
  store: DataStore;
  donnees: Donnees | null;
  role: Role;
}

const Contexte = createContext<ValeurContexte | null>(null);

/** localStorage si disponible, sinon mémoire (navigation privée stricte, tests). */
function stockageNavigateur(): StockageCleValeur {
  try {
    const cle = '__motival-test__';
    window.localStorage.setItem(cle, '1');
    window.localStorage.removeItem(cle);
    return window.localStorage;
  } catch {
    return stockageMemoire();
  }
}

export function FournisseurDonnees({
  children,
  store,
}: {
  children: ReactNode;
  store?: DataStore;
}) {
  const magasin = useMemo(() => store ?? new DataStoreLocal(stockageNavigateur()), [store]);
  const [etat, setEtat] = useState<{ donnees: Donnees | null; role: Role }>({
    donnees: null,
    role: 'candidat',
  });

  useEffect(() => {
    let actif = true;
    const recharger = () =>
      void Promise.all([magasin.lire(), magasin.lireRole()]).then(([donnees, role]) => {
        if (actif) setEtat({ donnees, role });
      });
    recharger();
    const desabonner = magasin.abonner(recharger);
    return () => {
      actif = false;
      desabonner();
    };
  }, [magasin]);

  return <Contexte.Provider value={{ store: magasin, ...etat }}>{children}</Contexte.Provider>;
}

export function useDonnees(): ValeurContexte {
  const v = useContext(Contexte);
  if (!v) throw new Error('useDonnees doit être utilisé dans <FournisseurDonnees>');
  return v;
}
