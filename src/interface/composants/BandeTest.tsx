/** Bande pleine largeur d'un test : grand chiffre, titre, détail. */
export function BandeTest({
  numero,
  titre,
  detail,
  ton,
}: {
  numero: number;
  titre: string;
  detail: string;
  ton: 'vert' | 'bleu-clair' | 'blanc';
}) {
  return (
    <div className={`bande-test bande-test--${ton}`}>
      <span className="bande-test__chiffre" aria-hidden="true">
        {numero}
      </span>
      <div>
        <h3 className="bande-test__titre">
          <span className="visuellement-cache">Test {numero} : </span>
          {titre}
        </h3>
        <p className="bande-test__detail">{detail}</p>
      </div>
    </div>
  );
}
