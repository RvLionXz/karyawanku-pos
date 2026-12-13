# Rancangan — Karyawanku POS

> Draft. Dokumen ini menetapkan **arah produk** dan tahapan.
> Daftar fitur & halaman wajib dibahas di langkah berikutnya, lalu `sitemap.md` / `pages.md` ditulis ulang.
> Dokumen ini menggantikan arah micro-ERP (v1).

## Perubahan arah

V1 mencoba menjadi micro-ERP F&B (7 modul: Auth & Tenant, Katalog & HPP, Order, Buku Kas, Dashboard, Marketing, AI). Terlalu overkill untuk kebutuhan sekarang. V2 disederhanakan menjadi **POS biasa**: jualan cepat, stok, pembayaran, laporan.

## Tujuan

Aplikasi POS untuk warung/UMKM F&B: mencatat penjualan dengan cepat, mengelola stok otomatis, menerima banyak metode pembayaran, dan menyajikan laporan penjualan/keuangan untuk evaluasi.

## Inti wajib (4 pilar)

### 1. Pencatatan transaksi cepat
- Input produk ke keranjang, atur jumlah.
- Hitung total otomatis.
- Terapkan diskon/promo.
- Cetak struk atau kirim struk digital.

### 2. Manajemen stok otomatis
- Stok berkurang otomatis saat barang terjual.
- Stok bertambah saat ada stok masuk.
- Peringatan stok menipis.
- Riwayat pergerakan stok.

### 3. Multi-metode pembayaran
- Tunai.
- QRIS.
- E-wallet.
- Transfer bank.
- Kartu debit/kredit.

### 4. Laporan penjualan & keuangan
- Rekap omzet harian/bulanan.
- Produk terlaris.
- Riwayat transaksi untuk evaluasi & audit.

## Di luar lingkup (dibuang dari v1)

- Staf & role bertingkat, undangan email, matriks akses per-role.
- HPP & margin.
- Buku kas/akuntansi (saldo awal, jurnal kas, rekening, rekap cash/QRIS terpisah).
- Dapur/KDS & status pesanan berantai (pending→proses→selesai).
- Marketing kampanye / promo display-only.
- Dashboard KPI ERP (saldo kas, margin warning, best seller kompleks).
- Agen AI.

## Keputusan kunci (dikonfirmasi Reval)

- **Satu bisnis per akun pemilik** (single account). Staf/multi-user menyusul bila perlu.
- Uang **integer rupiah**, satu mata uang.
- **Stok integer** per produk + batas minimum. Jual **ditolak** bila stok kurang.
- **Kategori produk**: ada.
- **Diskon**: manual per transaksi (persen/nominal). Tanpa modul/kode promo.
- **Pajak/service**: tidak ada.
- Pembayaran dicatat sebagai metode; **tanpa integrasi payment gateway** (tandai lunas manual).
- Struk: tampilan + **cetak** dan **kirim digital** (integrasi menyusul).
- Offline mode: ditunda.

## Tahapan

1. **Pemetaan ulang** — daftar fitur & halaman wajib (langkah berikutnya) → tulis ulang `sitemap.md` + `pages.md`.
2. **Desain UI** — komponen dasar, lalu rancangan halaman.
3. **Pengembangan** — auth → produk & stok → kasir → laporan.
4. **Testing** — fungsi, alur, isolasi data.
5. **Deploy** — web (Vercel) + Supabase.

## Status

- Arah produk: **POS (v2)**, menggantikan micro-ERP v1.
- `docs/sitemap.md` (POS) dan `docs/pages.md` (POS): **sudah ditulis** — menunggu review Reval.
- FigCraft: menunggu desain baru; frame modul ERP lama akan dipangkas setelah desain POS disetujui.

## Aturan

- Tiap tahap: rencana → konfirmasi → eksekusi → verifikasi → simpan memori.
- Detail tiap tahap dibahas saat tahap itu dimulai.
- Commit/push hanya atas izin.
