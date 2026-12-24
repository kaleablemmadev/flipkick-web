-- Communities and memberships. Points are per-community wallets (decision #1 in docs/decisions.md).
CREATE TABLE IF NOT EXISTS communities (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]{3,40}$'),
  name        text NOT NULL CHECK (char_length(name) BETWEEN 3 AND 24),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 200),
  owner_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  member_cap  integer NOT NULL CHECK (member_cap IN (100, 250, 500)),
  created_at  timestamptz NOT NULL DEFAULT now()
);
-- Names are unique ignoring case (decision #3: only usernames are unique, communities may share names
-- in principle; we keep them unique for now to avoid confusion and document the change).
CREATE UNIQUE INDEX IF NOT EXISTS communities_name_lower_idx ON communities (lower(name));

CREATE TABLE IF NOT EXISTS community_members (
  community_id   uuid NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  user_id        uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  points         integer NOT NULL DEFAULT 0 CHECK (points >= 0),
  entered_season boolean NOT NULL DEFAULT false,
  joined_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (community_id, user_id)
);
CREATE INDEX IF NOT EXISTS community_members_user_idx ON community_members(user_id);
