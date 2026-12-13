# Karyawanku POS

Aplikasi POS untuk warung/UMKM F&B: transaksi cepat, stok otomatis, multi-metode bayar, dan laporan.

Expo SDK 58 · Expo Router · TypeScript strict · Supabase.

## Menjalankan

```bash
npm install
cp .env.example .env      # isi URL & anon key Supabase
npm run web               # atau: npm run ios / npm run android
```

Tanpa `.env`, aplikasi tetap terbuka (mode desain) tetapi tombol auth dinonaktifkan.

## Skrip

| Perintah | Fungsi |
|---|---|
| `npm start` | Expo dev server |
| `npm run web` | Jalankan di browser |
| `npm run ios` / `npm run android` | Jalankan di simulator/emulator |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (expo config) |

## Supabase

- Project: `karyawanku` (`slxkpagvgistmzdylxnd`, ap-southeast-1).
- Skema, RLS, dan RPC ada di `supabase/migrations/` (sudah diterapkan ke project).
- Tabel: `businesses`, `categories`, `products`, `orders`, `order_items`, `stock_movements`.
- RPC atomik: `checkout_order`, `void_order`, `adjust_stock`.
- Bisnis dibuat otomatis saat owner mendaftar (trigger `on_auth_user_created`).

Catatan dev:
- Konfirmasi email aktif secara default. Untuk uji cepat, matikan sementara di Dashboard → Authentication → Sign In / Providers → Email → **Confirm email**.
- Signup punya rate limit; jangan spam percobaan daftar.
- Service role key tidak dipakai di client; hanya URL + anon/publishable key.

## Struktur

```
src/
  app/                    rute expo-router (komposisi layar saja)
    (auth)/               masuk, daftar, lupa-sandi, atur-sandi
    (app)/                kasir, produk, stok, laporan, pengaturan
  components/
    ui/                   Button, Field, Screen, AuthLayout
    layout/               AppShell, Sidebar, BottomNav
    domain/               komponen khusus domain (menyusul)
  features/               logika per domain (auth sudah ada)
  lib/
    supabase/client.ts    klien Supabase + status konfigurasi
    repositories/         businesses, categories, products, stock, orders, reports
    format.ts             format rupiah & tanggal
  hooks/                  hook reusable
  types/                  tipe entitas (Business, Product, Order, ...)
  constants/              theme, navigation, payments
assets/brand/             logo asli (color, white, icon)
docs/                     RANCANGAN, sitemap, pages, components
supabase/migrations/      skema + RLS + RPC
UI:UX/                    sumber desain FigCraft
```

## Aturan singkat

- UI tidak memanggil `supabase.from()` langsung — lewat `lib/repositories/*` (menyusul).
- Auth & sesi lewat satu sumber: `features/auth/auth-context.tsx`.
- Checkout/void/stok lewat RPC atomik di server (menyusul).
- Uang integer rupiah; format lewat `formatRupiah`.
