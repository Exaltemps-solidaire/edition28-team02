import { describe, expect, it } from "vitest";
import { router } from "./routes.ts";

describe("router", () => {
  it("répond 200 sur les deux routes de santé", async () => {
    expect((await router({ methode: "GET", url: "/health" })).statut).toBe(200);
    expect((await router({ methode: "GET", url: "/sante?x=1" })).statut).toBe(200);
  });

  it("répond 404 sur une route inconnue ou une méthode non prévue", async () => {
    expect((await router({ methode: "GET", url: "/api/v1/inconnue" })).statut).toBe(404);
    expect((await router({ methode: "POST", url: "/health" })).statut).toBe(404);
  });

  it("refuse une création d'événement sans authentification", async () => {
    const reponse = await router({
      methode: "POST",
      url: "/api/v1/admin/evenements",
      corps: { titre: "Sortie" },
    });
    expect(reponse.statut).toBe(401);
  });
});
