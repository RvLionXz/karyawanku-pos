# Sitemap POS — Karyawanku

> Status: **v2 (POS)** — menggantikan micro-ERP v1.
> Fokus: jualan cepat, stok otomatis, multi-metode bayar, laporan.
> Legend: **Modul → Halaman → Fitur**.

## Keputusan produk

- **POS biasa**, bukan ERP. Aplikasi untuk warung/UMKM F&B.
- **Satu bisnis per akun pemilik** (single account). Staf/role bertingkat tidak ada di MVP.
- Uang **integer rupiah**, satu mata uang.
- **Stok integer** per produk + `min_stock` (batas stok menipis). Jual **ditolak** bila stok kurang.
- **Kategori produk**: ada (CRUD ringkas + filter).
- **Diskon**: manual per transaksi (persen atau nominal). Tanpa modul promo/kode promo.
- **Pajak/service**: tidak ada.
- **Pembayaran**: tunai, QRIS, e-wallet, transfer bank, kartu debit/kredit. Dicatat sebagai metode; **tanpa gateway** (tandai lunas manual).
- **Struk**: tampilan struk, cetak, dan kirim digital (integrasi WA/email menyusul).
- Offline: ditunda.

## Akses

Single owner. Semua halaman hanya untuk pemilik yang login. Isolasi data per `business_id`/`owner_id` lewat RLS.

## 1. Auth

- `/masuk` — login email/password.
- `/daftar` — daftar warung (owner): nama warung, email, password.
- `/lupa-sandi`, `/atur-sandi` — reset & set password.

## 2. Produk & Stok

- `/produk` — daftar produk: cari, filter kategori, badge stok menipis, tombol **Tambah**, **Kelola kategori**.
- `/produk/baru`, `/produk/[id]` — form produk: nama, kategori, harga jual, stok, stok minimum, SKU/barcode (opsional), foto (opsional), aktif/nonaktif.
- Stok masuk & penyesuaian — menambah/mengoreksi stok + catatan.
- Riwayat stok — daftar pergerakan (masuk/keluar/penjualan/penyesuaian) per produk.
- Kategori — CRUD ringkas; hapus kategori → produk jadi tanpa kategori (`SET NULL`).
- Peringatan stok menipis tampil di daftar produk dan ringkasan kasir.

## 3. Kasir

- `/kasir` — layar transaksi: grid produk aktif (cari + kategori), keranjang (qty, catatan item), **diskon manual** (persen/nominal), total, pilih metode bayar, bayar.
- Tunai: uang diterima + kembalian; tombol cepat (uang pas/50rb/100rb); bayar disabled bila uang < total.
- QRIS/e-wallet/transfer/kartu: tampilkan instruksi + **tandai lunas** (konfirmasi manual).
- Struk setelah bayar: nomor, item, diskon, total, metode, waktu; aksi **Cetak** / **Kirim digital** / **Transaksi baru**.
- **Batalkan transaksi (void)**: owner, kembalikan stok, tandai `void`, keluarkan dari laporan.

## 4. Laporan

- `/laporan` — rekap **omzet harian/bulanan** (toggle), **produk terlaris** (qty & omzet), **ringkasan per metode bayar**, dan **riwayat transaksi** (filter tanggal/metode/status).
- `/laporan/[orderId]` — detail transaksi/struk, **cetak ulang**.
- Omzet dihitung dari transaksi **non-void**.

## 5. Pengaturan

- `/pengaturan` — profil warung (nama, alamat, telepon), info struk (footer), metode pembayaran aktif.

## Entity (draft)

- `businesses(id, name, address, phone, receipt_footer, owner_id, created_at)`
- `categories(id, business_id, name, sort_order)`
- `products(id, business_id, category_id, name, sku, price, stock, min_stock, is_active, image_url, created_at, updated_at)`
- `stock_movements(id, business_id, product_id, type, qty, note, order_id, created_at)` — `type ∈ {in, sale, adjust, void}`
- `orders(id, business_id, code, status, subtotal, discount_type, discount_value, discount_total, total, payment_method, paid_amount, change_amount, note, created_at)` — `status ∈ {paid, void}`, `payment_method ∈ {cash, qris, ewallet, transfer, card}`
- `order_items(id, order_id, product_id, name_snapshot, price_snapshot, qty, subtotal)`

## Aturan teknis

- Checkout via **RPC atomik & idempoten**: server hitung ulang harga/diskon/total, **validasi stok** (tolak bila kurang), kurangi stok, catat `stock_movements(type=sale)`. Client tidak mengirim nominal final.
- Void via RPC: `WHERE status='paid'`, kembalikan stok (`stock_movements(type=void)`), set `status='void'`.
- Stok masuk/penyesuaian via RPC/insert tervalidasi, catat `stock_movements`.
- RLS per pemilik `business_id` (satu akun). Tanpa multi-role.
- Uang integer rupiah (format tabular). Tanggal pakai zona waktu perangkat/bisnis sederhana.
- Tanpa dependency baru (Context + hook standar).

## Dihapus dari v1 (ERP)

Staf & role (5 role) + undangan email · HPP & margin · Buku Kas/akuntansi (saldo awal, jurnal kas, rekening) · Dapur/KDS & status pesanan berantai · Marketing & promo display-only · Dashboard KPI ERP · Agen AI.

## Fase

| Fase | Isi | Gate |
|---|---|---|
| P0 | Auth + Produk/Kategori + Stok (masuk/riwayat) | login, CRUD produk, isolasi data |
| P1 | Kasir (tunai/QRIS) + stok otomatis + diskon manual + struk | transaksi mengurangi stok, tolak stok kurang |
| P2 | Metode bayar lengkap + void + laporan (rekap, terlaris, riwayat, cetak ulang) | angka laporan cocok transaksi |

## Ditunda

Multi-user/staf, integrasi payment gateway, kirim struk WA/email otomatis, pajak/service, offline mode, laporan rentang kustom lanjutan.
