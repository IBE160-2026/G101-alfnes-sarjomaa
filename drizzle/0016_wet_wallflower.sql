ALTER TABLE "submission" DROP CONSTRAINT "submission_pkey";--> statement-breakpoint
ALTER TABLE "invite_link" ADD COLUMN "shared" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "submission" ADD COLUMN "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "submission_token_hash_edit_secret_hash_key" ON "submission" USING btree ("token_hash","edit_secret_hash");
