// Texte du kit de diffusion pour le back-office, réutilise le formatage déjà testé de l'Agenda public.
import { formaterDateSimple, pictogrammeParType, type Evenement } from "./evenements";

export function genererTextePost(evenement: Evenement, urlDetail: string): string {
  const { emoji, libelle } = pictogrammeParType(evenement.type);
  const date = formaterDateSimple(evenement.debut, evenement.fin);
  return `${emoji} ${evenement.titre}\n${date} — ${evenement.lieu}\n${evenement.description}\n\n👉 ${urlDetail}\n\n#Phenix #${libelle.replace(/\s+/g, "")} #Solidaire`;
}
