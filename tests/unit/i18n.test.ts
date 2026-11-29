import { describe, expect, it } from "vitest";
import { localize, parseLocale, translate } from "@/lib/i18n";
import { AREAS, en, nb } from "@/lib/i18n/messages";

const placeholders = (text: string) =>
  [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("the dictionaries (Epic 10)", () => {
  it("NFR-7: every key exists in both locales, non-empty, with the same placeholders", () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(nb).sort());
    for (const key of Object.keys(nb) as (keyof typeof nb)[]) {
      expect(nb[key].trim(), key).not.toBe("");
      expect(en[key].trim(), key).not.toBe("");
      expect(placeholders(en[key]), key).toEqual(placeholders(nb[key]));
    }
  });

  it("NFR-7: each area's keys carry its prefix, so no two areas share a key", () => {
    let total = 0;
    for (const [area, { nb: keys }] of Object.entries(AREAS)) {
      for (const key of Object.keys(keys))
        expect(key, area).toMatch(
          new RegExp(`^(${area}|${area === "common" ? "error" : area})\\.`),
        );
      total += Object.keys(keys).length;
    }
    expect(Object.keys(nb)).toHaveLength(total);
  });

  it("NFR-7: a Norwegian text has one English text, so the boundary's lookup (localize) is never ambiguous", () => {
    const english = new Map<string, string>();
    for (const key of Object.keys(nb) as (keyof typeof nb)[]) {
      expect(english.get(nb[key]) ?? en[key], key).toBe(en[key]);
      english.set(nb[key], en[key]);
    }
  });

  it("NFR-7: translate picks the locale's text", () => {
    expect(translate("en", "common.retry")).toBe("Try again");
    expect(translate("nb", "common.retry")).toBe("Prøv igjen");
  });
});

describe("the locale (Epic 10)", () => {
  it("NFR-7: the cookie wins; without it en* in Accept-Language gives English, anything else Norwegian", () => {
    expect(parseLocale("en", "nb")).toBe("en");
    expect(parseLocale("nb", "en-US")).toBe("nb");
    expect(parseLocale(undefined, "en-GB,en;q=0.9")).toBe("en");
    expect(parseLocale(undefined, "nb-NO,en;q=0.8")).toBe("nb");
    expect(parseLocale("fr", "sv")).toBe("nb");
    expect(parseLocale(undefined, null)).toBe("nb");
  });

  it("NFR-7: a service's Norwegian message is shown in the viewer's locale, and unknown text passes through", () => {
    expect(localize("en", nb["error.NOT_FOUND"])).toBe(en["error.NOT_FOUND"]);
    expect(localize("nb", nb["error.NOT_FOUND"])).toBe(nb["error.NOT_FOUND"]);
    expect(localize("en", "kort")).toBe("kort");
  });
});
