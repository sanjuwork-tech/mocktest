CREATE TABLE "student_profiles" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"phone" text NOT NULL,
	"state" text NOT NULL,
	"exams" text[] NOT NULL,
	"cuet_subjects" text[] DEFAULT '{}'::text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "student_profiles_phone_valid" CHECK ("student_profiles"."phone" ~ '^[6-9][0-9]{9}$'),
	CONSTRAINT "student_profiles_exams_valid" CHECK (cardinality("student_profiles"."exams") > 0 and "student_profiles"."exams" <@ array['cuet-ug','iiser-iat','niser-nest','comedk']::text[])
);
--> statement-breakpoint
ALTER TABLE "student_profiles" ADD CONSTRAINT "student_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;