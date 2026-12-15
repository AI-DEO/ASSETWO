import { expect, test, type Page } from '@playwright/test';

// Parcours complet des 3 tests (docs/02, critères d'acceptation). Captures facultatives : CAPTURES=dossier.
const dossier = process.env.CAPTURES;
async function capture(page: Page, nom: string, projet: string) {
  if (dossier) await page.screenshot({ path: `${dossier}/${nom}-${projet}.png`, fullPage: true });
}
async function sansDefilementHorizontal(page: Page) {
  const d = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(d).toBeLessThanOrEqual(0);
}
const compteur = (page: Page) => page.locator('.en-tete-test__compteur');

test('un candidat passe les trois tests de bout en bout, avec pause et reprise', async ({
  page,
}, info) => {
  test.setTimeout(180_000);
  const projet = info.project.name;
  const auClavier = projet === 'bureau';

  // Accueil → identité
  await page.goto('./');
  await page.getByRole('button', { name: 'Commencer →' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Faisons connaissance' })).toBeVisible();
  await page.getByRole('button', { name: 'Continuer →' }).click();
  await expect(page.getByText('Indiquez un prénom pour continuer.')).toBeVisible();
  await page.getByLabel('Prénom').fill('Camille');
  await page.getByLabel('Nom', { exact: true }).fill('Exemple');
  await page.getByText('au féminin').click();
  await capture(page, '01-identite', projet);
  await page.getByRole('button', { name: 'Continuer →' }).click();

  // Tableau de bord
  await expect(page.getByRole('heading', { level: 1, name: 'Bonjour Camille !' })).toBeVisible();
  await capture(page, '02-tableau', projet);
  await page.getByRole('link', { name: /Commencer le test : Personnalité/ }).click();

  // ---------- Personnalité ----------
  await expect(page.getByRole('heading', { level: 1, name: 'Personnalité' })).toBeVisible();
  await sansDefilementHorizontal(page);
  await capture(page, '03-consignes-personnalite', projet);
  await page.getByRole('button', { name: 'Commencer le test' }).click();
  await expect(compteur(page)).toHaveText(' · 1 / 70');
  await sansDefilementHorizontal(page);
  await capture(page, '04-question-personnalite', projet);
  // Les zones de réponse sont visibles sans défiler sur un petit écran.
  await expect(page.locator('.choix-duel__moitie--a')).toBeInViewport();
  await expect(page.locator('.choix-duel__moitie--b')).toBeInViewport();

  for (let i = 0; i < 70; i++) {
    if (i === 10) {
      // Fermeture et retour : reprise à la même question.
      await page.reload();
      await expect(compteur(page)).toHaveText(' · 11 / 70');
      // Retour à la question précédente puis on répond à nouveau.
      if (auClavier) await page.keyboard.press('Backspace');
      else await page.getByRole('button', { name: '← Question précédente' }).click();
      await expect(compteur(page)).toHaveText(' · 10 / 70');
      if (auClavier) await page.keyboard.press('ArrowUp');
      else await page.getByRole('button', { name: 'Les deux' }).click();
      await expect(compteur(page)).toHaveText(' · 11 / 70');
    }
    if (auClavier) await page.keyboard.press(i % 3 === 0 ? 'ArrowLeft' : 'ArrowRight');
    else await page.locator(i % 2 ? '.choix-duel__moitie--a' : '.choix-duel__moitie--b').click();
    if (i < 69) await expect(compteur(page)).toHaveText(` · ${i + 2} / 70`);
  }
  await expect(
    page.getByRole('heading', { level: 1, name: 'Test terminé, merci !' }),
  ).toBeVisible();
  await expect(page.getByText(/Votre style dominant/)).toBeVisible();
  await capture(page, '05-fin-personnalite', projet);
  await page.getByRole('link', { name: /Passer au test « Motivations »/ }).click();

  // ---------- Motivations ----------
  await page.getByRole('button', { name: 'Commencer le test' }).click();
  await expect(compteur(page)).toHaveText(' · 1 / 90');
  await sansDefilementHorizontal(page);
  await capture(page, '06-question-motivations', projet);
  for (let i = 0; i < 90; i++) {
    if (i === 45) {
      await expect(page.getByRole('heading', { name: 'Vous êtes à mi-parcours !' })).toBeVisible();
      await capture(page, '07-mi-parcours', projet);
      await page.getByRole('button', { name: 'Continuer' }).click();
    }
    if (auClavier) await page.keyboard.press(String((i % 4) + 1));
    else
      await page
        .getByRole('button', {
          name: ['Nettement A', 'Plutôt A', 'Plutôt B', 'Nettement B'][i % 4]!,
        })
        .click();
    if (i < 89 && i !== 44) await expect(compteur(page)).toHaveText(` · ${i + 2} / 90`);
  }
  await expect(page.getByText(/Ce qui vous donne le plus d’énergie/)).toBeVisible();
  await page.getByRole('link', { name: /Passer au test « Raisonnement »/ }).click();

  // ---------- Raisonnement : tutoriel ----------
  await expect(page.getByRole('heading', { level: 1, name: 'Raisonnement' })).toBeVisible();
  await page.getByRole('button', { name: 'Commencer le test' }).click();
  for (let n = 0; n < 4; n++) {
    await expect(page.getByText(`Exemple ${n + 1} sur 4`)).toBeVisible();
    const options = page.getByRole('radio');
    if (n === 0) {
      await sansDefilementHorizontal(page);
      await capture(page, '08-tutoriel', projet);
      // Glisser-déposer d'une proposition dans la case vide.
      const source = await options.nth(2).boundingBox();
      const cible = await page.getByRole('img', { name: 'Case à compléter' }).boundingBox();
      await page.mouse.move(source!.x + source!.width / 2, source!.y + source!.height / 2);
      await page.mouse.down();
      await page.mouse.move(cible!.x + 10, cible!.y + 10, { steps: 8 });
      await page.mouse.move(cible!.x + cible!.width / 2, cible!.y + cible!.height / 2, {
        steps: 4,
      });
      await page.mouse.up();
      await expect(page.getByRole('img', { name: /Case complétée/ })).toBeVisible();
    } else {
      await options.nth(n).click();
    }
    await page.getByRole('button', { name: 'Valider' }).click();
    await expect(page.getByText(/Règle :/)).toBeVisible();
    if (n === 0) await capture(page, '09-tutoriel-corrige', projet);
    await page
      .getByRole('button', { name: n < 3 ? 'Exemple suivant' : 'J’ai compris, je commence' })
      .click();
  }

  // ---------- Raisonnement : 12 problèmes adaptatifs ----------
  await page.getByRole('button', { name: 'Lancer le test' }).click();
  for (let i = 0; i < 12; i++) {
    await expect(compteur(page)).toHaveText(` · ${i + 1} / 12`);
    if (i === 0) {
      await sansDefilementHorizontal(page);
      await capture(page, '10-probleme', projet);
    }
    if (i === 5) {
      await page.getByRole('button', { name: 'Passer' }).click();
      continue;
    }
    if (auClavier) {
      await page.getByRole('radio').first().focus();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
    } else {
      await page
        .getByRole('radio')
        .nth(i % 6)
        .click();
      await page.getByRole('button', { name: 'Valider' }).click();
    }
  }
  await expect(page.getByText(/Votre façon d’aborder les problèmes/)).toBeVisible();
  await capture(page, '11-fin-raisonnement', projet);

  // Tableau de bord : tout est terminé.
  await page.getByRole('link', { name: 'Retour à mes tests' }).click();
  await expect(
    page.getByText('Bravo, les trois tests sont terminés. Merci pour votre temps !'),
  ).toBeVisible();
  await capture(page, '12-tableau-termine', projet);

  // Les résultats sont calculés et visibles côté membre Motival.
  await page.getByLabel('Voir en tant que').selectOption('membre');
  await page.getByRole('tab', { name: 'Vivier' }).click();
  await expect(page.getByRole('row', { name: /Camille Exemple/ })).toContainText(
    'Personnalité · Motivations · Raisonnement',
  );
});

test('le test de personnalité s’interrompt : pause puis reprise depuis le tableau de bord', async ({
  page,
}) => {
  await page.goto('./#/candidat/identite');
  await page.getByLabel('Prénom').fill('Dominique');
  await page.getByRole('button', { name: 'Continuer →' }).click();
  await page.getByRole('link', { name: /Commencer le test : Personnalité/ }).click();
  await page.getByRole('button', { name: 'Commencer le test' }).click();
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Aucune des deux' }).click();
    await expect(compteur(page)).toHaveText(` · ${i + 2} / 70`);
  }
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.getByText('3 / 70')).toBeVisible();
  await page.getByRole('link', { name: /Reprendre : Personnalité/ }).click();
  await expect(compteur(page)).toHaveText(' · 4 / 70');
});
