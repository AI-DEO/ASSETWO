import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import cadre from '../../../../data/rapports/cadre.json';
import { libelles } from '../../../config/libelles';
import { nomFichierRapport } from '../../../domaine';
import type { TestId } from '../../../donnees/modele';
import { nomComplet, passationDe, resultatsDe } from '../../../donnees/profils';
import { adequationPersonne } from '../../../donnees/recrutement';
import { useDonnees } from '../../contexte/ContexteDonnees';
import { DocumentRapport, type VersionRapport } from '../../rapports/Gabarit';
import { GuideEntretien, RapportAdequation } from '../../rapports/RapportAdequation';
import { RapportComportements } from '../../rapports/RapportComportements';
import { RapportMotivations } from '../../rapports/RapportMotivations';
import { RapportPersonnalite } from '../../rapports/RapportPersonnalite';
import { RapportRaisonnement } from '../../rapports/RapportRaisonnement';
import { ID_CANDIDAT } from '../candidat/etat';

/** Les 4 rapports individuels : identifiant d'URL, test nécessaire, titre. */
export const RAPPORTS = [
  { id: 'personnalite', test: 'personnalite', titre: cadre.personnalite.titre },
  { id: 'comportements', test: 'personnalite', titre: cadre.comportements.titre },
  { id: 'motivations', test: 'motivations', titre: cadre.motivations.titre },
  { id: 'raisonnement', test: 'raisonnement', titre: cadre.raisonnement.titre },
] as const satisfies readonly { id: string; test: TestId; titre: string }[];
export type RapportId = (typeof RAPPORTS)[number]['id'];

/** Documents liés à un poste (?poste=ID), réservés au consultant / recruteur. */
const DOCUMENTS_POSTE = {
  adequation: cadre.adequation.titre,
  entretien: cadre.entretien.titre,
} as const;

const LARGEUR_A4_PX = 794; // 210 mm à 96 ppp

/**
 * Aperçu d'un rapport A4 à l'écran + « Télécharger le PDF » (impression du navigateur, CSS @page A4).
 * Route : #/rapports/:rapport/:personneId ; ?version=candidat pour la version remise à la personne.
 * Un candidat ne voit que ses propres rapports, en version candidat.
 */
export function EcranRapport() {
  const { rapport, personneId = ID_CANDIDAT } = useParams();
  const [params] = useSearchParams();
  const { donnees, role } = useDonnees();
  const document_ = useRef<HTMLDivElement>(null);

  // Mise à l'échelle de l'aperçu sur petit écran (les pages gardent leur format A4).
  useEffect(() => {
    const ajuster = () => {
      const el = document_.current;
      if (!el) return;
      const echelle = Math.min(1, (window.innerWidth - 16) / LARGEUR_A4_PX);
      el.style.setProperty('--echelle-apercu', String(echelle));
    };
    ajuster();
    window.addEventListener('resize', ajuster);
    return () => window.removeEventListener('resize', ajuster);
  }, [donnees]);

  if (!donnees) return <p>{libelles.chargement}</p>;
  const def = RAPPORTS.find((r) => r.id === rapport);
  const estCandidat = role === 'candidat';
  const id = estCandidat ? ID_CANDIDAT : personneId;
  const personne = donnees.personnes.find((p) => p.id === id);
  const version: VersionRapport =
    estCandidat || params.get('version') === 'candidat' ? 'candidat' : 'recruteur';
  const r = resultatsDe(donnees, id);
  const retour = estCandidat ? '/candidat/espace' : '/recruteur';

  if (!personne) return <Introuvable retour={retour} message={libelles.rapports.introuvable} />;

  // Rapport 5 et guide d'entretien : liés à un poste, jamais visibles par le candidat.
  if (rapport === 'adequation' || rapport === 'entretien') {
    const poste = donnees.postes.find((x) => x.id === params.get('poste'));
    if (estCandidat || !poste)
      return <Introuvable retour="/recruteur" message={libelles.rapports.introuvable} />;
    const a = adequationPersonne(donnees, poste, id);
    const dates = (['personnalite', 'motivations', 'raisonnement'] as const)
      .map((t) => passationDe(donnees, id, t)?.fin)
      .filter((x): x is string => Boolean(x))
      .sort();
    const titre = DOCUMENTS_POSTE[rapport];
    const props = { poste, a, scores: r.personnalite?.scores ?? null };
    return (
      <Apercu
        retour="/recruteur"
        titre={`${titre} · ${poste.n}`}
        personne={nomComplet(personne)}
        fichier={nomFichierRapport(`${titre} ${poste.n}`, nomComplet(personne))}
        version="recruteur"
        refDocument={document_}
      >
        <DocumentRapport
          infos={{ personne, date: dates.at(-1), version: 'recruteur' }}
          titre={`${titre} — ${poste.n} — ${nomComplet(personne)}`}
        >
          {rapport === 'adequation' ? (
            <RapportAdequation {...props} />
          ) : (
            <GuideEntretien {...props} />
          )}
        </DocumentRapport>
      </Apercu>
    );
  }

  if (!def) return <Introuvable retour={retour} message={libelles.rapports.introuvable} />;
  const resultat = {
    personnalite: r.personnalite,
    motivations: r.motivations,
    raisonnement: r.raisonnement,
  }[def.test];
  if (!resultat) return <Introuvable retour={retour} message={libelles.rapports.testNonTermine} />;
  const date = passationDe(donnees, id, def.test)?.fin;
  const fichier = nomFichierRapport(def.titre, nomComplet(personne));

  return (
    <Apercu
      retour={retour}
      titre={def.titre}
      personne={nomComplet(personne)}
      fichier={fichier}
      version={version}
      refDocument={document_}
    >
      <DocumentRapport
        infos={{ personne, date, version }}
        titre={`${def.titre} — ${nomComplet(personne)}`}
      >
        {def.id === 'personnalite' && r.personnalite && <RapportPersonnalite p={r.personnalite} />}
        {def.id === 'comportements' && r.personnalite && (
          <RapportComportements p={r.personnalite} />
        )}
        {def.id === 'motivations' && r.motivations && <RapportMotivations m={r.motivations} />}
        {def.id === 'raisonnement' && r.raisonnement && <RapportRaisonnement b={r.raisonnement} />}
      </DocumentRapport>
    </Apercu>
  );
}

/** Barre d'outils (retour, titre, téléchargement) + aperçu A4 du document. */
function Apercu({
  retour,
  titre,
  personne,
  fichier,
  version,
  refDocument,
  children,
}: {
  retour: string;
  titre: string;
  personne: string;
  fichier: string;
  version: VersionRapport;
  refDocument: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  const telecharger = () => {
    // Le navigateur propose le titre du document comme nom du fichier PDF.
    const ancien = document.title;
    document.title = fichier;
    window.print();
    document.title = ancien;
  };
  return (
    <div className="ecran-rapport">
      <div className="rapport-outils">
        <Link to={retour} className="lien-discret">
          ← {libelles.rapports.retour}
        </Link>
        <p className="rapport-outils__titre">
          {titre} · {personne}
          {version === 'candidat' && <small> · {cadre.commun.versionCandidat}</small>}
        </p>
        <button type="button" className="bouton bouton--vert" onClick={telecharger}>
          {libelles.rapports.telecharger}
        </button>
      </div>
      <p className="rapport-outils__aide">{libelles.rapports.aideImpression}</p>
      <div className="apercu-a4" ref={refDocument}>
        {children}
      </div>
    </div>
  );
}

function Introuvable({ retour, message }: { retour: string; message: string }) {
  return (
    <div className="page-candidat">
      <p>{message}</p>
      <Link to={retour} className="bouton bouton--bleu">
        {libelles.rapports.retour}
      </Link>
    </div>
  );
}
