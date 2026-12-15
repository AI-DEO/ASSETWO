import { Route, Routes } from 'react-router';
import { libelles } from '../config/libelles';
import { BandeauDemo } from './composants/BandeauDemo';
import { Accueil } from './ecrans/Accueil';
import { PageDesign } from './ecrans/PageDesign';
import { PageIntrouvable } from './ecrans/PageIntrouvable';

export function Application() {
  return (
    <>
      <a href="#contenu" className="lien-evitement">
        {libelles.allerAuContenu}
      </a>
      <BandeauDemo />
      <main id="contenu">
        <Routes>
          <Route path="/" element={<Accueil />} />
          {/* Page de référence du design system : volontairement absente de la navigation. */}
          <Route path="/design" element={<PageDesign />} />
          <Route path="*" element={<PageIntrouvable />} />
        </Routes>
      </main>
    </>
  );
}
