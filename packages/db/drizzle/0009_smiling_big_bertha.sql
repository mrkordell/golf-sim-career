ALTER TABLE "course_tee_boxes" ADD COLUMN "hole_pars" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "event_rounds" ADD COLUMN "started_at" timestamp;--> statement-breakpoint
ALTER TABLE "rounds" ADD COLUMN "hole_scores" jsonb;--> statement-breakpoint
-- Backfill hole_pars for existing tee boxes using standard templates.
-- par 70: par-3s at 3,8,12,16; par-5s at 5,14
UPDATE "course_tee_boxes"
SET "hole_pars" = to_jsonb(ARRAY[4,4,3,4,5,4,4,3,4,4,4,3,4,5,4,3,4,4]::int[])
WHERE "hole_pars" = '[]'::jsonb AND "par" = 70;--> statement-breakpoint
-- par 71: par-3s at 3,8,16; par-5s at 5,14
UPDATE "course_tee_boxes"
SET "hole_pars" = to_jsonb(ARRAY[4,4,3,4,5,4,4,3,4,4,4,4,4,5,4,3,4,4]::int[])
WHERE "hole_pars" = '[]'::jsonb AND "par" = 71;--> statement-breakpoint
-- par 72: par-3s at 3,8,12,16; par-5s at 4,7,13,18
UPDATE "course_tee_boxes"
SET "hole_pars" = to_jsonb(ARRAY[4,4,3,5,4,4,5,3,4,4,4,3,5,4,4,3,4,5]::int[])
WHERE "hole_pars" = '[]'::jsonb AND "par" = 72;--> statement-breakpoint
-- par 73: par-3s at 3,8,12,16; par-5s at 4,7,13,17,18
UPDATE "course_tee_boxes"
SET "hole_pars" = to_jsonb(ARRAY[4,4,3,5,4,4,5,3,4,4,4,3,5,4,4,3,5,5]::int[])
WHERE "hole_pars" = '[]'::jsonb AND "par" = 73;
