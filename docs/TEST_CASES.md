# Matriks Pengujian Sistem (WP 6.1.1 - 6.1.3)

| ID | Kebutuhan | Skenario Uji | Ekspektasi | Status |
| :--- | :--- | :--- | :--- | :--- |
| TC-01 | REQ-F-01, NF-03 | Login akun Admin & Kasir | Token JWT valid; password tersimpan dalam format bcrypt hash | Siap Uji |
| TC-02 | REQ-F-01 | Kasir mengakses URL `/produk.html` atau API Admin | Ditolak dengan pesan `403 Forbidden` | Siap Uji |
| TC-03 | REQ-F-02 | Tambah/ubah produk harga negatif | Ditolak validasi (`harga/stok >= 0`) | Siap Uji |
| TC-04 | REQ-F-03, NF-02 | Cari produk di Kasir & hitung keranjang | Tampil instan (< 2 detik), subtotal & total akurat | Siap Uji |
| TC-05 | REQ-F-04 | Input bayar < total belanja | Transaksi ditolak dengan peringatan kurang bayar | Siap Uji |
| TC-06 | REQ-F-05, NF-04 | Checkout melebihi stok tersedia | Transaksi gagal total (rollback atomik), stok tidak berubah | Siap Uji |
| TC-07 | REQ-F-05, F-06 | Checkout normal 2 item | Invoice unik terbuat, stok otomatis berkurang tepat setelah simpan | Siap Uji |
| TC-08 | REQ-F-08 | Hapus kategori pengeluaran yang sudah dipakai | Ditolak server karena masih berelasi dengan pengeluaran | Siap Uji |
| TC-09 | REQ-F-07, F-09 | Filter laporan Harian/Mingguan/Bulanan | Total omzet, pengeluaran, dan selisih laba akurat | Siap Uji |
| TC-10 | WP 5.2.4 | Unduh backup JSON lalu restore | Data kembali utuh tanpa error | Siap Uji |
