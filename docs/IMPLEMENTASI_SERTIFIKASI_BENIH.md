# Implementasi Informasi Sertifikasi Benih — BeliBiji PPL 2

Tanggal pengerjaan: 19 Oktober 2026.

## 1. Tujuan dan cakupan

Fitur ini menambahkan informasi sertifikat pada **produk yang diajukan supplier**, pemeriksaan dokumen oleh admin BeliBiji, serta penampilan informasi tersebut pada marketplace. Sertifikat melekat pada produk/lot benih, bukan pada akun supplier secara keseluruhan. Verifikasi akun supplier yang sudah ada tetap menjadi syarat untuk mengajukan produk.

BeliBiji tidak menerbitkan sertifikat, mengurus sertifikasi resmi, ataupun menghubungkan sistem dengan BPSB. Label **Dokumen diperiksa** berarti admin BeliBiji telah memeriksa dokumen yang dicantumkan supplier. Label tersebut bukan bukti verifikasi langsung oleh lembaga penerbit.

## 2. Fitur yang ditambahkan

### Supplier

Pada `/supplier/supply-data`, formulir pengajuan produk memiliki bagian **Informasi Sertifikasi Benih**:

| Isian | Ketentuan |
| --- | --- |
| Kepemilikan sertifikat | Memiliki sertifikat atau belum memiliki/belum dicantumkan |
| Nomor sertifikat | Wajib jika memiliki; maksimal 120 karakter |
| Lembaga penerbit | Wajib jika memiliki; maksimal 200 karakter |
| Tanggal terbit | Wajib; tanggal valid dan tidak boleh di masa depan |
| Berlaku sampai | Opsional; tidak boleh sebelum tanggal terbit |
| Nomor lot/kelompok benih | Opsional; maksimal 120 karakter |
| Dokumen sertifikat | Wajib saat pertama mencantumkan sertifikat; PDF, JPG, atau PNG maksimal 5 MB |

Jika memilih belum memiliki sertifikat, nomor dan dokumen tidak diwajibkan. Setelah mengirim pengajuan, supplier dapat melihat **Pengajuan Produk Saya** pada halaman yang sama, membaca catatan admin, mengunduh dokumennya sendiri, dan mengirim perbaikan. Perbaikan metadata dapat memakai berkas lama; unggah berkas baru hanya jika perlu menggantinya.

### Admin

Daftar `/admin/products` menampilkan penanda sertifikasi. Buka tombol **Detail, Sertifikasi & Ulasan** untuk menuju `/admin/products/[productId]`. Bagian **Pemeriksaan Dokumen Sertifikat** menyediakan informasi sertifikat, unduhan berkas, pilihan hasil pemeriksaan, dan catatan untuk supplier.

Catatan wajib diisi jika admin memilih **Perlu perbaikan**. Admin tidak dapat menyetujui sertifikat yang masa berlakunya sudah berakhir. Pemeriksaan dokumen dan status penjualan produk dikelola secara terpisah: setelah dokumen diperiksa, admin mengatur status produk menjadi `ready` melalui modal edit produk.

### Marketplace

Kartu produk menampilkan penanda singkat. Halaman detail menampilkan nomor sertifikat, lembaga penerbit, tanggal terbit, masa berlaku bila tersedia, nomor lot, tanggal pemeriksaan, dan statusnya. Produk tanpa sertifikat tetap didukung dan diberi keterangan **Sertifikat belum dicantumkan**.

Metadata sertifikasi juga dibawa pada respons rekomendasi dan produk populer. Halaman utama, pencarian, dan marketplace menampilkan daftar produk berstatus `ready` atau `out_of_stock`. Produk yang kembali ke tahap pengajuan disaring dari daftar tersebut. Produk populer diperiksa terhadap status produk terkini meskipun materialized view statistik belum diperbarui.

Tampilan memakai komponen React/Next.js, kelas Tailwind, warna hijau, panel membulat, serta dukungan mode gelap yang mengikuti tampilan proyek. Tidak ada pustaka UI baru.

## 3. Alur status dan aturan perubahan

| Status data | Label antarmuka | Pemicu |
| --- | --- | --- |
| Tidak ada record sertifikasi | Sertifikat belum dicantumkan | Supplier memilih belum memiliki/belum mencantumkan |
| `pending` | Menunggu pemeriksaan | Pengajuan baru atau perubahan sertifikasi/identitas produk |
| `reviewed` | Dokumen diperiksa | Admin menyelesaikan pemeriksaan |
| `needs_revision` | Perlu perbaikan | Admin meminta koreksi dengan catatan |

Jika tanggal masa berlaku sudah lewat, penanda menampilkan **Masa berlaku berakhir**. Tanggal masa berlaku dianggap masih berlaku sampai tanggal tersebut, menggunakan pembandingan tanggal UTC yang konsisten antara frontend dan backend.

1. Supplier mengirim produk dan sertifikat → produk `requested`, dokumen `pending`.
2. Admin meminta perbaikan → dokumen `needs_revision`; jika produk sedang tayang, status produk kembali menjadi `requested`.
3. Supplier mengoreksi informasi atau mengganti dokumen → dokumen `pending`, catatan dan hasil pemeriksaan lama dikosongkan.
4. Admin memeriksa versi terbaru → dokumen `reviewed`.
5. Admin mengatur produk menjadi `ready` → produk dapat ditampilkan di marketplace.

Perubahan nama produk, kategori, atau varietas melalui endpoint pengajuan juga mereset pemeriksaan. Perubahan harga dan stok saja tidak mereset pemeriksaan. Menghapus sertifikat dari produk yang sedang tayang mengembalikan produk ke tahap pengajuan; admin dapat menayangkannya kembali sebagai produk tanpa sertifikat.

Backend menolak publikasi produk bersertifikat sebelum dokumen diperiksa atau jika sertifikat kedaluwarsa. Produk tanpa sertifikat tetap mengikuti alur persetujuan produk yang sudah ada.

Pembaruan sertifikat, pemeriksaan, dan publikasi mengunci baris produk dalam transaksi. Admin mengirim nomor `revision`; pemeriksaan terhadap versi lama ditolak dengan HTTP 409 agar tidak menimpa perbaikan terbaru.

## 4. Database dan penyimpanan berkas

Model baru `ProductCertification` memiliki relasi satu-ke-satu opsional dengan `Product`, menggunakan tabel `product_certifications`. Data mencakup metadata, isi berkas (`BYTEA`), jenis/nama berkas, status pemeriksaan, catatan, waktu/pemeriksa terakhir, serta nomor revisi. Penghapusan produk menghapus sertifikatnya melalui foreign key `ON DELETE CASCADE`. Produk lama tidak diubah dan tetap memiliki `certification: null`.

Untuk skala prototipe, berkas disimpan di tabel terpisah agar tidak memerlukan konfigurasi bucket baru dan agar perubahan produk/sertifikat dapat disimpan secara transaksional. Query daftar dan detail publik memilih metadata saja; isi berkas tidak ikut dimuat. Jika volume dokumen meningkat, penyimpanan dapat dipindahkan ke private object storage dengan endpoint akses yang sama.

Validasi unggahan memeriksa MIME, signature awal berkas, ukuran, dan metadata. Pemeriksaan ini bukan pemindaian malware atau pemeriksaan keaslian dokumen. Unduhan hanya tersedia untuk admin serta supplier pemilik produk melalui autentikasi JWT. Respons unduhan menggunakan `attachment`, `nosniff`, dan `Cache-Control: private, no-store`.

Migrasi mengaktifkan Row Level Security tanpa policy publik pada tabel sertifikat, sehingga tabel ini tidak terbuka melalui Supabase Data API. Koneksi Prisma backend harus menggunakan pemilik tabel atau role server yang memang memiliki hak yang sesuai; jangan memakai role `anon`/`authenticated` untuk koneksi database backend. Akses API publik BeliBiji hanya mengembalikan metadata yang dipilih controller.

## 5. Endpoint

Semua path berikut relatif terhadap `/api/v1`. Endpoint supplier mensyaratkan JWT pemilik supplier atau admin. Penulisan data supplier mensyaratkan akun supplier terverifikasi.

| Metode dan endpoint | Fungsi |
| --- | --- |
| `POST /supply/suppliers/:supplierId/products` | Pengajuan produk, menerima multipart beserta sertifikat; JSON lama tetap didukung untuk produk tanpa sertifikat |
| `GET /supply/suppliers/:supplierId/products` | Daftar pengajuan sendiri beserta status, nama berkas, catatan, dan revisi |
| `PATCH /supply/suppliers/:supplierId/products/:productId` | Perubahan produk atau sertifikat; multipart untuk mengganti berkas |
| `GET /supply/suppliers/:supplierId/products/:productId/certification/document` | Unduhan dokumen oleh supplier pemilik/admin |
| `GET /product/:productId/certification` | Metadata pemeriksaan khusus admin |
| `PATCH /product/:productId/certification/review` | Admin menyimpan hasil pemeriksaan dan catatan |
| `GET /product/:productId/certification/document` | Unduhan dokumen khusus admin |

Field multipart sertifikat: `hasCertificate`, `certificateNumber`, `certificateIssuer`, `certificateIssuedAt`, `certificateExpiresAt`, `certificateLotNumber`, dan `certificateFile`. Gunakan tanggal `YYYY-MM-DD`. `hasCertificate` menerima boolean JSON atau string `true`/`false` pada multipart. Saat `hasCertificate=true`, kirim metadata wajib secara lengkap. Untuk mempertahankan berkas lama pada PATCH, jangan kirim field file kosong. Menghilangkan seluruh field sertifikasi pada PATCH mempertahankan data sertifikat yang ada; `hasCertificate=false` menghapusnya.

Contoh body pemeriksaan admin:

```json
{
  "status": "needs_revision",
  "reviewNotes": "Nomor pada formulir belum sesuai dengan dokumen.",
  "revision": 1
}
```

`revision` diambil dari GET metadata admin terbaru. Gunakan `reviewed` untuk hasil selesai diperiksa. Catatan maksimal 2.000 karakter. Respons kesalahan utama: 400 untuk data tidak valid, 401 tanpa autentikasi, 403 tanpa hak akses, 404 untuk data tidak ditemukan, 409 untuk versi lama, dan 413 untuk berkas melebihi 5 MB.

## 6. Mengaktifkan perubahan pada lingkungan proyek

Migrasi disediakan pada `belibiji-api/prisma/migrations/20261019090000_add_product_certification/migration.sql`. **Migrasi belum diterapkan pada database proyek yang tersimpan di `.env`**. Pengembangan menggunakan database uji terpisah.

Jalankan dari direktori `belibiji-api` dengan konfigurasi database lingkungan tujuan yang benar:

```powershell
npx prisma migrate status
npx prisma migrate deploy
npx prisma generate
npm run dev
```

`migrate deploy` menerapkan seluruh migrasi yang masih tertunda. Periksa hasil `migrate status` terlebih dahulu, terutama jika database sebelumnya dibuat melalui `db push` dan riwayat migrasinya belum diselaraskan. Jangan menggunakan `migrate reset` pada database proyek yang berisi data. Migrasi tabel sertifikat bersifat menambah struktur; tidak menghapus produk lama.

Pada frontend, pastikan `NEXT_PUBLIC_API_BASE_URL` dan `NEXT_PUBLIC_API_URL` menunjuk backend yang sama, lalu jalankan `npm run dev` dari `belibiji-app`. Kedua variabel memang digunakan pada bagian berbeda di kode proyek yang sudah ada. Untuk build produksi, jalankan ulang build frontend setelah mengganti variabel tersebut. Tidak ada variabel khusus sertifikasi atau bucket sertifikat yang perlu dibuat.

## 7. Pengujian dan panduan demo

Pengujian validasi tanpa koneksi database:

```powershell
# Dari belibiji-api
node tests/certification-validation.node.mjs
```

Hasil: **11 pengujian lolos**, mencakup pilihan kepemilikan, field wajib, batas panjang, tanggal, MIME/signature, batas 5 MB, metadata tanpa unggah ulang, sanitasi nama berkas, masa berlaku, dan aturan publikasi.

Tersedia pula 14 skenario integrasi pada `tests/certification.test.js`, menggunakan router Express, autentikasi, Prisma, dan database nyata. Untuk menjalankannya, siapkan database PostgreSQL **lokal khusus pengujian** dengan skema proyek, materialized view `popular_products`, dan migrasi terbaru, lalu:

```powershell
# Contoh; sesuaikan kredensial dan port database uji lokal.
$env:CERT_TEST_DATABASE_URL='postgresql://USER:PASSWORD@127.0.0.1:5432/belibiji_cert_test'
npx vitest run tests/certification.test.js
Remove-Item Env:CERT_TEST_DATABASE_URL
```

Suite sengaja dilewati tanpa variabel tersebut dan menolak host nonlokal atau nama database tanpa `test`. Fixture dibuat dan dibersihkan oleh suite; jangan mengarahkan pengujian ke database kerja bersama.

Status verifikasi pada pengerjaan ini:

- Pemeriksaan tipe TypeScript frontend: lolos.
- ESLint pada enam file komponen/helper sertifikasi baru: lolos.
- Validasi skema Prisma dan generate client: lolos.
- Pemeriksaan sintaks backend dan `git diff --check`: lolos.
- Integrasi API pada PostgreSQL 18 lokal terpisah: **14 dari 14 skenario lolos**. Meliputi produk tanpa sertifikat, metadata/unggahan tidak valid, penyimpanan berkas, pembatasan akses, perbaikan, penolakan revisi lama, persetujuan/publikasi, penggantian sertifikat, kedaluwarsa, dan penghapusan dokumen.
- Respons produk populer dan rekomendasi membawa metadata sertifikasi. Pengujian memastikan produk yang dikembalikan ke pengajuan hilang dari keduanya, termasuk saat materialized view masih menyimpan keadaan lama.
- Skema dasar, tabel sertifikat, dan RLS telah diterapkan pada database uji. Pemeriksaan memakai role nonpemilik dengan izin SELECT memastikan RLS tetap menutup akses ke isi tabel; koneksi backend pemilik tabel tetap dapat membaca data.
- Uji browser Edge dengan akun dan API lokal: alur pengajuan → catatan perbaikan → koreksi tanpa unggah ulang → unduhan admin → persetujuan → publikasi melalui modal → detail dan kartu marketplace **lolos**.
- Tampilan formulir supplier, panel admin, dan detail sertifikat diperiksa melalui tangkapan layar. Panel detail pada lebar layar 390 piksel juga diperiksa dan tetap berada dalam batas layar. Pembeli tidak memperoleh tombol unduh dokumen.

Pengujian memakai database dan akun uji terpisah. Tidak ada dokumen atau data contoh yang dimasukkan ke database proyek. Pengujian ini berfokus pada sertifikasi; bukan pengujian ulang menyeluruh untuk pembayaran, edukasi, atau model Random Forest.

Langkah demo/pemeriksaan manual setelah migrasi:

1. Login sebagai supplier terverifikasi; ajukan produk tanpa sertifikat. Formulir tidak meminta nomor/dokumen dan daftar pengajuan menampilkan status tanpa sertifikat.
2. Ajukan produk lain dengan nomor contoh `DEMO-001`, penerbit sesuai dokumen contoh, tanggal terbit, serta PDF/JPG/PNG. Gunakan dokumen bertanda contoh untuk demonstrasi.
3. Coba file yang tidak didukung atau lebih dari 5 MB; pastikan pengajuan ditolak dengan pesan validasi.
4. Login admin; atur nama/kategori produk terlebih dahulu, lalu buka pemeriksaan dokumen, unduh berkas, pilih **Perlu perbaikan**, dan isi catatan.
5. Login supplier; baca catatan, perbaiki nomor, dan kirim tanpa mengunggah ulang. Status harus kembali **Menunggu pemeriksaan**.
6. Login admin; muat ulang dokumen, periksa nomor terbaru, pilih **Dokumen diperiksa**, lalu simpan. Pada daftar produk, atur harga, stok, dan status `ready` tanpa mengubah identitas produk lagi.
7. Buka marketplace sebagai pembeli; periksa penanda di kartu serta nomor/penerbit/tanggal di detail. Tidak ada tombol unduh dokumen untuk pembeli.
8. Ganti dokumen dari akun supplier. Produk harus kembali ke pengajuan dan hilang dari daftar produk yang tayang; admin perlu memeriksa ulang.
9. Coba akun supplier lain dan pengguna tanpa login untuk mengakses dokumen/pengajuan; akses harus ditolak.

## 8. Berkas implementasi utama

- Database: `belibiji-api/prisma/schema.prisma` dan direktori migrasi sertifikasi.
- Backend: `src/services/certificationService.js`, `src/middleware/certification.middleware.js`, `src/controllers/certification.controller.js`, serta integrasi controller/rute produk, supply, dan rekomendasi.
- Frontend: `lib/certification.ts`, `CertificationFields.tsx`, `CertificationBadge.tsx`, `CertificationDetails.tsx`, `SupplierCertificationList.tsx`, `CertificationReview.tsx`, serta integrasi halaman supplier/admin/marketplace dan kartu produk.
- Pengujian: `belibiji-api/tests/certification-validation.node.mjs` dan `belibiji-api/tests/certification.test.js`.

## 9. Batasan prototipe

Satu produk menyimpan satu dokumen sertifikat aktif. Riwayat lengkap revisi/keputusan belum disimpan; sistem menyimpan keadaan dan pemeriksaan terakhir. Sertifikat tidak diverifikasi otomatis ke lembaga penerbit. Tidak ada pemindaian malware, pengingat kedaluwarsa, atau pekerjaan latar belakang yang otomatis menutup produk saat sertifikat kedaluwarsa; penanda kedaluwarsa tampil dan publikasi baru ditolak.

Penyaringan produk yang kembali ke pengajuan diterapkan pada daftar storefront. Endpoint detail produk yang sudah ada masih dapat dibuka dengan ID; pembatasan seluruh akses produk yang belum tayang dan alur checkout berada di luar penambahan sertifikasi ini. Dokumen dan catatan internal tetap dibatasi oleh backend. Fitur rekomendasi Random Forest dan edukasi menggunakan alur yang sudah ada; perubahan rekomendasi hanya menambahkan metadata sertifikasi pada produk respons.
