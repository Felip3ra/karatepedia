CREATE TABLE "glossary_terms" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"slug" text NOT NULL,
	"term" jsonb NOT NULL,
	"category" text NOT NULL,
	"order" integer NOT NULL,
	"definition" text NOT NULL,
	"see_also" text,
	CONSTRAINT "glossary_terms_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "katas" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"slug" text NOT NULL,
	"style_id" text NOT NULL,
	"name" jsonb NOT NULL,
	"group" text NOT NULL,
	"learning_order" integer NOT NULL,
	"movement_count" integer NOT NULL,
	"embusen_shape" text,
	"description" text NOT NULL,
	"video" jsonb,
	"movements" jsonb DEFAULT '[]'::jsonb NOT NULL,
	CONSTRAINT "katas_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "sources" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"author" text NOT NULL,
	"kind" text NOT NULL,
	"reliability" text NOT NULL,
	"year" integer,
	"publisher" text,
	"url" text,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "styles" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"slug" text NOT NULL,
	"name" jsonb NOT NULL,
	"order" integer NOT NULL,
	"founder" text NOT NULL,
	"founder_slug" text,
	"lineage" text NOT NULL,
	"origin" text,
	"description" text NOT NULL,
	"traits" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"kata_note" text,
	CONSTRAINT "styles_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "techniques" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"slug" text NOT NULL,
	"name" jsonb NOT NULL,
	"category" text NOT NULL,
	"summary" text NOT NULL,
	"contact_surface" text,
	"style_note" text,
	"execution_steps" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"common_errors" jsonb DEFAULT '[]'::jsonb NOT NULL,
	CONSTRAINT "techniques_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "katas" ADD CONSTRAINT "katas_style_id_styles_id_fk" FOREIGN KEY ("style_id") REFERENCES "public"."styles"("id") ON DELETE no action ON UPDATE no action;