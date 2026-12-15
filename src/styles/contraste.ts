/** Rapport de contraste WCAG 2.1 entre deux couleurs hexadécimales (#RRGGBB). Fonction pure. */
export function contraste(hexA: string, hexB: string): number {
  const [la, lb] = [luminance(hexA), luminance(hexB)];
  const [clair, sombre] = la > lb ? [la, lb] : [lb, la];
  return Math.round(((clair + 0.05) / (sombre + 0.05)) * 100) / 100;
}

function luminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m || !m[1]) throw new RangeError(`couleur invalide : ${hex}`);
  const n = parseInt(m[1], 16);
  const canaux = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const [r = 0, g = 0, b = 0] = canaux;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Les associations texte / fond utilisées par l'interface, vérifiées par les tests unitaires. */
export const PAIRES_UTILISEES = [
  { nom: 'Blanc sur bleu (bandeaux, moitié A)', texte: '#FFFFFF', fond: '#005CA2', min: 4.5 },
  { nom: 'Blanc sur bleu foncé (bandeau démo)', texte: '#FFFFFF', fond: '#003F70', min: 4.5 },
  { nom: 'Bleu clair sur bleu (petites mentions)', texte: '#E6F0F8', fond: '#005CA2', min: 4.5 },
  { nom: 'Noir sur vert (bouton principal, bande 1)', texte: '#070707', fond: '#96BF0D', min: 4.5 },
  { nom: 'Bleu sur blanc (moitié B, titres)', texte: '#005CA2', fond: '#FFFFFF', min: 4.5 },
  { nom: 'Bleu foncé sur bleu clair (bande 2)', texte: '#003F70', fond: '#E6F0F8', min: 4.5 },
  { nom: 'Gris sur blanc (texte secondaire)', texte: '#54595F', fond: '#FFFFFF', min: 4.5 },
  { nom: 'Vert foncé sur vert clair (niveau 4)', texte: '#4F6B00', fond: '#F1F7DC', min: 4.5 },
  { nom: 'Vert sur bleu (grand titre uniquement)', texte: '#96BF0D', fond: '#005CA2', min: 3 },
] as const;
