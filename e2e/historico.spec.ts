import { expect, test, type Page } from "@playwright/test";

const noHorizontalOverflow = () =>
  document.documentElement.scrollWidth <= document.documentElement.clientWidth;

const rows = (page: Page) =>
  page.getByRole("list", { name: "Compras" }).getByRole("listitem");

test.describe("Histórico", () => {
  test("carrega com total e linhas", async ({ page }) => {
    await page.goto("/historico?mes=todos");
    await expect(
      page.getByRole("heading", { name: "Histórico", level: 1 }),
    ).toBeVisible();
    await expect(page.getByTestId("history-total")).toContainText("R$");
    await expect(page.getByTestId("history-summary")).toContainText("compras");
    await expect(rows(page).first()).toContainText("R$");
    await expect(rows(page)).toHaveCount(20);
    expect(await page.evaluate(noHorizontalOverflow)).toBe(true);
  });

  test("buscar por estabelecimento reduz a lista (sem acento e sem caixa)", async ({
    page,
  }) => {
    await page.goto("/historico?mes=todos");
    const before = await rows(page).count();
    await page.getByLabel("Buscar estabelecimento").fill("FARMACIA");
    await page.getByRole("button", { name: "Filtrar" }).click();
    await expect(page).toHaveURL(/q=FARMACIA/);
    const after = await rows(page).count();
    expect(after).toBeGreaterThan(0);
    expect(after).toBeLessThan(before);
    for (const text of await rows(page).allInnerTexts()) {
      expect(text).toContain("Farmácia Vida");
    }
  });

  test("trocar a ordenação reordena a lista", async ({ page }) => {
    await page.goto("/historico?mes=todos");
    const first = await rows(page).first().innerText();
    await page.getByLabel("Ordenar por").selectOption("antigas");
    await page.getByRole("button", { name: "Filtrar" }).click();
    await expect(page).toHaveURL(/ordem=antigas/);
    await expect(rows(page).first()).not.toHaveText(first);
  });

  test("Limpar volta aos filtros padrão", async ({ page }) => {
    await page.goto("/historico?mes=todos&q=padaria&ordem=maior");
    await expect(page.getByLabel("Buscar estabelecimento")).toHaveValue("padaria");
    await page.getByRole("link", { name: "Limpar" }).click();
    await expect(page).toHaveURL(/\/historico$/);
    await expect(page.getByLabel("Buscar estabelecimento")).toHaveValue("");
    await expect(page.getByLabel("Ordenar por")).toHaveValue("recentes");
  });

  test("pagina o período todo com Anterior e Próxima", async ({ page }) => {
    await page.goto("/historico?mes=todos");
    await expect(page.getByText(/Página 1 de \d+/)).toBeVisible();
    await page.getByRole("link", { name: "Próxima" }).click();
    await expect(page).toHaveURL(/pagina=2/);
    await expect(page.getByText(/Página 2 de \d+/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Anterior" })).toBeVisible();
    await page.getByRole("link", { name: "Anterior" }).click();
    await expect(page.getByText(/Página 1 de \d+/)).toBeVisible();
  });

  test("parâmetros inválidos caem no padrão sem erro", async ({ page }) => {
    const response = await page.goto(
      "/historico?mes=lixo&ordem=xx&pagina=-5&categoria=Nada&q=%3Cscript%3E",
    );
    expect(response?.status()).toBe(200);
    await expect(page.getByTestId("history-summary")).toBeVisible();
    await expect(page.getByText("Nenhuma compra encontrada")).toBeVisible();
  });

  test("estado vazio oferece limpar filtros", async ({ page }) => {
    await page.goto("/historico?mes=todos&q=zzzzzz");
    await expect(page.getByText("Nenhuma compra encontrada")).toBeVisible();
    await page.getByRole("link", { name: "Limpar filtros" }).click();
    await expect(page).toHaveURL(/\/historico$/);
  });

  test("não tem rolagem horizontal", async ({ page }) => {
    await page.goto("/historico?mes=todos&ordem=maior");
    expect(await page.evaluate(noHorizontalOverflow)).toBe(true);
  });
});
