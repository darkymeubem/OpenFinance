import { expect, test } from "@playwright/test";

const noHorizontalOverflow = () =>
  document.documentElement.scrollWidth <= document.documentElement.clientWidth;

test.describe("Economia", () => {
  test("carrega com meta, alternativas e ranking", async ({ page }) => {
    await page.goto("/economia");
    await expect(page.getByRole("heading", { name: "Economia", level: 1 })).toBeVisible();

    // O servidor de teste define MONTHLY_BUDGET=900 (playwright.config.ts).
    await expect(page.getByTestId("budget-card")).toContainText("R$ 900");
    await expect(page.getByRole("heading", { name: "Meta do mês" })).toBeVisible();

    await expect(
      page.getByRole("heading", { name: "Alternativas para economizar" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Onde você mais gasta" }),
    ).toBeVisible();
    await expect(
      page.getByRole("listitem").filter({ hasText: "R$" }).first(),
    ).toBeVisible();
    expect(await page.evaluate(noHorizontalOverflow)).toBe(true);
  });

  test("trocar de mês muda o conteúdo", async ({ page }) => {
    await page.goto("/economia");
    const ranking = page.locator("#merchants-heading").locator("xpath=..");
    const before = await ranking.innerText();
    await page.getByRole("navigation", { name: "Mês" }).getByRole("link").nth(1).click();
    await expect(page).toHaveURL(/mes=\d{4}-\d{2}/);
    await expect(ranking).not.toHaveText(before);
    expect(await page.evaluate(noHorizontalOverflow)).toBe(true);
  });
});
