import { fireEvent, render, screen } from '@testing-library/react';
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
  it('affiche le nom de la démonstration et l’accroche', () => {
    afficher();
    expect(screen.getByText(`${NOM_APPLICATION} — démonstration`)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Votre profil, en trois temps.',
    );
  });

  it('affiche les mentions obligatoires de la phase 1', () => {
    afficher();
    expect(screen.getByText('Démonstration — profils fictifs')).toBeInTheDocument();
    expect(screen.getByText('Prototype — scores non étalonnés')).toBeInTheDocument();
    expect(screen.getByText(/jamais une décision automatique/)).toBeInTheDocument();
  });

  it('n’affiche jamais le nom de code du dépôt', () => {
    const { container } = afficher();
    expect(container.textContent).not.toMatch(/assetwo/i);
  });

  it('présente les trois tests dans l’ordre', () => {
    afficher();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Test 1 : Personnalité',
      'Test 2 : Motivations',
      'Test 3 : Raisonnement',
    ]);
  });

  it('le bouton A+ active le mode grand texte', () => {
    afficher();
    const bouton = screen.getByRole('button', { name: 'Agrandir le texte' });
    expect(bouton).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(bouton);
    expect(bouton).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveClass('grand-texte');
    fireEvent.click(bouton);
    expect(document.documentElement).not.toHaveClass('grand-texte');
  });
});

describe('Page design', () => {
  it('montre les composants et le choix en duel réagit au clic', () => {
    afficher('/design');
    expect(screen.getByRole('heading', { level: 1, name: 'Plein champ' })).toBeInTheDocument();
    const a = screen.getByRole('button', { name: /Je suis toujours en mouvement/ });
    fireEvent.click(a);
    expect(a).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('progressbar')).toHaveLength(2);
  });
});

describe('Page introuvable', () => {
  it('propose de revenir à l’accueil', () => {
    afficher('/nimporte-quoi');
    expect(screen.getByRole('heading', { level: 1, name: 'Page introuvable' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: "Revenir à l'accueil" })).toBeInTheDocument();
  });
});

describe('Sélecteur de rôle', () => {
  it('ouvre l’espace recruteur quand on choisit « Membre Motival »', async () => {
    const { findByRole, getByLabelText } = afficher();
    fireEvent.change(getByLabelText('Voir en tant que'), { target: { value: 'membre' } });
    expect(
      await findByRole('heading', { level: 1, name: 'Espace membre Motival' }),
    ).toBeInTheDocument();
    expect(await findByRole('heading', { name: 'Vivier de candidats' })).toBeInTheDocument();
  });

  it('demande une confirmation avant de réinitialiser la démonstration', () => {
    afficher();
    const bouton = screen.getByRole('button', { name: 'Réinitialiser la démonstration' });
    fireEvent.click(bouton);
    expect(bouton).toHaveAccessibleName('Tout effacer ? Cliquez pour confirmer');
  });
});
