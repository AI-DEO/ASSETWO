import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { lc } from '../../../config/libelles-candidat';
import {
  calculerMotivations,
  LEVIERS,
  NOMBRE_COMPARAISONS,
  situationDeComparaison,
  type ChoixEchelle,
} from '../../../domaine';
import type { PassationMotivations } from '../../../donnees/modele';
import { Bouton } from '../../composants/Bouton';
import { ChoixDuel } from '../../composants/ChoixDuel';
import { Consignes } from './Consignes';
import { EnTeteTest } from './EnTeteTest';
import { FinTest } from './FinTest';
import { usePassation } from './usePassation';
import { useRetourChoix } from './useRetourChoix';

const MI_PARCOURS = Math.floor(NOMBRE_COMPARAISONS / 2);

export function TestMotivations() {
  const { passation, enregistrer, obtenir, charge } =
    usePassation<PassationMotivations>('motivations');
  const [phase, setPhase] = useState<'consignes' | 'test'>('consignes');
  const [pauseProposee, setPauseProposee] = useState(false);
  const debutQuestion = useRef(0);
  const naviguer = useNavigate();
  const { enCours: choixAffiche, declencher } = useRetourChoix<ChoixEchelle>();

  const index = passation?.reponses.length ?? 0;
  const afficherMiParcours = index === MI_PARCOURS && !pauseProposee;

  useEffect(() => {
    debutQuestion.current = Date.now();
  }, [index, phase, afficherMiParcours]);

  const repondre = useCallback(
    (c: ChoixEchelle) => {
      if (choixAffiche !== null || index >= NOMBRE_COMPARAISONS || afficherMiParcours) return;
      const t = Date.now() - debutQuestion.current;
      declencher(c, () => {
        const p = obtenir();
        const nouvelles = [...p.reponses, { c, t }];
        const fini = nouvelles.length >= NOMBRE_COMPARAISONS;
        enregistrer({
          ...p,
          reponses: nouvelles,
          etat: fini ? 'terminee' : 'en-cours',
          fin: fini ? new Date().toISOString() : undefined,
        });
      });
    },
    [afficherMiParcours, choixAffiche, declencher, enregistrer, index, obtenir],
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
      if (['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        repondre((Number(e.key) - 1) as ChoixEchelle);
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
    const r = calculerMotivations(passation.reponses);
    const noms = r.ordre.slice(0, 3).map((id) => LEVIERS.find((l) => l.id === id)!.n.toLowerCase());
    const liste = `${noms.slice(0, -1).join(', ')} et ${noms.at(-1)}`;
    return <FinTest phrases={[lc.finMoteurs(liste), lc.finMoteursSuite]} suivant="raisonnement" />;
  }

  if (phase === 'consignes' && index === 0) {
    return (
      <Consignes
        numero={2}
        titre={lc.motivations.titre}
        duree={lc.motivations.duree}
        consigne={lc.motivations.consigne}
        regles={[lc.pasDeBonneReponse, lc.pausePossible]}
        touches={lc.motivations.touches}
        libelleBouton={lc.commencerTest}
        onCommencer={() => setPhase('test')}
      />
    );
  }

  const entete = (
    <EnTeteTest
      titre={lc.motivations.titre}
      fait={index}
      total={NOMBRE_COMPARAISONS}
      onPause={() => naviguer('/candidat/tests')}
    />
  );

  if (afficherMiParcours) {
    return (
      <div className="ecran-test">
        {entete}
        <section className="mi-parcours" aria-labelledby="titre-mi-parcours">
          <h1 id="titre-mi-parcours">{lc.motivations.miParcoursTitre}</h1>
          <p>{lc.motivations.miParcoursTexte}</p>
          <div className="mi-parcours__actions">
            <Bouton large autoFocus onClick={() => setPauseProposee(true)}>
              {lc.continuer}
            </Bouton>
            <Bouton variante="contour" large onClick={() => naviguer('/candidat/tests')}>
              {lc.motivations.faireUnePause}
            </Bouton>
          </div>
        </section>
      </div>
    );
  }

  const a = situationDeComparaison(index, 0);
  const b = situationDeComparaison(index, 1);
  const palier = lc.palier(NOMBRE_COMPARAISONS - index, NOMBRE_COMPARAISONS);
  const surbrillance = choixAffiche === null ? null : choixAffiche <= 1 ? 'A' : 'B';

  return (
    <div className="ecran-test">
      {entete}
      <h1 className="ecran-test__question">{lc.motivations.question}</h1>
      <p className="visuellement-cache" aria-live="polite">
        {`Comparaison ${index + 1} sur ${NOMBRE_COMPARAISONS}. A : ${a.texte}. B : ${b.texte}. ${palier}`}
      </p>
      <div className="ecran-test__duel ecran-test__duel--motivations" key={index}>
        <ChoixDuel phraseA={a.texte} phraseB={b.texte} choix={surbrillance} interactif={false} />
      </div>
      <div className="echelle" role="group" aria-label={lc.motivations.question}>
        {lc.motivations.echelleCourte.map(([mot, lettre], i) => (
          <button
            key={i}
            type="button"
            className={`echelle__bouton echelle__bouton--${i}${choixAffiche === i ? ' est-choisi' : ''}`}
            aria-label={lc.motivations.echelle[i]}
            onClick={() => repondre(i as ChoixEchelle)}
          >
            <span className="echelle__mot">{mot}</span>
            <span className="echelle__lettre">{lettre}</span>
          </button>
        ))}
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
