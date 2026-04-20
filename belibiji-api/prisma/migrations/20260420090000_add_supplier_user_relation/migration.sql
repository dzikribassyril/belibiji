-- AlterTable
ALTER TABLE "suppliers"
ADD COLUMN "user_id" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "suppliers_user_id_key" ON "suppliers"("user_id");

-- AddForeignKey
ALTER TABLE "suppliers"
ADD CONSTRAINT "suppliers_user_id_fkey"
FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
