"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";
import { estBientot, formaterDateSimple, pictogrammeParType, type Evenement } from "@/lib/evenements";

export default function Home() {
  const [evenements, setEvenements] = useState<Evenement[] | null>(null);
  const maintenant = new Date();

  useEffect(() => {
    fetch("/api/v1/evenements")
      .then((reponse) => reponse.json())
      .then(setEvenements)
      .catch(() => setEvenements([]));
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.entete}>
        <h1>Phénix</h1>
        <p className={styles.slogan}>Phénix, déploie tes ailes !</p>
      </header>
      <main className={styles.main}>
        <h2>Les prochaines sorties</h2>
        {evenements === null && <p>Chargement…</p>}
        {evenements !== null && evenements.length === 0 && <p>Aucune sortie pour le moment.</p>}
        <ul className={styles.liste}>
          {evenements?.map((evenement) => {
            const { emoji, libelle } = pictogrammeParType(evenement.type);
            const bientot = estBientot(evenement.debut, maintenant);
            const annule = evenement.statut === "annule";
            return (
              <li key={evenement.id} className={styles.carte}>
                {annule && <p className={styles.badge}>Annulé</p>}
                {!annule && bientot && <p className={styles.badge}>Bientôt !</p>}
                <p className={styles.typeActivite}>
                  <span aria-hidden="true">{emoji}</span> {libelle}
                </p>
                <h3 style={annule ? { textDecoration: "line-through" } : undefined}>{evenement.titre}</h3>
                <p className={styles.date}>{formaterDateSimple(evenement.debut, evenement.fin)}</p>
                <p className={styles.lieu}>📍 {evenement.lieu}</p>
                <p>{evenement.description}</p>
                <p>
                  <a href={`/api/v1/evenements/${evenement.id}`}>En savoir plus et ajouter à mon agenda</a>
                </p>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
