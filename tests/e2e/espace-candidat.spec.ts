import { expect, test } from '@playwright/test';
import { devenirCandidatDemo } from './outils/candidat-demo';

const CAPTURES = process.env.CAPTURES;

test('espace candidat : synthèse, grille croisée, moteurs et logique', async ({ page }, info) => {
  await devenirCandidatDemo(page);
  await page.goto('./#/candidat/tests');
  await page.getByRole('link', { name: /Voir mon profil/ }).click();
  await expect(page).toHaveURL(/#\/candidat\/espace$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Camille Exemple' })).toBeVisible();
  await expect(page.getByText('3 tests terminés sur 3')).toBeVisible();

  // Les 3 grandes parties
  for (const t of ['Profil', 'Moteurs', 'Logique']) {
    await expect(page.getByRole('heading', { level: 2, name: t, exact: true })).toBeVisible();
  }

  // Grille croisée par défaut, clic sur un point → détail
  const point = page.locator('.grille-croisee__point').first();
  await point.click();
  await expect(page.locator('.detail-talent h4').first()).toBeVisible();

  // Bascule vers les bulles et choix d'un comportement au clavier
  await page.getByRole('button', { name: 'Personnalité', exact: true }).click();
  const bulle = page.locator('.bulle').first();
  await bulle.focus();
  await page.keyboard.press('Enter');
  await expect(bulle).toHaveAttribute('aria-pressed', 'true');

  // Pas de débordement horizontal
  const deborde = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(deborde).toBe(false);

  if (CAPTURES) {
    await page.getByRole('button', { name: 'Personnalité + motivations' }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${CAPTURES}/espace-${info.project.name}.png`, fullPage: true });
  }
});

test('espace candidat avec la seule personnalité : vue en bulles et tests à finir', async ({
  page,
}) => {
  await devenirCandidatDemo(page, 'p01', ['personnalite']);
  await page.goto('./#/candidat/espace');
  await expect(page.getByText('1 test terminé sur 3')).toBeVisible();
  await expect(page.locator('.bulle')).toHaveCount(15);
  await expect(page.getByRole('heading', { level: 2, name: 'Moteurs', exact: true })).toHaveCount(
    0,
  );
});
