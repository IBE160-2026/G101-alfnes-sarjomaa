import { z } from "zod";
import { nb } from "@/lib/i18n/messages";
import { GAME_TITLE_MAX } from "@/lib/limits";

const TITLE_LENGTH = nb["games.titleLength"];

export const createGameSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, TITLE_LENGTH)
    .max(GAME_TITLE_MAX, TITLE_LENGTH),
});
