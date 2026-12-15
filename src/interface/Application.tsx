import { Route, Routes } from 'react-router';
import { libelles } from '../config/libelles';
import type { DataStore } from '../donnees/DataStore';
import { BandeauDemo } from './composants/BandeauDemo';
import { FournisseurDonnees } from './contexte/ContexteDonnees';
import { Accueil } from './ecrans/Accueil';
import { EcranTest, EntreeCandidat } from './ecrans/candidat/EcranTest';
import { EspaceCandidat } from './ecrans/candidat/EspaceCandidat';
import { Identite } from './ecrans/candidat/Identite';
import { TableauTests } from './ecrans/candidat/TableauTests';
import { Campagne } from './ecrans/recruteur/Campagne';
import { EditeurPoste } from './ecrans/recruteur/EditeurPoste';
import { EspaceRecruteur } from './ecrans/recruteur/EspaceRecruteur';
import { EcranRapport } from './ecrans/rapports/EcranRapport';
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
          <Route path="/candidat" element={<EntreeCandidat />} />
          <Route path="/candidat/identite" element={<Identite />} />
          <Route path="/candidat/tests" element={<TableauTests />} />
          <Route path="/candidat/test/:test" element={<EcranTest />} />
          <Route path="/candidat/espace" element={<EspaceCandidat />} />
          <Route path="/rapports/:rapport/:personneId?" element={<EcranRapport />} />
          <Route path="/recruteur" element={<EspaceRecruteur />} />
          <Route path="/recruteur/postes/nouveau" element={<EditeurPoste />} />
          <Route path="/recruteur/postes/:posteId" element={<EditeurPoste />} />
          <Route path="/recruteur/campagnes/:campagneId" element={<Campagne />} />
          {/* Page de référence du design system : volontairement absente de la navigation. */}
          <Route path="/design" element={<PageDesign />} />
          <Route path="*" element={<PageIntrouvable />} />
        </Routes>
      </main>
    </FournisseurDonnees>
  );
}
