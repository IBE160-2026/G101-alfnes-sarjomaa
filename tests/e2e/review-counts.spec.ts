import {
  closeAndOpenReview,
  collectingGame,
  expect,
  hydrated,
  keyRows,
  QUESTION,
  seriousViolations,
  submitSets,
  test,
} from "./fixtures";

// Story 8.10 on the no-key fallback of SETS: Kari (3 people), then the singletons Anne,
// Bjørn, Cato, Dina, Erik, Frida and Ola on the Board, and Per below the line.
test("Story 8.10 (AC1, AC2, AC3, AC5), NFR-6: one selected one-answer Group moves whole into another and keeps the target's label; Legg til svar adds a Group with a Host-set Count, Endre antall sets one, both marked satt av deg in Review only; the lock carries the effective Counts to the Host view and the TV page", async ({
  page,
  browser,
  baseURL,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const { gamePath, links } = await collectingGame(page);
  await submitSets(browser, baseURL, links);
  await closeAndOpenReview(page, gamePath);

  const bar = page.locator("[data-selection-bar]");
  const live = page.locator('p[aria-live="polite"]');
  const heading = (label: string) =>
    page.getByRole("heading", { level: 4, name: label, exact: true });
  const card = (label: string) =>
    page.locator("li", { has: heading(label) }).first();
  const boardLabels = () =>
    page.locator("section[aria-labelledby=pa-brettet] h4").allTextContents();

  // AC1, the pilot's case: a one-answer Group, selected alone, moves into Kari.
  await page.getByRole("checkbox", { name: "Velg gruppen «Per»" }).check();
  await expect(bar).toContainText("1 gruppe valgt");
  const select = bar.getByLabel("Flytt til gruppe");
  await expect(select.locator("option")).not.toContainText(["Per (1)"]);
  await select.selectOption({ label: "Kari (3)" });
  await bar.getByRole("button", { name: "Flytt", exact: true }).click();
  await expect(bar).toHaveCount(0);
  await expect(heading("Per")).toHaveCount(0);
  await expect(heading("Kari")).toBeFocused();
  await expect(card("Kari")).toContainText("Per");
  await expect(card("Kari")).toContainText("3 personer");
  await expect(live).toHaveText("«Per» er flyttet til «Kari», nå 3 personer.");
  await expect(
    page.getByRole("heading", { name: /^Ikke på brettet/ }),
  ).toHaveCount(0);

  // AC2: an added answer; a bad Count first.
  await page.getByRole("button", { name: "Legg til svar" }).click();
  const form = page.getByRole("form", { name: "Legg til svar" });
  await expect(form.getByLabel("Svar", { exact: true })).toBeFocused();
  await form.getByLabel("Svar", { exact: true }).fill("Svart");
  await form.getByLabel("Antall").fill("0");
  await form.getByRole("button", { name: "Legg til", exact: true }).click();
  await expect(form.getByLabel("Antall")).toBeFocused();
  await expect(form).toContainText("Skriv et helt tall fra 1 til 999.");
  expect(await seriousViolations(page)).toEqual([]);
  await page.screenshot({
    path: test.info().outputPath("review-add-answer.png"),
    fullPage: true,
  });
  await form.getByLabel("Antall").fill("5");
  await form.getByRole("button", { name: "Legg til", exact: true }).click();
  await expect(form).toHaveCount(0);
  await expect(heading("Svart")).toBeFocused();
  await expect(card("Svart")).toContainText("5 (satt av deg)");
  await expect(live).toHaveText("«Svart» er lagt til med 5, plass 1.");

  // AC3: Endre antall on Ola, from the Group menu; Esc cancels, Enter saves.
  const menu = page.getByRole("button", { name: "Mer for «Ola»" });
  await menu.click();
  await page.getByRole("button", { name: "Endre antall" }).click();
  const count = card("Ola").getByLabel("Antall");
  await expect(count).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(count).toHaveCount(0);
  await menu.click();
  await page.getByRole("button", { name: "Endre antall" }).click();
  await count.fill("4");
  await page.keyboard.press("Enter");
  await expect(heading("Ola")).toBeFocused();
  await expect(card("Ola")).toContainText("4 (satt av deg)");
  await expect(live).toHaveText("Antallet er 4, plass 2.");
  expect((await boardLabels()).slice(0, 3)).toEqual(["Svart", "Ola", "Kari"]);
  expect(await seriousViolations(page)).toEqual([]);
  await page.screenshot({
    path: test.info().outputPath("review-set-counts.png"),
    fullPage: true,
  });

  // AC5: lock and play; the snapshot holds the effective Counts, without the Review mark.
  await page.getByRole("button", { name: "Marker som gjennomgått" }).click();
  await page
    .getByRole("navigation", { name: "Spørsmål" })
    .locator("..")
    .getByRole("button", { name: "Lås brettet" })
    .click();
  await page
    .getByRole("dialog", { name: "Låse brettet?" })
    .getByRole("button", { name: "Lås brettet" })
    .click();
  await expect(page).toHaveURL(gamePath);
  await page.getByRole("link", { name: "Start spillet" }).click();
  await page.getByRole("button", { name: "Start spillet" }).click();
  await expect(page).toHaveURL(gamePath);
  await page.goto(`${gamePath}/vert`);
  await expect(page.locator("h1")).toHaveText(QUESTION);
  await expect(keyRows(page).nth(0)).toContainText("Svart");
  await expect(keyRows(page).nth(0)).toContainText("5 poeng");
  await expect(keyRows(page).nth(1)).toContainText("4 poeng");
  await expect(page.locator("main")).not.toContainText("satt av deg");

  const tv = await page.context().newPage();
  await tv.setViewportSize({ width: 1920, height: 1080 });
  await tv.goto(`${gamePath}/tv`);
  await hydrated(tv, ".stage-canvas");
  await hydrated(page, `[aria-labelledby="fasit"]`);
  await page.keyboard.press("1");
  const tile = tv.locator(".stage-canvas > ol > li").nth(0);
  await expect(tile.locator(".reveal-label")).toHaveText("Svart");
  await expect(tile).toContainText("5 poeng");
  await expect(tv.locator("body")).not.toContainText("satt av deg");
});
