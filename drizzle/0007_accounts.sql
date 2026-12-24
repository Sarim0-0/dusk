-- The market keys all ownership to players.id. Upgrading only adds credentials.
ALTER TABLE players ADD COLUMN username TEXT;
ALTER TABLE players ADD COLUMN name_key TEXT;
ALTER TABLE players ADD COLUMN bio TEXT NOT NULL DEFAULT '';
ALTER TABLE players ADD COLUMN registered INTEGER;
ALTER TABLE players ADD COLUMN email TEXT;
ALTER TABLE players ADD COLUMN password_hash TEXT;
ALTER TABLE players ADD COLUMN google_sub TEXT;
ALTER TABLE players ADD COLUMN apple_sub TEXT;
CREATE UNIQUE INDEX players_name ON players(name_key);
CREATE UNIQUE INDEX players_email ON players(email);
CREATE UNIQUE INDEX players_google ON players(google_sub);
CREATE UNIQUE INDEX players_apple ON players(apple_sub);

-- Only a digest of the browser token is stored. A session can park a device
-- guest while playing on a different, already registered account.
CREATE TABLE dusk_sessions (
 id TEXT PRIMARY KEY,
 player INTEGER NOT NULL REFERENCES players(id),
 parked INTEGER REFERENCES players(id),
 expires INTEGER NOT NULL
);
CREATE INDEX session_expiry ON dusk_sessions(expires);
CREATE INDEX session_owner ON dusk_sessions(player);
CREATE TABLE oauth_flows (
 state TEXT PRIMARY KEY, provider TEXT NOT NULL, mode TEXT NOT NULL,
 session_id TEXT NOT NULL, binding TEXT NOT NULL, nonce TEXT NOT NULL,
 verifier TEXT NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX oauth_expiry ON oauth_flows(expires);
CREATE TABLE auth_limits (
 bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX auth_expiry ON auth_limits(expires);
