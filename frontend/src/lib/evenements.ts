// Logique métier de l'Agenda public : types, données d'exemple, et fonctions pures
// de tri/filtrage/formatage, testées indépendamment de l'affichage.

export type TypeActivite = "foot" | "piscine" | "marche" | "relaxation" | "fete" | (string & {});

export type Statut = "brouillon" | "publie" | "annule";

export type Evenement = {
  id: string | number;
  titre: string;
  type: TypeActivite;
  /** Date/heure ISO 8601, avec décalage horaire. */
  debut: string;
  fin: string;
  lieu: string;
  description: string;
  statut?: Statut;
  benevolesRecherches?: number;
};

const PICTOGRAMMES: Record<string, { emoji: string; libelle: string }> = {
  foot: { emoji: "⚽", libelle: "Foot" },
  piscine: { emoji: "🏊", libelle: "Piscine" },
  marche: { emoji: "🚶", libelle: "Marche" },
  relaxation: { emoji: "🧘", libelle: "Relaxation" },
  fete: { emoji: "🎉", libelle: "Fête" },
};

const PICTOGRAMME_DEFAUT = { emoji: "📅", libelle: "Activité" };

export function pictogrammeParType(type: string): { emoji: string; libelle: string } {
  return PICTOGRAMMES[type] ?? PICTOGRAMME_DEFAUT;
}

const FUSEAU = "Europe/Paris";

function formaterJour(date: Date): string {
  const texte = new Intl.DateTimeFormat("fr-FR", {
    timeZone: FUSEAU,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

function formaterHeure(date: Date): string {
  // formaté à la main (et pas via Intl directement) pour obtenir "14 h" / "14 h 05",
  // pas le "14:00" que rendrait Intl en fr-FR.
  const parts = new Intl.DateTimeFormat("fr-FR", {
    timeZone: FUSEAU,
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);
  const heure = parts.find((p) => p.type === "hour")?.value ?? "0";
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return minute === 0 ? `${heure} h` : `${heure} h ${String(minute).padStart(2, "0")}`;
}

/** Ex. "Samedi 12 décembre, de 14 h à 16 h" — jamais de format technique. */
export function formaterDateSimple(debutIso: string, finIso: string): string {
  const debut = new Date(debutIso);
  const fin = new Date(finIso);
  return `${formaterJour(debut)}, de ${formaterHeure(debut)} à ${formaterHeure(fin)}`;
}

const SEPT_JOURS_MS = 7 * 24 * 60 * 60 * 1000;

/** Vrai si l'événement démarre dans les 7 prochains jours (badge « Bientôt ! »). */
export function estBientot(debutIso: string, maintenant: Date): boolean {
  const diff = new Date(debutIso).getTime() - maintenant.getTime();
  return diff >= 0 && diff <= SEPT_JOURS_MS;
}

/** Événements dont la fin n'est pas encore passée, triés par date de début croissante. */
export function evenementsAVenir(evenements: Evenement[], maintenant: Date): Evenement[] {
  return evenements
    .filter((evenement) => new Date(evenement.fin).getTime() >= maintenant.getTime())
    .sort((a, b) => new Date(a.debut).getTime() - new Date(b.debut).getTime());
}

export const EVENEMENTS_EXEMPLE: Evenement[] = [
  {
    id: "1",
    titre: "Piscine adaptée",
    type: "piscine",
    debut: "2026-12-12T14:00:00+01:00",
    fin: "2026-12-12T16:00:00+01:00",
    lieu: "Piscine municipale, Aix-en-Provence",
    description: "Une séance de natation encadrée, dans l'eau chauffée du bassin d'apprentissage.",
  },
  {
    id: "2",
    titre: "Marche en forêt",
    type: "marche",
    debut: "2026-12-16T10:00:00+01:00",
    fin: "2026-12-16T12:00:00+01:00",
    lieu: "Forêt de la Torse, Aix-en-Provence",
    description: "Une balade tranquille sur un sentier plat, avec une pause goûter.",
  },
  {
    id: "3",
    titre: "Fête de Noël de l'association",
    type: "fete",
    debut: "2026-12-20T15:00:00+01:00",
    fin: "2026-12-20T18:00:00+01:00",
    lieu: "Salle des fêtes, Venelles",
    description: "Musique, goûter et cadeaux pour fêter la fin de l'année tous ensemble.",
  },
  {
    id: "4",
    titre: "Atelier relaxation",
    type: "relaxation",
    debut: "2026-12-23T10:00:00+01:00",
    fin: "2026-12-23T11:30:00+01:00",
    lieu: "Local Phénix, Aix-en-Provence",
    description: "Respiration, étirements doux et musique calme, pour bien terminer la semaine.",
  },
  {
    id: "5",
    titre: "Tournoi de foot amical",
    type: "foot",
    debut: "2027-01-10T14:00:00+01:00",
    fin: "2027-01-10T17:00:00+01:00",
    lieu: "Stade municipal, Aix-en-Provence",
    description: "Un match amical en petites équipes, avec un goûter à la mi-temps.",
  },
];
