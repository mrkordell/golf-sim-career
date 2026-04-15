ALTER TABLE "competitors" ALTER COLUMN "form" SET DEFAULT 1;--> statement-breakpoint
ALTER TABLE "competitors" ADD COLUMN "skill_rating" numeric(3, 1) DEFAULT '0.0' NOT NULL;--> statement-breakpoint
ALTER TABLE "competitors" ADD COLUMN "variance" numeric(3, 2) DEFAULT '3.0' NOT NULL;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "conditions_modifier" numeric(3, 2) DEFAULT '0.0' NOT NULL;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "conditions_label" text DEFAULT 'Calm' NOT NULL;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "simulation_seed" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "rounds" ADD COLUMN "source" text DEFAULT 'simulated' NOT NULL;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "rounds_event_round_entry_idx" ON "rounds" USING btree ("event_id","round_number","event_entry_id");