"use client";

import { useEffect, useState } from "react";
import styles from "../page.module.css";
import { formaterDateSimple, pictogrammeParType, type Evenement } from "@/lib/evenements";
import { genererTextePost } from "@/lib/post";

type Brouillon = {
  titre: string;
  type: string;
  debut: string;
  fin: string;
  lieu: string;
  description: string;
  benevolesRecherches: string;
  statut: "brouillon" | "publie";
};

const VIDE: Brouillon = {
  titre: "",
  type: "marche",
  debut: "",
  fin: "",
  lieu: "",
  description: "",
  benevolesRecherches: "0",
  statut: "publie",
};

export default function Admin() {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  const [motDePasse, setMotDePasse] = useState("");
  const [erreurConnexion, setErreurConnexion] = useState<string | null>(null);
  const [evenements, setEvenements] = useState<Evenement[]>([]);
  const [brouillon, setBrouillon] = useState<Brouillon>(VIDE);
  const [erreurs, setErreurs] = useState<string[]>([]);
  const [copie, setCopie] = useState<Evenement["id"] | null>(null);

  const copierTexte = async (evenement: Evenement) => {
    const urlDetail = `${window.location.origin}/api/v1/evenements/${evenement.id}`;
    await navigator.clipboard.writeText(genererTextePost(evenement, urlDetail));
    setCopie(evenement.id);
    setTimeout(() => setCopie(null), 2000);
  };

  const chargerEvenements = () => {
    fetch("/api/v1/admin/evenements")
      .then((reponse) => {
        if (reponse.status === 401) {
          setConnecte(false);
          return null;
        }
        setConnecte(true);
        return reponse.json();
      })
      .then((donnees) => donnees && setEvenements(donnees));
  };

  useEffect(chargerEvenements, []);

  const seConnecter = async (e: React.FormEvent) => {
    e.preventDefault();
    const reponse = await fetch("/api/v1/admin/connexion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ motDePasse }),
    });
    if (reponse.ok) {
      setErreurConnexion(null);
      chargerEvenements();
    } else {
      setErreurConnexion("Mot de passe incorrect.");
    }
  };

  const creer = async (e: React.FormEvent) => {
    e.preventDefault();
    const reponse = await fetch("/api/v1/admin/evenements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...brouillon,
        debut: brouillon.debut ? new Date(brouillon.debut).toISOString() : "",
        fin: brouillon.fin ? new Date(brouillon.fin).toISOString() : "",
        benevolesRecherches: Number(brouillon.benevolesRecherches) || 0,
      }),
    });
    if (reponse.status === 400) {
      const { erreurs: liste } = await reponse.json();
      setErreurs(liste.map((err: { message: string }) => err.message));
      return;
    }
    setErreurs([]);
    setBrouillon(VIDE);
    chargerEvenements();
  };

  const annuler = async (id: Evenement["id"]) => {
    await fetch(`/api/v1/admin/evenements/${id}/annuler`, { method: "POST" });
    chargerEvenements();
  };

  const dupliquer = (evenement: Evenement) => {
    setBrouillon({
      titre: evenement.titre + " (copie)",
      type: evenement.type,
      debut: "",
      fin: "",
      lieu: evenement.lieu,
      description: evenement.description,
      benevolesRecherches: String(evenement.benevolesRecherches ?? 0),
      statut: "publie",
    });
    setErreurs([]);
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  if (connecte === null) return <p>Chargement…</p>;

  if (!connecte) {
    return (
      <div className={styles.page}>
        <header className={styles.entete}>
          <h1>Back-office Phénix</h1>
        </header>
        <main className={styles.main}>
          <form className={styles.formulaire} onSubmit={seConnecter}>
            <div className={styles.champ}>
              <label htmlFor="motDePasse">Mot de passe</label>
              <input
                id="motDePasse"
                type="password"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
              />
            </div>
            <button type="submit" className={styles.boutonPrincipal}>
              Se connecter
            </button>
            {erreurConnexion && (
              <ul className={styles.erreurs} role="alert">
                <li>{erreurConnexion}</li>
              </ul>
            )}
          </form>
        </main>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.entete}>
        <h1>Back-office Phénix</h1>
      </header>
      <main className={styles.main}>
        <h2>Les sorties</h2>
        <ul className={styles.liste}>
          {evenements.map((evenement) => {
            const { emoji, libelle } = pictogrammeParType(evenement.type);
            return (
              <li key={evenement.id} className={styles.carte}>
                {evenement.statut === "annule" && <p className={styles.badge}>Annulé</p>}
                <p className={styles.typeActivite}>
                  <span aria-hidden="true">{emoji}</span> {libelle}
                </p>
                <h3>{evenement.titre}</h3>
                <p className={styles.date}>{formaterDateSimple(evenement.debut, evenement.fin)}</p>
                <p className={styles.lieu}>📍 {evenement.lieu}</p>
                <div className={styles.actions}>
                  <button type="button" className={styles.boutonSecondaire} onClick={() => dupliquer(evenement)}>
                    Dupliquer
                  </button>
                  {evenement.statut !== "annule" && (
                    <button type="button" className={styles.boutonSecondaire} onClick={() => annuler(evenement.id)}>
                      Annuler
                    </button>
                  )}
                  <button type="button" className={styles.boutonSecondaire} onClick={() => copierTexte(evenement)}>
                    {copie === evenement.id ? "Copié !" : "📋 Copier le texte du post"}
                  </button>
                  <a
                    className={styles.boutonSecondaire}
                    href={`/api/v1/evenements/${evenement.id}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Voir la page à partager
                  </a>
                </div>
              </li>
            );
          })}
        </ul>

        <h2>Publier une sortie</h2>
        <form className={styles.formulaire} onSubmit={creer}>
          <div className={styles.champ}>
            <label htmlFor="titre">Titre</label>
            <input
              id="titre"
              value={brouillon.titre}
              onChange={(e) => setBrouillon({ ...brouillon, titre: e.target.value })}
            />
          </div>

          <div className={styles.champ}>
            <label htmlFor="type">
              Type d&apos;activité <span aria-hidden="true">{pictogrammeParType(brouillon.type).emoji}</span>
            </label>
            <select
              id="type"
              value={brouillon.type}
              onChange={(e) => setBrouillon({ ...brouillon, type: e.target.value })}
            >
              <option value="piscine">Piscine</option>
              <option value="marche">Marche</option>
              <option value="fete">Fête</option>
              <option value="relaxation">Relaxation</option>
              <option value="foot">Foot</option>
            </select>
          </div>

          <div className={styles.champ}>
            <label htmlFor="debut">Début</label>
            <input
              id="debut"
              type="datetime-local"
              value={brouillon.debut}
              onChange={(e) => setBrouillon({ ...brouillon, debut: e.target.value })}
            />
          </div>

          <div className={styles.champ}>
            <label htmlFor="fin">Fin</label>
            <input
              id="fin"
              type="datetime-local"
              value={brouillon.fin}
              onChange={(e) => setBrouillon({ ...brouillon, fin: e.target.value })}
            />
          </div>

          <div className={styles.champ}>
            <label htmlFor="lieu">Lieu</label>
            <input
              id="lieu"
              value={brouillon.lieu}
              onChange={(e) => setBrouillon({ ...brouillon, lieu: e.target.value })}
            />
          </div>

          <div className={styles.champ}>
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={brouillon.description}
              onChange={(e) => setBrouillon({ ...brouillon, description: e.target.value })}
            />
          </div>

          <div className={styles.champ}>
            <label htmlFor="benevoles">Bénévoles recherchés</label>
            <input
              id="benevoles"
              type="number"
              min={0}
              value={brouillon.benevolesRecherches}
              onChange={(e) => setBrouillon({ ...brouillon, benevolesRecherches: e.target.value })}
            />
          </div>

          <div className={styles.champ}>
            <label htmlFor="statut">Statut</label>
            <select
              id="statut"
              value={brouillon.statut}
              onChange={(e) => setBrouillon({ ...brouillon, statut: e.target.value as Brouillon["statut"] })}
            >
              <option value="publie">Publié</option>
              <option value="brouillon">Brouillon</option>
            </select>
          </div>

          <button type="submit" className={styles.boutonPrincipal}>
            Publier
          </button>

          {erreurs.length > 0 && (
            <ul className={styles.erreurs} role="alert">
              {erreurs.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}
        </form>
      </main>
    </div>
  );
}
