import { expect, test } from "@playwright/test";

const noHorizontalOverflow = () =>
  document.documentElement.scrollWidth <= document.documentElement.clientWidth;

test.describe("Resumo", () => {
  test("mostra total, categorias, evolução e últimas compras", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Resumo" })).toBeVisible();
    await expect(page.getByText("Dados fictícios")).toBeVisible();
    await expect(page.getByTestId("month-total")).toContainText("R$");
    await expect(page.getByRole("heading", { name: "Por categoria" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Evolução mensal" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Últimas compras" })).toBeVisible();
    expect(await page.evaluate(noHorizontalOverflow)).toBe(true);
  });

  test("trocar de mês atualiza o total", async ({ page }) => {
    await page.goto("/");
    const before = await page.getByTestId("month-total").innerText();
    await page.getByRole("navigation", { name: "Mês" }).getByRole("link").nth(1).click();
    await expect(page).toHaveURL(/mes=\d{4}-\d{2}/);
    await expect(page.getByTestId("month-total")).not.toHaveText(before);
  });

  test("mês inválido na URL cai no mês atual sem erro", async ({ page }) => {
    const response = await page.goto("/?mes=lixo");
    expect(response?.status()).toBe(200);
    await expect(page.getByTestId("month-total")).toBeVisible();
  });
});

test.describe("Compras", () => {
  test("lista compras agrupadas por dia e mantém o mês ao navegar", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Mês" }).getByRole("link").nth(1).click();
    await expect(page).toHaveURL(/mes=\d{4}-\d{2}/);
    const monthParam = new URL(page.url()).searchParams.get("mes");

    await page
      .getByRole("navigation", { name: "Principal" })
      .getByText("Compras")
      .click();
    await expect(page).toHaveURL(new RegExp(`/compras\\?mes=${monthParam}`));
    await expect(page.getByRole("heading", { name: "Compras" })).toBeVisible();
    await expect(page.locator("section[aria-label] li").first()).toContainText("R$");
    expect(await page.evaluate(noHorizontalOverflow)).toBe(true);
  });
});
