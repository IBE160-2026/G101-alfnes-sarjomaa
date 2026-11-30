import { z } from "zod";
import { nb } from "@/lib/i18n/messages";
import { EMAIL_MAX, PASSWORD_MAX, PASSWORD_MIN } from "@/lib/limits";

const INVALID_EMAIL = nb["auth.invalidEmail"];

// Passwords are never trimmed: every character counts.
export const registrationSchema = z.object({
  email: z
    .string()
    .trim()
    .max(EMAIL_MAX, INVALID_EMAIL)
    .pipe(z.email(INVALID_EMAIL)),
  password: z
    .string()
    .min(PASSWORD_MIN, nb["auth.passwordMin"])
    .max(PASSWORD_MAX, nb["auth.passwordMax"]),
  // Trimmed: a mobile keyboard or a paste often adds a trailing space. The form
  // leaves the field out when no code is configured.
  registrationCode: z.string().trim().default(""),
});

// No length limit here: an over-long login password is refused as INVALID_CREDENTIALS.
export const loginSchema = z.object({
  email: z.string().trim().min(1, nb["auth.emailRequired"]),
  password: z.string().min(1, nb["auth.passwordRequired"]),
});
