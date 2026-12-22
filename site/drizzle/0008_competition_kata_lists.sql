CREATE TABLE "competition_kata_lists" (
	"id" text PRIMARY KEY NOT NULL,
	"citations" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"review_status" text DEFAULT 'draft' NOT NULL,
	"picture" jsonb,
	"reviewed_by" text,
	"book" text NOT NULL,
	"style_slug" text NOT NULL,
	"order" integer NOT NULL,
	"shitei" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sentei" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"tokui" jsonb DEFAULT '[]'::jsonb NOT NULL
);
