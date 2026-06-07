# BeliBiji

BeliBiji adalah platform web terintegrasi yang menggabungkan fungsi **e-commerce retail (B2C)** dengan **inisiatif konservasi sumber daya alam**. Platform ini mensimulasikan alur suplai gudang di mana Petani (Penyuplai) mengajukan hasil panen mereka ke gudang, Admin memvalidasinya untuk ditampilkan ke katalog publik, dan Pembeli dapat berbelanja sekaligus berdonasi untuk kampanye pelestarian flora dan fauna langka. BeliBiji juga dilengkapi sistem analisis sentimen berbasis Machine Learning untuk membantu Admin memahami kualitas produk secara otomatis melalui ulasan pengguna.

## Tim Pengembang

| NPM | Nama Anggota | Jabatan |
|---|---|---|
| 140810230020 | Alfarisy Nafaro Gymnastiar | Project-Manajaer & QA-Tester |
| 140810230004 | Francisco Gilbert Sondakh | Front-end |
| 140810230034 | Achmad Dzaki Azhari | Front-end |
| 140810230042 | Hamud Abdul Aziz | Back-end |
| 140810230071 | Dzikri Bassyril Mu'minin | Back-end |

## Latar Belakang

Petani lokal sering kesulitan menjangkau pasar luas karena rantai pasok tradisional yang dikuasai tengkulak. Di sisi lain, konsumen yang ingin membeli produk agrikultur berkualitas seperti benih dan bahan pangan lokal tidak memiliki platform terpercaya untuk menemukannya. Selain itu, banyak spesies flora dan fauna lokal yang terancam punah akibat minimnya perhatian dan pendanaan konservasi.

BeliBiji hadir untuk menjawab dua tantangan ini sekaligus: menghubungkan Petani lokal dengan konsumen melalui sistem gudang terpusat yang dikelola Admin, serta memfasilitasi kampanye crowdfunding untuk pelestarian keanekaragaman hayati Indonesia. Proyek ini merujuk pada **SDGs PBB Target 2.5** mengenai pelestarian keanekaragaman genetik benih, tanaman budidaya, dan hewan ternak.

## Tujuan Proyek

- Membangun platform B2C terpusat yang menghubungkan Petani (Penyuplai) dengan Pembeli melalui sistem validasi gudang.
- Menyediakan portal pengajuan suplai yang sederhana dan mudah digunakan oleh Petani.
- Memberikan kemudahan kepada Admin untuk memvalidasi produk dan mengelola stok katalog.
- Memfasilitasi crowdfunding untuk kampanye pelestarian flora dan fauna langka.
- Mengintegrasikan payment gateway (Midtrans Sandbox) untuk simulasi transaksi belanja dan donasi.
- Menerapkan sistem analisis sentimen berbasis Machine Learning untuk menganalisis ulasan produk secara otomatis.

## Fitur Utama

### Autentikasi & Role-Based Access Control (RBAC)
Sistem mendukung dua peran utama: **Admin**, **Customer/Pembeli**, dan **Supplier**. Setiap peran memiliki hak akses yang berbeda terhadap fitur-fitur sistem. Password dienkripsi menggunakan Bcrypt dan akses API dilindungi dengan JWT Token (kedaluwarsa 24 jam).

### Portal Suplai Petani
Petani dapat mengajukan produk hasil panennya melalui portal yang sederhana tanpa perlu membuat toko sendiri. Petani mengisi form data panen, mengunggah foto dan dokumen prasyarat dari kamera smartphone, lalu mengajukan untuk divalidasi Admin.

### Manajemen Gudang & Katalog (Admin)
Admin memiliki dashboard untuk meninjau dan memvalidasi pengajuan Petani (Approve/Reject). Produk yang disetujui otomatis ditambahkan ke katalog publik dan stok gudang diperbarui.

### Marketplace & Keranjang Belanja
Pengunjung publik dapat menjelajahi katalog produk agrikultur dan benih lokal tanpa perlu login. Pembeli yang sudah login dapat menambahkan produk ke keranjang dan melanjutkan ke proses checkout dengan pengisian alamat dan kalkulasi ongkos kirim.

### Modul Donasi & Crowdfunding Konservasi
Platform menampilkan kampanye pelestarian flora dan fauna langka beserta progress bar dana yang terkumpul. Pengguna dapat memilih kampanye dan memasukkan nominal donasi yang kemudian diteruskan ke payment gateway.

### Integrasi Payment Gateway (Midtrans Sandbox)
Proses pembayaran untuk belanja maupun donasi ditangani melalui integrasi API Midtrans dalam mode Sandbox (simulasi). Status transaksi diperbarui secara otomatis melalui mekanisme webhook tanpa memproses atau menyimpan kredensial perbankan asli.

### Sistem Analisis Sentimen Ulasan Produk
Fitur berbasis Machine Learning (Logistic Regression + TF-IDF) yang menganalisis sentimen ulasan produk secara otomatis menjadi tiga kategori: **positif**, **netral**, dan **negatif**. Admin dapat melihat sentimen per ulasan maupun ringkasan sentimen keseluruhan per produk untuk menilai kualitas secara cepat.

### Product Review
Pembeli yang sudah melakukan pembelian dapat memberikan ulasan terhadap produk yang dibeli, yang kemudian dianalisis secara otomatis oleh sistem sentimen.

### Alur Customer
1. Pengguna mengakses homepage dan menjelajahi katalog produk serta kampanye konservasi.
2. Pengguna melakukan registrasi akun baru atau login dengan akun yang sudah ada.
3. Setelah login, pengguna memilih antara **Belanja** atau **Donasi**.
4. Pada alur belanja: pengguna menambahkan produk ke keranjang, mengisi alamat pengiriman, menghitung ongkos kirim, lalu klik "Bayar Sekarang".
5. Pada alur donasi: pengguna memasukkan nominal donasi ke kampanye pilihan lalu melanjutkan ke pembayaran.
6. Pembayaran dilakukan melalui pop-up Midtrans dan status transaksi diperbarui otomatis via webhook.
7. Pengguna dapat memberikan ulasan untuk produk yang sudah dibeli dan mengelola data profil melalui halaman Profile.

### Alur Petani (Supplier)
1. Pengguna mengakses homepage dan menjelajahi katalog produk serta kampanye konservasi.
2. Pengguna melakukan registrasi akun baru atau login dengan akun yang sudah ada.
3. Petani mengakses Portal Suplai dan mengisi form data hasil panen.
4. Petani mengunggah foto dan dokumen prasyarat kelayakan produk.
5. Pengajuan tersimpan di database dengan status **Pending** dan menunggu validasi Admin.
6. Admin meninjau dokumen pengajuan dan membuat keputusan (Approve/Reject).
7. Jika disetujui, produk otomatis ditambahkan ke katalog publik dan stok gudang diperbarui.

## Halaman Aplikasi

| Halaman | Deskripsi |
|---|---|
| Homepage / Beranda | Menampilkan katalog produk, rekomendasi AI, dan informasi kampanye konservasi |
| Login | Halaman masuk pengguna dengan email dan password |
| Register | Halaman pembuatan akun baru dengan validasi lengkap |
| Marketplace | Daftar produk agrikultur dan benih lokal yang aktif dijual |
| Keranjang Belanja | Menampilkan daftar produk yang ditambahkan beserta subtotal harga |
| Checkout | Pengisian informasi pengiriman, metode kirim, dan ringkasan pesanan sebelum pembayaran |
| Donasi | Daftar kampanye crowdfunding konservasi flora dan fauna langka beserta progress dana |
| Portal Petani | Form pengajuan suplai hasil panen dan unggah dokumen prasyarat |
| Dashboard Admin | Validasi pengajuan petani, manajemen produk, stok, kampanye donasi, dan analisis sentimen |
| Profile | Halaman untuk melihat dan memperbarui data profil pengguna |

## Tech Stack

| Kategori | Teknologi |
|---|---|
| Frontend Framework | Next.js / React |
| Backend Framework | Node.js (Express) |
| Bahasa | TypeScript (Frontend), JavaScript (Backend) |
| Styling | Tailwind CSS |
| Database | PostgreSQL (via Supabase) |
| ORM | Prisma |
| Autentikasi | JWT (JSON Web Token) + Bcrypt |
| Payment Gateway | Midtrans (Sandbox Mode) |
| AI/ML | Logistic Regression + TF-IDF (Analisis Sentimen) |
| Storage | Supabase Storage |
| Testing | Playwright, Supertest + Vitest,  Swagger UI |

## Petunjuk Setup Environment

Untuk menyiapkan lingkungan kerja di lokal, ikuti langkah-langkah berikut:

### Prasyarat
- Node.js versi 18.x atau lebih baru
- npm (sudah termasuk dalam instalasi Node.js)
- Python 3.x (untuk layanan AI/ML)
- Akun Supabase untuk konfigurasi database dan storage
- Akun Midtrans (mode Sandbox) untuk konfigurasi payment gateway

### Langkah Instalasi

1. Clone repository:
   ```bash
   git clone <url-repository-belibiji>
   cd belibiji
   ```

2. **Setup Frontend (Next.js)**

   Masuk ke direktori frontend dan buat file `.env.local`:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:5000
   ```

   Install dependensi frontend:
   ```bash
   cd frontend
   npm install
   ```

3. **Setup Backend (Express.js)**

   Masuk ke direktori backend dan buat file `.env`:
   ```
   # Connect to Supabase via connection pooling
    # ISI YANG INI AJA, DIRECT URL GA USAHHHH
    DATABASE_URL=""
    
    # Direct connection to the database. Used for migrations
    DIRECT_URL=""
    
    # KUNCI RAHASIA JWT, BEBAS LAH SOK WE NAON WAE
    JWT_SECRET = ""
    # 1D AJA
    JWT_EXPIRES_IN = ""
    
    # Midtrans API KEY & Webhook Configuration
    MIDTRANS_IS_PRODUCTION=false
    MERCHANT_ID = ""
    MIDTRANS_CLIENT_KEY = ""
    MIDTRANS_SERVER_KEY = ""
    
    # Base URLs for Midtrans Webhook Callback
    # Production: https://yourdomain.com
    # Local: http://localhost:5000
    # Ngrok (development): https://xxxxx-ngrok-url.io
    BASE_URL=""
    BASE_URL_NGROK=""
    
    # Frontend URL for Midtrans Redirect after payment (untuk backend)
    # Production: https://yourdomain.com
    # Local: http://localhost:3000
    FRONTEND_URL=http://localhost:3000
    
    # SUPABASE IMAGE
    SUPABASE_URL=your_supabase_project_url
    SUPABASE_ANON_KEY=your_supabase_anon_key
    
    EMAIL_HOST=
    EMAIL_PORT=
    EMAIL_USER=
    EMAIL_PASS=
   ```

   Install dependensi backend:
   ```bash
   cd backend
   npm install
   ```

4. Generate Prisma client dan sinkronkan skema database:
   ```bash
   cd backend
   npx prisma generate
   npx prisma db push
   ```

## Cara Menjalankan Aplikasi

Setelah setup environment selesai, jalankan masing-masing service secara terpisah:

**Menjalankan Backend:**
```bash
cd backend
npm run dev
```
Backend akan berjalan di `http://localhost:5000`.

**Menjalankan Frontend:**
```bash
cd frontend
npm run dev
```
Buka browser dan akses `http://localhost:3000` untuk menggunakan aplikasi.

**Build untuk Production:**
```bash
# Frontend
cd frontend
npm run build
npm start

# Backend
cd backend
npm run build
npm start
```

### Cara Menjalankan Aplikasi

Setelah environment variables dan database sudah terkonfigurasi, jalankan server pengembangan:

