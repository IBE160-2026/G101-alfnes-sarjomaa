import type { Page } from "@playwright/test";
import { QUESTION_SETS } from "@/lib/question-sets";
import {
  expect,
  fontSize,
  hydrated,
  keyRows,
  registerHost,
  seriousViolations,
  test,
} from "./fixtures";

const [home] = QUESTION_SETS;
// Spec 8.5: the TV page shows each Host view move within 1.5 s.
const SYNC = { timeout: 1_500 };

// A ready Game from the first Question set; returns its Game page path.
async function readyGame(page: Page) {
  await registerHost(page);
  await page
    .getByLabel("Spørsmål", { exact: true })
    .selectOption({ label: home.name });
  await page.getByLabel("Navn på spillet").fill("Fredag");
  await page.getByRole("button", { name: "Lag spill" }).click();
  await expect(page.locator("h1")).toHaveText("Fredag");
  return new URL(page.url()).pathname;
}

// The same Game, started on /lag with Lag 1 and Lag 2, then the Host view.
async function playingOnHostView(page: Page) {
  const gamePath = await readyGame(page);
  await page.goto(`${gamePath}/lag`);
  await expect(page.locator("h1")).toHaveText("Hvem spiller?");
  await page.getByRole("button", { name: "Start spillet" }).click();
  await expect(page.getByText("Spillet er i gang")).toBeVisible();
  await page.goto(`${gamePath}/vert`);
  await expect(page.locator("h1")).toHaveText(home.questions[0].text);
  return gamePath;
}

// The label of the Host view's answer key row n.
const labelOf = async (page: Page, n: number) =>
  (await keyRows(page)
    .nth(n - 1)
    .locator("span")
    .nth(1)
    .textContent())!;
// The TV page's tile with rank n.
const tileOf = (tv: Page, n: number) =>
  tv
    .locator(".stage-canvas > ol")
    .getByRole("listitem")
    .nth(n - 1);

test("FR-23 to FR-27 (Story 8.5 AC4; Story 8.6 AC1–AC3), AD-17: with the TV page reported hidden, so its poll never refreshes and only the channel can move it, Start spillet on /lag moves the waiting TV page into Question 1 and the Host to the Game page, and a Reveal by button and by key, Bom, each Question and Sluttstilling show on the TV page in the same browser within 1.5 s, and only the Host view focuses Sluttstilling", async ({
  page,
  context,
}) => {
  const gamePath = await readyGame(page);
  // Story 8.6 (AC1): the Host view sends an early Host to Team setup.
  await page.goto(`${gamePath}/vert`);
  await expect(page).toHaveURL(new RegExp(`${gamePath}/lag$`));
  await expect(page.locator("h1")).toHaveText("Hvem spiller?");
  const tv = await context.newPage();
  // The poll refreshes only a visible page, so with the page reported hidden only the
  // channel can move it. (A fake clock also stops React's Suspense reveal timer.)
  await tv.addInitScript(() =>
    Object.defineProperty(document, "visibilityState", { get: () => "hidden" }),
  );
  await tv.setViewportSize({ width: 1920, height: 1080 });
  await tv.goto(`${gamePath}/tv`);
  // Story 8.6 (AC2, AC3): the waiting screen, nothing to operate.
  await expect(tv.locator("h1")).toHaveText("Fredag");
  await expect(tv.getByText("Spillet starter snart")).toBeVisible();
  for (const role of ["button", "textbox"] as const)
    await expect(tv.getByRole(role)).toHaveCount(0);
  // Hydrated (React owns the stage), so the channel listener is up before the Host starts.
  await hydrated(tv, "[data-stage]");

  await page.getByRole("button", { name: "Start spillet" }).click();
  // Story 8.6 (AC3): the TV's 1.5 s runs from the click, alongside the Host's own move.
  await Promise.all([
    expect(tv.locator("h1")).toHaveText(home.questions[0].text, SYNC),
    (async () => {
      await expect(page).toHaveURL(new RegExp(`${gamePath}$`));
      await expect(page.getByText("Spillet er i gang")).toBeVisible();
      // RouteFocus moves focus to the Game page's heading.
      await expect(page.locator("h1")).toBeFocused();
    })(),
  ]);
  await page.getByRole("link", { name: "Vertsvisning med fasit" }).click();
  await expect(page.locator("h1")).toHaveText(home.questions[0].text);

  const key = keyRows(page);
  const label = (n: number) => labelOf(page, n);
  const tile = (n: number) => tileOf(tv, n);
  const status = page.locator(`p[role="status"]`);
  const current = tv.locator('[aria-current="true"]');
  await expect(current).toContainText("Lag 1");

  // A Reveal by button: the revealed row takes focus, the TV shows, animates and scores it.
  await page.getByRole("button", { name: "Avslør plass 1" }).click();
  await expect(key.nth(0)).toBeFocused();
  await expect(key.nth(0)).toContainText("Avslørt");
  await expect(tile(1)).toContainText(await label(1), SYNC);
  await expect(tile(1).locator("[data-revealing]")).toHaveCount(1);
  const firstCount = await key.nth(0).locator("span").nth(2).textContent();
  await expect(current.locator(".sr-only")).toHaveText(firstCount!.trim());
  await page.keyboard.press("2");
  await expect(tile(2)).toContainText(await label(2), SYNC);

  // Bom is not saved: the TV shows its panel from the channel message.
  await page.keyboard.press("m");
  await expect(tv.locator(".bom-panel")).toBeVisible(SYNC);
  await expect(status).toHaveText("Bom.");

  // Through every Question by n, → and the button, to Sluttstilling on both pages.
  for (const [i, q] of home.questions.entries()) {
    if (i === 0) continue;
    if (i === 1) await page.keyboard.press("n");
    else if (i === 2) await page.keyboard.press("ArrowRight");
    else await page.getByRole("button", { name: "Neste spørsmål [N]" }).click();
    await expect(page.locator("h1")).toHaveText(q.text);
    await expect(tv.locator("h1")).toHaveText(q.text, SYNC);
  }
  await page.getByRole("button", { name: "Vis sluttstilling [N]" }).click();
  await expect(page.locator("h1")).toHaveText("Sluttstilling");
  await expect(tv.locator("h1")).toHaveText("Sluttstilling", SYNC);
  // The Host view moves focus to its heading; the TV shows the room no focus ring.
  await expect(page.locator("h1")).toBeFocused();
  await expect(tv.locator("h1")).not.toBeFocused();
  await expect(tv.getByText("Tilbake til spillet")).toHaveCount(0);
  await expect(page.getByText("Tilbake til spillet")).toBeVisible();
});

test("FR-24, AD-17: a TV page in another browser (the same Host's login) follows a Reveal by polling within about 2 s, and its HTML never holds a hidden label", async ({
  page,
  context,
  browser,
}) => {
  const gamePath = await playingOnHostView(page);
  const labels = home.questions[0].groups.slice(0, 8).map((g) => g.label);
  // A separate context shares no BroadcastChannel with the Host view, only the session.
  const other = await browser.newContext({
    storageState: await context.storageState(),
  });
  const tv = await other.newPage();
  await tv.goto(`${gamePath}/tv`);
  await expect(tv.locator("h1")).toHaveText(home.questions[0].text);
  const html = await (await tv.request.get(`${gamePath}/tv`)).text();
  for (const label of labels) expect(html).not.toContain(label);
  // No slot is revealed yet, so the inline RSC data holds no Count either.
  const count = /count\\*":/;
  expect(html).not.toMatch(count);

  await page.getByRole("button", { name: "Avslør plass 1" }).click();
  await expect(
    page.getByRole("list", { name: "Fasit" }).getByRole("listitem").first(),
  ).toContainText("Avslørt");
  await expect(tv.locator(".stage-canvas > ol")).toContainText(labels[0], {
    timeout: 3_000,
  });
  const after = await (await tv.request.get(`${gamePath}/tv`)).text();
  expect(after).toContain(labels[0]);
  expect(after).toMatch(count);
  for (const label of labels.slice(1)) expect(after).not.toContain(label);
  await other.close();
});

test("AD-17, FR-27: a TV page on another device polls every 2 s, slows to every 10 s after 10 minutes with no change but never stops, so it still follows a Reveal, and a change or focus brings back the 2 s poll", async ({
  page,
  context,
  browser,
}) => {
  const gamePath = await playingOnHostView(page);
  // A separate context shares no BroadcastChannel with the Host view, so only the poll moves the TV.
  const other = await browser.newContext({
    storageState: await context.storageState(),
  });
  const tv = await other.newPage();
  await tv.clock.install();
  await tv.goto(`${gamePath}/tv`);
  await expect(tv.locator("h1")).toHaveText(home.questions[0].text);
  await hydrated(tv, ".stage-canvas > ol");
  // router.refresh() fetches the page's RSC payload.
  let refreshes = 0;
  tv.on("request", (r) => {
    if (r.headers()["rsc"] === "1") refreshes++;
  });
  const polled = async () => {
    const before = refreshes;
    await tv.clock.runFor(2_000);
    await tv.waitForTimeout(1_000); // real time for a request to go out
    return refreshes > before;
  };

  const pollsOver10s = async () => {
    const results = [];
    for (let i = 0; i < 5; i++) results.push(await polled());
    return results.filter(Boolean).length;
  };

  await tv.clock.pauseAt(Date.now() + 1_000);
  expect(await polled()).toBe(true);
  // Nothing changed for 10 minutes: one refresh per 10 s instead of five, and not none.
  await tv.clock.fastForward(10 * 60_000);
  await tv.waitForTimeout(1_000);
  expect(await pollsOver10s()).toBe(1);

  // A Reveal on the Host view reaches the idle TV on its slow poll.
  const label = home.questions[0].groups[0].label;
  await page.getByRole("button", { name: "Avslør plass 1" }).click();
  await expect(
    page.getByRole("list", { name: "Fasit" }).getByRole("listitem").first(),
  ).toContainText("Avslørt");
  const board = tv.locator(".stage-canvas > ol");
  for (let i = 0; i < 6 && !(await board.textContent())?.includes(label); i++)
    await polled();
  await expect(board).toContainText(label);
  // What the TV shows changed, so it polls every 2 s again.
  expect(await polled()).toBe(true);
  expect(await polled()).toBe(true);

  // Focus also brings back the 2 s poll after another idle stretch.
  await tv.clock.fastForward(10 * 60_000);
  await tv.waitForTimeout(1_000);
  await tv.evaluate(() => window.dispatchEvent(new Event("focus")));
  expect(await polled()).toBe(true);
  expect(await polled()).toBe(true);
  await other.close();
});

test("FR-24 (AC5): on the TV page the play keys do nothing and there is no button; F toggles fullscreen", async ({
  page,
}) => {
  const gamePath = await playingOnHostView(page);
  await page.goto(`${gamePath}/tv`);
  await expect(page.locator("h1")).toHaveText(home.questions[0].text);
  await expect(page.getByRole("button")).toHaveCount(0);
  const before = await page.locator(".stage-canvas").innerHTML();
  for (const key of ["1", "m", "z", "t", "u", "n", "ArrowRight", "?"])
    await page.keyboard.press(key);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(page.locator(".bom-panel")).toHaveCount(0);
  // Saved state is unchanged: a fresh read shows the same Board, Team and Question.
  await page.reload();
  await expect(page.locator("h1")).toHaveText(home.questions[0].text);
  expect(await page.locator(".stage-canvas").innerHTML()).toBe(before);

  // Ctrl+F is the browser's find and Shift+F is not F: neither toggles.
  for (const key of ["Control+f", "Shift+F"]) await page.keyboard.press(key);
  expect(await page.evaluate(() => document.fullscreenElement)).toBeNull();
  await page.keyboard.press("f");
  await expect
    .poll(() => page.evaluate(() => document.fullscreenElement !== null))
    .toBe(true);
  await page.keyboard.press("f");
  await expect
    .poll(() => page.evaluate(() => document.fullscreenElement))
    .toBeNull();
});

test("FR-24 (AC6), NFR-6: Åpne TV-visning opens the TV page in its own window and a second click keeps it; the TV page fills 1920×1080 with labels and Scores of 48 px or more, the Host view fits 1280×800, axe finds nothing serious on either (the Host view also with the shortcut dialog open and uten poeng on); a lost connection on the Host view shows Mistet forbindelsen and leaves the slot hidden", async ({
  page,
}) => {
  const gamePath = await playingOnHostView(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page).toHaveTitle(/^Vertsvisning – Fredag/);
  const open = page.getByRole("link", { name: "Åpne TV-visning" });
  const [tv] = await Promise.all([page.waitForEvent("popup"), open.click()]);
  await tv.waitForURL(`**${gamePath}/tv`);
  await expect(tv).toHaveTitle(/^TV – Fredag/);
  await tv.evaluate(() => {
    (window as unknown as { kept: boolean }).kept = true;
  });
  await open.click();
  expect(
    await tv.evaluate(() => (window as unknown as { kept?: boolean }).kept),
  ).toBe(true);
  expect(new URL(tv.url()).pathname).toBe(`${gamePath}/tv`);

  await page.getByRole("button", { name: "Avslør plass 1" }).click();
  await expect(page.getByText("Avslørt", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(await seriousViolations(page)).toEqual([]);
  await page.keyboard.press("?");
  await expect(
    page.getByRole("dialog", { name: "Hurtigtaster" }),
  ).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Vis resten uten poeng [U]" }).click();
  await expect(
    page.getByRole("button", { name: "Avslører uten poeng [U]" }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(await seriousViolations(page)).toEqual([]);

  await tv.setViewportSize({ width: 1920, height: 1080 });
  await expect(tv.locator("h1")).toHaveText(home.questions[0].text);
  await expect(tileOf(tv, 1).locator(".reveal-label")).toBeVisible();
  expect(await tv.locator(".stage-canvas").boundingBox()).toEqual({
    x: 0,
    y: 0,
    width: 1920,
    height: 1080,
  });
  const revealed = tv.locator("[data-slot]").first();
  expect(await fontSize(revealed.locator(".reveal-label"))).toBe(48);
  expect(await fontSize(revealed.locator(".reveal-count"))).toBe(48);
  for (const score of await tv.locator(".score-count").all())
    expect(await fontSize(score)).toBeGreaterThanOrEqual(48);
  expect(await seriousViolations(tv)).toEqual([]);

  // A failed move on the Host view: the banner, and the slot still hidden.
  await page.route(`**${gamePath}/vert`, (route) =>
    route.request().method() === "POST" ? route.abort() : route.fallback(),
  );
  await page.keyboard.press("2");
  await expect(
    page.getByRole("alert").filter({ hasText: "Mistet forbindelsen." }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Avslør plass 2" }),
  ).toBeVisible();
});

test("FR-23, NFR-6 (Story 8.6, AC6): axe finds nothing serious on the waiting TV page, and F toggles fullscreen there", async ({
  page,
}) => {
  const gamePath = await readyGame(page);
  await page.goto(`${gamePath}/tv`);
  await expect(page.getByText("Spillet starter snart")).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
  // F works on the waiting screen too, once hydrated.
  await hydrated(page, "[data-stage]");
  for (const want of [true, false]) {
    await page.keyboard.press("f");
    await expect
      .poll(() => page.evaluate(() => document.fullscreenElement !== null))
      .toBe(want);
  }
});
