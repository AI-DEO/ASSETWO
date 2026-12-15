import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router';
import { Application } from './interface/Application';
import './styles/polices';
import './styles/jetons.css';
import './styles/base.css';
import './styles/composants.css';
import './styles/ecrans.css';
import './styles/candidat.css';
import './styles/espace.css';
import './styles/rapports.css';
import './styles/recruteur.css';

const racine = document.getElementById('racine');
if (!racine) throw new Error('Élément #racine introuvable dans index.html');

createRoot(racine).render(
  <StrictMode>
    <HashRouter>
      <Application />
    </HashRouter>
  </StrictMode>,
);
