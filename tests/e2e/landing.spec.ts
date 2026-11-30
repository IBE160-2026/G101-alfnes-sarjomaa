import type { Page } from "@playwright/test";
import {
  expect,
  FOCUS_RING,
  HEADLINE,
  registerHost,
  seriousViolations,
  tabThrough,
  test,
} from "./fixtures";

const SECTIONS = [
  "Ingen kan se hvem som skrev hvilket svar, heller ikke verten.",
  "KI-en samler like svar, du har siste ord",
  "Topplista spilles på TV-en",
  "Bare verten trenger konto",
];

const noSideScroll = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth <=
      document.documentElement.clientWidth,
  );
// The page clips its own root, so the document check alone cannot fail. The stages
// crop their scenes on purpose and are left out.
const pastRightEdge = (page: Page) =>
  page.evaluate(() => {
    const edge = document.documentElement.clientWidth + 1;
    return [...document.querySelectorAll("header *, main *, footer *")]
      .filter(
        (el) =>
          !el.closest(".fd-stage") &&
          el.checkVisibility() &&
          el.getBoundingClientRect().right > edge,
      )
      .map((el) => el.outerHTML.slice(0, 120));
  });

test("Story 9.1: a visitor sees the headline, the section headings, the demo hidden from screen readers, and both account links", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText(HEADLINE);
  await expect(page.locator("h2")).toHaveText(SECTIONS);
  await expect(page.locator("h3, h4, h5, h6")).toHaveCount(0);

  const header = page.locator("header");
  await expect(header.getByRole("link", { name: "Logg inn" })).toHaveAttribute(
    "href",
    "/logg-inn",
  );
  const register = page.getByRole("main").getByRole("link", {
    name: "Opprett konto",
  });
  await expect(register).toHaveCount(2);
  for (const link of await register.all())
    await expect(link).toHaveAttribute("href", "/registrer");
  await expect(register.first()).toBeInViewport();
  await expect(page.getByText("Gå til mine spill")).toHaveCount(0);

  // The Stageshow demo and stills are decoration; the text beside them says it.
  const stages = page.locator(".fd-stage");
  await expect(stages).toHaveCount(3);
  for (const stage of await stages.all())
    await expect(stage).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".fd-stage :is(a, button, input)")).toHaveCount(0);

  // PRD §6.3 as amended by Story 9.2: the show is named once as a comparison, beside the
  // headline, and once in the footer's non-affiliation line, nowhere else.
  await expect(page.getByText(/family feud/i)).toHaveCount(2);
  await expect(page.getByRole("main").locator("p").first()).toContainText(
    "Som Family Feud, men svarene kommer fra gjengen selv.",
  );
  await expect(page.locator("footer")).toContainText(
    "Toppsvar har ingen tilknytning til Family Feud eller Fremantle.",
  );
});

test("Story 9.1: a signed-in Host sees «Gå til mine spill» and no login or register links", async ({
  page,
}) => {
  await registerHost(page);
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText(HEADLINE);
  const toGames = page.getByRole("link", { name: "Gå til mine spill" });
  await expect(toGames).toHaveCount(3);
  for (const link of await toGames.all())
    await expect(link).toHaveAttribute("href", "/spill");
  await expect(
    page.locator("header").getByRole("link", { name: "Gå til mine spill" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Logg inn" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Opprett konto" })).toHaveCount(
    0,
  );

  // AC5 signed in: focus ring on every stop, 44 px controls, axe at 1280 and 375 px.
  await expect(
    page.getByRole("button", { name: "Stopp animasjonen" }),
  ).toBeVisible();
  const stops = await tabThrough(page);
  expect(stops).toHaveLength(
    await page.locator("a[href], button, input, select, textarea").count(),
  );
  for (const stop of stops) expect(stop.outline, stop.text).toBe(FOCUS_RING);
  for (const control of await page
    .locator("header a, main a, main button")
    .all())
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await seriousViolations(page)).toEqual([]);
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await seriousViolations(page)).toEqual([]);

  await toGames.first().click();
  await expect(page).toHaveURL("/spill");
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("Story 9.1: under reduced motion the demo is a still poster and offers no pause button", async ({
    page,
  }) => {
    await page.goto("/");
    const stages = page.locator(".fd-stage .ss-stage");
    await expect(stages).toHaveCount(3);
    for (const stage of await stages.all())
      await expect(stage).toHaveAttribute("data-still", "true");
    // The poster tells the whole story: the Question written, the link copied, the answer sent.
    const demo = page.locator(".fd-stage").first();
    await expect(demo.getByText("Kopiert")).toBeVisible();
    await expect(demo.getByText("Svarene dine er lagret.")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Stopp animasjonen" }),
    ).toBeHidden();
    const running = await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((a) =>
            (
              (a.effect as KeyframeEffect | null)?.target as Element | null
            )?.closest(".fd-stage"),
          ).length,
    );
    expect(running).toBe(0);
    // Axe sees the states that are hidden at the start of the moving demo.
    expect(await seriousViolations(page)).toEqual([]);
  });

  test("Story 9.1: on a phone the demo poster shows the copied link above the phone, and the whole answer", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    const demo = page.locator(".fd-stage").first();
    await expect(demo.locator(".ss-stage")).toHaveAttribute(
      "data-layout",
      "compact",
    );
    const copied = (await demo.getByText("Kopiert").boundingBox())!;
    const phone = (await demo.locator(".fd-phone").boundingBox())!;
    const done = (await demo
      .getByText("Svarene dine er lagret.")
      .boundingBox())!;
    const stage = (await demo.boundingBox())!;
    expect(copied.y + copied.height).toBeLessThanOrEqual(phone.y);
    expect(done.y + done.height).toBeLessThanOrEqual(stage.y + stage.height);
  });
});

test("Story 9.1, WCAG 2.2.2: the moving demo can be stopped and started again", async ({
  page,
}) => {
  await page.goto("/");
  const stage = page.locator(".fd-stage .ss-stage").first();
  await expect(stage).not.toHaveAttribute("data-still");
  await page.getByRole("button", { name: "Stopp animasjonen" }).click();
  await expect(stage).toHaveAttribute("data-still", "true");
  await page.getByRole("button", { name: "Spill av animasjonen" }).click();
  await expect(stage).not.toHaveAttribute("data-still");
});

test("Story 9.1: the demo starts its second pass from an empty draft", async ({
  page,
}) => {
  test.slow();
  await page.goto("/");
  const demo = page.locator(".fd-stage").first();
  // The end of the first pass: the answer is sent.
  await expect(demo.locator(".fd-done")).toHaveCSS("opacity", "1", {
    timeout: 20_000,
  });
  // The start of the second: the link panel and the confirmation are gone again.
  await expect(demo.locator(".fd-links")).toHaveCSS("opacity", "0", {
    timeout: 10_000,
  });
  await expect(demo.locator(".fd-done")).toHaveCSS("opacity", "0");
  await expect(demo.locator('.fd-badge > [data-hide="false"]')).toHaveText(
    "Utkast",
  );
});

for (const width of [320, 375, 1440, 1920])
  test(`Story 9.1: no horizontal scroll at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    expect(await noSideScroll(page)).toBe(true);
    expect(await pastRightEdge(page)).toEqual([]);
  });

// At 1280 px signed out: visual-foundation.spec.ts. Signed in: the test above.
test("Story 9.1, NFR-6: axe finds no serious or critical violations on / at 375 px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  expect(await seriousViolations(page)).toEqual([]);
});
