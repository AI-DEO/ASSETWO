import { expect, test, type Page } from '@playwright/test';

// Espace recruteur (docs/07). Captures facultatives : CAPTURES=dossier.
const CAPTURES = process.env.CAPTURES;

async function enTantQue(page: Page, role: string) {
  await page.goto('./');
  await page.evaluate((r) => localStorage.setItem('motival-profils:role', r), role);
  await page.reload();
}
async function sansDefilementHorizontal(page: Page) {
  const d = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(d).toBeLessThanOrEqual(0);
}

test('créer un poste depuis une annonce : critères discriminatoires signalés, campagne créée', async ({
  page,
}) => {
  await enTantQue(page, 'membre');
  await page.goto('./#/recruteur');
  await page.getByRole('link', { name: '+ Nouveau poste' }).click();
  await page.getByText('Une annonce collée').click();
  await page.getByLabel('Intitulé du poste').fill('Conseiller de dépôt');
  await page
    .getByLabel('Texte de l’annonce')
    .fill(
      'Nous cherchons un jeune homme pour l’accueil des clients du dépôt, avec rigueur et sens du service.',
    );
  await page.getByRole('button', { name: 'Analyser l’annonce' }).click();
  const alerte = page.getByRole('alert').filter({ hasText: 'Critères discriminatoires' });
  await expect(alerte).toContainText('âge');
  await expect(alerte).toContainText('sexe');
  // Les suggestions ont coché des traits ; on complète les leviers jusqu'à 5
  const cases = page.locator('.case-levier input:not(:checked)');
  while ((await page.locator('.case-levier input:checked').count()) < 5)
    await cases.first().check();
  if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/poste-annonce.png`, fullPage: true });
  await page.getByRole('button', { name: 'Enregistrer le poste' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Recrutement Conseiller de dépôt' }),
  ).toBeVisible();
  await expect(page.locator('.colonne-campagne__vide').first()).toBeVisible();
});

test('campagne : déplacer, noter, refuser avec aperçu d’e-mail, réintégrer, comparer, exporter', async ({
  page,
}, info) => {
  await enTantQue(page, 'membre');
  await page.goto('./#/recruteur/campagnes/ca-1');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Technico-commercial secteur Nord' }),
  ).toBeVisible();
  await sansDefilementHorizontal(page);
  if (CAPTURES)
    await page.screenshot({
      path: `${CAPTURES}/campagne-${info.project.name}.png`,
      fullPage: true,
    });

  // Déplacer par le menu (clavier, téléphone)
  const premiere = page.locator('.colonne-campagne').first();
  const carte = premiere.locator('.carte-candidat').first();
  const nom = (await carte.locator('.carte-candidat__nom').textContent())!;
  await carte.getByLabel(`Déplacer vers… ${nom}`).selectOption({ label: 'Entretien RH' });
  await expect(page.locator('.colonne-campagne').nth(2)).toContainText(nom);

  // Glisser-déposer (souris) sur ordinateur
  if (info.project.name === 'bureau') {
    const source = page.locator('.carte-candidat', { hasText: nom });
    const cible = page.locator('.colonne-campagne').nth(3);
    // Point d'arrivée en haut de la colonne : évite un défilement vertical pendant le geste.
    await source
      .locator('.carte-candidat__infos')
      .dragTo(cible, { targetPosition: { x: 30, y: 70 } });
    await expect(page.locator('.colonne-campagne').nth(3)).toContainText(nom);
  }

  // Fiche candidat + avis
  await page.getByRole('button', { name: nom, exact: true }).click();
  const fiche = page.getByRole('dialog', { name: nom });
  await expect(fiche).toBeVisible();
  await expect(
    fiche.getByText('aucun candidat n’est écarté automatiquement', { exact: false }),
  ).toBeVisible();
  await fiche.getByText('4 étoiles sur 5').click({ force: true });
  await fiche.getByLabel('Commentaire').fill('Très bon échange.');
  await fiche.getByRole('button', { name: 'Publier l’avis' }).click();
  await expect(fiche.getByText('Très bon échange.')).toBeVisible();
  if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/fiche-${info.project.name}.png` });
  await fiche.getByRole('button', { name: 'Refuser' }).click();
  const refus = page.getByRole('dialog', { name: 'Refuser la candidature' });
  await expect(refus.getByLabel('Message')).toHaveValue(/aucun e-mail|Nous vous remercions/);
  await refus.getByRole('button', { name: 'Confirmer le refus' }).click();
  await page.getByRole('button', { name: 'Fermer' }).click();
  await page.getByRole('tab', { name: /Refusés/ }).click();
  await expect(page.locator('.liste-refuses')).toContainText(nom);
  await page.getByLabel(`Sélectionner ${nom}`).check();
  await page.getByRole('button', { name: 'Réintégrer' }).click();
  await page.getByRole('tab', { name: /Candidats/ }).click();
  await expect(page.locator('.colonnes-campagne')).toContainText(nom);

  // Comparaison de 2 candidats
  const coches = page.locator('.colonnes-campagne .carte-candidat input[type=checkbox]');
  await coches.nth(0).check();
  await coches.nth(1).check();
  await page.getByRole('button', { name: 'Comparer' }).click();
  await expect(
    page.getByRole('dialog', { name: 'Comparaison' }).locator('.comparaison__colonne'),
  ).toHaveCount(2);
  if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/comparaison-${info.project.name}.png` });
  await page.getByRole('button', { name: 'Fermer' }).click();

  // Export CSV anonymisé par défaut
  const telechargement = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter (CSV)' }).click();
  const fichier = await telechargement;
  const contenu = await (
    await import('node:fs/promises')
  ).readFile((await fichier.path())!, 'utf8');
  expect(contenu).toContain('Candidat 1;');
  expect(contenu).not.toContain(nom);
});

test('tri, filtres et ajout d’une étape', async ({ page }) => {
  await enTantQue(page, 'membre');
  await page.goto('./#/recruteur/campagnes/ca-1');
  const total = await page.locator('.colonnes-campagne .carte-candidat').count();
  await page.getByText('Filtres').click();
  await page.getByLabel('Adéquation minimale').selectOption({ label: '75 %' });
  expect(await page.locator('.colonnes-campagne .carte-candidat').count()).toBeLessThanOrEqual(
    total,
  );
  await page.getByLabel('Adéquation minimale').selectOption({ label: 'Aucun' });
  await page.getByLabel('Trier par').selectOption({ label: 'Note des intervenants' });
  await page.getByLabel('Nom de l’étape').fill('Mise en situation');
  await page.getByRole('button', { name: '+ Ajouter une étape' }).click();
  await expect(page.getByRole('region', { name: /Mise en situation/ })).toBeVisible();
});

test('un client ne voit que les postes de son entreprise ; vivier avec meilleure adéquation', async ({
  page,
}) => {
  await enTantQue(page, 'client');
  await page.goto('./#/recruteur');
  await expect(page.getByRole('heading', { level: 1, name: 'Espace client' })).toBeVisible();
  const cartes = page.locator('.carte-campagne');
  await expect(cartes.first()).toBeVisible();
  for (const t of await cartes.locator('.carte-campagne__client').allTextContents())
    expect(t).toBe("Coopérative Terres d'Exemple");
  await page.getByRole('tab', { name: 'Vivier' }).click();
  await expect(page.getByRole('row').nth(1)).toContainText('%');
  await sansDefilementHorizontal(page);
});
