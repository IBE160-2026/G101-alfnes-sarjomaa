import type { Browser, BrowserContext, Page } from "@playwright/test";
import { translate, type MessageKey, type Vars } from "@/lib/i18n";
import {
  collectingGame,
  expect,
  hydrated,
  localOnly,
  PASSWORD,
  registerHost,
  seriousViolations,
  test,
  uniqueEmail,
} from "./fixtures";

// Epic 10: the English locale. Texts come from the dictionary, so a copy edit does not break
// the flow; Norwegian is pinned by every other spec.
const en = (key: MessageKey, vars?: Vars) => translate("en", key, vars);

const english = (context: BrowserContext, baseURL: string | undefined) =>
  context.addCookies([{ name: "locale", value: "en", url: baseURL! }]);

const noSideScroll = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth <=
      document.documentElement.clientWidth,
  );
// The landing page clips its own root, so it is checked element by element, as in landing.spec.ts.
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

test('Story 10.1 (AC2, AC5): the switch on the landing page turns it English with <html lang="en">, the choice holds on the next page, and «Norsk» switches back', async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "nb");
  const toEnglish = page
    .locator("header")
    .getByRole("button", { name: "English" });
  await expect(toEnglish).toHaveAttribute("lang", "en");
  expect((await toEnglish.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  // A real button: focus and Enter press it.
  await toEnglish.focus();
  await page.keyboard.press("Enter");

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("h1")).toHaveText(en("landing.headline"));
  await expect(page.getByRole("main").locator("p").first()).toContainText(
    en("landing.comparison"),
  );
  await expect(
    page.locator("header").getByRole("link", { name: en("auth.logIn") }),
  ).toBeVisible();
  await expect(page.locator("footer")).toContainText(
    en("landing.notAffiliated"),
  );
  // Story 9.2 AC1 in English: the hero and the footer, nowhere else.
  await expect(page.getByText(/family feud/i)).toHaveCount(2);
  expect(await seriousViolations(page)).toEqual([]);
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await pastRightEdge(page)).toEqual([]);
  await page.setViewportSize({ width: 1280, height: 720 });

  await page
    .locator("header")
    .getByRole("link", { name: en("auth.logIn") })
    .click();
  await expect(page).toHaveTitle(`${en("auth.logIn")} – Toppsvar`);
  await expect(page.locator("h1")).toHaveText(en("auth.logIn"));
  const toNorwegian = page.getByRole("button", { name: "Norsk" });
  await expect(toNorwegian).toHaveAttribute("lang", "nb");
  await toNorwegian.click();
  await expect(page.locator("h1")).toHaveText("Logg inn");
  await expect(page.locator("html")).toHaveAttribute("lang", "nb");
});

test("Story 10.1 (AC2): the switch in the Host chrome turns My games English and back", async ({
  page,
}) => {
  await registerHost(page);
  // The switch is set like the links beside it; the row still fits at 320 px.
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await noSideScroll(page)).toBe(true);
  await page
    .getByRole("banner")
    .getByRole("button", { name: "English" })
    .click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("link", { name: en("common.myGames") }),
  ).toBeVisible();
  await page.getByRole("banner").getByRole("button", { name: "Norsk" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "nb");
  await expect(page.getByRole("link", { name: "Mine spill" })).toBeVisible();
});

test("Story 10.1 (AC2): the switch in the Participant chrome keeps an unsent Answer and the page", async ({
  page,
  browser,
  baseURL,
}) => {
  const { links } = await collectingGame(page);
  const context = await browser.newContext({ baseURL });
  await localOnly(context);
  const phone = await context.newPage();
  await phone.goto(links[0]);
  await phone.getByLabel("Svar 1", { exact: true }).fill("Jonas");
  // A marker on window shows the page was refreshed in place, not reloaded, so the field
  // keeps its text by itself and not through the stored draft.
  await phone.evaluate(() => ((window as { kept?: boolean }).kept = true));
  await phone
    .getByRole("banner")
    .getByRole("button", { name: "English" })
    .click();
  await expect(phone.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    phone.getByLabel(en("answer.answerFirst"), { exact: true }),
  ).toHaveValue("Jonas");
  expect(await phone.evaluate(() => (window as { kept?: boolean }).kept)).toBe(
    true,
  );
  await context.close();
});

test.describe("with an English browser", () => {
  test.use({ locale: "en-GB" });

  test("Story 10.1 (AC3): without a cookie the page is Norwegian, even with Accept-Language en, and «English» still switches", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "nb");
    await expect(page.locator("h1")).toHaveText(
      translate("nb", "landing.headline"),
    );
    await page
      .locator("header")
      .getByRole("button", { name: "English" })
      .click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("h1")).toHaveText(en("landing.headline"));
  });
});

async function submitEnglish(
  browser: Browser,
  baseURL: string | undefined,
  link: string,
  answer: string,
) {
  const context = await browser.newContext({ baseURL });
  await localOnly(context);
  await english(context, baseURL);
  const page = await context.newPage();
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(link);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByText(en("answer.notice"))).toBeVisible();
  await page.getByLabel(en("answer.answerFirst"), { exact: true }).fill(answer);
  expect(await noSideScroll(page)).toBe(true);
  expect(await seriousViolations(page)).toEqual([]);
  await page.getByRole("button", { name: en("answer.submit") }).click();
  await expect(
    page.getByRole("heading", { name: en("answer.savedHeading") }),
  ).toBeVisible();
  await context.close();
}

test("Story 10.1 (AC4, AC5): an English Host registers, writes a Question, shares a link that three English phones answer, closes, reviews, locks and plays a reveal on the TV page, all in English", async ({
  page,
  browser,
  baseURL,
}) => {
  test.slow();
  await english(page.context(), baseURL);

  // Register and create a Game.
  await page.goto("/registrer");
  await expect(page).toHaveTitle(`${en("auth.register")} – Toppsvar`);
  await page.getByLabel(en("auth.email")).fill(uniqueEmail());
  await page.getByLabel(en("auth.password")).fill(PASSWORD);
  await page.getByRole("button", { name: en("auth.register") }).click();
  await expect(page).toHaveURL("/spill", { timeout: 15_000 });
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await noSideScroll(page)).toBe(true);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByLabel(en("games.gameName")).fill("Cabin trip");
  await page.getByRole("button", { name: en("games.createButton") }).click();
  await expect(page.locator("h1")).toHaveText("Cabin trip");
  const gamePath = new URL(page.url()).pathname;

  // A Question, then one shared link.
  await page.getByRole("button", { name: en("collect.addQuestion") }).click();
  await page
    .getByLabel(en("collect.questionLabel", { n: 1 }), { exact: true })
    .fill("Who is always late to the cabin?");
  await page.keyboard.press("Tab");
  await expect(
    page.getByText(en("collect.saved"), { exact: true }),
  ).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
  await page.getByRole("button", { name: en("collect.createShared") }).click();
  await page
    .getByRole("dialog", { name: en("collect.openTitle") })
    .getByRole("button", { name: en("collect.openButton") })
    .click();
  await expect(page.locator("[data-link]")).toHaveCount(1);
  const link = (await page.locator("[data-link]").textContent())!;
  await page.getByRole("button", { name: en("collect.doneOne") }).click();

  // Three devices answer in English through the shared link.
  for (const answer of ["Sam", "Alex", "sam"])
    await submitEnglish(browser, baseURL, link, answer);

  // Close and review.
  await page.reload();
  await page
    .getByRole("region", { name: en("games.collectingHeading") })
    .getByRole("button", { name: en("collect.closeButton"), exact: true })
    .click();
  await page
    .getByRole("dialog", { name: en("collect.closeTitle") })
    .getByRole("button", { name: en("collect.closeButton") })
    .click();
  await expect(
    page.getByText(en("games.statusInReview"), { exact: true }),
  ).toBeVisible({ timeout: 10_000 });
  await page.getByRole("link", { name: en("games.toReview") }).click();
  await expect(page).toHaveURL(`${gamePath}/gjennomgang`);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  expect(await seriousViolations(page)).toEqual([]);
  await page.getByRole("button", { name: en("review.markReviewed") }).click();
  await page
    .getByRole("button", { name: en("review.lockBoard") })
    .first()
    .click();
  await page
    .getByRole("dialog", { name: en("review.lockTitle") })
    .getByRole("button", { name: en("review.lockBoard") })
    .click();
  await expect(page).toHaveURL(gamePath);

  // Team setup and play: the Host view and the TV page in one browser.
  await page.getByRole("link", { name: en("games.startGame") }).click();
  await expect(page).toHaveURL(`${gamePath}/lag`);
  await expect(page.locator("h1")).toHaveText(en("play.whoPlays"));
  await expect(page.getByLabel(en("play.teamName", { n: 1 }))).toHaveValue(
    en("play.teamDefault", { n: 1 }),
  );
  await page.getByRole("button", { name: en("play.startGame") }).click();
  await expect(page).toHaveURL(gamePath);

  await page.goto(`${gamePath}/vert`);
  const tv = await page.context().newPage();
  await tv.setViewportSize({ width: 1920, height: 1080 });
  await tv.goto(`${gamePath}/tv`);
  await hydrated(tv, ".stage-canvas");
  await hydrated(page, `[aria-labelledby="fasit"]`);
  await expect(tv.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    tv.getByText(en("play.questionOf", { n: 1, total: 1 })),
  ).toBeVisible();
  await expect(
    page.getByRole("list", { name: en("play.answerKey") }),
  ).toBeVisible();
  await page.keyboard.press("1");
  // The fallback groups each distinct Answer alone; "Sam" and "sam" are one, so it leads.
  await expect(tv.locator(".stage-canvas > ol > li").first()).toContainText(
    /sam/i,
  );
  expect(await seriousViolations(tv)).toEqual([]);
});
