import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { lc } from '../../../config/libelles-candidat';
import {
  calculerRaisonnement,
  DUREE_QUESTION_S,
  genererProbleme,
  graineDeQuestion,
  niveauSuivant,
  NOMBRE_QUESTIONS,
  TEXTES_RAISONNEMENT,
  TUTORIEL,
  typeDeQuestion,
  type EntreeJournal,
} from '../../../domaine';
import type { PassationRaisonnement } from '../../../donnees/modele';
import { Bouton } from '../../composants/Bouton';
import { ProblemeVue } from '../../composants/raisonnement/ProblemeVue';
import { Consignes } from './Consignes';
import { EnTeteTest } from './EnTeteTest';
import { FinTest } from './FinTest';
import { usePassation } from './usePassation';

const arrondi = (s: number) => Math.round(Math.min(DUREE_QUESTION_S, s) * 10) / 10;

/** Problème interrompu (fermeture, pause) : il compte comme passé, avec le temps écoulé. */
function solderQuestionOuverte(p: PassationRaisonnement): PassationRaisonnement {
  const o = p.questionOuverte;
  if (!o || o.index !== p.journal.length) return { ...p, questionOuverte: undefined };
  const i = o.index;
  const entree: EntreeJournal = {
    niveau: niveauSuivant(p.journal),
    type: typeDeQuestion(i),
    graine: graineDeQuestion(p.graine, i),
    choix: -1,
    juste: false,
    passe: true,
    tempsS: arrondi((Date.now() - Date.parse(o.debut)) / 1000),
  };
  const journal = [...p.journal, entree];
  const fini = journal.length >= NOMBRE_QUESTIONS;
  return {
    ...p,
    journal,
    questionOuverte: undefined,
    etat: fini ? 'terminee' : p.etat,
    fin: fini ? new Date().toISOString() : p.fin,
  };
}

export function TestRaisonnement() {
  const { passation, enregistrer, obtenir, charge } =
    usePassation<PassationRaisonnement>('raisonnement');
  const [phase, setPhase] = useState<'consignes' | 'tutoriel' | 'pret' | 'test'>('consignes');
  const naviguer = useNavigate();
  const solde = useRef(false);

  // À l'ouverture : un problème laissé ouvert lors de la visite précédente compte comme passé.
  useEffect(() => {
    if (!passation || solde.current) return;
    solde.current = true;
    if (passation.questionOuverte) enregistrer(solderQuestionOuverte(passation));
  }, [enregistrer, passation]);

  if (!charge) return null;

  if (passation?.etat === 'terminee') {
    const r = calculerRaisonnement(passation.journal);
    return (
      <FinTest
        phrases={[
          lc.finRaisonnement(TEXTES_RAISONNEMENT.approche.n[r.approche]!),
          lc.finRaisonnementSuite,
        ]}
      />
    );
  }

  const journal = passation?.journal ?? [];
  if (journal.length > 0 || phase === 'test') {
    return (
      <Deroule
        passation={passation ?? obtenir()}
        enregistrer={enregistrer}
        onPause={() => naviguer('/candidat/tests')}
      />
    );
  }

  if (phase === 'consignes' && !passation?.tutorielVu) {
    return (
      <Consignes
        numero={3}
        titre={lc.raisonnement.titre}
        duree={lc.raisonnement.duree}
        consigne={lc.raisonnement.consigne}
        regles={lc.raisonnement.regles}
        touches={lc.raisonnement.touches}
        libelleBouton={lc.commencerTest}
        onCommencer={() => setPhase('tutoriel')}
      />
    );
  }
  if (phase === 'tutoriel') {
    return (
      <Tutoriel
        onFin={() => {
          enregistrer({ ...obtenir(), tutorielVu: true });
          setPhase('pret');
        }}
      />
    );
  }
  return (
    <div className="ecran-test">
      <EnTeteTest
        titre={lc.raisonnement.titre}
        fait={0}
        total={NOMBRE_QUESTIONS}
        compteur={false}
      />
      <section className="mi-parcours" aria-labelledby="titre-pret">
        <h1 id="titre-pret">{lc.raisonnement.pretTitre}</h1>
        <p>{lc.raisonnement.pretTexte}</p>
        <Bouton large autoFocus onClick={() => setPhase('test')}>
          {lc.raisonnement.lancer}
        </Bouton>
      </section>
    </div>
  );
}

/** 4 exemples corrigés, sans chronomètre, avec l'explication de la règle. */
function Tutoriel({ onFin }: { onFin: () => void }) {
  const [n, setN] = useState(0);
  const [selection, setSelection] = useState<number | null>(null);
  const [corrige, setCorrige] = useState(false);
  const [niveau, graine, type] = TUTORIEL[n]!;
  const p = useMemo(() => genererProbleme(niveau, graine, type), [niveau, graine, type]);
  const valider = () => selection !== null && setCorrige(true);
  const suivant = () => {
    if (n + 1 >= TUTORIEL.length) return onFin();
    setN(n + 1);
    setSelection(null);
    setCorrige(false);
  };
  return (
    <div className="ecran-test">
      <EnTeteTest titre={lc.raisonnement.titre} fait={n} total={TUTORIEL.length} compteur={false} />
      <p className="ecran-test__surtitre">
        {lc.raisonnement.tutorielTitre(n + 1, TUTORIEL.length)}
      </p>
      <h1 className="ecran-test__question">
        {p.type === 'm' ? lc.raisonnement.questionTableau : lc.raisonnement.questionSuite}
      </h1>
      <p className="ecran-test__aide">{lc.raisonnement.tutorielIntro}</p>
      <ProblemeVue
        key={n}
        probleme={p}
        selection={selection}
        onSelection={setSelection}
        onValider={valider}
        verrouille={corrige}
        correction={corrige}
      />
      <div className="ecran-test__actions" aria-live="polite">
        {corrige ? (
          <div
            className={`correction ${selection === p.ans ? 'correction--juste' : 'correction--fausse'}`}
          >
            <p className="correction__titre">
              {selection === p.ans ? lc.raisonnement.bravo : lc.raisonnement.rate}
            </p>
            <p>{p.expl}</p>
            <Bouton large autoFocus onClick={suivant}>
              {n + 1 >= TUTORIEL.length ? lc.raisonnement.compris : lc.raisonnement.exempleSuivant}
            </Bouton>
          </div>
        ) : (
          <Bouton large disabled={selection === null} onClick={valider}>
            {lc.raisonnement.valider}
          </Bouton>
        )}
      </div>
    </div>
  );
}

/** Les 12 problèmes adaptatifs, 60 s chacun, sans retour en arrière. */
function Deroule(props: {
  passation: PassationRaisonnement;
  enregistrer: (p: PassationRaisonnement) => void;
  onPause: () => void;
}) {
  // Une clé par problème : sélection et chronomètre repartent de zéro à chaque problème.
  return <Question key={props.passation.journal.length} {...props} />;
}

function Question({
  passation,
  enregistrer,
  onPause,
}: {
  passation: PassationRaisonnement;
  enregistrer: (p: PassationRaisonnement) => void;
  onPause: () => void;
}) {
  const i = passation.journal.length;
  const niveau = niveauSuivant(passation.journal);
  const type = typeDeQuestion(i);
  const graine = graineDeQuestion(passation.graine, i);
  const p = useMemo(() => genererProbleme(niveau, graine, type), [niveau, graine, type]);
  const [selection, setSelection] = useState<number | null>(null);
  const [restant, setRestant] = useState(DUREE_QUESTION_S);
  const debut = useRef(0);
  const repondu = useRef(false);
  const courante = useRef(passation);
  const selectionCourante = useRef(selection);
  useEffect(() => {
    courante.current = passation;
    selectionCourante.current = selection;
  });

  // Ouverture du problème : on note l'heure, pour compter le problème comme passé en cas d'interruption.
  useEffect(() => {
    debut.current = Date.now();
    enregistrer({
      ...courante.current,
      questionOuverte: { index: i, debut: new Date().toISOString() },
    });
  }, [enregistrer, i]);

  const conclure = useCallback(
    (choix: number | null, passe: boolean) => {
      if (repondu.current) return;
      repondu.current = true;
      const tempsS = arrondi((Date.now() - debut.current) / 1000);
      const entree: EntreeJournal = {
        niveau,
        type,
        graine,
        choix: choix ?? -1,
        juste: !passe && choix === p.ans,
        passe: passe || choix === null,
        tempsS,
      };
      const journal = [...courante.current.journal, entree];
      const fini = journal.length >= NOMBRE_QUESTIONS;
      enregistrer({
        ...courante.current,
        journal,
        questionOuverte: undefined,
        etat: fini ? 'terminee' : 'en-cours',
        fin: fini ? new Date().toISOString() : undefined,
      });
    },
    [enregistrer, graine, niveau, p.ans, type],
  );

  // Chronomètre : à 0, une réponse placée est validée, sinon le problème compte comme passé.
  useEffect(() => {
    const id = window.setInterval(() => {
      const r = DUREE_QUESTION_S - (Date.now() - debut.current) / 1000;
      setRestant(Math.max(0, r));
      if (r <= 0) conclure(selectionCourante.current, selectionCourante.current === null);
    }, 200);
    return () => window.clearInterval(id);
  }, [conclure]);

  const pause = () => {
    conclure(null, true);
    onPause();
  };

  const urgent = restant <= 15;
  return (
    <div className="ecran-test">
      <EnTeteTest titre={lc.raisonnement.titre} fait={i} total={NOMBRE_QUESTIONS} onPause={pause} />
      <div
        className={`chrono${urgent ? ' chrono--urgent' : ''}`}
        role="timer"
        aria-label={`${lc.raisonnement.tempsRestant} : ${Math.ceil(restant)} s`}
      >
        <span
          className="chrono__barre"
          style={{ transform: `scaleX(${restant / DUREE_QUESTION_S})` }}
        />
      </div>
      <h1 className="ecran-test__question">
        {p.type === 'm' ? lc.raisonnement.questionTableau : lc.raisonnement.questionSuite}
      </h1>
      <p
        className="visuellement-cache"
        aria-live="polite"
      >{`Problème ${i + 1} sur ${NOMBRE_QUESTIONS}`}</p>
      <ProblemeVue
        probleme={p}
        selection={selection}
        onSelection={setSelection}
        onValider={() => conclure(selection, false)}
      />
      <div className="ecran-test__actions ecran-test__actions--ligne">
        <button
          type="button"
          className="bouton bouton--tertiaire"
          onClick={() => conclure(null, true)}
        >
          {lc.raisonnement.passer}
        </button>
        <Bouton large disabled={selection === null} onClick={() => conclure(selection, false)}>
          {lc.raisonnement.valider}
        </Bouton>
      </div>
    </div>
  );
}
