CREATE TYPE "CertificationStatus" AS ENUM ('pending', 'reviewed', 'needs_revision');

CREATE TABLE "product_certifications" (
    "product_id" TEXT NOT NULL,
    "number" VARCHAR(120) NOT NULL,
    "issuer" VARCHAR(200) NOT NULL,
    "issued_at" DATE NOT NULL,
    "expires_at" DATE,
    "lot_number" VARCHAR(120),
    "document_name" TEXT NOT NULL,
    "document_mime" TEXT NOT NULL,
    "document_data" BYTEA NOT NULL,
    "status" "CertificationStatus" NOT NULL DEFAULT 'pending',
    "review_notes" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "reviewed_by_id" TEXT,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "product_certifications_pkey" PRIMARY KEY ("product_id"),
    CONSTRAINT "product_certifications_dates_check" CHECK ("expires_at" IS NULL OR "expires_at" >= "issued_at"),
    CONSTRAINT "product_certifications_document_size_check" CHECK (octet_length("document_data") BETWEEN 1 AND 5242880)
);

ALTER TABLE "product_certifications" ADD CONSTRAINT "product_certifications_product_id_fkey"
FOREIGN KEY ("product_id") REFERENCES "products"("product_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Documents are served only by the authenticated backend, never by Supabase's public Data API.
-- The backend connects as the table owner; no anon/authenticated RLS policy is granted.
ALTER TABLE "product_certifications" ENABLE ROW LEVEL SECURITY;
