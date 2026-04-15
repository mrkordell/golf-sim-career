CREATE TABLE IF NOT EXISTS "standings_snapshots" (
	"id" text PRIMARY KEY NOT NULL,
	"season_id" text NOT NULL,
	"tour_id" text NOT NULL,
	"event_id" text NOT NULL,
	"competitor_id" text NOT NULL,
	"position" integer NOT NULL,
	"events_played" integer NOT NULL,
	"cuts_made" integer NOT NULL,
	"wins" integer NOT NULL,
	"top_10s" integer NOT NULL,
	"points" integer NOT NULL,
	"earnings" integer NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "standings_snapshots" ADD CONSTRAINT "standings_snapshots_season_id_seasons_id_fk" FOREIGN KEY ("season_id") REFERENCES "public"."seasons"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "standings_snapshots" ADD CONSTRAINT "standings_snapshots_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "standings_snapshots" ADD CONSTRAINT "standings_snapshots_competitor_id_competitors_id_fk" FOREIGN KEY ("competitor_id") REFERENCES "public"."competitors"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "standings_snapshots_event_competitor_idx" ON "standings_snapshots" USING btree ("event_id","competitor_id");