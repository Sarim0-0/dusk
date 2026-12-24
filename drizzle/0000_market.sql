CREATE TABLE players (
 id INTEGER PRIMARY KEY, owner TEXT NOT NULL UNIQUE,
 face TEXT, is_open INTEGER NOT NULL DEFAULT 0, mail INTEGER NOT NULL DEFAULT 1,
 last_seen INTEGER NOT NULL DEFAULT 0, suspended INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE offers (
 id INTEGER PRIMARY KEY, seller INTEGER NOT NULL REFERENCES players(id), gift TEXT NOT NULL,
 price INTEGER NOT NULL CHECK(price IN (0,1)), posted INTEGER NOT NULL, withdrawn INTEGER NOT NULL DEFAULT 0,
 payer INTEGER REFERENCES players(id), recipient INTEGER REFERENCES players(id),
 sold INTEGER, collected INTEGER, dedication TEXT
);
--> statement-breakpoint
CREATE INDEX shop_stock ON offers (seller,recipient,withdrawn);
--> statement-breakpoint
CREATE INDEX purchases ON offers (payer);
--> statement-breakpoint
CREATE INDEX collections ON offers (recipient);
--> statement-breakpoint
CREATE TABLE visits (
 visitor INTEGER NOT NULL, shop INTEGER NOT NULL, first_seen INTEGER NOT NULL, last_seen INTEGER NOT NULL, saved INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(visitor,shop)
);
--> statement-breakpoint
CREATE INDEX visits_shop ON visits (shop);
--> statement-breakpoint
CREATE TABLE cards (
 id INTEGER PRIMARY KEY, sender INTEGER NOT NULL, receiver INTEGER NOT NULL, body TEXT NOT NULL,
 seal TEXT NOT NULL, sent INTEGER NOT NULL, answer TEXT, answered INTEGER, seen INTEGER DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX inbox ON cards (receiver,sent);
--> statement-breakpoint
CREATE INDEX outbox ON cards (sender,sent);
--> statement-breakpoint
CREATE TABLE blocks (actor INTEGER NOT NULL, target INTEGER NOT NULL, PRIMARY KEY(actor,target));
--> statement-breakpoint
CREATE TABLE reports (
 actor INTEGER NOT NULL, target INTEGER NOT NULL, reason TEXT NOT NULL, at INTEGER NOT NULL, evidence TEXT NOT NULL,
 PRIMARY KEY(actor,target)
);
--> statement-breakpoint
CREATE INDEX report_group ON reports (target);
--> statement-breakpoint
CREATE TABLE rate_counts (player INTEGER PRIMARY KEY, window_start INTEGER NOT NULL, edits INTEGER NOT NULL);
