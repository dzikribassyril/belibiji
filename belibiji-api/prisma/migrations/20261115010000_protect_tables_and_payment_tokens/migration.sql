ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "snap_token" TEXT, ADD COLUMN IF NOT EXISTS "snap_redirect_url" TEXT;
ALTER TABLE "donations" ADD COLUMN IF NOT EXISTS "snap_token" TEXT, ADD COLUMN IF NOT EXISTS "snap_redirect_url" TEXT;
ALTER TABLE "donations" DROP CONSTRAINT "donations_user_id_fkey";
ALTER TABLE "donations" ADD CONSTRAINT "donations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

DO $$
DECLARE item record;
BEGIN
  FOR item IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', item.tablename);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon, authenticated', item.tablename);
  END LOOP;
  IF to_regclass('public.popular_products') IS NOT NULL THEN
    REVOKE ALL ON TABLE public.popular_products FROM anon, authenticated;
  END IF;
END $$;
