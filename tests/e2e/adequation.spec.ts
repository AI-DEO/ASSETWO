import { expect, test, type Page } from '@playwright/test';
import { devenirCandidatDemo } from './outils/candidat-demo';

// Rapport 5 (adéquation) et guide d'entretien imprimable (docs/06, docs/07).
const PDF = process.env.PDF;
const CAPTURES = process.env.CAPTURES;

async function enTantQue(page: Page, role: string) {
  await page.goto('./');
  await page.evaluate((r) => localStorage.setItem('motival-profils:role', r), role);
  await page.reload();
}

async function sansDebordement(page: Page) {
  const debordements = await page
    .locator('.page__corps')
    .evaluateAll((els) =>
      els.map((e, i) => (e.scrollHeight > e.clientHeight + 1 ? i + 2 : 0)).filter(Boolean),
    );
  expect(debordements).toEqual([]);
}

async function enregistrerPdf(page: Page, nom: string) {
  await page.emulateMedia({ media: 'print' });
  await page.pdf({
    path: `${PDF}/${nom}.pdf`,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
  });
  await page.emulateMedia({ media: 'screen' });
}

test('depuis la fiche candidat : rapport d’adéquation (17 pages) puis guide d’entretien (10 pages)', async ({
  page,
}, info) => {
  await enTantQue(page, 'membre');
  // p17 a passé les 3 tests (campagne ca-1, poste po-1)
  await page.goto('./#/rapports/adequation/p17?poste=po-1');
  await expect(page.locator('.page')).toHaveCount(17);
  await expect(page.getByRole('heading', { level: 2, name: 'Synthèse' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: "Guide d'entretien" })).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Questions sur les motivations' }),
  ).toBeVisible();
  // Jamais de vocabulaire de rejet
  await expect(page.locator('.document')).not.toContainText(/inadapt|à rejeter|éliminé/i);
  await expect(page.locator('.document')).toContainText('Prototype — scores non étalonnés');
  await sansDebordement(page);
  if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/adequation-${info.project.name}.png` });
  if (PDF && info.project.name === 'bureau')
    await enregistrerPdf(page, 'Motival - Adéquation à un poste - Exemple');

  // Guide d'entretien seul, avec cases à cocher, note 1-4 et zone de notes
  await page.goto('./#/rapports/entretien/p17?poste=po-1');
  await expect(page.locator('.page')).toHaveCount(10);
  const premiere = page.locator('.page').nth(2);
  await expect(premiere.getByRole('checkbox')).toHaveCount(6);
  await expect(premiere.getByRole('radio')).toHaveCount(4);
  // Remplissage à l'écran sur ordinateur (sur téléphone l'aperçu A4 est réduit par CSS zoom).
  if (info.project.name === 'bureau') {
    await premiere.getByRole('checkbox').first().check();
    await premiere.getByRole('radio', { name: '3' }).check();
    await premiere.getByRole('textbox').fill('Exemple précis donné, résultat chiffré.');
  }
  await expect(
    page.getByRole('heading', { level: 2, name: "Synthèse de l'entretien" }),
  ).toBeVisible();
  await sansDebordement(page);
  if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/entretien-${info.project.name}.png` });
  if (PDF && info.project.name === 'bureau')
    await enregistrerPdf(page, "Motival - Guide d'entretien - Exemple");
});

test('lien depuis la fiche candidat et test manquant signalé', async ({ page }) => {
  await enTantQue(page, 'membre');
  await page.goto('./#/recruteur/campagnes/ca-1');
  await page.locator('.carte-candidat').first().locator('.carte-candidat__nom').click();
  await page.getByRole('link', { name: 'Rapport d’adéquation' }).click();
  await expect(page).toHaveURL(/#\/rapports\/adequation\/p\d+\?poste=po-1/);
  await expect(page.locator('.page').first()).toBeVisible();
  // p12 n'a pas terminé tous ses tests : le rapport le dit, sans bloquer
  await page.goto('./#/rapports/adequation/p12?poste=po-1');
  await expect(page.getByText("Un des tests n'est pas terminé", { exact: false })).toBeVisible();
  await sansDebordement(page);
});

test('un candidat ne peut pas ouvrir de rapport d’adéquation', async ({ page }) => {
  await devenirCandidatDemo(page);
  await page.goto('./#/rapports/adequation/moi?poste=po-1');
  await expect(page.getByText('Ce rapport n’existe pas.')).toBeVisible();
  await expect(page.locator('.page')).toHaveCount(0);
});
