/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Chemins relatifs (« ./ ») : le même build fonctionne sur GitHub Pages
// (https://ai-deo.github.io/ASSETWO/) et plus tard à la racine d'un domaine OVH.
// Le routage se fait par « # » (HashRouter), donc aucune configuration serveur n'est nécessaire.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['tests/unitaires/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/unitaires/preparation.ts'],
  },
});
