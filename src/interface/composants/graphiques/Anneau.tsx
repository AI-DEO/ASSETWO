/** Anneau segmenté (synthèse) : valeurs proportionnelles, texte au centre. */
export function Anneau({
  valeurs,
  couleurs,
  centre,
  sousTitre,
  libelle,
}: {
  valeurs: number[];
  couleurs: string[];
  centre: string;
  sousTitre: string;
  libelle: string;
}) {
  const r = 58;
  const c = 75;
  const C = 2 * Math.PI * r;
  const total = valeurs.reduce((a, b) => a + b, 0) || 1;
  // Début de chaque segment (somme des segments précédents)
  const debuts = valeurs.map((_, i) => valeurs.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <svg viewBox="0 0 150 150" role="img" aria-label={libelle} className="anneau">
      <circle cx={c} cy={c} r={r} fill="none" stroke="#E3E6E8" strokeWidth="16" />
      {valeurs.map((v, i) => {
        const L = (C * v) / total - (valeurs.length > 1 ? 3 : 0);
        const el =
          L > 0 ? (
            <circle
              key={i}
              cx={c}
              cy={c}
              r={r}
              fill="none"
              stroke={couleurs[i % couleurs.length]}
              strokeWidth="16"
              strokeDasharray={`${L} ${C - L}`}
              strokeDashoffset={(-C * debuts[i]!) / total}
              transform={`rotate(-90 ${c} ${c})`}
            />
          ) : null;
        return el;
      })}
      <text
        x="75"
        y="76"
        textAnchor="middle"
        className="anneau__centre"
        fontSize={centre.length > 10 ? 13 : 17}
      >
        {centre}
      </text>
      <text x="75" y="95" textAnchor="middle" className="anneau__sous">
        {sousTitre}
      </text>
    </svg>
  );
}
