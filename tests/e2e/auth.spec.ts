import { expect, test } from "@playwright/test";

import { TEST_USER } from "../helpers/seed";

test.describe("Autenticação", () => {
  test("visitante é redirecionado ao acessar rota protegida", async ({ page }) => {
    await page.goto("/historico");
    await expect(page).toHaveURL(/\/login/);
  });

  test("login com usuário de teste dá acesso às rotas protegidas", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(TEST_USER.email);
    await page.getByLabel("Senha").fill(TEST_USER.password);
    await page.getByRole("button", { name: "Entrar" }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByRole("button", { name: "Sair" })).toBeVisible();

    await page.goto("/historico");
    await expect(page).toHaveURL("/historico");
    await expect(page.getByRole("heading", { name: "Histórico" })).toBeVisible();
  });

  test("logout remove a sessão e bloqueia rotas protegidas de novo", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(TEST_USER.email);
    await page.getByLabel("Senha").fill(TEST_USER.password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL("/");

    await page.getByRole("button", { name: "Sair" }).click();
    await expect(page).toHaveURL("/login");

    await page.goto("/historico");
    await expect(page).toHaveURL(/\/login/);
  });
});
