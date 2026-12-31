CREATE TABLE "error_reports" (
	"id" text PRIMARY KEY NOT NULL,
	"content_type" text NOT NULL,
	"content_slug" text NOT NULL,
	"content_title" text NOT NULL,
	"movement" integer,
	"text" text NOT NULL,
	"reporter_name" text,
	"at" timestamp with time zone NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"resolved_by" text,
	"resolved_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "reviewer_invites" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"created_by" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "error_reports_status_at_idx" ON "error_reports" USING btree ("status","at");