// Accès Postgres : migration au démarrage (la table se crée seule), seed uniquement si vide.
import pg from "pg";
import { estVisibleSurAgendaPublic, type EvenementEntree, type Statut } from "./evenements.ts";

const pool = new pg.Pool({
  host: process.env.DB_HOST ?? "localhost",
  database: process.env.DB_NAME ?? "team02",
  user: process.env.DB_USER ?? "postgres",
  password: process.env.DB_PASSWORD ?? "postgres",
});

export type Evenement = EvenementEntree & { id: number };

type Ligne = {
  id: number;
  titre: string;
  type: string;
  debut: Date;
  fin: Date;
  lieu: string;
  description: string;
  benevoles_recherches: number;
  statut: Statut;
};

function depuisLigne(ligne: Ligne): Evenement {
  return {
    id: ligne.id,
    titre: ligne.titre,
    type: ligne.type,
    debut: ligne.debut.toISOString(),
    fin: ligne.fin.toISOString(),
    lieu: ligne.lieu,
    description: ligne.description,
    benevolesRecherches: ligne.benevoles_recherches,
    statut: ligne.statut,
  };
}

// Reprend les 5 sorties d'exemple de l'itération 1 (frontend/src/lib/evenements.ts), en « publié ».
const EVENEMENTS_SEED: EvenementEntree[] = [
  {
    titre: "Piscine adaptée",
    type: "piscine",
    debut: "2026-12-12T14:00:00+01:00",
    fin: "2026-12-12T16:00:00+01:00",
    lieu: "Piscine municipale, Aix-en-Provence",
    description: "Une séance de natation encadrée, dans l'eau chauffée du bassin d'apprentissage.",
    benevolesRecherches: 2,
    statut: "publie",
  },
  {
    titre: "Marche en forêt",
    type: "marche",
    debut: "2026-12-16T10:00:00+01:00",
    fin: "2026-12-16T12:00:00+01:00",
    lieu: "Forêt de la Torse, Aix-en-Provence",
    description: "Une balade tranquille sur un sentier plat, avec une pause goûter.",
    benevolesRecherches: 3,
    statut: "publie",
  },
  {
    titre: "Fête de Noël de l'association",
    type: "fete",
    debut: "2026-12-20T15:00:00+01:00",
    fin: "2026-12-20T18:00:00+01:00",
    lieu: "Salle des fêtes, Venelles",
    description: "Musique, goûter et cadeaux pour fêter la fin de l'année tous ensemble.",
    benevolesRecherches: 4,
    statut: "publie",
  },
  {
    titre: "Atelier relaxation",
    type: "relaxation",
    debut: "2026-12-23T10:00:00+01:00",
    fin: "2026-12-23T11:30:00+01:00",
    lieu: "Local Phénix, Aix-en-Provence",
    description: "Respiration, étirements doux et musique calme, pour bien terminer la semaine.",
    benevolesRecherches: 1,
    statut: "publie",
  },
  {
    titre: "Tournoi de foot amical",
    type: "foot",
    debut: "2027-01-10T14:00:00+01:00",
    fin: "2027-01-10T17:00:00+01:00",
    lieu: "Stade municipal, Aix-en-Provence",
    description: "Un match amical en petites équipes, avec un goûter à la mi-temps.",
    benevolesRecherches: 2,
    statut: "publie",
  },
];

export async function migrer(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS evenements (
      id SERIAL PRIMARY KEY,
      titre TEXT NOT NULL,
      type TEXT NOT NULL,
      debut TIMESTAMPTZ NOT NULL,
      fin TIMESTAMPTZ NOT NULL,
      lieu TEXT NOT NULL,
      description TEXT NOT NULL,
      benevoles_recherches INTEGER NOT NULL DEFAULT 0,
      statut TEXT NOT NULL DEFAULT 'brouillon'
    )
  `);
  const { rows } = await pool.query<{ n: number }>("SELECT count(*)::int AS n FROM evenements");
  if (rows[0].n === 0) {
    for (const e of EVENEMENTS_SEED) {
      await creerEvenement(e);
    }
  }
}

export async function listerTousLesEvenements(): Promise<Evenement[]> {
  const { rows } = await pool.query<Ligne>("SELECT * FROM evenements ORDER BY debut ASC");
  return rows.map(depuisLigne);
}

export async function obtenirEvenement(id: number): Promise<Evenement | undefined> {
  const { rows } = await pool.query<Ligne>("SELECT * FROM evenements WHERE id = $1", [id]);
  return rows[0] ? depuisLigne(rows[0]) : undefined;
}

export async function listerEvenementsPublics(maintenant: Date): Promise<Evenement[]> {
  const tous = await listerTousLesEvenements();
  return tous.filter((e) => estVisibleSurAgendaPublic(e, maintenant));
}

export async function creerEvenement(entree: EvenementEntree): Promise<Evenement> {
  const { rows } = await pool.query<Ligne>(
    `INSERT INTO evenements (titre, type, debut, fin, lieu, description, benevoles_recherches, statut)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      entree.titre,
      entree.type,
      entree.debut,
      entree.fin,
      entree.lieu,
      entree.description,
      entree.benevolesRecherches,
      entree.statut,
    ],
  );
  return depuisLigne(rows[0]);
}

export async function annulerEvenement(id: number): Promise<Evenement | undefined> {
  const { rows } = await pool.query<Ligne>(
    `UPDATE evenements SET statut = 'annule' WHERE id = $1 RETURNING *`,
    [id],
  );
  return rows[0] ? depuisLigne(rows[0]) : undefined;
}
