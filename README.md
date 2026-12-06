# BeliBiji

BeliBiji adalah platform jual beli benih pertanian dan donasi konservasi. Petani dapat mengajukan suplai benih, admin meninjau pengajuan serta sertifikasi, dan pembeli dapat berbelanja dari katalog. Platform ini juga dilengkapi materi edukasi, rekomendasi benih berbasis kondisi lahan, serta analisis sentimen ulasan.

## Arsitektur Layanan

| Folder | Layanan | Port Lokal |
| --- | --- | --- |
| `belibiji-app/` | Next.js (Antarmuka Customer, Petani, dan Admin) | `3000` |
| `belibiji-api/` | Express + Prisma (REST API, Autentikasi JWT, PostgreSQL) | `5000` |
| `ai-fastapi/` | FastAPI (Rekomendasi Agronomis & Analisis Sentimen) | `8001` |

---

## 1. Prasyarat

- **Node.js 24 LTS** (dengan `npm`)
- **Python 3.11** atau **3.12** (untuk layanan `ai-fastapi`)
- **Database Supabase Dev / PostgreSQL 16** (dengan role `anon` dan `authenticated`)

---

## 2. Konfigurasi Environment

Salin file `.env.example` pada masing-masing folder layanan menjadi file konfigurasi lokal (pastikan tidak ikut di-commit ke Git):

- `belibiji-api/.env.example` → `belibiji-api/.env`
- `belibiji-app/.env.example` → `belibiji-app/.env.local`
- `ai-fastapi/.env.example` → `ai-fastapi/.env`

**Hal penting yang perlu diisi:**
- **Backend (`belibiji-api/.env`):** Isi `DATABASE_URL` dan `DIRECT_URL` ke database dev, `JWT_SECRET`, serta `SUPABASE_URL` dan `SUPABASE_ANON_KEY`. Untuk demo pembayaran/unggah, lengkapi key Midtrans Sandbox (`MIDTRANS_IS_PRODUCTION=false`) dan pastikan bucket Storage (`gambar_product`, `gambar_donation`, `user_picture`) tersedia.
- **Frontend (`belibiji-app/.env.local`):** Arahkan variabel URL API ke `http://localhost:5000` (tanpa `/api/v1`) dan isi `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` jika menguji pembayaran.
- **FastAPI (`ai-fastapi/.env`):** Secara default berjalan di `http://127.0.0.1:8001` dan membaca model dari `ai-fastapi/models/`.

---

## 3. Instalasi & Setup Database

### Backend (`belibiji-api`)
```bash
cd belibiji-api
npm install
npx prisma generate
npx prisma migrate deploy
```

### Frontend (`belibiji-app`)
```bash
cd belibiji-app
npm install
```

### Layanan AI (`ai-fastapi`)
```bash
cd ai-fastapi
python -m venv .venv
```
Aktifkan virtual environment lalu instal dependensi:
- **Windows (PowerShell):**
  ```powershell
  .\.venv\Scripts\Activate.ps1
  pip install -r requirements.txt
  ```
- **macOS / Linux:**
  ```bash
  source .venv/bin/activate
  pip install -r requirements.txt
  ```

### (Opsional) Isi Data Demo / Seed
> **Perhatian:** Jalankan langkah ini **hanya pada database dev/demo yang boleh di-reset**, karena skrip seed akan menghapus dan mengisi ulang data tabel aplikasi.

```bash
cd belibiji-api
npx prisma db seed
npm run seed:education
```

Setelah seed selesai, aktifkan verifikasi akun dummy melalui SQL Editor di database dev:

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

**Daftar Akun Dummy:**

| Role | Email | Password |
| --- | --- | --- |
| **ADMIN** | `admin@belibiji.id` | `Admin123` |
| **PETANI** (Terverifikasi) | `slamet@petani.id` | `Petani123` |
| **PETANI** (Menunggu Tinjauan) | `siti@petani.id` | `Petani123` |
| **CUSTOMER** | `dewi@contoh.id`, `rizky@contoh.id`, `sari@contoh.id`, `andi@contoh.id`, `nadia@contoh.id`, `bagus@contoh.id`, `citra@contoh.id`, `fajar@contoh.id` | `Password123` |

---

## 4. Menjalankan Aplikasi

Buka 3 terminal terpisah dari root repositori dan jalankan masing-masing layanan:

**Terminal 1 — AI FastAPI (Port 8001):**
```bash
cd ai-fastapi
uvicorn main:app --host 127.0.0.1 --port 8001
```
*(Pastikan virtual environment `.venv` sudah aktif).*

**Terminal 2 — Backend Express (Port 5000):**
```bash
cd belibiji-api
npm run dev
```

**Terminal 3 — Frontend Next.js (Port 3000):**
```bash
cd belibiji-app
npm run dev
```

**Verifikasi layanan aktif:**
- Frontend: `http://localhost:3000`
- Swagger API: `http://localhost:5000/api-docs/`
- Health Check AI: `http://127.0.0.1:8001/health`

---

## 5. Pengujian Otomatis (Automated Test)

### Backend API (Vitest + Supertest)
```bash
cd belibiji-api
npm test -- tests/new-features
```

### Browser / UI (Playwright)
> Hentikan dulu proses `npm run dev` pada `belibiji-app` sebelum menjalankan Playwright agar tidak berebut *lock* build Next.js.

```bash
cd belibiji-app
npm run test:e2e -- --config=playwright.new-features.config.ts
```