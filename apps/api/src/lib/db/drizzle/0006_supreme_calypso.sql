CREATE TABLE "training_session" (
	"id" text PRIMARY KEY NOT NULL,
	"sound_id" text NOT NULL,
	"sound_name" text NOT NULL,
	"session_number" integer NOT NULL,
	"timestamp" timestamp DEFAULT now() NOT NULL,
	"planned_volume" integer NOT NULL,
	"actual_volume" integer NOT NULL,
	"duration_completed" real NOT NULL,
	"full_session_completed" boolean DEFAULT false NOT NULL,
	"behavioral_notes" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'completed' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "training_plan" (
	"sound_id" text PRIMARY KEY NOT NULL,
	"current_session_number" integer DEFAULT 1 NOT NULL,
	"current_volume_level" integer DEFAULT 5 NOT NULL,
	"progression_strategy" text DEFAULT 'conservative' NOT NULL,
	"sessions_at_current_level" integer DEFAULT 0 NOT NULL,
	"sessions_required_to_progress" integer DEFAULT 3 NOT NULL,
	"last_session_date" timestamp,
	"retry_scheduled" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
ALTER TABLE "training_session" ADD CONSTRAINT "training_session_sound_id_sound_id_fk" FOREIGN KEY ("sound_id") REFERENCES "public"."sound"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_plan" ADD CONSTRAINT "training_plan_sound_id_sound_id_fk" FOREIGN KEY ("sound_id") REFERENCES "public"."sound"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "training_session_sound_id_idx" ON "training_session" USING btree ("sound_id");--> statement-breakpoint
CREATE INDEX "training_session_timestamp_idx" ON "training_session" USING btree ("timestamp");