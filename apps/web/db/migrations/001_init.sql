-- Flipkick core schema. Money-like values are integers (points), times are UTC.
CREATE EXTENSION IF NOT EXISTS citext;

CREATE TABLE IF NOT EXISTS users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         citext NOT NULL UNIQUE,
  display_name  text   NOT NULL CHECK (char_length(display_name) BETWEEN 2 AND 24),
  password_hash text   NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,            -- sha256 of the cookie token; the raw token is never stored
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);

CREATE TABLE IF NOT EXISTS squads (
  user_id    uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  seed       integer NOT NULL,
  dealt      integer NOT NULL DEFAULT 0 CHECK (dealt BETWEEN 0 AND 22),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lineups (
  user_id    uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  formation  text  NOT NULL,
  starters   jsonb NOT NULL,
  bench      jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
