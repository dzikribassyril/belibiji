-- Cascade delete: order/donation/review ikut terhapus saat user dihapus (atomic delete)
ALTER TABLE "orders" DROP CONSTRAINT "orders_customer_id_fkey";
ALTER TABLE "orders" ADD CONSTRAINT "orders_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "donations" DROP CONSTRAINT "donations_user_id_fkey";
ALTER TABLE "donations" ADD CONSTRAINT "donations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- (Supaya deleteUserById transaksional memanggil deleteMany reviews/supplier dulu, ini tetap RESTRICT)
