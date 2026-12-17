# Panduan Pembagian Commit GitHub (Sesuai WBS Proposal)

Gunakan panduan ini agar riwayat *commit* GitHub mencerminkan pembagian kerja resmi pada Tabel 2.5 proposal.

## Urutan Commit Bryan Terence (42430044)
Pastikan git config sudah disetel ke akun GitHub Bryan sebelum commit:
~~~bash
git config user.name "Bryan Terence"
git config user.email "email-bryan@example.com"
~~~

1. **WP 3.2.1 - 3.2.3 (Database 3NF & Arsitektur)**
   ~~~bash
   git add database/schema_3nf.sql backend/package.json backend/server.js backend/config/db.js
   git commit -m "feat(db): [3.2.1-4.1.1] perancangan skema 3NF, arsitektur klien-server, dan setup backend"
   ~~~
2. **WP 4.1.2 (Login & Hash Kata Sandi)**
   ~~~bash
   git add backend/middleware/auth.middleware.js backend/services/auth/ frontend/login.html frontend/index.html
   git commit -m "feat(auth): [4.1.2] implementasi login dengan bcrypt password hashing dan JWT"
   ~~~
3. **WP 4.1.5 & 4.2.2 (Transaksi Unik & Potong Stok Atomik)**
   ~~~bash
   git add backend/services/transactions/
   git commit -m "feat(trx): [4.1.5, 4.2.2] simpan header-detail transaksi unik dan potong stok atomik"
   ~~~
4. **WP 5.2.1 (RBAC di UI dan Server)**
   ~~~bash
   git add backend/middleware/rbac.middleware.js frontend/js/auth-guard.js
   git commit -m "feat(rbac): [5.2.1] terapkan kontrol hak akses Admin dan Kasir di API dan UI"
   ~~~
5. **WP 5.1.1 & 5.1.3 (Agregasi Laporan & Laba Sederhana)**
   ~~~bash
   git add backend/services/reports/
   git commit -m "feat(report): [5.1.1, 5.1.3] agregasi penjualan periodik dan selisih penghasilan vs pengeluaran"
   ~~~
6. **WP 5.2.3, 6.1.1, 7.1.3 (Integrasi E2E, Test Case, Dokumentasi Teknis)**
   ~~~bash
   git add frontend/js/api.js docs/TEST_CASES.md docs/GIT_COMMIT_GUIDE.md README.md
   git commit -m "docs(qa): [5.2.3, 6.1.1, 7.1.3] integrasi API, matriks test case, dan dokumentasi teknis"
   ~~~

---

## Urutan Commit I Gede Nada Arsana (42430011)
Pastikan git config sudah disetel ke akun GitHub Nada sebelum commit:
~~~bash
git config user.name "I Gede Nada Arsana"
git config user.email "email-nada@example.com"
~~~

1. **WP 3.1.1 - 3.1.2 (Desain UI/UX Clean & Responsif)**
   ~~~bash
   git add frontend/css/style.css
   git commit -m "style(ui): [3.1.1-3.1.2] implementasi desain antarmuka clean responsif desktop dan tablet"
   ~~~
2. **WP 4.2.1 (CRUD Produk & Kategori)**
   ~~~bash
   git add backend/services/products/ frontend/produk.html frontend/js/produk.js
   git commit -m "feat(product): [4.2.1] modul CRUD produk dan kategori dengan validasi harga dan stok"
   ~~~
3. **WP 4.1.3 - 4.1.4 (UI Kasir, Hitung Total, Bayar & Kembalian)**
   ~~~bash
   git add frontend/kasir.html frontend/js/kasir.js
   git commit -m "feat(pos): [4.1.3-4.1.4] antarmuka kasir split-screen, kalkulasi kembalian, dan struk"
   ~~~
4. **WP 4.2.3 (Halaman Stok & Restock Admin)**
   ~~~bash
   git add backend/services/stock/ frontend/stok.html frontend/js/stok.js
   git commit -m "feat(stock): [4.2.3] halaman monitoring stok menipis, log mutasi, dan restock admin"
   ~~~
5. **WP 4.3.1 - 4.3.2 (Master Kategori & Pengeluaran Harian)**
   ~~~bash
   git add backend/services/expenses/ frontend/pengeluaran.html frontend/js/pengeluaran.js
   git commit -m "feat(expense): [4.3.1-4.3.2] master kategori pengeluaran dan pencatatan pengeluaran harian"
   ~~~
6. **WP 5.1.2, 5.2.2, 5.2.4, 7.2.1 (Laporan, Dashboard, Backup DB, Data Uji UMKM)**
   ~~~bash
   git add frontend/dashboard.html frontend/js/dashboard.js frontend/laporan.html frontend/js/laporan.js backend/services/system/ database/seed-data.js
   git commit -m "feat(dashboard): [5.1.2, 5.2.2, 5.2.4, 7.2.1] dashboard hari ini, laporan, backup JSON, dan 22 data uji UMKM"
   ~~~
