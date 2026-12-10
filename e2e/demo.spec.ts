import { expect, test } from "@playwright/test";

// Démo du cas passant, de bout en bout. Chaque itération ajoute ses étapes (test.step).
test("Démo : le cas passant", async ({ page }) => {
  await test.step("J'ouvre l'application", async () => {
    await page.goto("/");
    await expect(page.locator("body")).toBeVisible();
  });

  await test.step("Je vois l'agenda de Phénix avec ses sorties à venir", async () => {
    await expect(page.getByRole("heading", { name: "Phénix" })).toBeVisible();
    await expect(page.getByText("Phénix, déploie tes ailes !")).toBeVisible();
    await expect(page.getByText("Piscine adaptée")).toBeVisible();
    await expect(page.getByText(/^Samedi 12 décembre, de 14 h à 16 h$/)).toBeVisible();
  });
});
