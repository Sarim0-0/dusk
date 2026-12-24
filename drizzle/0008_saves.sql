-- D1 checks the revision and replaces the encrypted chunks in one transaction.
CREATE TABLE cloud_saves (
 player INTEGER PRIMARY KEY REFERENCES players(id), revision INTEGER NOT NULL,
 updated INTEGER NOT NULL, tag TEXT NOT NULL
);
CREATE TABLE cloud_chunks (
 player INTEGER NOT NULL REFERENCES cloud_saves(player) ON DELETE CASCADE,
 idx INTEGER NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(player,idx)
);
