CREATE TABLE IF NOT EXISTS "event_rounds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_id" text NOT NULL,
	"round_number" integer NOT NULL,
	"pin_position_label" text NOT NULL,
	"pin_position_code" text NOT NULL,
	"wind_speed_min" integer NOT NULL,
	"wind_speed_max" integer NOT NULL,
	"wind_direction" text NOT NULL,
	"green_speed" text NOT NULL,
	"green_speed_stimp" integer NOT NULL,
	"firmness" text NOT NULL,
	"tee_time_slot" text NOT NULL,
	"group_number" integer NOT NULL,
	"playing_partner_ids" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "event_rounds" ADD CONSTRAINT "event_rounds_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "event_rounds_event_round_idx" ON "event_rounds" USING btree ("event_id","round_number");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "event_rounds_event_idx" ON "event_rounds" USING btree ("event_id");