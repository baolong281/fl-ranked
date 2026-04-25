CREATE TYPE "public"."match_status" AS ENUM('queued', 'preflight', 'active', 'voting', 'finalized', 'forfeit', 'canceled');--> statement-breakpoint
CREATE TYPE "public"."queue_entry_status" AS ENUM('queued', 'matched', 'removed');--> statement-breakpoint
CREATE TABLE "beat_artifacts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"match_id" uuid NOT NULL,
	"participant_id" uuid NOT NULL,
	"external_url" text NOT NULL,
	"storage_key" text,
	"title" text NOT NULL,
	"submitted_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "match_participants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"match_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"slot" integer NOT NULL,
	"preflight_ready_at" timestamp with time zone,
	"last_submitted_at" timestamp with time zone,
	"forfeited_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "matches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"status" "match_status" DEFAULT 'queued' NOT NULL,
	"prompt_id" uuid NOT NULL,
	"vote_closes_at" timestamp with time zone,
	"started_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"winner_user_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clerk_user_id" text NOT NULL,
	"handle" text NOT NULL,
	"display_name" text NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"avatar_url" text,
	"elo" integer DEFAULT 1000 NOT NULL,
	"rank_tier" text DEFAULT 'Unranked' NOT NULL,
	"wins" integer DEFAULT 0 NOT NULL,
	"losses" integer DEFAULT 0 NOT NULL,
	"draws" integer DEFAULT 0 NOT NULL,
	"favorite_genres" text[] DEFAULT '{}'::text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prompts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"genre" text NOT NULL,
	"artist_name" text NOT NULL,
	"track_title" text NOT NULL,
	"reference_url" text NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"is_active" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "queue_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"queued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" "queue_entry_status" DEFAULT 'queued' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "match_votes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"match_id" uuid NOT NULL,
	"voter_user_id" text NOT NULL,
	"voted_for_participant_id" uuid NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "beat_artifacts" ADD CONSTRAINT "beat_artifacts_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "beat_artifacts" ADD CONSTRAINT "beat_artifacts_participant_id_match_participants_id_fk" FOREIGN KEY ("participant_id") REFERENCES "public"."match_participants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_participants" ADD CONSTRAINT "match_participants_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_prompt_id_prompts_id_fk" FOREIGN KEY ("prompt_id") REFERENCES "public"."prompts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_votes" ADD CONSTRAINT "match_votes_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_votes" ADD CONSTRAINT "match_votes_voted_for_participant_id_match_participants_id_fk" FOREIGN KEY ("voted_for_participant_id") REFERENCES "public"."match_participants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "beat_artifacts_participant_id_unique" ON "beat_artifacts" USING btree ("participant_id");--> statement-breakpoint
CREATE INDEX "beat_artifacts_match_id_idx" ON "beat_artifacts" USING btree ("match_id");--> statement-breakpoint
CREATE UNIQUE INDEX "match_participants_match_id_user_id_unique" ON "match_participants" USING btree ("match_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "match_participants_match_id_slot_unique" ON "match_participants" USING btree ("match_id","slot");--> statement-breakpoint
CREATE INDEX "match_participants_user_id_idx" ON "match_participants" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "match_participants_match_id_idx" ON "match_participants" USING btree ("match_id");--> statement-breakpoint
CREATE INDEX "matches_status_idx" ON "matches" USING btree ("status");--> statement-breakpoint
CREATE INDEX "matches_created_at_idx" ON "matches" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "matches_prompt_id_idx" ON "matches" USING btree ("prompt_id");--> statement-breakpoint
CREATE UNIQUE INDEX "profiles_clerk_user_id_unique" ON "profiles" USING btree ("clerk_user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "profiles_handle_unique" ON "profiles" USING btree ("handle");--> statement-breakpoint
CREATE INDEX "prompts_is_active_idx" ON "prompts" USING btree ("is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "queue_entries_user_id_unique" ON "queue_entries" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "queue_entries_status_queued_at_idx" ON "queue_entries" USING btree ("status","queued_at");--> statement-breakpoint
CREATE UNIQUE INDEX "match_votes_match_id_voter_user_id_unique" ON "match_votes" USING btree ("match_id","voter_user_id");--> statement-breakpoint
CREATE INDEX "match_votes_match_id_idx" ON "match_votes" USING btree ("match_id");--> statement-breakpoint
CREATE INDEX "match_votes_voted_for_participant_id_idx" ON "match_votes" USING btree ("voted_for_participant_id");