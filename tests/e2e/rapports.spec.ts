import { expect, test, type Page } from '@playwright/test';
import { devenirCandidatDemo } from './outils/candidat-demo';

// Rapports A4 (docs/06). PDF facultatifs : PDF=dossier (bureau uniquement).
const PDF = process.env.PDF;
const CAPTURES = process.env.CAPTURES;

async function enTantQue(page: Page, role: string) {
  await page.goto('./');
  await page.evaluate((r) => localStorage.setItem('motival-profils:role', r), role);
  await page.reload();
}

const RAPPORTS = [
  ['personnalite', 'Profil de personnalité', 11],
  ['comportements', 'Comportements clés', 15],
  ['motivations', 'Profil de motivations', 13],
  ['raisonnement', 'Potentiel de raisonnement', 10],
] as const;

for (const [id, titre, pages] of RAPPORTS) {
  test(`rapport ${id} (version recruteur) : ${pages} pages A4 sans débordement`, async ({
    page,
  }, info) => {
    await enTantQue(page, 'membre');
    await page.goto(`./#/rapports/${id}/p01`);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();
    await expect(page.locator('.page')).toHaveCount(pages);
    await expect(page.getByRole('button', { name: 'Télécharger le PDF' })).toBeVisible();
    // Aucun contenu ne dépasse de sa page A4
    const debordements = await page
      .locator('.page__corps')
      .evaluateAll((els) =>
        els.map((e, i) => (e.scrollHeight > e.clientHeight + 1 ? i + 2 : 0)).filter(Boolean),
      );
    expect(debordements).toEqual([]);
    if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/${id}-${info.project.name}.png` });
    if (PDF && info.project.name === 'bureau') {
      await page.emulateMedia({ media: 'print' });
      await page.pdf({
        path: `${PDF}/Motival - ${titre} - Exemple.pdf`,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
      });
    }
  });
}

test('le candidat retrouve ses rapports dans son espace, en version candidat', async ({ page }) => {
  await devenirCandidatDemo(page);
  await page.goto('./#/candidat/espace');
  await page.getByRole('link', { name: 'Ouvrir : Profil de personnalité' }).click();
  await expect(page.getByText('Version remise à la personne').first()).toBeVisible();
  // Pas de page « Points d'alerte » dans la version candidat
  await expect(page.locator('.page')).toHaveCount(10);
  await expect(page.getByRole('heading', { level: 2, name: 'Points d’alerte' })).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 2, name: "Points d'alerte" })).toHaveCount(0);
  // Un candidat ne peut pas ouvrir le rapport d'une autre personne
  await page.goto('./#/rapports/motivations/p02');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Profil de motivations' }),
  ).toBeVisible();
  await expect(page.locator('.couverture__nom')).toHaveText('Camille Exemple');
  await expect(page.getByRole('heading', { level: 2, name: "Questions d'entretien" })).toHaveCount(
    0,
  );
});
