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
test("Story 8.10 (AC1, AC2, AC3, AC4, AC5), FR-20, FR-21, NFR-6: one selected one-answer Group moves whole into another and keeps the target's label; Legg til svar adds a Group with a Host-set Count, said when it lands below the line; Endre antall sets one with Lagre or Enter, saves nothing when unchanged and announces a bad number; marked justert av deg in Review and its announcements only; the lock carries the effective Counts to the Host view and the TV page", async ({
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
  // With a move list the merge hint is left out, so the bar keeps one row.
  await expect(bar).not.toContainText("Velg minst to grupper");
  const select = bar.getByLabel("Flytt til gruppe");
  await expect(select.locator("option")).not.toContainText(["Per (1)"]);
  await bar.screenshot({
    path: test.info().outputPath("review-bar-one-group.png"),
  });
  await select.selectOption({ label: "Kari (3)" });
  await bar.getByRole("button", { name: "Flytt", exact: true }).click();
  await expect(bar).toHaveCount(0);
  await expect(heading("Per")).toHaveCount(0);
  await expect(heading("Kari")).toBeFocused();
  await expect(card("Kari")).toContainText("Per");
  await expect(card("Kari")).toContainText("3 personer");
  await expect(live).toHaveText(
    "«Per» er flyttet til «Kari», nå 3 personer, plass 1.",
  );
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
  // Again with Enter in the field: focus is already there, so the polite region says it.
  await form.getByLabel("Antall").press("Enter");
  await expect(live).toHaveText("Skriv et helt tall fra 1 til 999.");
  expect(await seriousViolations(page)).toEqual([]);
  await page.screenshot({
    path: test.info().outputPath("review-add-answer.png"),
    fullPage: true,
  });
  await form.getByLabel("Antall").fill("5");
  await form.getByRole("button", { name: "Legg til", exact: true }).click();
  await expect(form).toHaveCount(0);
  await expect(heading("Svart")).toBeFocused();
  await expect(card("Svart")).toContainText("5 (justert av deg)");
  await expect(live).toHaveText("«Svart» er lagt til med 5, plass 1.");

  // Nine Groups on a Board of eight: an added 1 lands below the line, and the
  // announcement says so (the singletons tie, so the exact place is not pinned).
  await page.getByRole("button", { name: "Legg til svar" }).click();
  await form.getByLabel("Svar", { exact: true }).fill("Tørrfisk");
  await form.getByLabel("Antall").fill("1");
  await form.getByLabel("Antall").press("Enter");
  await expect(live).toHaveText(
    /^«Tørrfisk» er lagt til med 1, plass \d+, under streken, vises ikke i spillet\.$/,
  );

  // AC3: Endre antall on Ola, from the Group menu; Esc cancels.
  const menu = page.getByRole("button", { name: "Mer for «Ola»" });
  const endre = async () => {
    await menu.click();
    await page.getByRole("button", { name: "Endre antall" }).click();
  };
  await endre();
  const count = card("Ola").getByRole("textbox", { name: "Antall for «Ola»" });
  await expect(count).toBeFocused();
  await expect(card("Ola")).toContainText("Svarene gir 1 person.");
  await page.keyboard.press("Escape");
  await expect(count).toHaveCount(0);

  // Enter on the unchanged number saves nothing: the reviewed mark survives a reload.
  const reviewed = page.getByRole("heading", { name: "1 av 1 gjennomgått" });
  await page.getByRole("button", { name: "Marker som gjennomgått" }).click();
  await expect(reviewed).toBeVisible();
  await endre();
  await count.press("Enter");
  await expect(count).toHaveCount(0);
  await expect(heading("Ola")).toBeFocused();
  await page.reload();
  await expect(reviewed).toBeVisible();
  await expect(card("Ola")).toContainText("1 person");

  // A bad number with Enter is announced; then Lagre, the button path, saves.
  await endre();
  await count.fill("x");
  await count.press("Enter");
  await expect(card("Ola")).toContainText("Skriv et helt tall fra 1 til 999.");
  await expect(live).toHaveText("Skriv et helt tall fra 1 til 999.");
  expect(await seriousViolations(page)).toEqual([]);
  for (const width of [1280, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await card("Ola").screenshot({
      path: test.info().outputPath(`review-count-edit-${width}.png`),
    });
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await count.fill("6");
  await card("Ola").getByRole("button", { name: "Lagre" }).click();
  await expect(heading("Ola")).toBeFocused();
  await expect(card("Ola")).toContainText("6 (justert av deg)");
  await expect(live).toHaveText("Antallet er 6, plass 1.");
  expect((await boardLabels()).slice(0, 3)).toEqual(["Ola", "Svart", "Kari"]);

  // AC4: a whole move and a merge into the adjusted Group keep the mark in the
  // announcement, so a screen reader hears what the card shows.
  await page.getByRole("checkbox", { name: "Velg gruppen «Anne»" }).check();
  await bar.getByLabel("Flytt til gruppe").selectOption({ label: "Ola (6)" });
  await bar.getByRole("button", { name: "Flytt", exact: true }).click();
  await expect(live).toHaveText(
    "«Anne» er flyttet til «Ola», nå 7 (justert av deg), plass 1.",
  );
  // Bjørn's Answer set also wrote one of Ola's Answers, so distinct keys keep it at 7.
  await page.getByRole("checkbox", { name: "Velg gruppen «Ola»" }).check();
  await page.getByRole("checkbox", { name: "Velg gruppen «Bjørn»" }).check();
  await bar.getByRole("button", { name: "Slå sammen 2 grupper" }).click();
  await expect(live).toHaveText(
    "Slått sammen til «Ola», nå 7 (justert av deg), plass 1.",
  );
  await expect(card("Ola")).toContainText("7 (justert av deg)");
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
  await expect(keyRows(page).nth(0)).toContainText("Ola");
  await expect(keyRows(page).nth(0)).toContainText("7 poeng");
  await expect(keyRows(page).nth(1)).toContainText("Svart");
  await expect(keyRows(page).nth(1)).toContainText("5 poeng");
  await expect(page.locator("main")).not.toContainText("justert av deg");

  const tv = await page.context().newPage();
  await tv.setViewportSize({ width: 1920, height: 1080 });
  await tv.goto(`${gamePath}/tv`);
  await hydrated(tv, ".stage-canvas");
  await hydrated(page, `[aria-labelledby="fasit"]`);
  await page.keyboard.press("1");
  const tile = tv.locator(".stage-canvas > ol > li").nth(0);
  await expect(tile.locator(".reveal-label")).toHaveText("Ola");
  await expect(tile).toContainText("7 poeng");
  await expect(tv.locator("body")).not.toContainText("justert av deg");
});
