// Génération du texte de post et de la page de détail partageable (fonctions pures, sans IO) :
// le front est en export statique, donc la page par événement (avec balises Open Graph réelles,
// lisibles par les robots WhatsApp/Facebook) est rendue ici, servie par l'api sous /api/v1/....
import type { Evenement } from "./db.ts";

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

export function formaterDateSimple(debutIso: string, finIso: string): string {
  return `${formaterJour(new Date(debutIso))}, de ${formaterHeure(new Date(debutIso))} à ${formaterHeure(new Date(finIso))}`;
}

export function genererTextePost(evenement: Evenement, urlDetail: string): string {
  const { emoji, libelle } = pictogrammeParType(evenement.type);
  const date = formaterDateSimple(evenement.debut, evenement.fin);
  return `${emoji} ${evenement.titre}\n${date} — ${evenement.lieu}\n${evenement.description}\n\n👉 ${urlDetail}\n\n#Phenix #${libelle.replace(/\s+/g, "")} #Solidaire`;
}

function echapperHtml(texte: string): string {
  return texte
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function genererPageDetail(evenement: Evenement, base: string): string {
  const { emoji, libelle } = pictogrammeParType(evenement.type);
  const date = formaterDateSimple(evenement.debut, evenement.fin);
  const urlDetail = `${base}/api/v1/evenements/${evenement.id}`;
  const urlImage = `${base}/og-phenix.png`;
  const annule = evenement.statut === "annule";
  const description = echapperHtml(`${date} — ${evenement.lieu}`);
  const lienCarte = `https://www.openstreetmap.org/search?query=${encodeURIComponent(evenement.lieu)}`;
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>${echapperHtml(evenement.titre)} — Phénix</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta property="og:title" content="${echapperHtml(evenement.titre)}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${urlImage}">
<meta property="og:url" content="${urlDetail}">
</head>
<body style="font-family:sans-serif;max-width:600px;margin:2rem auto;padding:0 1rem;color:#2B211C;">
${annule ? '<p style="background:#E2652A;color:#fff;padding:.5rem 1rem;display:inline-block;">Annulé</p>' : ""}
<p style="font-size:2rem;">${emoji} <strong>${echapperHtml(libelle)}</strong></p>
<h1${annule ? ' style="text-decoration:line-through;"' : ""}>${echapperHtml(evenement.titre)}</h1>
<p>${echapperHtml(date)}</p>
<p>📍 ${echapperHtml(evenement.lieu)} — <a href="${lienCarte}">Voir sur la carte</a></p>
<p>${echapperHtml(evenement.description)}</p>
${annule ? "" : `<p><a href="${urlDetail}/ics">📅 Ajouter à mon agenda</a></p>`}
</body>
</html>`;
}
