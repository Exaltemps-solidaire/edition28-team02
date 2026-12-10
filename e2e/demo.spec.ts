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

  await test.step("Le back-office refuse sans le bon mot de passe", async () => {
    await page.goto("/admin");
    await page.getByLabel("Mot de passe").fill("mauvais-mot-de-passe");
    await page.getByRole("button", { name: "Se connecter" }).click();
    await expect(page.getByRole("alert")).toBeVisible();
  });

  await test.step("La trésorière se connecte et publie une sortie", async () => {
    await page.getByLabel("Mot de passe").fill(process.env.ADMIN_PASSWORD ?? "");
    await page.getByRole("button", { name: "Se connecter" }).click();
    await page.getByLabel("Titre").fill("Sortie démo");
    await page.getByLabel("Lieu").fill("Local Phénix");
    await page.getByLabel("Début").fill("2026-12-24T10:00");
    await page.getByLabel("Fin").fill("2026-12-24T11:00");
    await page.getByRole("button", { name: "Publier" }).click();
    await expect(page.getByText("Sortie démo")).toBeVisible();
  });

  await test.step("La sortie publiée apparaît sur l'agenda public", async () => {
    await page.goto("/");
    await expect(page.getByText("Sortie démo")).toBeVisible();
  });
});
