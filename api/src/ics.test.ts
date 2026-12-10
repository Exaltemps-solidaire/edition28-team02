import { describe, expect, it } from "vitest";
import { genererIcs } from "./ics.ts";

const EVENEMENT_BASE = {
  id: 1,
  titre: "Piscine adaptée",
  type: "piscine",
  debut: "2026-12-12T14:00:00+01:00",
  fin: "2026-12-12T16:00:00+01:00",
  lieu: "Piscine municipale, Aix-en-Provence",
  description: "Une séance encadrée.",
  benevolesRecherches: 2,
  statut: "publie" as const,
};

describe("genererIcs", () => {
  it("contient BEGIN:VEVENT, les bonnes heures (converties depuis Europe/Paris) et le lieu", () => {
    const ics = genererIcs(EVENEMENT_BASE);
    expect(ics).toContain("BEGIN:VEVENT");
    // 14h/16h heure de Paris (UTC+1 en décembre) → 13h/15h UTC.
    expect(ics).toContain("DTSTART:20261212T130000Z");
    expect(ics).toContain("DTEND:20261212T150000Z");
    expect(ics).toContain("LOCATION:Piscine municipale\\, Aix-en-Provence");
  });

  it("échappe les virgules et les retours à la ligne dans les champs texte", () => {
    const ics = genererIcs({
      ...EVENEMENT_BASE,
      lieu: "Salle A, bâtiment B",
      description: "Ligne 1\nLigne 2",
    });
    expect(ics).toContain("LOCATION:Salle A\\, bâtiment B");
    expect(ics).toContain("DESCRIPTION:Ligne 1\\nLigne 2");
  });
});
