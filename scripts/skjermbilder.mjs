// Tar skjermbildene i README-en mot en lokal Toppsvar, uten nøkkel og med oppdiktet innhold.
// Etter `npm run build` trengs to servere fra samme bygg, hver med sin tomme PGlite-mappe:
// DEMO viser spillet i demomodus med lagrede avgjørelser, PLAIN viser forsiden slik den er.
//   OPENROUTER_API_KEY= JUDGE_PROVIDER=replay DEMO_MODE=1 DATABASE_URL=pglite://<mappe-a> \
//     APP_BASE_URL=http://localhost:3601 npx next start -p 3601
//   OPENROUTER_API_KEY= JUDGE_PROVIDER=replay DATABASE_URL=pglite://<mappe-b> npx next start -p 3602
//   node scripts/skjermbilder.mjs   (DEMO, PLAIN og OUT kan overstyres)
import { mkdirSync } from "node:fs";
import path from "node:path";
import { chromium, expect } from "@playwright/test";

const DEMO = process.env.DEMO ?? "http://localhost:3601";
const PLAIN = process.env.PLAIN ?? "http://localhost:3602";
const OUT = process.env.OUT ?? "docs-assets/skjermbilder";
mkdirSync(OUT, { recursive: true });
const file = (name) => path.join(OUT, name);

// Spørsmålene og svarene fra demoen (src/server/demo.ts), så data/rulings/demo.json grupperer dem.
const QUESTIONS = [
  "Hva må være med på hytteturen?",
  "Hva spiser dere til frokost på hytta?",
  "Hva gjør dere når det regner på hytta?",
];
const SETS = [
  [["Kaffe", "Kortstokk", "Ullsokker"], ["Brunost", "Egg"], ["Ser film", "Brettspill"]],
  [["kaffe", "Kortspill"], ["Geitost", "Vafler"], ["Filmkveld", "Spiller kort"]],
  [["Kaffe!", "Varme sokker", "Sjokolade"], ["Brunost", "Grøt"], ["Brettspill", "Leser bok"]],
  [["Ullsokker", "Kaffe"], ["Egg og bacon", "Brunost"], ["Ser film"]],
  [["Sovepose", "Kortstokk"], ["Havregrøt", "Kaffe"], ["Spiller kort", "Sover"]],
  [["Kaffe", "Sjokolade", "Ullsokker"], ["Vafler", "Geitost"], ["Brettspill", "Kortspill", "Baker kake"]],
  [["Kaffe", "Kortstokk"], ["Brunost", "Vafler"], ["Brettspill", "Ser film"]],
];
const HOST = { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 };
const PHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
};
const TV = { width: 1920, height: 1080 };

const browser = await chromium.launch();
const newPage = async (options) => {
  const context = await browser.newContext({ locale: "nb-NO", reducedMotion: "reduce", ...options });
  return context.newPage();
};
// Ferdige overganger før bildet tas.
const settle = (page) =>
  page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => {})),
    ),
  );
// Øverst på siden og uten fokusring, med mindre bildet skal vise noe lenger ned.
const shot = async (page, name, { keepScroll = false, ...options } = {}) => {
  if (!keepScroll) await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => document.activeElement?.blur?.());
  await settle(page);
  await page.screenshot({ path: file(name), animations: "disabled", ...options });
  console.log(name);
};
const hydrated = (page, selector) =>
  page.waitForFunction(
    (s) => Object.keys(document.querySelector(s) ?? {}).some((k) => k.startsWith("__react")),
    selector,
  );

// Ett trekk om gangen: vertsvisningen tar ikke imot neste trekk før det forrige er lagret.
// shortcut: fast pause i stedet for å vente på trekket, bytt til en ventetilstand hvis bildene blir ustabile.
async function press(page, key) {
  await page.keyboard.press(key);
  await page.waitForTimeout(1000);
}

async function register(page, base) {
  await page.goto(`${base}/registrer`);
  await page.getByLabel("E-post").fill(`vert-${Date.now()}@example.test`);
  await page.getByLabel("Passord").fill("riktig-passord-123");
  await page.getByRole("button", { name: "Opprett konto" }).click();
  await expect(page).toHaveURL(/\/spill$/, { timeout: 20_000 });
}

async function fillSet(page, set) {
  for (const [q, answers] of set.entries()) {
    const fieldset = page.locator("fieldset").nth(q);
    const [first, ...rest] = answers;
    await fieldset.getByLabel("Svar 1", { exact: true }).fill(first);
    for (const [j, text] of rest.entries()) {
      if (j > 0) await fieldset.getByRole("button", { name: "Legg til svar" }).click();
      await fieldset.getByLabel(`Svar ${j + 2} (valgfritt)`).fill(text);
    }
  }
}

async function submit(page) {
  await page.getByRole("button", { name: "Send inn svar" }).click();
  await expect(page.getByRole("heading", { name: "Svarene dine er lagret." })).toBeVisible();
}

// --- Spillet «Hyttetur 2026», fra spørsmål til sluttstilling ---
const host = await newPage(HOST);
await register(host, DEMO);
await host.getByLabel("Navn på spillet").fill("Hyttetur 2026");
await host.getByRole("button", { name: "Lag spill" }).click();
await expect(host.locator("h1")).toHaveText("Hyttetur 2026");
const gamePath = new URL(host.url()).pathname;
for (const [i, text] of QUESTIONS.entries()) {
  await host.getByRole("button", { name: "Legg til spørsmål" }).click();
  await host.getByLabel(`Spørsmål ${i + 1}`, { exact: true }).fill(text);
  await host.keyboard.press("Tab");
  await expect(
    host.getByRole("region", { name: "Spørsmål" }).getByRole("listitem").nth(i).getByRole("status"),
  ).toHaveText("Lagret");
}
await shot(host, "sporsmal.png", { fullPage: true });

await host.getByRole("button", { name: "Lag felles lenke" }).click();
const open = host.getByRole("dialog", { name: "Åpne innsamlingen?" });
await expect(open).toBeVisible();
await shot(host, "apne-innsamling-dialog.png");
await open.getByRole("button", { name: "Åpne innsamlingen" }).click();
await expect(host.locator("[data-link]")).toHaveCount(1);
const [shared] = await host.locator("[data-link]").allTextContents();
// Bare panelet med lenken, så teksten er lesbar i README-bredde.
const box = (locator) =>
  locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + scrollY, bottom: r.bottom + scrollY, right: r.right };
  });
const from = await box(host.getByRole("heading", { name: "Flere lenker" }));
const to = await box(host.getByText("1 av maks 50 lenker brukt."));
const panel = await box(host.locator("[data-link]").locator("xpath=ancestor::section[1]"));
await shot(host, "invitasjonslenker.png", {
  fullPage: true,
  clip: { x: 0, y: from.top - 24, width: panel.right + 24, height: to.bottom - from.top + 48 },
});
await host.getByRole("button", { name: "Jeg har kopiert lenken", exact: true }).click();

// Tre telefoner i gruppechatten svarer via den felles lenken, hver med sitt eget svarsett.
for (const [i, set] of SETS.slice(0, 3).entries()) {
  const phone = await newPage(PHONE);
  await phone.goto(shared);
  await fillSet(phone, set);
  if (i === 0) await shot(phone, "svarskjema-mobil.png");
  await submit(phone);
  if (i === 0)
    await shot(phone, "svar-lagret-mobil.png", { clip: { x: 0, y: 0, width: 390, height: 340 } });
  await phone.context().close();
}
await host.reload();
await expect(host.getByRole("region", { name: "Innsamling" }).locator("p").first()).toHaveText(
  "3 svar mottatt",
);
await shot(host, "felles-lenke-svar.png");

// Fire personlige lenker til dem som ikke er i gruppechatten.
await host.getByLabel("Antall lenker").fill("4");
await host.getByRole("button", { name: "Lag lenker" }).click();
await expect(host.locator("[data-link]")).toHaveCount(4);
const personal = await host.locator("[data-link]").allTextContents();
await host.getByRole("button", { name: "Jeg har kopiert lenkene" }).click();
const other = await newPage(PHONE);
for (const [i, link] of personal.entries()) {
  await other.goto(`${DEMO}/`);
  await other.goto(link);
  await fillSet(other, SETS[3 + i]);
  await submit(other);
}
await other.context().close();

await host.reload();
await host
  .getByRole("region", { name: "Innsamling" })
  .getByRole("button", { name: "Steng innsamlingen", exact: true })
  .click();
const close = host.getByRole("dialog", { name: "Stenge innsamlingen?" });
await expect(close).toBeVisible();
await shot(host, "steng-dialog.png");
await close.getByRole("button", { name: "Steng innsamlingen" }).click();
await expect(host.getByText("Til gjennomgang", { exact: true })).toBeVisible({ timeout: 60_000 });
await shot(host, "gruppering-ferdig.png");
await host.getByRole("link", { name: "Gå til gjennomgangen" }).click();
await expect(host).toHaveURL(`${DEMO}${gamePath}/gjennomgang`);

// Gjennomgang: spørsmål 1 slik dommeren gruppert det. På spørsmål 2 flyttes «Egg og bacon» inn i
// «Egg», et svar legges til med eget antall, og «Kaffe» forkastes fordi det ikke er mat.
const reviewed = (n) => expect(host.getByRole("heading", { name: `${n} av 3 gjennomgått` })).toBeVisible();
const next = (n) =>
  host.getByRole("navigation", { name: "Spørsmål" }).getByRole("link", { name: new RegExp(`^${n} `) }).click();
await host.getByRole("button", { name: "Marker som gjennomgått" }).click();
await reviewed(1);
await next(2);
await expect(host.getByRole("heading", { name: QUESTIONS[1] })).toBeVisible();
const bar = host.locator("[data-selection-bar]");
await host.getByRole("checkbox", { name: "Velg gruppen «Egg og bacon»" }).check();
const moveTo = bar.getByLabel("Flytt til gruppe");
const target = await moveTo.locator("option", { hasText: /^Egg \(/ }).textContent();
await moveTo.selectOption({ label: target });
await host.evaluate(() => window.scrollTo(0, 200));
await shot(host, "gjennomgang-valg.png", { keepScroll: true });
await bar.getByRole("button", { name: "Flytt", exact: true }).click();
await expect(bar).toHaveCount(0);
await host.getByRole("button", { name: "Legg til svar" }).click();
const add = host.getByRole("form", { name: "Legg til svar" });
await add.getByLabel("Svar", { exact: true }).fill("Rundstykker");
await add.getByLabel("Antall").fill("3");
await add.getByRole("button", { name: "Legg til", exact: true }).click();
await expect(add).toHaveCount(0);
await host.getByRole("button", { name: "Mer for «Kaffe»" }).click();
await host.getByRole("button", { name: "Forkast fra brettet" }).click();
const discarded = host.locator("section", {
  has: host.getByRole("heading", { name: /^Forkastet/ }),
});
await expect(discarded).toBeVisible();
await host.mouse.move(0, 0);
await shot(host, "gjennomgang.png", { fullPage: true });
await discarded.screenshot({ path: file("gjennomgang-forkastet.png"), animations: "disabled" });
console.log("gjennomgang-forkastet.png");
await host.getByRole("button", { name: "Marker som gjennomgått" }).click();
await reviewed(2);
await next(3);
await expect(host.getByRole("heading", { name: QUESTIONS[2] })).toBeVisible();
await host.getByRole("button", { name: "Marker som gjennomgått" }).click();
await reviewed(3);
await host
  .getByRole("navigation", { name: "Spørsmål" })
  .locator("..")
  .getByRole("button", { name: "Lås brettet" })
  .click();
await host.getByRole("dialog", { name: "Låse brettet?" }).getByRole("button", { name: "Lås brettet" }).click();
await expect(host).toHaveURL(`${DEMO}${gamePath}`);
await shot(host, "brett-last.png");

// Lagoppsett med poengvalget, så spillet med vertsvisning og TV.
await host.getByRole("link", { name: "Start spillet" }).click();
await host.getByRole("button", { name: "Legg til lag" }).click();
for (const [i, name] of ["Hyttegjengen", "Byfolket", "Søskenbarna"].entries())
  await host.getByLabel(`Navn på lag ${i + 1}`).fill(name);
await expect(host.getByRole("group", { name: "Poeng" })).toBeVisible();
await host.mouse.move(0, 0);
await shot(host, "lagoppsett.png", { fullPage: true });
await host.getByRole("button", { name: "Start spillet" }).click();
await expect(host).toHaveURL(`${DEMO}${gamePath}`);

await host.goto(`${DEMO}${gamePath}/vert`);
const tv = await host.context().newPage();
await tv.setViewportSize(TV);
await tv.goto(`${DEMO}${gamePath}/tv`);
await hydrated(tv, ".stage-canvas");
await hydrated(host, `[aria-labelledby="fasit"]`);
const tile = (n) => tv.locator(".stage-canvas > ol > li").nth(n);
await press(host, "1");
await expect(tile(0).locator(".reveal-label")).toHaveText(/\S/);
await press(host, "t");
await press(host, "3");
await expect(tile(2).locator(".reveal-label")).toHaveText(/\S/);
await shot(host, "spill-hurtigtaster.png");
await shot(tv, "spill-brett.png", { scale: "css" });

// Spørsmål 2 og 3: noen avsløringer, så sluttstillingen.
await press(host, "n");
await press(host, "t");
await press(host, "1");
await press(host, "2");
await press(host, "n");
await press(host, "t");
await press(host, "1");
await press(host, "u");
await expect(host.getByRole("button", { name: "Vis sluttstilling [N]" })).toBeVisible();
await press(host, "n");
await expect(tv.locator("h1")).toHaveText("Sluttstilling", { timeout: 10_000 });
await shot(tv, "sluttstilling.png", { scale: "css" });
await host.context().close();

// --- Ferdige sett og TV-en i prosentmodus ---
const setHost = await newPage(HOST);
await register(setHost, DEMO);
await setHost.getByRole("link", { name: "Les spørsmålene i settene" }).click();
await expect(setHost.locator("h1")).toHaveText("Ferdige sett");
await shot(setHost, "ferdige-sett.png");
await setHost.getByRole("button", { name: "Lag spill med «Hjemme»" }).click();
await expect(setHost.locator("h1")).toHaveText("Hjemme");
const setPath = new URL(setHost.url()).pathname;
await setHost.getByRole("link", { name: "Start spillet" }).click();
await setHost.getByLabel("Navn på lag 1").fill("Hyttegjengen");
await setHost.getByLabel("Navn på lag 2").fill("Byfolket");
await setHost.getByRole("group", { name: "Poeng" }).getByLabel("Prosent av dem som svarte").check();
await setHost.getByRole("button", { name: "Start spillet" }).click();
await expect(setHost).toHaveURL(`${DEMO}${setPath}`);
await setHost.goto(`${DEMO}${setPath}/vert`);
const setTv = await setHost.context().newPage();
await setTv.setViewportSize(TV);
await setTv.goto(`${DEMO}${setPath}/tv`);
await hydrated(setTv, ".stage-canvas");
await hydrated(setHost, `[aria-labelledby="fasit"]`);
await press(setHost, "1");
await press(setHost, "t");
await press(setHost, "2");
await expect(setTv.locator(".stage-canvas > ol > li").nth(1).locator(".reveal-label")).toHaveText(/\S/);
await shot(setTv, "tv-prosent.png", { scale: "css" });
await setHost.context().close();

// --- Forsiden, uten demomodus, med stillbildet for redusert bevegelse ---
const desk = await newPage({ viewport: { width: 1440, height: 900 } });
await desk.goto(`${PLAIN}/`);
await shot(desk, "forside-1440.png");
await desk.locator("header").getByRole("button", { name: "English" }).click();
await expect(desk.locator("html")).toHaveAttribute("lang", "en");
await shot(desk, "forside-engelsk.png");
await desk.context().close();
const mobile = await newPage({ ...PHONE, viewport: { width: 375, height: 812 } });
await mobile.goto(`${PLAIN}/`);
await shot(mobile, "forside-375.png");
await mobile.context().close();

await browser.close();
