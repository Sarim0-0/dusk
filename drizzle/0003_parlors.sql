CREATE TABLE parlors (shop INTEGER PRIMARY KEY, rev INTEGER NOT NULL, layout TEXT NOT NULL);
--> statement-breakpoint
ALTER TABLE footprints ADD COLUMN seat INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE footprints ADD COLUMN seat_rev INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE footprints ADD COLUMN circle INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE footprints ADD COLUMN holding TEXT;
--> statement-breakpoint
CREATE INDEX occupied ON footprints(place,seat);
--> statement-breakpoint
CREATE TABLE table_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, shop INTEGER NOT NULL, rev INTEGER NOT NULL, circle INTEGER NOT NULL, player INTEGER NOT NULL, body TEXT NOT NULL, at INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX table_chat ON table_notes(shop,rev,circle,at);
--> statement-breakpoint
CREATE INDEX table_age ON table_notes(at);
--> statement-breakpoint
CREATE TABLE table_rounds (shop INTEGER NOT NULL, rev INTEGER NOT NULL, circle INTEGER NOT NULL, board TEXT NOT NULL, first INTEGER NOT NULL, second INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (shop,circle));
