/** Curseur sur une échelle 0-100 entre deux pôles (ex. stabilité ↔ mouvement). */
export function Jauge({
  valeur,
  gauche,
  droite,
}: {
  valeur: number;
  gauche: string;
  droite: string;
}) {
  return (
    <div
      className="jauge"
      role="img"
      aria-label={`${gauche} ${Math.round(100 - valeur)} % · ${droite} ${Math.round(valeur)} %`}
    >
      <div className="jauge__piste">
        <span className="jauge__curseur" style={{ left: `${valeur}%` }} />
      </div>
      <div className="jauge__poles" aria-hidden="true">
        <span>{gauche}</span>
        <span>{droite}</span>
      </div>
    </div>
  );
}

/** Barre de pourcentage avec libellé. */
export function BarrePct({
  libelle,
  valeur,
  detail,
  couleur,
}: {
  libelle: string;
  valeur: number;
  detail?: string;
  couleur?: string;
}) {
  return (
    <div className="barre-pct">
      <div className="barre-pct__tete">
        <span>{libelle}</span>
        <span>{valeur} %</span>
      </div>
      <div className="barre-pct__piste" aria-hidden="true">
        <span style={{ width: `${Math.min(100, valeur * 2)}%`, background: couleur }} />
      </div>
      {detail && <small>{detail}</small>}
    </div>
  );
}
