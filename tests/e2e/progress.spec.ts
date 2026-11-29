import type { Browser, Locator } from "@playwright/test";
import {
  closeAndOpenReview,
  expect,
  localOnly,
  registerHost,
  seriousViolations,
  test,
} from "./fixtures";

const QUESTION = "Hvem sovner først på hytta?";
const FIXED = "Du ser bare antallet, aldri hvem som har svart.";
const SHARED_QUESTION = "Hvem sovner først i gruppechatten?";

test.use({ viewport: { width: 360, height: 740 } });

// True when `a` comes before `b` in document order.
async function precedes(a: Locator, b: Locator) {
  const other = await b.elementHandle();
  return a.evaluate(
    (el, o) =>
      !!(el.compareDocumentPosition(o!) & Node.DOCUMENT_POSITION_FOLLOWING),
    other,
  );
}

async function submitAll(
  browser: Browser,
  baseURL: string | undefined,
  links: string[],
) {
  const context = await browser.newContext({ baseURL });
  await localOnly(context);
  const page = await context.newPage();
  for (const link of links) {
    // Links share a path, so a bare hash change would not reload the form.
    await page.goto("/");
    await page.goto(link);
    await page.getByLabel("Svar 1", { exact: true }).fill("Kari");
    await page.getByRole("button", { name: "Send inn svar" }).click();
    await expect(
      page.getByRole("heading", { name: "Svarene dine er lagret." }),
    ).toBeVisible();
  }
  await context.close();
}

test("FR-8, UX-DR6, AD-17: at 360 px ProgressCount moves only on the 30 s refresh, from færre enn 3 to 3 and 4, never while once-only links are shown, with no bar, motion or live region", async ({
  page,
  browser,
  baseURL,
}) => {
  await page.clock.install();
  await registerHost(page);
  await page.getByLabel("Navn på spillet").fill("Hyttetur");
  await page.getByRole("button", { name: "Lag spill" }).click();
  await expect(page.locator("h1")).toHaveText("Hyttetur");
  await page.getByRole("button", { name: "Legg til spørsmål" }).click();
  await page.getByLabel("Spørsmål 1", { exact: true }).fill(QUESTION);
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("region", { name: "Spørsmål" }).getByRole("status"),
  ).toHaveText("Lagret");
  await page.getByLabel("Antall lenker").fill("4");
  await page.getByRole("button", { name: "Lag lenker" }).click();
  await page
    .getByRole("dialog", { name: "Åpne innsamlingen?" })
    .getByRole("button", { name: "Åpne innsamlingen" })
    .click();
  await expect(page.locator("[data-link]")).toHaveCount(4);
  const links = await page.locator("[data-link]").allTextContents();

  const region = page.getByRole("region", { name: "Innsamling" });
  const count = region.locator("p").first();
  const sentence = region.getByText(FIXED, { exact: true });

  await submitAll(browser, baseURL, links.slice(0, 3));

  // pauseAt fires the interval once and puts the next tick exactly 30 s later. That tick
  // is skipped while the once-only links are on screen, so the count is still stale.
  await page.clock.pauseAt(Date.now() + 60_000);
  await page.waitForTimeout(1000);
  await expect(count).toHaveText("færre enn 3 av 4 svar mottatt");
  await expect(page.locator("[data-link]")).toHaveText(links);
  await expect(sentence).toBeVisible();
  await page.getByRole("button", { name: "Jeg har kopiert lenken" }).click();

  // The real-time waits give a refresh fired too early the time to land.
  await page.clock.runFor(29_000);
  await page.waitForTimeout(1000);
  await expect(count).toHaveText("færre enn 3 av 4 svar mottatt");
  await page.clock.runFor(1_000);
  await expect(count).toHaveText("3 av 4 svar mottatt");

  await submitAll(browser, baseURL, links.slice(3));
  await expect(count).toHaveText("3 av 4 svar mottatt");
  await page.clock.runFor(29_000);
  await page.waitForTimeout(1000);
  await expect(count).toHaveText("3 av 4 svar mottatt");
  await page.clock.runFor(1_000);
  await expect(count).toHaveText("4 av 4 svar mottatt");
  await expect(sentence).toBeVisible();

  await expect(page.getByRole("progressbar")).toHaveCount(0);
  await expect(page.locator("meter")).toHaveCount(0);
  await expect(
    region.locator(
      '[aria-live], [role="status"], [role="alert"], [role="log"]',
    ),
  ).toHaveCount(0);
  const figure = region.locator("span.text-display");
  await expect(figure).toHaveText("4");
  expect(
    await figure.evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.animationName, s.transitionDuration];
    }),
  ).toEqual(["none", "0s"]);

  const more = page.getByRole("heading", { name: "Flere lenker" });
  await expect(more).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Spørsmål (låst)" }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Spørsmål (låst)" }).getByText(QUESTION),
  ).toBeVisible();
  expect(
    await precedes(page.getByRole("heading", { name: "Innsamling" }), more),
  ).toBe(true);
  await expect(page.getByText("4 av maks 50 lenker brukt.")).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  // axe schedules its work on timers, which the paused clock would hold forever.
  await page.clock.resume();
  expect(await seriousViolations(page)).toEqual([]);
});

test("FR-5 to FR-8, FR-10, Story 8.7: one shared link sent to a group chat takes a set from each of three browsers, a device edits its own (also with storage blocked), the count shows K svar mottatt without av N, and close works", async ({
  page,
  browser,
  baseURL,
}) => {
  await registerHost(page);
  await page.getByLabel("Navn på spillet").fill("Gruppechat");
  await page.getByRole("button", { name: "Lag spill" }).click();
  await expect(page.locator("h1")).toHaveText("Gruppechat");
  await page.getByRole("button", { name: "Legg til spørsmål" }).click();
  await page.getByLabel("Spørsmål 1", { exact: true }).fill(SHARED_QUESTION);
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("region", { name: "Spørsmål" }).getByRole("status"),
  ).toHaveText("Lagret");
  await expect(
    page.getByText(
      "En felles lenke deler du i gruppechatten, og alle svarer via den.",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(
    page.getByText("Personlige lenker sender du til én og én.", {
      exact: true,
    }),
  ).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
  await page.getByRole("button", { name: "Lag felles lenke" }).click();
  const dialog = page.getByRole("dialog", { name: "Åpne innsamlingen?" });
  await expect(dialog).toContainText(
    "Spørsmålene låses når du lager lenken, og kan ikke endres etterpå.",
  );
  await dialog.getByRole("button", { name: "Åpne innsamlingen" }).click();
  await expect(page.locator("[data-link]")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Kopier lenken nå", exact: true }),
  ).toBeFocused();
  await expect(
    page.getByText(
      "Av hensyn til anonymiteten lagrer vi ikke lenken, så den kan ikke vises igjen. Del lenken bare med gruppa. Alle som har den, kan svare.",
    ),
  ).toBeVisible();
  const [link] = await page.locator("[data-link]").allTextContents();
  await page
    .getByRole("button", { name: "Jeg har kopiert lenken", exact: true })
    .click();
  // Back where the task began, not in the personal-link field.
  const sharedButton = page.getByRole("button", { name: "Lag felles lenke" });
  await expect(sharedButton).toBeFocused();
  // In collecting "Steng innsamlingen" is the one primary button.
  await expect(sharedButton).not.toHaveClass(/bg-primary/);

  // Three phones in the group chat: one browser context each, so one edit secret each.
  const phones = [];
  for (const answer of ["Kari", "Ola", "Per"]) {
    const context = await browser.newContext({ baseURL });
    await localOnly(context);
    const phone = await context.newPage();
    await phone.goto(link);
    await expect(phone.getByLabel("Svar 1", { exact: true })).toHaveValue("");
    await phone.getByLabel("Svar 1", { exact: true }).fill(answer);
    await phone.getByRole("button", { name: "Send inn svar" }).click();
    await expect(
      phone.getByRole("heading", { name: "Svarene dine er lagret." }),
    ).toBeVisible();
    phones.push(phone);
  }
  // The first phone reopens the link and gets its own set back, then changes it.
  await phones[0].goto("/");
  await phones[0].goto(link);
  const own = phones[0].getByLabel("Svar 1", { exact: true });
  await expect(own).toHaveValue("Kari");
  await own.fill("Kari Nordmann");
  await phones[0].getByRole("button", { name: "Lagre endringer" }).click();
  await expect(
    phones[0].getByRole("heading", { name: "Svarene dine er lagret." }),
  ).toBeVisible();
  for (const phone of phones) await phone.context().close();

  await page.reload();
  const count = page.getByRole("region", { name: "Innsamling" }).locator("p");
  await expect(count.first()).toHaveText("3 svar mottatt");
  await expect(page.getByText("1 av maks 50 lenker brukt.")).toBeVisible();

  // A fourth phone whose browser blocks storage changes its Answer from the same page:
  // still one set for it, not two.
  const blocked = await browser.newContext({ baseURL });
  await localOnly(blocked);
  await blocked.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Blokkert", "SecurityError");
      },
    }),
  );
  const fourth = await blocked.newPage();
  await fourth.goto(link);
  await fourth.getByLabel("Svar 1", { exact: true }).fill("Lise");
  await fourth.getByRole("button", { name: "Send inn svar" }).click();
  await fourth.getByRole("button", { name: "Se eller endre svarene" }).click();
  await fourth.getByLabel("Svar 1", { exact: true }).fill("Lise Nordmann");
  await fourth.getByRole("button", { name: "Lagre endringer" }).click();
  await expect(
    fourth.getByRole("heading", { name: "Svarene dine er lagret." }),
  ).toBeVisible();
  await blocked.close();
  await page.reload();
  await expect(count.first()).toHaveText("4 svar mottatt");

  // In collecting a failed shared create shows its notice under its own button.
  const gamePath = new URL(page.url()).pathname;
  await page.route(`**${gamePath}`, (route) =>
    route.request().method() === "POST" ? route.abort() : route.continue(),
  );
  await sharedButton.click();
  const failed = page
    .getByRole("alert")
    .filter({ hasText: "Fikk ikke kontakt" });
  await expect(failed).toHaveText(
    "Fikk ikke kontakt. Sjekk nettet og prøv igjen.",
  );
  await expect(failed).toBeFocused();
  await expect(page.locator("[data-link]")).toHaveCount(0);
  await page.unroute(`**${gamePath}`);
  // A second shared link needs no dialog; revoking it gives a shared replacement.
  await sharedButton.click();
  await expect(page.locator("[data-link]")).toHaveCount(1);
  const [second] = await page.locator("[data-link]").allTextContents();
  await page.getByRole("button", { name: "Jeg har kopiert lenken" }).click();
  await page.getByLabel("Lim inn lenken").fill(second);
  await page
    .getByRole("region", { name: "Erstatt en tapt lenke" })
    .getByRole("button", { name: "Trekk tilbake og lag ny" })
    .click();
  await page
    .getByRole("dialog", { name: "Trekke tilbake lenken?" })
    .getByRole("button", { name: "Trekk tilbake og lag ny" })
    .click();
  await expect(page.locator("[data-link]")).toHaveCount(1);
  await expect(page.getByText("Del lenken bare med gruppa.")).toBeVisible();
  await expect(page.getByText("Send én lenke til hver deltaker.")).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Jeg har kopiert lenken" }).click();
  await page.reload();
  await expect(count.first()).toHaveText("4 svar mottatt");
  await expect(page.getByText("3 av maks 50 lenker brukt.")).toBeVisible();

  await closeAndOpenReview(page, new URL(page.url()).pathname);
  await expect(page.getByText("Kari Nordmann").first()).toBeVisible();
  await expect(page.getByText("Kari", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Lise Nordmann").first()).toBeVisible();
  await expect(page.getByText("Lise", { exact: true })).toHaveCount(0);
});
