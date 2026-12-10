import { describe, expect, it } from "vitest";
import { genererTextePost } from "./post.ts";

describe("genererTextePost", () => {
  it("contient le titre, la date simple, le lieu et le lien vers la page détail", () => {
    const texte = genererTextePost(
      {
        id: 1,
        titre: "Piscine adaptée",
        type: "piscine",
        debut: "2026-12-12T14:00:00+01:00",
        fin: "2026-12-12T16:00:00+01:00",
        lieu: "Piscine municipale, Aix-en-Provence",
        description: "Une séance de natation encadrée.",
        benevolesRecherches: 2,
        statut: "publie",
      },
      "https://edition28-team02.exaltemps-space.com/api/v1/evenements/1",
    );
    expect(texte).toContain("Piscine adaptée");
    expect(texte).toContain("Samedi 12 décembre, de 14 h à 16 h");
    expect(texte).toContain("Piscine municipale, Aix-en-Provence");
    expect(texte).toContain("https://edition28-team02.exaltemps-space.com/api/v1/evenements/1");
  });
});
