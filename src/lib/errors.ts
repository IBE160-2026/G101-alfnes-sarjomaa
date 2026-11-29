import type { z } from "zod";
import { INVITE_LINKS_MAX, QUESTIONS_MAX, SUBMISSIONS_MIN } from "@/lib/limits";

export type ErrorCode =
  | "INVALID_INPUT"
  | "INVALID_CREDENTIALS"
  | "EMAIL_TAKEN"
  | "REGISTRATION_CODE_WRONG"
  | "NOT_FOUND"
  | "WRONG_STATE"
  | "QUESTION_CAP_REACHED"
  | "QUESTIONS_REQUIRED"
  | "LINK_CAP_REACHED"
  | "LINK_UNKNOWN"
  | "ANSWER_SET_CAP_REACHED"
  | "COLLECTION_CLOSED"
  | "TOO_FEW_ANSWER_SETS"
  | "NO_GROUPS_ON_BOARD"
  | "QUESTIONS_UNREVIEWED"
  | "WRONG_QUESTION"
  | "ALREADY_REVEALED"
  | "NOTHING_TO_UNDO"
  | "INTERNAL";

const TOO_FEW = `Du trenger minst ${SUBMISSIONS_MIN} innsendte svar før du kan stenge. Det beskytter anonymiteten.`;

export const MESSAGES: Record<ErrorCode, string> = {
  INVALID_INPUT: "Sjekk feltene som er merket, og prøv igjen.",
  INVALID_CREDENTIALS: "Feil e-post eller passord.",
  EMAIL_TAKEN: "Det finnes allerede en konto med denne e-posten.",
  REGISTRATION_CODE_WRONG: "Registreringskoden stemmer ikke.",
  NOT_FOUND: "Vi finner ikke dette spillet.",
  WRONG_STATE: "Spillet er i en annen fase nå. Last inn siden på nytt.",
  QUESTION_CAP_REACHED: `Du har nådd maks ${QUESTIONS_MAX} spørsmål.`,
  QUESTIONS_REQUIRED: "Skriv minst ett spørsmål først.",
  LINK_CAP_REACHED: `Spillet har nådd maks ${INVITE_LINKS_MAX} lenker.`,
  LINK_UNKNOWN: "Vi finner ikke denne lenken.",
  // No number: a Participant never learns a count (Story 8.7).
  ANSWER_SET_CAP_REACHED:
    "Spillet tar ikke imot flere svar. Si fra til den som delte lenken.",
  COLLECTION_CLOSED: "Innsamlingen er stengt.",
  // Says "minst 3", never the exact count below it (FR-8).
  TOO_FEW_ANSWER_SETS: `${TOO_FEW} Lag flere lenker, vent litt, eller slett spillet.`,
  NO_GROUPS_ON_BOARD:
    "Minst én gruppe må være på brettet før du kan markere spørsmålet.",
  QUESTIONS_UNREVIEWED: "Gjennomgå alle spørsmålene først.",
  WRONG_QUESTION: "Spillet er på et annet spørsmål nå.",
  ALREADY_REVEALED: "Den plassen er allerede avslørt.",
  NOTHING_TO_UNDO: "Det er ingenting å angre.",
  INTERNAL: "Noe gikk galt hos oss. Prøv igjen om litt.",
};

// The close gate's reason when a shared link is active: the next step is to send it to
// more people, not to make links (Story 8.7).
export const TOO_FEW_ANSWER_SETS_SHARED = `${TOO_FEW} Del lenken med flere, vent litt, eller slett spillet.`;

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
export function toFailure(error: unknown): Failure {
  const e = error instanceof DomainError ? error : new DomainError("INTERNAL");
  return {
    ok: false,
    code: e.code,
    message: MESSAGES[e.code],
    ...(e.fieldErrors && { fieldErrors: e.fieldErrors }),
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
