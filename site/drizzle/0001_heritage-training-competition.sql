CREATE TABLE "competition_rules" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"slug" text NOT NULL,
	"book" text NOT NULL,
	"topic" text NOT NULL,
	"order" integer NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"points" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"note" text,
	CONSTRAINT "competition_rules_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "grading_ranks" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"organization" text NOT NULL,
	"order" integer NOT NULL,
	"rank" text NOT NULL,
	"is_dan" boolean NOT NULL,
	"katas" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"kumite" text,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "history_events" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"year" integer NOT NULL,
	"date_label" text,
	"era" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"master_slug" text,
	"style_slug" text,
	"note" text
);
--> statement-breakpoint
CREATE TABLE "kihon_drills" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"level" text NOT NULL,
	"order" integer NOT NULL,
	"steps" jsonb DEFAULT '[]'::jsonb NOT NULL,
	CONSTRAINT "kihon_drills_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "kumite_forms" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"slug" text NOT NULL,
	"name" jsonb NOT NULL,
	"order" integer NOT NULL,
	"summary" text NOT NULL,
	"points" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"note" text,
	CONSTRAINT "kumite_forms_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "kumite_requirements" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"order" integer NOT NULL,
	"level" text NOT NULL,
	"form_slug" text NOT NULL,
	"attacks" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"note" text
);
--> statement-breakpoint
CREATE TABLE "masters" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"slug" text NOT NULL,
	"name" jsonb NOT NULL,
	"era" text NOT NULL,
	"order" integer NOT NULL,
	"birth_year" integer,
	"death_year" integer,
	"birthplace" text,
	"role" text NOT NULL,
	"summary" text NOT NULL,
	"date_note" text,
	"highlights" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"teachers" jsonb DEFAULT '[]'::jsonb NOT NULL,
	CONSTRAINT "masters_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "precepts" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"set" text NOT NULL,
	"number" integer NOT NULL,
	"japanese" text NOT NULL,
	"romaji" text NOT NULL,
	"translation" text NOT NULL,
	"explanation" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rule_comparisons" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"order" integer NOT NULL,
	"aspect" text NOT NULL,
	"wkf" text NOT NULL,
	"jka" text NOT NULL
);
