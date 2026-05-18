-- AlterTable
ALTER TABLE "product_reviews" ADD COLUMN     "sentiment" TEXT,
ADD COLUMN     "sentiment_color" TEXT,
ADD COLUMN     "sentiment_confidence" DOUBLE PRECISION,
ADD COLUMN     "sentiment_emoji" TEXT,
ADD COLUMN     "sentiment_updated_at" TIMESTAMP(3);
