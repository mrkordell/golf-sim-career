CREATE TABLE IF NOT EXISTS "course_tee_boxes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" text NOT NULL,
	"name" text NOT NULL,
	"yardage" integer NOT NULL,
	"rating" numeric(4, 1) NOT NULL,
	"slope" integer NOT NULL,
	"par" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "player_scoring_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"player_id" uuid NOT NULL,
	"event_id" text,
	"round_number" integer,
	"course_id" text NOT NULL,
	"tee_box_id" uuid NOT NULL,
	"gross_strokes" integer NOT NULL,
	"score_differential" numeric(4, 1) NOT NULL,
	"posted_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "players" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"nationality" text,
	"handicap_index" numeric(3, 1) NOT NULL,
	"scoring_average_mean" numeric(4, 2) NOT NULL,
	"scoring_stdev" numeric(3, 2) NOT NULL,
	"preferred_tee_box" text DEFAULT 'championship' NOT NULL,
	"difficulty_preference" text DEFAULT 'grinder' NOT NULL,
	"home_course_par" integer,
	"onboarded_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "course_tee_boxes" ADD CONSTRAINT "course_tee_boxes_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "player_scoring_history" ADD CONSTRAINT "player_scoring_history_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "player_scoring_history" ADD CONSTRAINT "player_scoring_history_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "player_scoring_history" ADD CONSTRAINT "player_scoring_history_tee_box_id_course_tee_boxes_id_fk" FOREIGN KEY ("tee_box_id") REFERENCES "public"."course_tee_boxes"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "course_tee_boxes_course_name_idx" ON "course_tee_boxes" USING btree ("course_id","name");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "player_scoring_history_player_posted_idx" ON "player_scoring_history" USING btree ("player_id","posted_at" desc);