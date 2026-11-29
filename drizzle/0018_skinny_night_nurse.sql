CREATE TYPE "public"."scoring_mode" AS ENUM('count', 'percent');--> statement-breakpoint
ALTER TABLE "board_slot" ADD COLUMN "respondents" integer;--> statement-breakpoint
ALTER TABLE "game" ADD COLUMN "scoring" "scoring_mode" DEFAULT 'count' NOT NULL;