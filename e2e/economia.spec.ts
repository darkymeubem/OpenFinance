import { expect, test } from "@playwright/test";

const noHorizontalOverflow = () =>
  document.documentElement.scrollWidth <= document.documentElement.clientWidth;

test.describe("Economia", () => {
  test("carrega com meta (ou dica), alternativas e ranking", async ({ page }) => {
    await page.goto("/economia");
    await expect(page.getByRole("heading", { name: "Economia", level: 1 })).toBeVisible();

    // Com MONTHLY_BUDGET=900 (.env.local do dev) aparece o cartão de meta; no CI não há
    // .env.local e a página mostra só a dica. O teste aceita os dois casos.
    const budgetCard = page.getByTestId("budget-card");
    if ((await budgetCard.count()) > 0) {
      await expect(budgetCard).toContainText("R$ 900");
      await expect(page.getByRole("heading", { name: "Meta do mês" })).toBeVisible();
    } else {
      await expect(page.getByText("Defina MONTHLY_BUDGET no .env.local")).toBeVisible();
    }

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
