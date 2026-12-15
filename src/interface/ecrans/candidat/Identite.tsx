import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { lc } from '../../../config/libelles-candidat';
import type { Personne } from '../../../donnees/modele';
import { Bouton } from '../../composants/Bouton';
import { Champ } from '../../composants/Champ';
import { EnTeteBleu } from '../../composants/EnTeteBleu';
import { useDonnees } from '../../contexte/ContexteDonnees';
import { ID_CANDIDAT } from './etat';

/** Prénom, nom et accord des textes (jamais d'information sensible : ni âge, ni situation, etc.). */
export function Identite() {
  const { store, donnees } = useDonnees();
  const naviguer = useNavigate();
  const existant = donnees?.personnes.find((p) => p.id === ID_CANDIDAT);
  const [prenom, setPrenom] = useState(existant?.prenom ?? '');
  const [nom, setNom] = useState(existant?.nom ?? '');
  const [genre, setGenre] = useState<Personne['genre']>(existant?.genre ?? 'n');
  const [erreur, setErreur] = useState(false);

  const valider = (e: FormEvent) => {
    e.preventDefault();
    if (!prenom.trim()) {
      setErreur(true);
      return;
    }
    void store
      .enregistrerPersonne({
        id: ID_CANDIDAT,
        prenom: prenom.trim(),
        nom: nom.trim(),
        genre,
        fictif: true,
        creeLe: existant?.creeLe ?? new Date().toISOString(),
      })
      .then(() => naviguer('/candidat/tests'));
  };

  return (
    <>
      <EnTeteBleu />
      <section className="page-candidat" aria-labelledby="titre-identite">
        <h1 id="titre-identite">{lc.identiteTitre}</h1>
        <p className="page-candidat__intro">{lc.identiteIntro}</p>
        <form className="formulaire" onSubmit={valider} noValidate>
          <Champ
            libelle={lc.prenom}
            value={prenom}
            onChange={(e) => {
              setPrenom(e.target.value);
              setErreur(false);
            }}
            autoComplete="given-name"
            required
            aria-invalid={erreur}
            aide={erreur ? lc.prenomObligatoire : undefined}
          />
          <Champ
            libelle={lc.nom}
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            autoComplete="family-name"
          />
          <fieldset className="choix-genre">
            <legend>{lc.genreQuestion}</legend>
            {(Object.keys(lc.genres) as Personne['genre'][]).map((g) => (
              <label key={g} className={`choix-genre__option${genre === g ? ' est-choisi' : ''}`}>
                <input
                  type="radio"
                  name="genre"
                  value={g}
                  checked={genre === g}
                  onChange={() => setGenre(g)}
                />
                {lc.genres[g]}
              </label>
            ))}
            <p className="champ__aide">{lc.genreAide}</p>
          </fieldset>
          <Bouton type="submit" large>
            {lc.valider}
          </Bouton>
          <p className="page-candidat__note">{lc.confidentialite}</p>
        </form>
      </section>
    </>
  );
}
