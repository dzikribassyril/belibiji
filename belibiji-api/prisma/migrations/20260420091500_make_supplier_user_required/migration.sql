DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "suppliers" WHERE "user_id" IS NULL) THEN
    RAISE EXCEPTION 'Cannot set suppliers.user_id to NOT NULL because NULL values still exist';
  END IF;
END $$;

ALTER TABLE "suppliers"
ALTER COLUMN "user_id" SET NOT NULL;
