import { expect, test } from '@playwright/test';

test('la page d’accueil s’affiche avec le bandeau démo, le logo et les polices locales', async ({
  page,
}) => {
  await page.goto('./');
  await expect(page).toHaveTitle('Motival Profils — démonstration');
  await expect(page.getByText('Motival Profils — démonstration')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('trois');
  await expect(page.getByText('Démonstration — profils fictifs')).toBeVisible();
  await expect(page.getByText('Prototype — scores non étalonnés')).toBeVisible();

  const logo = page.getByRole('img', { name: /Réseau Motival/ });
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

  // Les polices sont servies par l'application elle-même (pas Google Fonts).
  const polices = await page.evaluate(async () => {
    await document.fonts.ready;
    return ['700 20px Comfortaa', '400 16px Nunito'].map((f) => document.fonts.check(f));
  });
  expect(polices).toEqual([true, true]);
});

test('aucun défilement horizontal', async ({ page }) => {
  for (const chemin of ['./', './#/design', './#/recruteur']) {
    await page.goto(chemin);
    // Attendre la fin du chargement des données (sinon on mesure l'écran d'attente)
    await expect(page.locator('main')).not.toContainText('Chargement');
    await page.waitForLoadState('networkidle');
    const debordement = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(debordement, chemin).toBeLessThanOrEqual(0);
  }
});

test('« Commencer » mène au parcours candidat, au clavier', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Commencer →' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Faisons connaissance' })).toBeVisible();
  await expect(page.getByLabel('Prénom')).toBeVisible();
});

test('une adresse inconnue affiche la page introuvable', async ({ page }) => {
  await page.goto('./#/inconnue');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page introuvable');
  await page.getByRole('link', { name: "Revenir à l'accueil" }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Votre profil');
});
