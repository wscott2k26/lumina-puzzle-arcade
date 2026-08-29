-- Lumina Brain Training v3 production schema.
-- Authentication tables are managed by Neon Auth in the neon_auth schema.

CREATE TABLE IF NOT EXISTS public.player_profiles (
  user_id uuid PRIMARY KEY REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  progress jsonb NOT NULL DEFAULT '{}'::jsonb,
  display_name text,
  avatar_url text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.daily_decks (
  user_id uuid NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  challenge_date date NOT NULL,
  source text NOT NULL CHECK (source IN ('ai', 'local')),
  challenges jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, challenge_date)
);

CREATE TABLE IF NOT EXISTS public.game_events (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  game text NOT NULL,
  score integer NOT NULL DEFAULT 0 CHECK (score >= 0),
  max_tile integer NOT NULL DEFAULT 0 CHECK (max_tile >= 0),
  moves integer NOT NULL DEFAULT 0 CHECK (moves >= 0),
  won boolean NOT NULL DEFAULT false,
  played_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.game_events DROP CONSTRAINT IF EXISTS game_events_game_check;
ALTER TABLE public.game_events ADD CONSTRAINT game_events_game_check CHECK (game IN ('block','2048','memory','quiz','focus','speed','math','word','tiles'));

CREATE INDEX IF NOT EXISTS player_profiles_updated_idx ON public.player_profiles(updated_at DESC);
CREATE INDEX IF NOT EXISTS game_events_user_played_idx ON public.game_events(user_id, played_at DESC);
CREATE INDEX IF NOT EXISTS game_events_game_score_idx ON public.game_events(game, score DESC);
