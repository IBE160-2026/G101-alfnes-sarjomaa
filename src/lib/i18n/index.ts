import { en, nb } from "@/lib/i18n/messages";

export type Locale = "nb" | "en";
export const LOCALE_COOKIE = "locale";
export type MessageKey = keyof typeof nb;
export type Vars = Record<string, string | number>;
export type T = (key: MessageKey, vars?: Vars) => string;

const MESSAGES: Record<Locale, Record<MessageKey, string>> = { nb, en };

export function isLocale(value: unknown): value is Locale {
  return value === "nb" || value === "en";
}

// The device's choice (the cookie) wins; without one, the browser's first language decides,
// and English is the only other language there is.
export function parseLocale(
  cookie: string | undefined,
  acceptLanguage: string | null | undefined,
): Locale {
  if (isLocale(cookie)) return cookie;
  const first = acceptLanguage?.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("en") ? "en" : "nb";
}

// "{name}" in a message is replaced by vars.name.
export function translate(locale: Locale, key: MessageKey, vars?: Vars) {
  const text = MESSAGES[locale][key];
  return vars
    ? text.replace(/\{(\w+)\}/g, (match, name: string) =>
        name in vars ? String(vars[name]) : match,
      )
    : text;
}

export function makeT(locale: Locale): T {
  return (key, vars) => translate(locale, key, vars);
}

const KEY_OF_NB = new Map(
  Object.entries(nb).map(([key, text]) => [text, key as MessageKey]),
);

// Services and schemas write their messages in Norwegian, from the nb dictionary, so tests,
// logs and the default locale read alike. The action boundary hands them to the viewer in
// their locale; a text that is not in the dictionary passes through unchanged.
// shortcut: messages are matched to the dictionary by their Norwegian text, so a message written as a literal instead of from nb reaches an English viewer in Norwegian, and only nb→en is converted; switch to message keys (MessageKey constants in the schemas, t(key) in the client) when a third language or many new messages arrive.
export function localize(locale: Locale, text: string): string {
  if (locale === "nb") return text;
  const key = KEY_OF_NB.get(text);
  return key ? MESSAGES[locale][key] : text;
}
