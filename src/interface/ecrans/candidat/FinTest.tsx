import { useEffect, useRef } from 'react';
import { lc, TITRES_TESTS } from '../../../config/libelles-candidat';
import type { TestId } from '../../../donnees/modele';
import { LienBouton } from '../../composants/Bouton';
import { EnTeteBleu } from '../../composants/EnTeteBleu';

/** Écran de fin valorisant : 2-3 phrases de retour positif, puis le test suivant. */
export function FinTest({ phrases, suivant }: { phrases: string[]; suivant?: TestId }) {
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => titre.current?.focus(), []);
  return (
    <>
      <EnTeteBleu />
      <section className="fin-test" aria-labelledby="titre-fin">
        <div className="fin-test__bandeau">
          <span className="fin-test__coche" aria-hidden="true">
            ✓
          </span>
          <h1 id="titre-fin" tabIndex={-1} ref={titre}>
            {lc.finTitre}
          </h1>
        </div>
        <div className="fin-test__corps">
          {phrases.map((p) => (
            <p key={p} className="fin-test__phrase">
              {p}
            </p>
          ))}
          <div className="fin-test__actions">
            {suivant && (
              <LienBouton vers={`/candidat/test/${suivant}`} large>
                {lc.testSuivant(TITRES_TESTS[suivant])}
              </LienBouton>
            )}
            <LienBouton
              vers="/candidat/tests"
              variante={suivant ? 'contour' : 'bleu'}
              large={!suivant}
            >
              {lc.retourTableau}
            </LienBouton>
            <LienBouton vers="/candidat/espace" variante={suivant ? 'tertiaire' : 'vert'}>
              {lc.voirMonProfil}
            </LienBouton>
          </div>
        </div>
      </section>
    </>
  );
}
