CREATE TABLE IF NOT EXISTS "competitors" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"type" text NOT NULL,
	"tour_level" integer NOT NULL,
	"base_skill" double precision NOT NULL,
	"consistency" double precision NOT NULL,
	"form" double precision NOT NULL,
	"is_active" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "courses" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"source" text NOT NULL,
	"source_url" text NOT NULL,
	"gspro_course_name" text,
	"par" integer NOT NULL,
	"yardage" integer,
	"difficulty_rating" double precision NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "event_entries" (
	"id" text PRIMARY KEY NOT NULL,
	"event_id" text NOT NULL,
	"competitor_id" text NOT NULL,
	"is_human" boolean NOT NULL,
	"status" text NOT NULL,
	"start_position" integer,
	"finish_position" integer,
	"total_score_to_par" integer DEFAULT 0 NOT NULL,
	"earnings" integer DEFAULT 0 NOT NULL,
	"points_awarded" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "events" (
	"id" text PRIMARY KEY NOT NULL,
	"season_id" text NOT NULL,
	"tour_id" text NOT NULL,
	"course_id" text NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"event_type" text NOT NULL,
	"status" text NOT NULL,
	"field_size" integer NOT NULL,
	"purse" integer NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"is_major" boolean NOT NULL,
	"is_elevated" boolean NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "rounds" (
	"event_id" text NOT NULL,
	"event_entry_id" text NOT NULL,
	"round_number" integer NOT NULL,
	"strokes" integer NOT NULL,
	"score_to_par" integer NOT NULL,
	"source_type" text NOT NULL,
	"source_reference" text,
	"completed_at" timestamp with time zone NOT NULL,
	CONSTRAINT "rounds_event_entry_id_round_number_pk" PRIMARY KEY("event_entry_id","round_number")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "seasons" (
	"id" text PRIMARY KEY NOT NULL,
	"year" integer NOT NULL,
	"status" text NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "tours" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"level" integer NOT NULL,
	"default_field_size" integer NOT NULL,
	"default_cut_rule" text NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "event_entries" ADD CONSTRAINT "event_entries_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "event_entries" ADD CONSTRAINT "event_entries_competitor_id_competitors_id_fk" FOREIGN KEY ("competitor_id") REFERENCES "public"."competitors"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "rounds" ADD CONSTRAINT "rounds_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "rounds" ADD CONSTRAINT "rounds_event_entry_id_event_entries_id_fk" FOREIGN KEY ("event_entry_id") REFERENCES "public"."event_entries"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "event_entries_event_competitor_idx" ON "event_entries" USING btree ("event_id","competitor_id");