/** Pastille de niveau (1 = le plus marqué … 5 = le moins marqué), toujours doublée d'un libellé. */
export function PastilleNiveau({
  niveau,
  children,
}: {
  niveau: 1 | 2 | 3 | 4 | 5;
  children: string;
}) {
  return <span className={`pastille-niveau pastille-niveau--${niveau}`}>{children}</span>;
}
