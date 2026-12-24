ALTER TABLE tickets ADD COLUMN seat INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE tickets ADD COLUMN seat_rev INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE tickets ADD COLUMN market INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE tickets ADD COLUMN sent INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE tickets ADD COLUMN courier TEXT;
--> statement-breakpoint
ALTER TABLE footprints ADD COLUMN seat_visit TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE tickets ADD COLUMN seat_visit TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
CREATE INDEX patio_guest ON tickets(guest,shop) WHERE seat>0;
--> statement-breakpoint
CREATE INDEX on_delivery ON tickets(shop,sent) WHERE courier IS NOT NULL;
