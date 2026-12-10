// Génération d'un fichier .ics (RFC 5545), fonction pure sans IO.
import type { Evenement } from "./db.ts";

function echapperIcs(texte: string): string {
  return texte
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function versDateIcs(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function genererIcs(evenement: Evenement): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Phenix//Agenda//FR",
    "BEGIN:VEVENT",
    `UID:evenement-${evenement.id}@phenix`,
    `DTSTAMP:${versDateIcs(new Date().toISOString())}`,
    `DTSTART:${versDateIcs(evenement.debut)}`,
    `DTEND:${versDateIcs(evenement.fin)}`,
    `SUMMARY:${echapperIcs(evenement.titre)}`,
    `LOCATION:${echapperIcs(evenement.lieu)}`,
    `DESCRIPTION:${echapperIcs(evenement.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
