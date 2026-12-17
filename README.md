# UMKM POS Platform (MVP Satu Outlet)

Proyek Manajemen Proyek Teknologi Informasi — Prodi Teknologi Informasi, Fakultas Teknik dan Informatika, Universitas Pendidikan Nasional (UNDIKNAS Denpasar).

## Tim Pengembang
- **I Gede Nada Arsana (42430011)** — Project Manager, System Analyst/UI-UX, Developer
- **Bryan Terence (42430044)** — Developer, QA / Dokumentasi

## Arsitektur Modular (Microservice-Style)
~~~text
umkm-pos-platform/
├── backend/
│   ├── config/          # Database engine & transaksi atomik
│   ├── middleware/      # Autentikasi JWT & Otorisasi RBAC (Admin/Kasir)
│   └── services/        # Layanan terpisah: auth, products, stock, transactions, expenses, reports, system
├── frontend/
│   ├── css/             # Clean UI responsif desktop & tablet
│   ├── js/              # Modul JS terpisah per halaman
│   └── *.html           # 7 halaman utama sesuai ruang lingkup proposal
├── database/            # Skema SQL 3NF & data uji 22 produk UMKM
└── docs/                # Panduan urutan commit GitHub & Matriks Test Case
~~~

## Cara Menjalankan di Lokal (VS Code)
1. Masuk ke folder backend:
   ~~~bash
   cd backend
   npm install
   npm start
   ~~~
2. Buka browser ke **http://localhost:3000**
3. Login menggunakan akun uji:
   - **Admin:** `admin` / `admin123`
   - **Kasir:** `kasir` / `kasir123`
