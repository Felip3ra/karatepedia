CREATE TABLE "editorial_events" (
	"id" text PRIMARY KEY NOT NULL,
	"content_type" text NOT NULL,
	"content_id" text NOT NULL,
	"content_title" text NOT NULL,
	"action" text NOT NULL,
	"resulting_status" text NOT NULL,
	"user_name" text NOT NULL,
	"at" timestamp with time zone NOT NULL,
	"comment" text
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"display_name" text NOT NULL,
	"password_hash" text NOT NULL,
	"roles" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "competition_rules" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "glossary_terms" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "grading_ranks" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "history_events" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "katas" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "kihon_drills" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "kumite_forms" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "kumite_requirements" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "masters" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "precepts" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "rule_comparisons" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "styles" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "techniques" ADD COLUMN "reviewed_by" text;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "editorial_events_content_idx" ON "editorial_events" USING btree ("content_type","content_id");--> statement-breakpoint
CREATE INDEX "editorial_events_at_idx" ON "editorial_events" USING btree ("at");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "sessions" USING btree ("user_id");