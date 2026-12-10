import styles from "./page.module.css";
import {
  EVENEMENTS_EXEMPLE,
  estBientot,
  evenementsAVenir,
  formaterDateSimple,
  pictogrammeParType,
} from "@/lib/evenements";

export default function Home() {
  const maintenant = new Date();
  const evenements = evenementsAVenir(EVENEMENTS_EXEMPLE, maintenant);

  return (
    <div className={styles.page}>
      <header className={styles.entete}>
        <h1>Phénix</h1>
        <p className={styles.slogan}>Phénix, déploie tes ailes !</p>
      </header>
      <main className={styles.main}>
        <h2>Les prochaines sorties</h2>
        <ul className={styles.liste}>
          {evenements.map((evenement) => {
            const { emoji, libelle } = pictogrammeParType(evenement.type);
            const bientot = estBientot(evenement.debut, maintenant);
            return (
              <li key={evenement.id} className={styles.carte}>
                {bientot && <p className={styles.badge}>Bientôt !</p>}
                <p className={styles.typeActivite}>
                  <span aria-hidden="true">{emoji}</span> {libelle}
                </p>
                <h3>{evenement.titre}</h3>
                <p className={styles.date}>{formaterDateSimple(evenement.debut, evenement.fin)}</p>
                <p className={styles.lieu}>📍 {evenement.lieu}</p>
                <p>{evenement.description}</p>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
