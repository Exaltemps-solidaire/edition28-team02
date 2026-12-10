// Logique métier pure du back-office : validation du formulaire et visibilité publique.
// Les accès base de données restent dans db.ts, pour garder ces règles testables sans Postgres.

export type Statut = "brouillon" | "publie" | "annule";

export type EvenementEntree = {
  titre: string;
  type: string;
  debut: string;
  fin: string;
  lieu: string;
  description: string;
  benevolesRecherches: number;
  statut: Statut;
};

export type ErreurValidation = { champ: string; message: string };

export function validerEvenement(entree: Partial<EvenementEntree>): ErreurValidation[] {
  const erreurs: ErreurValidation[] = [];
  if (!entree.titre?.trim()) erreurs.push({ champ: "titre", message: "Le titre est obligatoire." });
  if (!entree.type?.trim()) erreurs.push({ champ: "type", message: "Le type d'activité est obligatoire." });
  if (!entree.lieu?.trim()) erreurs.push({ champ: "lieu", message: "Le lieu est obligatoire." });
  if (!entree.debut) erreurs.push({ champ: "debut", message: "La date de début est obligatoire." });
  if (!entree.fin) erreurs.push({ champ: "fin", message: "La date de fin est obligatoire." });
  if (entree.debut && entree.fin && new Date(entree.fin).getTime() <= new Date(entree.debut).getTime()) {
    erreurs.push({ champ: "fin", message: "La fin doit être après le début." });
  }
  return erreurs;
}

/** Statut et fin déterminent la visibilité sur l'Agenda public ; un événement annulé y reste, barré. */
export function estVisibleSurAgendaPublic(evenement: { statut: string; fin: string }, maintenant: Date): boolean {
  if (evenement.statut === "brouillon") return false;
  return new Date(evenement.fin).getTime() >= maintenant.getTime();
}
