import { useEffect, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import cadre from '../../../../data/rapports/cadre.json';
import { libelles } from '../../../config/libelles';
import { nomFichierRapport } from '../../../domaine';
import type { TestId } from '../../../donnees/modele';
import { nomComplet, passationDe, resultatsDe } from '../../../donnees/profils';
import { useDonnees } from '../../contexte/ContexteDonnees';
import { DocumentRapport, type VersionRapport } from '../../rapports/Gabarit';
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

  if (!def || !personne)
    return <Introuvable retour={retour} message={libelles.rapports.introuvable} />;
  const resultat = {
    personnalite: r.personnalite,
    motivations: r.motivations,
    raisonnement: r.raisonnement,
  }[def.test];
  if (!resultat) return <Introuvable retour={retour} message={libelles.rapports.testNonTermine} />;
  const date = passationDe(donnees, id, def.test)?.fin;
  const fichier = nomFichierRapport(def.titre, nomComplet(personne));

  const telecharger = () => {
    // Le navigateur propose le titre du document comme nom du fichier PDF.
    const titre = document.title;
    document.title = fichier;
    window.print();
    document.title = titre;
  };

  return (
    <div className="ecran-rapport">
      <div className="rapport-outils">
        <Link to={retour} className="lien-discret">
          ← {libelles.rapports.retour}
        </Link>
        <p className="rapport-outils__titre">
          {def.titre} · {nomComplet(personne)}
          {version === 'candidat' && <small> · {cadre.commun.versionCandidat}</small>}
        </p>
        <button type="button" className="bouton bouton--vert" onClick={telecharger}>
          {libelles.rapports.telecharger}
        </button>
      </div>
      <p className="rapport-outils__aide">{libelles.rapports.aideImpression}</p>
      <div className="apercu-a4" ref={document_}>
        <DocumentRapport
          infos={{ personne, date, version }}
          titre={`${def.titre} — ${nomComplet(personne)}`}
        >
          {def.id === 'personnalite' && r.personnalite && (
            <RapportPersonnalite p={r.personnalite} />
          )}
          {def.id === 'comportements' && r.personnalite && (
            <RapportComportements p={r.personnalite} />
          )}
          {def.id === 'motivations' && r.motivations && <RapportMotivations m={r.motivations} />}
          {def.id === 'raisonnement' && r.raisonnement && (
            <RapportRaisonnement b={r.raisonnement} />
          )}
        </DocumentRapport>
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
