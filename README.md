# BeliBiji

BeliBiji adalah platform jual beli benih dan donasi konservasi. Petani mengajukan suplai, admin meninjau pengajuan, dan pembeli dapat berbelanja dari katalog. Proyek juga menyediakan artikel edukasi, rekomendasi benih dan analisis sentimen ulasan.

| Folder | Layanan | Port lokal |
| --- | --- | --- |
| `belibiji-app/` | Next.js, antarmuka customer, petani dan admin | `3000` |
| `belibiji-api/` | Express, REST API dan autentikasi JWT. Prisma mengakses PostgreSQL. | `5000` |
| `ai-fastapi/` | FastAPI, inferensi rekomendasi agronomis dan sentimen | `8001` |

Frontend mengakses API Express. API memanggil FastAPI untuk inferensi, Supabase Storage untuk unggahan, dan Midtrans Sandbox untuk pembayaran uji.

## 1. Siapkan database dan environment

Gunakan **Node.js 24 LTS** dengan npm, **Python 3.11** untuk menyamai Dockerfile AI (3.12 juga kompatibel dengan paket yang dipakai), dan **PostgreSQL 16 atau PostgreSQL dari stack Supabase dev**. Untuk uji browser, siapkan Microsoft Edge atau instal Chromium Playwright.

Gunakan database **dev khusus tiap anggota**. Migrasi proyek mengacu pada role PostgreSQL `anon` dan `authenticated`, sehingga PostgreSQL polos tanpa role tersebut gagal saat migrasi. Pilihan lokal adalah [Supabase CLI dengan Docker](https://supabase.com/docs/guides/local-development/cli/getting-started). Jalankan `supabase init` sekali di direktori dev khusus yang terpisah dari repositori, lalu `supabase start`. Gunakan URL database langsung, URL API, dan kunci publik dev yang ditampilkan Supabase. Alternatifnya, gunakan proyek Supabase sandbox yang disiapkan tim khusus untuk data demo anggota tersebut.

Dari root repo, salin template untuk file lokal yang belum ada.

```powershell
if (!(Test-Path belibiji-api/.env)) { Copy-Item belibiji-api/.env.example belibiji-api/.env }
if (!(Test-Path belibiji-app/.env.local)) { Copy-Item belibiji-app/.env.example belibiji-app/.env.local }
if (!(Test-Path ai-fastapi/.env)) { Copy-Item ai-fastapi/.env.example ai-fastapi/.env }
```

- **Backend.** Isi `DATABASE_URL` untuk aplikasi dan seed, serta `DIRECT_URL` untuk migrasi. Keduanya harus menunjuk database dev yang sama. Hapus baris `DIRECT_URL` bila memakai koneksi langsung yang sama lewat `DATABASE_URL`. Isi `JWT_SECRET` dengan nilai acak lokal, `SUPABASE_URL` dengan URL API dev dan `SUPABASE_ANON_KEY` dengan kunci anon atau publishable dev. Variabel Supabase diperlukan ketika API mulai berjalan.
- **Frontend.** Isi kedua variabel URL API dengan `http://localhost:5000` tanpa akhiran `/api/v1`. Isi `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` dengan client key Sandbox bila menguji pembayaran. Simpan server key di backend.
- **FastAPI.** Layanan Python membaca model dari `ai-fastapi/models/` dan memakai port dari perintah Uvicorn. Template mendokumentasikan `AI_SERVICE_URL`, yang dibaca pada sisi Node.js. Atur URL tersebut di backend jika FastAPI berjalan di alamat lain.

Untuk demo unggah, siapkan bucket `gambar_product`, `gambar_donation` dan `user_picture` dengan [akses Storage dev yang sesuai](https://supabase.com/docs/guides/storage/security/access-control). Untuk demo checkout atau donasi, gunakan sepasang key Midtrans dari proyek Sandbox yang sama dan `MIDTRANS_IS_PRODUCTION=false`. Webhook dari server Midtrans membutuhkan URL backend yang dapat dijangkau Midtrans. Demo registrasi dan reset sandi membutuhkan konfigurasi SMTP. Bagikan konfigurasi dev lewat kanal privat tim. Semua file environment lokal tetap di luar Git.

## 2. Instal, migrasikan, dan isi data demo

Dari root repo, jalankan perintah berikut pada PowerShell. Pastikan konfigurasi database dev sudah terisi sebelum `npm ci`, karena hook instalasi backend menjalankan `prisma generate`.

```powershell
Push-Location belibiji-api
npm ci
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run seed:education
Pop-Location

Push-Location belibiji-app
npm ci
Pop-Location

Push-Location ai-fastapi
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Pop-Location
```

Periksa hasil tiap perintah sebelum melanjutkan. Seed utama di [`prisma/seed.js`](belibiji-api/prisma/seed.js) menghapus dan mengisi ulang tabel aplikasi, termasuk pengguna, pesanan dan donasi. Jalankan hanya pada database demo yang boleh diisi ulang. Seed itu menyiapkan 11 akun, supplier, varietas, gudang, produk, kampanye dan transaksi contoh. `npm run seed:education` mengisi kategori, artikel dan panduan edukasi.

Seed akun masih menggunakan nilai default `is_verified = false`. Setelah seed, jalankan SQL berikut melalui SQL Editor pada **database dev yang sama** untuk menyiapkan login akun demo. Ulangi setelah menjalankan seed utama kembali.

```sql
UPDATE public.users
SET is_verified = TRUE
WHERE is_verified = FALSE
  AND email IN (
    'admin@belibiji.id', 'slamet@petani.id', 'siti@petani.id',
    'dewi@contoh.id', 'rizky@contoh.id', 'sari@contoh.id', 'andi@contoh.id',
    'nadia@contoh.id', 'bagus@contoh.id', 'citra@contoh.id', 'fajar@contoh.id'
  );
```

| Role | Email dummy | Sandi dummy |
| --- | --- | --- |
| ADMIN | `admin@belibiji.id` | `Admin123` |
| PETANI, supplier terverifikasi | `slamet@petani.id` | `Petani123` |
| PETANI, supplier menunggu tinjauan | `siti@petani.id` | `Petani123` |
| CUSTOMER | `dewi@contoh.id`, `rizky@contoh.id`, `sari@contoh.id`, `andi@contoh.id`, `nadia@contoh.id`, `bagus@contoh.id`, `citra@contoh.id`, `fajar@contoh.id` | `Password123` |

Verifikasi email mengaktifkan login. Status verifikasi supplier menentukan alur portal petani. Pakai akun Slamet untuk demo alur supplier yang sudah disetujui.

## 3. Jalankan layanan

Jalankan tiap blok dari root repo di terminal terpisah. Pada macOS/Linux, buat virtual environment dengan `python3.11 -m venv .venv` dan ganti path Python Windows dengan `./.venv/bin/python`.

```powershell
cd ai-fastapi
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8001
```

```powershell
cd belibiji-api
npm run dev
```

```powershell
cd belibiji-app
npm run dev
```

Periksa [status AI](http://127.0.0.1:8001/health), [Swagger API](http://localhost:5000/api-docs/) dan [frontend](http://localhost:3000). Pastikan status AI `healthy`, katalog dan edukasi berisi data, serta login ADMIN, PETANI dan CUSTOMER berhasil. Uji unggah dan pembayaran Sandbox bila alur tersebut akan didemokan.

## 4. Jalankan automated test

Gunakan filter berikut untuk suite Vitest + Supertest yang memakai mock dan fixture, dengan database dan integrasi eksternal terisolasi.

```powershell
cd belibiji-api
npm test -- tests/new-features
```

Suite Playwright memakai fixture API dan menyalakan Next.js sendiri pada port `3114`. Hentikan proses `next dev` lain pada checkout yang sama agar keduanya tidak berebut lock build. Konfigurasi memakai Edge secara default.

```powershell
cd belibiji-app
npm run test:e2e -- --config=playwright.new-features.config.ts
```

Jika memakai Chromium, jalankan `npx playwright install chromium` dari `belibiji-app`, lalu atur `$env:E2E_BROWSER_CHANNEL = 'chromium'` sebelum perintah Playwright. Di macOS/Linux, set variabel dengan `export E2E_BROWSER_CHANNEL=chromium`.

Suite regresi mendokumentasikan temuan sebelumnya dan dapat dijalankan terpisah. Kegagalan assertion menunjukkan skenario yang masih perlu ditangani.

- Backend dari `belibiji-api` dengan `npm test -- tests/known-regressions`.
- Browser dari `belibiji-app` dengan `$env:RUN_KNOWN_REGRESSIONS = '1'`, lalu `npm run test:e2e -- --config=playwright.new-features.config.ts failures.regression.spec.js`. Hapus override di PowerShell dengan `Remove-Item Env:RUN_KNOWN_REGRESSIONS` setelah selesai.

## 5. Alur Git saat UAS

Lead menyiapkan dan mendorong tag `uas-baseline` dari commit final di `main` sebelum batas H-1. Saat check-in, ambil tag dari remote dan buat branch individu dari tag dengan NPM sendiri.

```powershell
git fetch origin --tags
git switch -c uas/140810230020 uas-baseline
```

Saat live coding, stage file tugas secara eksplisit, commit, dan push branch ujian **sebelum code freeze pada menit ke-35**. Nonaktifkan asisten AI dan ekstensi AI sebelum ujian.

```powershell
git status --short
git add -p
# Gunakan git add -- <path-file-baru> jika membuat file baru.
git diff --cached --name-only
git commit -m "UAS: selesaikan tugas live coding"
git push -u origin uas/140810230020
```
