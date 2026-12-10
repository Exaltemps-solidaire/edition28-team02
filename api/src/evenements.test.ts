import { describe, expect, it } from "vitest";
import { estVisibleSurAgendaPublic, validerEvenement } from "./evenements.ts";

describe("validerEvenement", () => {
  it("signale les champs obligatoires manquants et refuse une fin avant le début", () => {
    expect(validerEvenement({}).map((e) => e.champ).sort()).toEqual(
      ["debut", "fin", "lieu", "titre", "type"].sort(),
    );

    const erreursDates = validerEvenement({
      titre: "Sortie",
      type: "marche",
      lieu: "Parc",
      debut: "2026-12-12T16:00:00+01:00",
      fin: "2026-12-12T14:00:00+01:00",
    });
    expect(erreursDates).toEqual([{ champ: "fin", message: "La fin doit être après le début." }]);

    expect(
      validerEvenement({
        titre: "Sortie",
        type: "marche",
        lieu: "Parc",
        debut: "2026-12-12T14:00:00+01:00",
        fin: "2026-12-12T16:00:00+01:00",
      }),
    ).toEqual([]);
  });
});

describe("estVisibleSurAgendaPublic", () => {
  const maintenant = new Date("2026-12-10T08:00:00+01:00");

  it("exclut les brouillons et les événements passés, garde les événements annulés", () => {
    expect(
      estVisibleSurAgendaPublic({ statut: "brouillon", fin: "2027-01-01T10:00:00+01:00" }, maintenant),
    ).toBe(false);
    expect(estVisibleSurAgendaPublic({ statut: "publie", fin: "2026-12-01T10:00:00+01:00" }, maintenant)).toBe(
      false,
    );
    expect(estVisibleSurAgendaPublic({ statut: "annule", fin: "2027-01-01T10:00:00+01:00" }, maintenant)).toBe(
      true,
    );
  });
});
