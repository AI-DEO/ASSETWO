/** Progression en segments (10 par défaut) : lisible d'un coup d'œil, sans chiffres anxiogènes. */
export function BarreSegments({
  valeur,
  total,
  segments = 10,
  libelle,
}: {
  valeur: number;
  total: number;
  segments?: number;
  libelle: string;
}) {
  const parSegment = total / segments;
  return (
    <div
      className="barre-segments"
      role="progressbar"
      aria-label={libelle}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={valeur}
      style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: segments }, (_, i) => {
        const debut = i * parSegment;
        const etat = valeur >= debut + parSegment ? 'plein' : valeur > debut ? 'entame' : 'vide';
        return <span key={i} className={`barre-segments__seg barre-segments__seg--${etat}`} />;
      })}
    </div>
  );
}
