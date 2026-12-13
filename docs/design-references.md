# Design References — Karyawanku

Moodboard visual: `UI:UX/UI:UX.figcraft` → page `03 — References`. Preview: `UI:UX/references-preview.png`.

Kunci anti-AI-slop: **contek produk nyata yang terbukti**, bukan feed Dribbble (gradient/glow/glass). Ambil *struktur, hirarki, dan kerapian* — bukan gaya permukaannya.

## Referensi & yang diambil

| Produk | Domain | Yang diambil |
|---|---|---|
| **Linear** (linear.app) | Struktur & hirarki | Sidebar rapat, tipografi tegas, border tipis, density tinggi |
| **Stripe Dashboard** | Kejernihan data | KPI + tabel + filter jelas, angka nyata, whitespace disiplin |
| **Square POS** | Kasir | Tap target besar, alur bayar singkat, tombol jelas |
| **Loyverse** | Kesederhanaan | Minimalis, sangat dekat konteks usaha mikro/warung |
| **Mercury** | Keuangan | Saldo, ledger, arus kas yang tenang dan mudah dibaca |
| **Moka POS** | Konteks lokal | POS F&B Indonesia, bahasa & pola produk lokal |

Arah gaya: **struktur Linear · data Stripe/Mercury · kasir/KDS Square/Toast · kesederhanaan Loyverse/Moka.**
Ungu brand *hanya* untuk aksen & state aktif; permukaan tetap netral.

## Aturan wajib

**Lakukan**
- Flat surface + 1 aksen.
- Radius dari skala (8/16/24), bukan semua serba bulat.
- Tabular numerals untuk semua angka uang (Rp rata).
- Border 1px halus, shadow minim.
- Hirarki lewat bobot & ukuran, bukan warna rame.
- Desain semua state: hover, focus, disabled, empty, loading, error.
- Density 8pt: rapat tapi lega.
- Konten nyata (nama menu, nominal), bukan lorem.

**Hindari**
- Gradient / glow / glassmorphism.
- Emoji sebagai ikon (pakai satu ikon set konsisten).
- Semua sudut serba bulat.
- Dashboard ungu-pink bergradien.
- Blob 3D & kartu kaca.
- Hero besar di dalam app.
- Lorem ipsum.
- Warna rame tanpa makna.

## Kandidat komponen (pola, bukan kode)

- Acuan API & varian: **shadcn/ui** (Button, Dialog, Toast) — web, tapi API-nya bersih.
- Acuan polish dashboard/tabel/stat card: **Untitled UI**, **Tremor**.
- Library lintas platform (bila mau dependency): **gluestack-ui** (NativeWind). *Butuh approval + risiko rantai preview; default tetap custom.*

**Keputusan arah:** custom component system di atas RN primitives + token brand (tanpa dependency baru).
