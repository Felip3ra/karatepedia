CREATE TABLE "organizations" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"acronym" text NOT NULL,
	"description" text,
	"members" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"ranks" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"invites" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"trainings" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "organizations_slug_unique" UNIQUE("slug")
);
