import { expect, test } from "@playwright/test";

const noHorizontalOverflow = () =>
  document.documentElement.scrollWidth <= document.documentElement.clientWidth;

test.describe("Resumo", () => {
  test("mostra total, categorias, evolução e últimas compras", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Resumo" })).toBeVisible();
    await expect(page.getByText("Dados fictícios").locator("visible=true")).toBeVisible();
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

test.describe("Resumo: gráfico de 12 meses e navegação", () => {
  test("12 meses não gera rolagem horizontal na página", async ({ page }) => {
    await page.goto("/?meses=12");
    await expect(page.getByRole("heading", { name: "Evolução mensal" })).toBeVisible();
    expect(await page.evaluate(noHorizontalOverflow)).toBe(true);
  });

  test("só os meses com dados viram link no gráfico", async ({ page }) => {
    await page.goto("/?meses=12");
    // As fixtures cobrem 6 meses; os outros 6 da janela aparecem, mas sem link.
    await expect(page.getByRole("link", { name: /: R\$/ })).toHaveCount(6);
  });

  test("a navegação principal mantém o mês escolhido", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Mês" }).getByRole("link").nth(1).click();
    await expect(page).toHaveURL(/mes=\d{4}-\d{2}/);
    const month = new URL(page.url()).searchParams.get("mes");

    const main = page.getByRole("navigation", { name: "Principal" });
    await main.getByRole("link", { name: "Histórico" }).click();
    await expect(page).toHaveURL(new RegExp(`/historico\\?mes=${month}`));
    await main.getByRole("link", { name: "Economia" }).click();
    await expect(page).toHaveURL(new RegExp(`/economia\\?mes=${month}`));
  });

  test("a cápsula de navegação cabe em tela de 375px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto("/");
    const box = await page.getByRole("navigation", { name: "Principal" }).boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
    expect(await page.evaluate(noHorizontalOverflow)).toBe(true);
  });
});
