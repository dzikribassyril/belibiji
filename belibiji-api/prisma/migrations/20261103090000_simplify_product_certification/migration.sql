-- Preserve the original certification migration; apply this after it.
-- No default seed class: existing certificates must be classified from their documents,
-- never silently assumed to be BR. Adding NOT NULL intentionally rejects unclassified rows.
BEGIN;

CREATE TYPE "SeedClass" AS ENUM ('BR', 'BP', 'BD');

ALTER TABLE "product_certifications"
    ADD COLUMN "seed_class" "SeedClass" NOT NULL,
    ALTER COLUMN "issued_at" DROP NOT NULL;

COMMIT;
