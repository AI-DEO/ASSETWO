import { Route, Routes } from 'react-router';
import { libelles } from '../config/libelles';
import type { DataStore } from '../donnees/DataStore';
import { BandeauDemo } from './composants/BandeauDemo';
import { FournisseurDonnees } from './contexte/ContexteDonnees';
import { Accueil } from './ecrans/Accueil';
import { EspaceRecruteur } from './ecrans/recruteur/EspaceRecruteur';
import { PageDesign } from './ecrans/PageDesign';
import { PageIntrouvable } from './ecrans/PageIntrouvable';

export function Application({ store }: { store?: DataStore }) {
  return (
    <FournisseurDonnees store={store}>
      <a href="#contenu" className="lien-evitement">
        {libelles.allerAuContenu}
      </a>
      <BandeauDemo />
      <main id="contenu">
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/recruteur" element={<EspaceRecruteur />} />
          {/* Page de référence du design system : volontairement absente de la navigation. */}
          <Route path="/design" element={<PageDesign />} />
          <Route path="*" element={<PageIntrouvable />} />
        </Routes>
      </main>
    </FournisseurDonnees>
  );
}
