import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { lc } from '../../../config/libelles-candidat';
import type { Probleme } from '../../../domaine';
import { decrireFigure, Figure } from './Figure';

/** Libellé accessible d'une proposition. */
function decrireOption(p: Probleme, i: number): string {
  return p.type === 'm' ? decrireFigure(p.opts[i]!) : String(p.opts[i]);
}

function Contenu({ p, i }: { p: Probleme; i: number }) {
  return p.type === 'm' ? (
    <Figure figure={p.opts[i]!} />
  ) : (
    <span className="nombre">{p.opts[i]}</span>
  );
}

/**
 * Un problème de raisonnement : le tableau (ou la suite) avec sa case vide, et 6 propositions.
 * Trois façons de répondre, toujours disponibles : glisser la proposition dans la case vide,
 * la toucher (ou cliquer) puis « Valider », ou au clavier (flèches puis Entrée).
 */
export function ProblemeVue({
  probleme: p,
  selection,
  onSelection,
  onValider,
  verrouille,
  correction,
}: {
  probleme: Probleme;
  selection: number | null;
  onSelection: (i: number) => void;
  onValider: () => void;
  verrouille?: boolean;
  /** Après réponse (tutoriel) : affiche la bonne réponse. */
  correction?: boolean;
}) {
  const [glisse, setGlisse] = useState<{ i: number; x: number; y: number; actif: boolean } | null>(
    null,
  );
  const cible = useRef<HTMLDivElement>(null);
  const boutons = useRef<(HTMLButtonElement | null)[]>([]);

  const surCible = (x: number, y: number) => {
    const r = cible.current?.getBoundingClientRect();
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  const debut = (e: PointerEvent<HTMLButtonElement>, i: number) => {
    if (verrouille || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setGlisse({ i, x: e.clientX, y: e.clientY, actif: false });
  };
  const deplacement = (e: PointerEvent<HTMLButtonElement>) => {
    if (!glisse) return;
    const loin = Math.hypot(e.clientX - glisse.x, e.clientY - glisse.y) > 8;
    if (glisse.actif || loin) setGlisse({ ...glisse, x: e.clientX, y: e.clientY, actif: true });
  };
  const fin = (e: PointerEvent<HTMLButtonElement>) => {
    if (glisse?.actif && surCible(e.clientX, e.clientY)) onSelection(glisse.i);
    setGlisse(null);
  };

  const clavier = (e: KeyboardEvent<HTMLDivElement>) => {
    if (verrouille) return;
    const n = p.opts.length;
    const courant = selection ?? -1;
    let suivant: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') suivant = (courant + 1) % n;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') suivant = (courant - 1 + n) % n;
    else if (e.key === 'Enter' && selection !== null) {
      e.preventDefault();
      onValider();
      return;
    }
    if (suivant !== null) {
      e.preventDefault();
      onSelection(suivant);
      boutons.current[suivant]?.focus();
    }
  };

  const caseCible = (
    <div
      ref={cible}
      className={`case case--cible${selection !== null ? ' est-remplie' : ''}${glisse?.actif ? ' est-survolable' : ''}${
        correction ? (selection === p.ans ? ' est-juste' : ' est-fausse') : ''
      }`}
      aria-label={
        selection !== null
          ? lc.raisonnement.caseRemplie(decrireOption(p, selection))
          : lc.raisonnement.caseVide
      }
      role="img"
    >
      {selection !== null ? (
        <Contenu p={p} i={selection} />
      ) : (
        <span className="case__point" aria-hidden="true">
          ?
        </span>
      )}
    </div>
  );

  return (
    <div className="probleme">
      {p.type === 'm' ? (
        <div className="probleme__grille" role="group" aria-label={lc.raisonnement.questionTableau}>
          {p.grid.slice(0, 8).map((f, k) => (
            <div
              key={k}
              className="case"
              role="img"
              aria-label={`${lc.raisonnement.lignes(Math.floor(k / 3) + 1, (k % 3) + 1)} : ${decrireFigure(f)}`}
            >
              <Figure figure={f} />
            </div>
          ))}
          {caseCible}
        </div>
      ) : (
        <div className="probleme__suite" role="group" aria-label={lc.raisonnement.questionSuite}>
          {p.seq.map((v, k) => (
            <div key={k} className="case case--nombre">
              <span className="nombre">{v}</span>
            </div>
          ))}
          {caseCible}
        </div>
      )}

      <div
        className="probleme__options"
        role="radiogroup"
        aria-label={lc.raisonnement.propositions}
        onKeyDown={clavier}
      >
        {p.opts.map((_, i) => {
          const choisi = selection === i;
          const tabIndex = selection === null ? (i === 0 ? 0 : -1) : choisi ? 0 : -1;
          return (
            <button
              key={i}
              ref={(el) => {
                boutons.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={choisi}
              aria-label={decrireOption(p, i)}
              tabIndex={tabIndex}
              disabled={verrouille}
              className={`option${choisi ? ' est-choisie' : ''}${correction && i === p.ans ? ' est-la-bonne' : ''}${
                glisse?.i === i && glisse.actif ? ' est-glissee' : ''
              }`}
              onClick={() => onSelection(i)}
              onPointerDown={(e) => debut(e, i)}
              onPointerMove={deplacement}
              onPointerUp={fin}
              onPointerCancel={() => setGlisse(null)}
            >
              <Contenu p={p} i={i} />
            </button>
          );
        })}
      </div>

      {glisse?.actif && (
        <div className="fantome" style={{ left: glisse.x, top: glisse.y }} aria-hidden="true">
          <Contenu p={p} i={glisse.i} />
        </div>
      )}
    </div>
  );
}
