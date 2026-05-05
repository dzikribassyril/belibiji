-- CreateEnum
CREATE TYPE "ProductStatus" AS ENUM ('requested', 'communicating', 'ready', 'out_of_stock', 'closed');

-- AlterTable
ALTER TABLE "products"
ADD COLUMN "status" "ProductStatus" NOT NULL DEFAULT 'requested';
