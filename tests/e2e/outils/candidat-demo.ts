import type { Page } from '@playwright/test';

/**
 * Prépare le navigateur comme si la personne « moi » avait déjà passé ses tests :
 * on recopie les passations d'un profil fictif de démonstration (p01 par défaut).
 */
export async function devenirCandidatDemo(page: Page, source = 'p01', tests?: string[]) {
  // L'identité saisie à l'écran fait la première écriture des données dans le navigateur.
  await page.goto('./#/candidat/identite');
  await page.getByLabel('Prénom').fill('Camille');
  await page.getByLabel('Nom', { exact: true }).fill('Exemple');
  await page.getByText('au féminin').click();
  await page.getByRole('button', { name: 'Continuer →' }).click();
  await page.waitForURL(/#\/candidat\/tests$/);
  await page.waitForFunction(() => localStorage.getItem('motival-profils:donnees:v1') !== null);
  await page.evaluate(
    ([src, filtre]) => {
      const cle = 'motival-profils:donnees:v1';
      const d = JSON.parse(localStorage.getItem(cle)!);
      const p = d.personnes.find((x: { id: string }) => x.id === src);
      const moi = d.personnes.find((x: { id: string }) => x.id === 'moi');
      Object.assign(moi, { posteActuel: p.posteActuel });
      d.passations = d.passations.filter((x: { personneId: string }) => x.personneId !== 'moi');
      for (const pa of d.passations.filter((x: { personneId: string }) => x.personneId === src)) {
        if (!filtre || (filtre as string[]).includes(pa.test))
          d.passations.push({ ...pa, id: `${pa.id}-moi`, personneId: 'moi' });
      }
      localStorage.setItem(cle, JSON.stringify(d));
    },
    [source, tests ?? null] as const,
  );
  // L'application garde ses données en mémoire : on recharge pour relire le stockage.
  await page.reload();
}
