import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { lc } from '../../../config/libelles-candidat';
import {
  calculerPersonnalite,
  itemDePaire,
  NOMBRE_PAIRES,
  STYLES,
  type ChoixPaire,
} from '../../../domaine';
import type { PassationPersonnalite } from '../../../donnees/modele';
import { ChoixDuel } from '../../composants/ChoixDuel';
import { Consignes } from './Consignes';
import { EnTeteTest } from './EnTeteTest';
import { FinTest } from './FinTest';
import { usePassation } from './usePassation';
import { useRetourChoix } from './useRetourChoix';

const TEMPS_MAX = 30000;

export function TestPersonnalite() {
  const { passation, enregistrer, obtenir, charge } =
    usePassation<PassationPersonnalite>('personnalite');
  const [phase, setPhase] = useState<'consignes' | 'test'>('consignes');
  const debutQuestion = useRef(0);
  const naviguer = useNavigate();
  const { enCours: choixAffiche, declencher } = useRetourChoix<ChoixPaire>();

  const reponses = passation?.reponses ?? [];
  const index = reponses.length;

  useEffect(() => {
    debutQuestion.current = Date.now();
  }, [index, phase]);

  const repondre = useCallback(
    (c: ChoixPaire) => {
      if (choixAffiche !== null || index >= NOMBRE_PAIRES) return;
      const t = Math.min(TEMPS_MAX, Date.now() - debutQuestion.current);
      declencher(c, () => {
        const p = obtenir();
        const nouvelles = [...p.reponses, { c, t }];
        const fini = nouvelles.length >= NOMBRE_PAIRES;
        enregistrer({
          ...p,
          reponses: nouvelles,
          etat: fini ? 'terminee' : 'en-cours',
          fin: fini ? new Date().toISOString() : undefined,
        });
      });
    },
    [choixAffiche, declencher, enregistrer, index, obtenir],
  );

  const precedente = useCallback(() => {
    if (!passation || index === 0 || choixAffiche !== null) return;
    enregistrer({ ...passation, reponses: passation.reponses.slice(0, -1) });
  }, [choixAffiche, enregistrer, index, passation]);

  const enTest = (phase === 'test' || index > 0) && passation?.etat !== 'terminee';
  useEffect(() => {
    if (!enTest) return;
    const clavier = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const cible = e.target as HTMLElement | null;
      if (cible?.tagName === 'INPUT' || cible?.tagName === 'TEXTAREA') return;
      const touches: Record<string, ChoixPaire> = {
        ArrowLeft: 0,
        '1': 0,
        ArrowRight: 1,
        '2': 1,
        ArrowUp: 2,
        '3': 2,
        ArrowDown: 3,
        '4': 3,
      };
      const c = touches[e.key];
      if (c !== undefined) {
        e.preventDefault();
        repondre(c);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        precedente();
      }
    };
    window.addEventListener('keydown', clavier);
    return () => window.removeEventListener('keydown', clavier);
  }, [enTest, precedente, repondre]);

  if (!charge) return null;

  if (passation?.etat === 'terminee') {
    const r = calculerPersonnalite(passation.reponses);
    const style = STYLES[r.style.index]!;
    return (
      <FinTest
        phrases={[lc.finStyle(style.n, style.k.join(', ')), lc.finStylePersonnalite]}
        suivant="motivations"
      />
    );
  }

  if (phase === 'consignes' && index === 0) {
    return (
      <Consignes
        numero={1}
        titre={lc.personnalite.titre}
        duree={lc.personnalite.duree}
        consigne={lc.personnalite.consigne}
        regles={[lc.pasDeBonneReponse, lc.pausePossible]}
        touches={lc.personnalite.touches}
        libelleBouton={lc.commencerTest}
        onCommencer={() => setPhase('test')}
      />
    );
  }

  const a = itemDePaire(index, 0);
  const b = itemDePaire(index, 1);
  const choixDuel =
    choixAffiche === 0 ? 'A' : choixAffiche === 1 ? 'B' : choixAffiche === 2 ? 'AB' : null;
  const palier = lc.palier(NOMBRE_PAIRES - index, NOMBRE_PAIRES);

  return (
    <div className="ecran-test">
      <EnTeteTest
        titre={lc.personnalite.titre}
        fait={index}
        total={NOMBRE_PAIRES}
        onPause={() => naviguer('/candidat/tests')}
      />
      <h1 className="ecran-test__question">{lc.personnalite.question}</h1>
      <p className="visuellement-cache" aria-live="polite">
        {`Paire ${index + 1} sur ${NOMBRE_PAIRES}. A : ${a.texte}. B : ${b.texte}. ${palier}`}
      </p>
      <div className="ecran-test__duel" key={index}>
        <ChoixDuel
          phraseA={a.texte}
          phraseB={b.texte}
          choix={choixDuel}
          onChoisir={(c) => repondre(c === 'A' ? 0 : 1)}
        />
      </div>
      <div className="ecran-test__secondaires">
        <button
          type="button"
          className={`choix-secondaire${choixAffiche === 2 ? ' est-choisi' : ''}`}
          onClick={() => repondre(2)}
        >
          {lc.personnalite.lesDeux}
        </button>
        <button
          type="button"
          className={`choix-secondaire${choixAffiche === 3 ? ' est-choisi' : ''}`}
          onClick={() => repondre(3)}
        >
          {lc.personnalite.aucune}
        </button>
      </div>
      <div className="ecran-test__pied">
        <button
          type="button"
          className="bouton bouton--tertiaire"
          onClick={precedente}
          disabled={index === 0}
        >
          {lc.precedente}
        </button>
        {palier && <p className="ecran-test__palier">{palier}</p>}
      </div>
    </div>
  );
}
