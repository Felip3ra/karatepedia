ALTER TABLE "katas" ADD COLUMN "former_name" text;--> statement-breakpoint
ALTER TABLE "katas" ADD COLUMN "meaning" text;--> statement-breakpoint
ALTER TABLE "katas" ADD COLUMN "origin" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "katas" ADD COLUMN "debate" text;--> statement-breakpoint
ALTER TABLE "masters" ADD COLUMN "biography" jsonb DEFAULT '[]'::jsonb NOT NULL;