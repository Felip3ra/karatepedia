CREATE TABLE "philosophy_topics" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"reviewed_by" text,
	"slug" text NOT NULL,
	"kind" text NOT NULL,
	"order" integer NOT NULL,
	"term" jsonb NOT NULL,
	"summary" text NOT NULL,
	"paragraphs" jsonb NOT NULL,
	CONSTRAINT "philosophy_topics_slug_unique" UNIQUE("slug")
);
