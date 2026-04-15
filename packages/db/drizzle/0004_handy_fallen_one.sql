ALTER TABLE "imports" ADD COLUMN "stored_path" text;--> statement-breakpoint
ALTER TABLE "imports" ADD COLUMN "mime_type" text;--> statement-breakpoint
ALTER TABLE "imports" ADD COLUMN "file_size" integer;
