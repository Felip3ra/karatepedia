CREATE TABLE "bunkai" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"reviewed_by" text,
	"slug" text NOT NULL,
	"kind" text NOT NULL,
	"order" integer NOT NULL,
	"kata_slug" text,
	"movements" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"title" text NOT NULL,
	"author" text NOT NULL,
	"situation" text,
	"paragraphs" jsonb NOT NULL,
	"note" text,
	CONSTRAINT "bunkai_slug_unique" UNIQUE("slug")
);
