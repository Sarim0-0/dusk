-- Published racks are stored with the existing public storefront. Keep the old
-- storefront private and keep purchases independent of later edits or closure.
ALTER TABLE players ADD COLUMN prior_shop TEXT;
--> statement-breakpoint
CREATE TABLE fashion_sales (
 id INTEGER PRIMARY KEY, buyer INTEGER NOT NULL REFERENCES players(id),
 seller INTEGER NOT NULL REFERENCES players(id), sku TEXT NOT NULL,
 title TEXT NOT NULL, brand TEXT NOT NULL, design TEXT NOT NULL,
 price INTEGER NOT NULL CHECK(price BETWEEN 1 AND 5),
 sold INTEGER NOT NULL, UNIQUE (buyer,seller,sku), CHECK (buyer <> seller)
);
--> statement-breakpoint
CREATE INDEX fashion_receipts ON fashion_sales(buyer,id);
--> statement-breakpoint
CREATE INDEX fashion_earnings ON fashion_sales(seller,id);
