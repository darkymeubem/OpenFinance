import { rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const noHorizontalOverflow = () =>
  document.documentElement.scrollWidth <= document.documentElement.clientWidth;

// Mesmo arquivo definido em playwright.config.ts. As gravações compartilham um arquivo,
// então estes testes rodam em série e cada um limpa o que criou.
const PLANS_FILE = path.join(os.tmpdir(), "openfinance-e2e-planos.json");
test.describe.configure({ mode: "serial" });
test.beforeAll(() => rm(PLANS_FILE, { force: true }));

async function addPlan(page: Page, name: string, value: string, date?: string) {
  await page.getByLabel("O que vai ser?").fill(name);
  await page.getByLabel("Valor estimado (R$)").fill(value);
  if (date) await page.getByLabel("Data prevista").fill(date);
  await page.getByRole("button", { name: "Adicionar" }).click();
  // Espera o redirecionamento terminar antes de o teste seguir.
  await expect(page.getByTestId("plan-row").filter({ hasText: name })).toBeVisible();
}

test.describe("Planejar", () => {
  test("começa vazio, adiciona, marca pago, reativa e apaga", async ({ page }) => {
    await page.goto("/planejar");
    await expect(page.getByRole("heading", { name: "Planejar", level: 1 })).toBeVisible();
    await expect(page.getByTestId("plans-empty")).toBeVisible();
    await expect(page.getByTestId("planned-total")).toHaveText("R$ 0,00");

    await addPlan(page, "Aliança", "400");
    const row = page.getByTestId("plan-row").filter({ hasText: "Aliança" });
    await expect(row).toContainText("R$ 400,00");
    await expect(page.getByTestId("planned-total")).toHaveText("R$ 400,00");
    await expect(page.getByTestId("impact-message")).toContainText("sobram");
    expect(await page.evaluate(noHorizontalOverflow)).toBe(true);

    await page.getByRole("button", { name: "Marcar pago: Aliança" }).click();
    await expect(page.getByTestId("planned-total")).toHaveText("R$ 0,00");
    await expect(row).toContainText("Pago");

    await page.getByRole("button", { name: "Reativar: Aliança" }).click();
    await expect(page.getByTestId("planned-total")).toHaveText("R$ 400,00");

    await page.getByRole("button", { name: "Apagar: Aliança" }).click();
    await expect(page.getByTestId("plans-empty")).toBeVisible();
  });

  test("avisa quando os planos estouram a meta", async ({ page }) => {
    await page.goto("/planejar");
    await addPlan(page, "Viagem", "900");
    await addPlan(page, "Date", "120,50");
    await expect(page.getByTestId("planned-total")).toHaveText("R$ 1.020,50");
    await expect(page.getByTestId("impact-message")).toContainText("da meta");
    await expect(page.getByTestId("impact-message")).toContainText("Passa");

    await page.getByRole("button", { name: "Cancelar: Viagem" }).click();
    await expect(page.getByTestId("planned-total")).toHaveText("R$ 120,50");

    await page.getByRole("button", { name: "Apagar: Viagem" }).click();
    await page.getByRole("button", { name: "Apagar: Date" }).click();
    await expect(page.getByTestId("plans-empty")).toBeVisible();
  });

  test("valor inválido mostra o erro e não cria nada", async ({ page }) => {
    await page.goto("/planejar");
    await page.getByLabel("O que vai ser?").fill("Teste");
    await page.getByLabel("Valor estimado (R$)").fill("abc");
    await page.getByRole("button", { name: "Adicionar" }).click();
    await expect(
      page.getByRole("form", { name: "Novo gasto planejado" }).getByRole("alert"),
    ).toContainText("valor válido");
    await expect(page.getByTestId("plan-row")).toHaveCount(0);
  });

  test("plano em outro mês leva para aquele mês", async ({ page }) => {
    const next = new Date();
    next.setUTCMonth(next.getUTCMonth() + 1, 15);
    const date = next.toISOString().slice(0, 10);

    await page.goto("/planejar");
    await addPlan(page, "Jantar", "150", date);
    await expect(page).toHaveURL(new RegExp(`mes=${date.slice(0, 7)}`));
    await expect(page.getByTestId("plan-row")).toContainText("Jantar");
    expect(await page.evaluate(noHorizontalOverflow)).toBe(true);

    await page.getByRole("button", { name: "Apagar: Jantar" }).click();
    await expect(page.getByTestId("plans-empty")).toBeVisible();
  });
});
