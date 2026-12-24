CREATE TABLE terraces (shop INTEGER PRIMARY KEY, rev INTEGER NOT NULL, layout TEXT NOT NULL);
--> statement-breakpoint
ALTER TABLE footprints ADD COLUMN patio INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
CREATE INDEX patio_visitors ON footprints(patio) WHERE patio<>0;
--> statement-breakpoint
CREATE INDEX market_order ON players(is_open,suspended,id);
