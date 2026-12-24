CREATE TABLE tickets (
 id INTEGER PRIMARY KEY AUTOINCREMENT, shop INTEGER NOT NULL, guest INTEGER NOT NULL,
 recipe TEXT NOT NULL, stage INTEGER NOT NULL DEFAULT 0, touched INTEGER NOT NULL,
 price INTEGER NOT NULL DEFAULT 1, message TEXT NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE INDEX current_orders ON tickets (shop,touched);
--> statement-breakpoint
ALTER TABLE offers ADD COLUMN ticket_id INTEGER;
--> statement-breakpoint
CREATE UNIQUE INDEX one_handoff ON offers(ticket_id);
--> statement-breakpoint
CREATE TABLE playdates (
 id INTEGER PRIMARY KEY AUTOINCREMENT, place INTEGER NOT NULL, a INTEGER NOT NULL, b INTEGER NOT NULL,
 game TEXT NOT NULL, start INTEGER NOT NULL DEFAULT 0, expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX playdates_scene ON playdates(place,expires);
--> statement-breakpoint
CREATE INDEX playdates_cleanup ON playdates(expires);
--> statement-breakpoint
CREATE INDEX ticket_cleanup ON tickets(touched);
