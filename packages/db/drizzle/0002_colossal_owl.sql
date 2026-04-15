CREATE TABLE IF NOT EXISTS "season_outcomes" (
	"id" text PRIMARY KEY NOT NULL,
	"season_id" text NOT NULL,
	"tour_id" text NOT NULL,
	"competitor_id" text NOT NULL,
	"final_position" integer NOT NULL,
	"total_points" integer NOT NULL,
	"total_earnings" integer NOT NULL,
	"outcome_type" text NOT NULL,
	"next_tour_id" text NOT NULL,
	"completed_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "season_outcomes" ADD CONSTRAINT "season_outcomes_season_id_seasons_id_fk" FOREIGN KEY ("season_id") REFERENCES "public"."seasons"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "season_outcomes" ADD CONSTRAINT "season_outcomes_competitor_id_competitors_id_fk" FOREIGN KEY ("competitor_id") REFERENCES "public"."competitors"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "season_outcomes_season_tour_competitor_idx" ON "season_outcomes" USING btree ("season_id","tour_id","competitor_id");