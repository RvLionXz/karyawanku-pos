# Pemetaan Halaman (Pages) — Karyawanku POS

> Status: **v2 (POS)** — menggantikan pemetaan ERP v1.
> Sumber: `docs/sitemap.md` (POS). Semua halaman untuk **single owner**.
> Istilah UI: "produk" (bukan menu). Kode komponen menyusul saat desain.

## Sistem layout & breakpoint

| Tier | Lebar | Perilaku |
|---|---|---|
| Web | ≥1024 | Sidebar 240 + Topbar 64 + konten (pad 24–32) |
| Tablet | 768–1023 | Sidebar → rail ikon; konten penuh |
| Mobile | <768 | Topbar 56 + konten + BottomNav 56 (safe-area) |

**Aturan presentasi form:** desktop & ≤5 field → **modal**; mobile atau form panjang → **halaman penuh**. After simpan → kembali ke list.

**Aturan aksi "Tambah":** tombol di PageHeader (web & mobile). Tanpa FAB.

## Navigasi

**Peran Kasir = aksi utama aplikasi**, jadi ditonjolkan sebagai tombol, bukan item nav biasa.

### Web — sidebar (240)
- **Kasir**: **tombol utama (primary button)** di puncak sidebar — latar brand `#5830B8`, teks putih, ikon kasir, radius, selalu menonjol.
- Item nav biasa di bawahnya: **Produk · Stok · Laporan · Pengaturan**.
- Item aktif: latar `#EDE8FB` + teks/ikon `#5830B8`.
- Footer sidebar: profil akun (avatar, nama, "Pemilik") + **Keluar**.

### Mobile — bottom nav (56)
- 5 slot: **Produk · Stok · Kasir · Laporan · Akun**.
- **Kasir** di tengah sebagai **tombol terangkat/menonjol** (filled brand, sedikit lebih besar) — aksi utama selalu terlihat.
- **Akun** membuka Pengaturan + Keluar.

Home setelah login: `/kasir`.

## 1. Auth (L1)

### `/masuk`
- Form email + password (show/hide), tombol masuk, tautan lupa sandi, tautan daftar.
- State: loading, error kredensial vs jaringan.

### `/daftar` — owner
- Form: nama warung, email, password. Sukses → masuk → `/kasir`.

### `/lupa-sandi`, `/atur-sandi`
- Kirim tautan reset / set password baru (min 8), konfirmasi. Sukses → login.

## 2. Produk & Stok (L2/L3)

### `/produk` — daftar
- PageHeader: jumlah produk + tombol **Tambah** + **Kelola kategori**.
- Toolbar: cari, chips kategori.
- Daftar produk: nama, kategori, harga, **stok** (badge "menipis" bila ≤ min), status aktif.
- Aksi per baris: Edit, **Stok masuk/Penyesuaian**, **Riwayat stok**, Aktif/Nonaktif (konfirmasi).
- State: empty (CTA tambah), no-result, loading, error.

### `/produk/baru`, `/produk/[id]`
- Field: nama*, kategori (select + kelola), harga jual*, stok awal*, stok minimum, SKU/barcode (opsional), foto (opsional), aktif.
- **Stok saat edit tidak diubah di sini** — lewat Stok masuk/Penyesuaian agar punya riwayat.
- Validasi: nama wajib, harga > 0, stok ≥ 0, min ≥ 0. Simpan → list.

### Stok masuk / penyesuaian
- Modal (web) / halaman (mobile): tipe **Stok masuk** atau **Penyesuaian**, jumlah, catatan, tanggal.
- Menulis `stock_movements`.

### Riwayat stok
- Daftar pergerakan per produk: tipe (masuk/penjualan/penyesuaian/void), jumlah (+/−), catatan, waktu.
- State: empty, loading.

### Kelola kategori
- Modal (web) / sheet (mobile): list kategori, tambah, ubah nama, hapus (→ produk tanpa kategori, konfirmasi).

## 3. Kasir (L5)

### `/kasir` — transaksi
- **Web**: grid produk (kiri) + panel keranjang sticky 380 (kanan). **Tablet**: grid 2 kolom + keranjang drawer. **Mobile**: grid + bar "Lihat pesanan (n)" → bottom sheet.
- Grid: cari + chips kategori; kartu produk (nama, harga, stok menipis); produk stok 0 ditandai habis & tak bisa ditambah.
- Keranjang: item + stepper qty + hapus + catatan item.
- **Diskon manual**: persen atau nominal, live ke total.
- Total: subtotal − diskon = total.
- Metode bayar: **Tunai / QRIS / E-wallet / Transfer / Kartu** (yang aktif di Pengaturan).
  - Tunai: uang diterima + kembalian, tombol cepat (uang pas/50rb/100rb), bayar disabled bila uang < total.
  - Non-tunai: instruksi + **Tandai lunas** (konfirmasi manual).
- Bayar: validasi stok (tolak bila kurang), checkout atomik, stok berkurang.
- **Struk** setelah bayar (dialog web / full sheet mobile): nomor, item, diskon, total, metode, waktu; aksi **Cetak** / **Kirim digital** / **Transaksi baru**.
- State: katalog kosong, loading, error, stok berubah saat checkout (muat ulang), offline (blok jelas, keranjang utuh).

## 4. Laporan (L4/L2)

### `/laporan`
- Filter periode: Hari ini / Bulan ini (toggle harian/bulanan).
- KPI: **Omzet**, **Jumlah transaksi**, **Rata-rata/transaksi** (non-void).
- **Produk terlaris**: top N (qty & omzet).
- **Ringkasan metode bayar**: tunai/qris/e-wallet/transfer/kartu.
- **Riwayat transaksi**: list (kode, waktu, metode, total, status), filter tanggal/metode/status; klik → detail.
- State: empty (0 transaksi), loading skeleton, error per blok.

### `/laporan/[orderId]` — detail transaksi
- Struk lengkap + **Cetak ulang**; owner bisa **Batalkan (void)** dengan konfirmasi (stok dikembalikan).

## 5. Pengaturan (L6)

### `/pengaturan`
- Profil warung: nama, alamat, telepon, footer struk.
- **Metode pembayaran aktif**: tunai, QRIS, e-wallet, transfer, kartu (checkbox).
- Unsaved-changes guard. Simpan.

## Matriks halaman

| Route | Layout | Akses |
|---|---|---|
| /masuk, /daftar, /lupa-sandi, /atur-sandi | L1 | publik |
| /kasir | L5 | owner |
| /produk | L2 | owner |
| /produk/baru, /produk/[id] | L3 | owner |
| stok masuk / penyesuaian, riwayat stok | modal/halaman | owner |
| kelola kategori | modal/sheet | owner |
| /laporan | L4/L2 | owner |
| /laporan/[orderId] | dialog/halaman | owner |
| /pengaturan | L6 | owner |

## Catatan lintas-halaman

- Semua list: skeleton, empty, error + retry, no-result. Semua form: validasi inline, disable saat submit, unsaved-changes guard.
- Uang integer rupiah, format tabular. Stok badge: "Habis" (0) dan "Menipis" (≤ min).
- Struk pakai gaya cetak (print-friendly) + tombol kirim digital (integrasi menyusul).
- Non-tunai tanpa gateway: status lunas dikonfirmasi manual, tercatat di laporan.
- Data via repository layer; checkout/void/stok via RPC atomik.
