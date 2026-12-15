import { expect, test } from '@playwright/test';

test('le sélecteur de rôle mène à l’espace recruteur et la réinitialisation ramène au candidat', async ({
  page,
}) => {
  await page.goto('./');
  await page.getByLabel('Voir en tant que').selectOption('membre');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Espace membre Motival' }),
  ).toBeVisible();
  await expect(page.locator('.carte-campagne')).toHaveCount(5);
  await page.getByRole('tab', { name: 'Vivier' }).click();
  await expect(page.getByRole('row')).toHaveCount(21);

  // Le rôle est conservé au rechargement.
  await page.reload();
  await expect(page.getByLabel('Voir en tant que')).toHaveValue('membre');

  const reinit = page.getByRole('button', { name: 'Réinitialiser la démonstration' });
  await reinit.click();
  await page.getByRole('button', { name: /Tout effacer/ }).click();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByLabel('Voir en tant que')).toHaveValue('candidat');
});
