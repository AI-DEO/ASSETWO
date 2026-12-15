import { Route, Routes } from 'react-router';
import { BandeauDemo } from './composants/BandeauDemo';
import { EnTete } from './composants/EnTete';
import { Accueil } from './ecrans/Accueil';
import { PageIntrouvable } from './ecrans/PageIntrouvable';

export function Application() {
  return (
    <>
      <BandeauDemo />
      <EnTete />
      <main id="contenu" className="conteneur">
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="*" element={<PageIntrouvable />} />
        </Routes>
      </main>
    </>
  );
}
