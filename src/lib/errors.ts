import type { z } from "zod";
import { localize, type Locale } from "@/lib/i18n";
import { nb } from "@/lib/i18n/messages";

const CODES = [
  "INVALID_INPUT",
  "INVALID_CREDENTIALS",
  "EMAIL_TAKEN",
  "REGISTRATION_CODE_WRONG",
  "NOT_FOUND",
  "WRONG_STATE",
  "QUESTION_CAP_REACHED",
  "QUESTIONS_REQUIRED",
  "LINK_CAP_REACHED",
  "LINK_UNKNOWN",
  "ANSWER_SET_CAP_REACHED",
  "COLLECTION_CLOSED",
  "TOO_FEW_ANSWER_SETS",
  "NO_GROUPS_ON_BOARD",
  "QUESTIONS_UNREVIEWED",
  "WRONG_QUESTION",
  "ALREADY_REVEALED",
  "NOTHING_TO_UNDO",
  "INTERNAL",
] as const;

export type ErrorCode = (typeof CODES)[number];

// Norwegian, the texts services throw and tests assert; toFailure gives them in the viewer's
// locale. Says "minst 3", never the exact count below it (FR-8); ANSWER_SET_CAP_REACHED has no
// number, since a Participant never learns a count (Story 8.7).
export const MESSAGES = Object.fromEntries(
  CODES.map((code) => [code, nb[`error.${code}`]]),
) as Record<ErrorCode, string>;

// The close gate's reason when a shared link is active: the next step is to send it to
// more people, not to make links (Story 8.7).
export const TOO_FEW_ANSWER_SETS_SHARED =
  nb["error.TOO_FEW_ANSWER_SETS_SHARED"];

export type FieldErrors = Record<string, string>;

export class DomainError extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly fieldErrors?: FieldErrors,
  ) {
    super(code);
    this.name = "DomainError";
  }
}

export type Failure = {
  ok: false;
  code: ErrorCode;
  message: string;
  fieldErrors?: FieldErrors;
};

export type ActionResult<T> = { ok: true; data: T } | Failure;

// Anything that is not a DomainError becomes INTERNAL, so no foreign message reaches the client.
export function toFailure(error: unknown, locale: Locale = "nb"): Failure {
  const e = error instanceof DomainError ? error : new DomainError("INTERNAL");
  return {
    ok: false,
    code: e.code,
    message: localize(locale, MESSAGES[e.code]),
    ...(e.fieldErrors && {
      fieldErrors: Object.fromEntries(
        Object.entries(e.fieldErrors).map(([f, m]) => [f, localize(locale, m)]),
      ),
    }),
  };
}

// Parses or throws INVALID_INPUT with the first message per top-level field.
export function validate<S extends z.ZodType>(
  schema: S,
  input: unknown,
): z.output<S> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const fieldErrors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? "");
    fieldErrors[field] ??= issue.message;
  }
  throw new DomainError("INVALID_INPUT", fieldErrors);
}
