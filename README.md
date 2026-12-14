# Karyawanku POS

**POS (point of sale) ringan untuk warung & UMKM F&B.** Transaksi cepat, stok otomatis, multi-metode bayar, dan laporan penjualan — satu aplikasi untuk web dan Android.

[![Web](https://img.shields.io/badge/web-karyawanku.web.id-6D28D9)](https://karyawanku.web.id)
[![Android](https://img.shields.io/badge/android-APK%20v1.2.0-3DDC84)](https://github.com/RvLionXz/karyawanku-pos/releases/latest)
[![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth%20%2B%20Storage-3ECF8E?logo=supabase)](https://supabase.com)

- **Landing page & aplikasi web:** https://karyawanku.web.id
- **APK Android:** [Releases](https://github.com/RvLionXz/karyawanku-pos/releases/latest)

## Tangkapan layar

| Kasir | Produk | Laporan |
|---|---|---|
| ![Kasir](assets/landing/kasir.png) | ![Produk](assets/landing/produk.png) | ![Laporan](assets/landing/laporan.png) |

## Fitur

| Modul | Isi |
|---|---|
| **Kasir** | Grid produk per kategori, keranjang, qty, diskon manual (persen/nominal), catatan item, checkout atomik, struk (cetak/kirim digital) |
| **Pembayaran** | Tunai (kembalian otomatis, tombol uang pas/50rb/100rb), QRIS, E-wallet, Transfer, Kartu — lunas dicatat manual, tanpa payment gateway |
| **Produk & kategori** | CRUD produk, SKU, harga, stok minimum, aktif/nonaktif, upload foto ke Supabase Storage |
| **Stok** | Stok berkurang otomatis saat terjual, stok masuk, penyesuaian (set jumlah), riwayat pergerakan stok, penanda stok menipis |
| **Laporan** | Omzet, jumlah transaksi, rata-rata/transaksi, produk terlaris, rekap metode bayar, riwayat transaksi + detail & void |
| **Pengaturan** | Profil warung (nama, alamat, telepon), footer struk, metode bayar yang diaktifkan |
| **Auth** | Daftar (otomatis membuat bisnis), masuk, lupa sandi, atur sandi; **masuk dengan Google (web & Android)**; RLS per bisnis |
| **Landing page** | Halaman publik di `/` (khusus web) dengan animasi scroll, harga, FAQ, CTA |

**Di luar lingkup (disengaja):** multi-role/staf, HPP & margin, pajak, payment gateway, mode offline, buku kas/akuntansi, KDS.

## Teknologi

| Lapisan | Pilihan |
|---|---|
| App | Expo SDK 58 · React Native 0.88 · Expo Router · React 19 |
| Bahasa | TypeScript `strict` |
| UI | React Native + react-native-web (satu kode untuk web & Android), Ionicons, Poppins |
| Backend | Supabase: Postgres 17, Auth, Storage, RLS |
| Data | Repository pattern (`src/lib/repositories/*`), RPC atomik di Postgres |
| Web deploy | Vercel (auto-deploy dari `main`) |
| Android build | GitHub Actions → APK arm64 (lihat [`.github/workflows/android.yml`](.github/workflows/android.yml)) |

## Arsitektur

```mermaid
flowchart LR
  UI["Expo app<br/>(web · Android)"] --> R["Repositories<br/>src/lib/repositories"]
  R -->|select/CRUD| SB["Supabase<br/>PostgREST + RLS"]
  R -->|RPC| RPC["checkout_order<br/>void_order<br/>adjust_stock"]
  RPC --> DB[("Postgres<br/>businesses · categories · products<br/>orders · order_items · stock_movements")]
  SB --> DB
  UI -->|upload/delete foto| ST["Storage bucket products"]
  AUTH["Supabase Auth"] --> UI
```

Prinsip:

- UI **tidak** memanggil `supabase.from()` langsung — selalu lewat repository.
- Checkout, void, dan penyesuaian stok berjalan di **RPC transaksional** supaya stok dan order tidak pernah setengah jadi.
- Semua tabel memakai **RLS** dengan `current_business_id()`; satu akun = satu bisnis (owner tunggal).
- Uang disimpan sebagai **integer rupiah** (tanpa desimal), diformat di UI via `formatRupiah`.

## Skema database

| Tabel | Isi |
|---|---|
| `businesses` | Profil warung, owner (`owner_id` → `auth.users`), metode bayar aktif, footer struk |
| `categories` | Kategori produk per bisnis |
| `products` | Produk: harga, stok, stok minimum, SKU, foto, status aktif |
| `orders` | Transaksi: kode `#KS-xxxxx`, status `paid`/`void`, subtotal, diskon, total, metode & nominal bayar, kembalian |
| `order_items` | Baris transaksi + snapshot nama/harga saat jual |
| `stock_movements` | Pergerakan stok: `in`, `sale`, `void`, `adjust` beserta relasi order |

RPC:

| Fungsi | Kegunaan |
|---|---|
| `checkout_order(business, items, discount, payment, ...)` | Membuat order + item + potong stok secara atomik |
| `void_order(order_id)` | Batalkan transaksi, kembalikan stok, catat movement `void` |
| `adjust_stock(product, mode, qty, note)` | Stok masuk (`in`) atau penyesuaian set jumlah (`adjust`) |

Migrasi ada di [`supabase/migrations/`](supabase/migrations) — sudah diterapkan ke project.

## Mulai cepat

**Prasyarat:** Node.js 20+ (disarankan 22), npm. Untuk Android lokal: JDK 17 + Android SDK (opsional; build APK tersedia lewat CI).

```bash
git clone git@github.com:RvLionXz/karyawanku-pos.git
cd karyawanku-pos
npm install
cp .env.example .env
# isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY
npm run web
```

Tanpa `.env`, aplikasi tetap terbuka dalam mode desain, tetapi auth dan data nonaktif.

### Skrip

| Perintah | Fungsi |
|---|---|
| `npm start` | Expo dev server (pilih web/Android) |
| `npm run web` | Jalankan di browser |
| `npm run ios` / `npm run android` | Buka di simulator/emulator |
| `npm run build:web` | Export web statis ke `dist/` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (config Expo) |

## Konfigurasi Supabase

1. Buat project Supabase, lalu jalankan migrasi berurutan dari `supabase/migrations/` (SQL editor atau `supabase db push`).
2. **Authentication → URL Configuration:** isi Site URL dengan domain web dan tambahkan redirect `…/**` (apex, www, `localhost:8081`, `localhost:3000`).
3. Email konfirmasi aktif secara default. Untuk pengujian cepat, nonaktifkan sementara di **Authentication → Sign In / Providers → Email → Confirm email**.
4. **Google (opsional):** buat OAuth Client tipe Web di Google Cloud Console dengan redirect URI `https://<ref>.supabase.co/auth/v1/callback`, lalu tempel Client ID + Secret di **Authentication → Sign In / Providers → Google**. Tambahkan URL app ke Redirect URLs: `https://karyawanku.web.id/**`, `http://localhost:8082/**`, dan `karyawanku://**` (deep link Android). Selama status Testing, hanya akun test user yang bisa masuk.
5. Bucket Storage `products` (public) dibuat oleh migrasi beserta policy-nya; folder objek per `business_id`.

Env yang dibutuhkan (client-only, aman di-bundle):

```env
EXPO_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon/publishable key>
```

> Jangan pernah menaruh `service_role` key di repo atau client.

## Deploy

### Web (Vercel)

Push ke `main` → Vercel build `npm run build:web` → serve `dist/` dengan rewrite SPA (`vercel.json`).
Domain produksi: `karyawanku.web.id` (+ `www`).

### Android (GitHub Actions)

Workflow [`android.yml`](.github/workflows/android.yml) dijalankan manual (**Actions → Android APK → Run workflow**):

- `expo prebuild` → `gradlew assembleRelease` dengan **arm64-v8a saja**, native lib dikompres, R8 + shrink resources
- Output: artifact `karyawanku-apk` (`app-release.apk`, ~16 MB)
- Versi terpasang: `version`/`versionCode` di [`app.json`](app.json) — naikkan setiap rilis (rilis terbaru **v1.2.0**, `versionCode` 3)
- Repo secrets: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`

APK rilis memakai **debug keystore** dari template Expo — cocok untuk demo/uji internal, **bukan** untuk Play Store (perlu keystore produksi).

Catatan platform: di Android aplikasi langsung membuka layar **Kasir**; landing page hanya untuk web (`src/app/index.tsx`).

## Struktur proyek

```
src/
  app/                     rute expo-router (komposisi layar)
    (auth)/                masuk, daftar, lupa-sandi, atur-sandi
    (app)/                 kasir, produk, stok, laporan, pengaturan
  components/
    ui/                    primitif: Button, Field, Screen, FadeIn, AuthLayout
    layout/                AppShell, Sidebar, BottomNav
    landing/               section landing + primitives (Reveal, HoverCard, AspectImage)
    domain/                komponen khusus domain
  features/                logika per domain (auth, kasir, products, stock, reports, settings, landing)
  lib/
    supabase/              klien Supabase
    repositories/          akses data (businesses, categories, products, orders, stock, reports)
    storage.ts             upload/hapus foto produk
    format.ts              format rupiah & tanggal
  hooks/                   hook reusable
  types/                   tipe entitas
  constants/               theme, navigation, payments
assets/brand/              logo (color, white, icon)
assets/landing/            screenshot untuk landing & README
supabase/migrations/       skema, RLS, RPC, storage
docs/                      rancangan, sitemap, halaman, komponen, alur katalog
.github/workflows/         build APK Android
```

## Konvensi

- **Bahasa UI:** Indonesia. **Kode & nama tipe:** Inggris.
- Satu file satu tanggung jawab; logika layar di `features/`, rute hanya komposisi.
- Data hanya lewat `lib/repositories/*`; auth & sesi lewat `features/auth/auth-context.tsx`.
- Uang integer rupiah; tanggal diformat terpusat (`lib/format.ts`).
- Tidak ada `console.log` iseng, kode mati, atau komentar noise.
- `tsc --noEmit` dan `expo lint` harus bersih sebelum merge.

## Pengujian

Belum ada unit/E2E otomatis; verifikasi saat ini manual:

- **Statis:** `npm run typecheck` + `npm run lint`.
- **Alur kritis (desktop & mobile):** daftar/masuk → tambah item → checkout tiap metode bayar → struk → laporan → void → stok masuk/penyesuaian → isolasi data antar bisnis.
- **Android:** install APK dari Actions/Releases, login, jalankan satu transaksi tunai.

## Roadmap

- [x] Auth + RLS + routing guard
- [x] CRUD produk & kategori (dengan foto)
- [x] Kasir + checkout/void/stok atomik
- [x] Laporan + riwayat transaksi (filter hari/minggu/bulan/rentang tanggal)
- [x] Landing page publik & branding
- [x] Masuk dengan Google (web & Android)
- [x] Deploy web (Vercel) + build APK (CI)
- [ ] Akun staf/kasir (multi-user, role)
- [ ] Cetak struk thermal & kirim struk digital
- [ ] Ekspor laporan (CSV/PDF)
- [ ] Keystore produksi untuk Play Store

## Dokumentasi lanjutan

- [`docs/RANCANGAN.md`](docs/RANCANGAN.md) — arah produk, lingkup, keputusan
- [`docs/sitemap.md`](docs/sitemap.md) · [`docs/pages.md`](docs/pages.md) — peta halaman
- [`docs/components.md`](docs/components.md) · [`docs/katalog-flow.md`](docs/katalog-flow.md) — komponen & alur katalog
- [`docs/design-references.md`](docs/design-references.md) — referensi desain
- [`AGENTS.md`](AGENTS.md) — aturan kerja kontribusi (konfirmasi sebelum perubahan, verifikasi, dll.)

---

Dibuat untuk tugas & penggunaan nyata UMKM F&B. Dirancang dan dikembangkan oleh [Reval Maulidan](https://github.com/RvLionXz).
