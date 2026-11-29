import type { Page } from "@playwright/test";
import {
  expect,
  HEADLINE,
  registerHost,
  seriousViolations,
  test,
} from "./fixtures";

const SECTIONS = [
  "Svarene er anonyme, også for verten",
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
  await expect(register.first()).toBeInViewport();
  await expect(page.getByText("Gå til mine spill")).toHaveCount(0);

  // The Stageshow demo and stills are decoration; the text beside them says it.
  const stages = page.locator(".fd-stage");
  await expect(stages).toHaveCount(3);
  for (const stage of await stages.all())
    await expect(stage).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".fd-stage :is(a, button, input)")).toHaveCount(0);

  // PRD §6.3: the page never names the TV show.
  await expect(page.locator("body")).not.toContainText(/family feud/i);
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
    ).toHaveCount(0);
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

for (const width of [320, 375, 1440, 1920])
  test(`Story 9.1: no horizontal scroll at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    expect(await noSideScroll(page)).toBe(true);
  });

test("Story 9.1, NFR-6: axe finds no serious or critical violations on / signed in, nor at 375 px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  expect(await seriousViolations(page)).toEqual([]);
  await registerHost(page);
  await page.goto("/");
  expect(await seriousViolations(page)).toEqual([]);
});
