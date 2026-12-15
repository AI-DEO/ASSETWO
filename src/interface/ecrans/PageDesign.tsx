import { useState } from 'react';
import { libelles } from '../../config/libelles';
import { contraste, PAIRES_UTILISEES } from '../../styles/contraste';
import { BandeTest } from '../composants/BandeTest';
import { BarreSegments } from '../composants/BarreSegments';
import { Bouton } from '../composants/Bouton';
import { Champ } from '../composants/Champ';
import { ChoixDuel, type Choix } from '../composants/ChoixDuel';
import { EnTeteBleu } from '../composants/EnTeteBleu';
import { PastilleNiveau } from '../composants/PastilleNiveau';

const COULEURS = [
  { jeton: '--mv-bleu', valeur: '#005CA2', usage: 'Aplats, titres, boutons' },
  { jeton: '--mv-vert', valeur: '#96BF0D', usage: 'Action principale, progression' },
  { jeton: '--mv-bleu-fonce', valeur: '#003F70', usage: 'Survol, bandeau démo' },
  { jeton: '--mv-bleu-clair', valeur: '#E6F0F8', usage: 'Bande 2, fonds doux' },
  { jeton: '--mv-vert-pale', valeur: '#C5DC75', usage: 'Segment entamé, survol vert' },
  { jeton: '--mv-vert-texte', valeur: '#4F6B00', usage: 'Texte vert lisible' },
  { jeton: '--mv-texte', valeur: '#070707', usage: 'Texte sur vert' },
  { jeton: '--mv-gris', valeur: '#54595F', usage: 'Texte secondaire' },
  { jeton: '--mv-gris-200', valeur: '#E3E6E8', usage: 'Bordures, segments vides' },
  { jeton: '--mv-orange', valeur: '#F16E00', usage: 'Vigilance (pastilles, icônes)' },
];

/** Page de référence (non liée dans la navigation) : tous les jetons et composants, à valider avec Motival. */
export function PageDesign() {
  const [choix, setChoix] = useState<Choix | null>(null);

  return (
    <>
      <EnTeteBleu titre={libelles.titreDesign} />
      <div className="design">
        <section className="design__section">
          <h1>Plein champ</h1>
          <p>
            Grands aplats bleu et vert, Comfortaa très grande pour les titres et les phrases des
            tests, Nunito pour le texte courant. Le logo est toujours posé dans une pastille blanche
            sur fond bleu.
          </p>
        </section>

        <section className="design__section" aria-labelledby="d-couleurs">
          <h2 id="d-couleurs">Couleurs</h2>
          <ul className="nuancier">
            {COULEURS.map((c) => (
              <li key={c.jeton}>
                <div className="nuancier__echantillon" style={{ background: c.valeur }} />
                <p className="nuancier__nom">{c.jeton}</p>
                <p className="nuancier__valeur">
                  {c.valeur} · {c.usage}
                </p>
              </li>
            ))}
          </ul>
          <table className="contrastes">
            <caption className="visuellement-cache">Contrastes des associations utilisées</caption>
            <thead>
              <tr>
                <th scope="col">Association</th>
                <th scope="col">Aperçu</th>
                <th scope="col">Contraste</th>
                <th scope="col">Seuil</th>
              </tr>
            </thead>
            <tbody>
              {PAIRES_UTILISEES.map((p) => (
                <tr key={p.nom}>
                  <td>{p.nom}</td>
                  <td>
                    <span
                      className="contrastes__exemple"
                      style={{ color: p.texte, background: p.fond }}
                    >
                      Motival
                    </span>
                  </td>
                  <td>{contraste(p.texte, p.fond).toLocaleString('fr-FR')} : 1</td>
                  <td>{p.min === 3 ? 'AA grand texte' : 'AA'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="design__section" aria-labelledby="d-typo">
          <h2 id="d-typo">Typographie</h2>
          <div className="typo-echelle">
            <p
              style={{
                fontFamily: 'var(--mv-police-titre)',
                fontWeight: 700,
                fontSize: 'var(--mv-taille-affiche)',
                lineHeight: 1,
                color: 'var(--mv-bleu)',
              }}
            >
              Comfortaa affiche
            </p>
            <p
              style={{
                fontFamily: 'var(--mv-police-titre)',
                fontWeight: 700,
                fontSize: 'var(--mv-taille-phrase)',
                lineHeight: 1.12,
              }}
            >
              Je me préoccupe des autres.
            </p>
            <p
              style={{
                fontFamily: 'var(--mv-police-titre)',
                fontWeight: 700,
                fontSize: 'var(--mv-taille-titre-carte)',
              }}
            >
              Titre de bande
            </p>
            <p style={{ fontSize: 'var(--mv-taille-xl)' }}>
              Nunito 21 — chapô et textes d'introduction.
            </p>
            <p>Nunito 16 — texte courant des écrans, des consignes et des rapports.</p>
            <p style={{ fontSize: 'var(--mv-taille-s)', color: 'var(--mv-gris)' }}>
              Nunito 14 — mentions et légendes.
            </p>
          </div>
        </section>

        <section className="design__section" aria-labelledby="d-boutons">
          <h2 id="d-boutons">Boutons</h2>
          <div className="design__rangee">
            <Bouton variante="bleu">Action principale</Bouton>
            <Bouton variante="contour">Contour</Bouton>
            <Bouton variante="tertiaire">Lien d'action</Bouton>
            <Bouton variante="bleu" disabled>
              Désactivé
            </Bouton>
          </div>
          <div className="design__rangee design__fond-bleu">
            <Bouton variante="vert" large>
              Commencer →
            </Bouton>
            <Bouton variante="contour-clair">Contour clair</Bouton>
          </div>
        </section>

        <section className="design__section" aria-labelledby="d-niveaux">
          <h2 id="d-niveaux">Pastilles de niveau</h2>
          <div className="design__rangee">
            <PastilleNiveau niveau={1}>Signature</PastilleNiveau>
            <PastilleNiveau niveau={2}>Affirmé</PastilleNiveau>
            <PastilleNiveau niveau={3}>Disponible</PastilleNiveau>
            <PastilleNiveau niveau={4}>En devenir</PastilleNiveau>
            <PastilleNiveau niveau={5}>Peu présent</PastilleNiveau>
          </div>
        </section>

        <section className="design__section" aria-labelledby="d-progression">
          <h2 id="d-progression">Progression</h2>
          <BarreSegments valeur={25} total={70} libelle="Personnalité : 25 paires sur 70" />
          <BarreSegments valeur={70} total={70} libelle="Personnalité terminée" />
        </section>

        <section className="design__section" aria-labelledby="d-champs">
          <h2 id="d-champs">Champs</h2>
          <Champ libelle="Prénom" autoComplete="given-name" defaultValue="Camille" />
          <Champ
            libelle="Nom"
            aide="Utilisé seulement sur vos rapports."
            autoComplete="family-name"
            defaultValue="Exemple"
          />
        </section>

        <section className="design__section" aria-labelledby="d-bandes">
          <h2 id="d-bandes">Bandes des tests</h2>
          <div className="design__cadre">
            {libelles.tests.map((t, i) => (
              <BandeTest
                key={t.id}
                numero={i + 1}
                titre={t.titre}
                detail={t.detail}
                ton={(['vert', 'bleu-clair', 'blanc'] as const)[i] ?? 'blanc'}
              />
            ))}
          </div>
        </section>

        <section className="design__section" aria-labelledby="d-duel">
          <h2 id="d-duel">Choix en duel (question de test)</h2>
          <p>Cliquez une moitié : la réponse choisie s'entoure de vert.</p>
          <div className="design__cadre">
            <ChoixDuel
              phraseA="Je suis toujours en mouvement."
              phraseB="Je me préoccupe des autres."
              choix={choix}
              onChoisir={setChoix}
            />
          </div>
        </section>
      </div>
    </>
  );
}
