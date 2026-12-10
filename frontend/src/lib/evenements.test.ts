import { describe, expect, it } from "vitest";
import {
  estBientot,
  evenementsAVenir,
  formaterDateSimple,
  pictogrammeParType,
  type Evenement,
} from "./evenements";

const evenement = (id: string, debut: string, fin: string): Evenement => ({
  id,
  titre: `Sortie ${id}`,
  type: "marche",
  debut,
  fin,
  lieu: "Quelque part",
  description: "Une description.",
});

describe("evenementsAVenir", () => {
  it("écarte les événements déjà terminés et trie les autres par date de début", () => {
    const maintenant = new Date("2026-12-10T08:00:00+01:00");
    const evenements = [
      evenement("passe", "2026-12-01T10:00:00+01:00", "2026-12-01T12:00:00+01:00"),
      evenement("lointain", "2027-01-10T14:00:00+01:00", "2027-01-10T17:00:00+01:00"),
      evenement("proche", "2026-12-12T14:00:00+01:00", "2026-12-12T16:00:00+01:00"),
    ];

    const resultat = evenementsAVenir(evenements, maintenant);

    expect(resultat.map((e) => e.id)).toEqual(["proche", "lointain"]);
  });
});

describe("formaterDateSimple", () => {
  it("formate une date en français simple, sans format technique", () => {
    expect(formaterDateSimple("2026-12-12T14:00:00+01:00", "2026-12-12T16:00:00+01:00")).toBe(
      "Samedi 12 décembre, de 14 h à 16 h",
    );
  });
});

describe("pictogrammeParType", () => {
  it("associe un pictogramme et un libellé à un type connu", () => {
    expect(pictogrammeParType("piscine")).toEqual({ emoji: "🏊", libelle: "Piscine" });
  });

  it("retombe sur un pictogramme par défaut pour un type inconnu", () => {
    expect(pictogrammeParType("escalade")).toEqual({ emoji: "📅", libelle: "Activité" });
  });
});

describe("estBientot", () => {
  it("est vrai dans les 7 prochains jours, faux au-delà", () => {
    const maintenant = new Date("2026-12-10T08:00:00+01:00");
    expect(estBientot("2026-12-12T14:00:00+01:00", maintenant)).toBe(true);
    expect(estBientot("2027-01-10T14:00:00+01:00", maintenant)).toBe(false);
  });
});
