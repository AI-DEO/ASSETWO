import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { NOM_APPLICATION } from '../../src/config/application';
import { Application } from '../../src/interface/Application';

function afficher(chemin = '/') {
  return render(
    <MemoryRouter initialEntries={[chemin]}>
      <Application />
    </MemoryRouter>,
  );
}

describe('Accueil', () => {
  it('affiche le titre de démonstration', () => {
    afficher();
    expect(
      screen.getByRole('heading', { level: 1, name: `${NOM_APPLICATION} — démonstration` }),
    ).toBeInTheDocument();
  });

  it('affiche les mentions obligatoires de la phase 1', () => {
    afficher();
    expect(screen.getByText('Démonstration — profils fictifs')).toBeInTheDocument();
    expect(screen.getByText('Prototype — scores non étalonnés')).toBeInTheDocument();
  });

  it('n’affiche jamais le nom de code du dépôt', () => {
    const { container } = afficher();
    expect(container.textContent).not.toMatch(/assetwo/i);
  });

  it('présente les trois tests', () => {
    afficher();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Personnalité',
      'Motivations',
      'Raisonnement',
    ]);
  });
});

describe('Page introuvable', () => {
  it('propose de revenir à l’accueil', () => {
    afficher('/nimporte-quoi');
    expect(screen.getByRole('heading', { level: 1, name: 'Page introuvable' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: "Revenir à l'accueil" })).toBeInTheDocument();
  });
});
