import { expect, test } from '@playwright/test';

test('la page d’accueil s’affiche avec le bandeau démo et le logo', async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveTitle('Motival Profils — démonstration');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Motival Profils — démonstration',
  );
  await expect(page.getByText('Démonstration — profils fictifs')).toBeVisible();
  await expect(page.getByText('Prototype — scores non étalonnés')).toBeVisible();

  const logo = page.getByRole('img', { name: /Réseau Motival/ });
  await expect(logo).toBeVisible();
  // Le logo est bien chargé (et pas une image cassée).
  expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test('aucun défilement horizontal', async ({ page }) => {
  await page.goto('./');
  const debordement = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(debordement).toBeLessThanOrEqual(0);
});

test('une adresse inconnue affiche la page introuvable', async ({ page }) => {
  await page.goto('./#/inconnue');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page introuvable');
  await page.getByRole('link', { name: "Revenir à l'accueil" }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Motival Profils — démonstration',
  );
});
