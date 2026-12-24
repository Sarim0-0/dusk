ALTER TABLE players ADD COLUMN verified INTEGER;
ALTER TABLE players ADD COLUMN credential_version INTEGER NOT NULL DEFAULT 0;
CREATE TABLE account_tokens (
 digest TEXT PRIMARY KEY, player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
 purpose TEXT NOT NULL CHECK(purpose IN ('verify','reset','code')),
 created INTEGER NOT NULL, expires INTEGER NOT NULL, version INTEGER NOT NULL
);
CREATE INDEX token_owner ON account_tokens(player,purpose);
CREATE INDEX token_expiry ON account_tokens(expires);
