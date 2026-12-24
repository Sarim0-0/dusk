CREATE TABLE footprints (
 player INTEGER PRIMARY KEY, place INTEGER NOT NULL, session TEXT NOT NULL, tick INTEGER NOT NULL,
 x INTEGER NOT NULL, y INTEGER NOT NULL, dx INTEGER NOT NULL, dy INTEGER NOT NULL,
 outfit TEXT NOT NULL, companion TEXT NOT NULL, touched INTEGER NOT NULL,
 gesture TEXT NOT NULL DEFAULT '', gestured INTEGER NOT NULL DEFAULT 0,
 bubble TEXT NOT NULL DEFAULT '', said INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX footprints_place ON footprints(place,touched);
--> statement-breakpoint
CREATE INDEX footprints_cleanup ON footprints(touched);
