ALTER TABLE "student_profiles" ADD COLUMN "cuet_other_subjects" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "tool_submissions" ADD COLUMN "name" text;--> statement-breakpoint
ALTER TABLE "tool_submissions" ADD COLUMN "phone" text;--> statement-breakpoint
CREATE INDEX "tool_submissions_phone_idx" ON "tool_submissions" USING btree ("phone");--> statement-breakpoint
ALTER TABLE "student_profiles" ADD CONSTRAINT "student_profiles_cuet_other_valid" CHECK (cardinality("student_profiles"."cuet_other_subjects") <= 5);--> statement-breakpoint
ALTER TABLE "tool_submissions" ADD CONSTRAINT "tool_submission_contact_needs_consent" CHECK (("tool_submissions"."phone" is null and "tool_submissions"."name" is null) or "tool_submissions"."consented_at" is not null);--> statement-breakpoint
ALTER TABLE "tool_submissions" ADD CONSTRAINT "tool_submission_phone_valid" CHECK ("tool_submissions"."phone" is null or "tool_submissions"."phone" ~ '^[6-9][0-9]{9}$');