import { Navigate, useParams } from 'react-router';
import { libelles } from '../../../config/libelles';
import { useDonnees } from '../../contexte/ContexteDonnees';
import { ID_CANDIDAT } from './etat';
import { TestMotivations } from './TestMotivations';
import { TestPersonnalite } from './TestPersonnalite';
import { TestRaisonnement } from './TestRaisonnement';

/** Aiguillage vers le bon test ; sans identité, on passe d'abord par l'écran « Faisons connaissance ». */
export function EcranTest() {
  const { test } = useParams();
  const { donnees } = useDonnees();
  if (!donnees) return <p>{libelles.chargement}</p>;
  if (!donnees.personnes.some((p) => p.id === ID_CANDIDAT))
    return <Navigate to="/candidat/identite" replace />;
  if (test === 'personnalite') return <TestPersonnalite key={test} />;
  if (test === 'motivations') return <TestMotivations key={test} />;
  if (test === 'raisonnement') return <TestRaisonnement key={test} />;
  return <Navigate to="/candidat/tests" replace />;
}

/** Point d'entrée du parcours : identité si besoin, sinon tableau de bord. */
export function EntreeCandidat() {
  const { donnees } = useDonnees();
  if (!donnees) return <p>{libelles.chargement}</p>;
  const connu = donnees.personnes.some((p) => p.id === ID_CANDIDAT);
  return <Navigate to={connu ? '/candidat/tests' : '/candidat/identite'} replace />;
}
