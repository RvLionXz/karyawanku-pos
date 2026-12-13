# Component Inventory — Karyawanku (v1)

> Disetujui Reval. Acuan desain (FigCraft `02 — Components`) dan implementasi kode.
> Visual rules: `docs/design-references.md`. Token brand: page `01 — Brand Identity`.

## Prinsip

- **Satu sistem untuk web + mobile** (Expo/RNW). Tanpa dependency UI baru.
- **YAGNI**: buat komponen saat benar-benar dipakai. Hindari abstraksi prematur.
- **Token-only**: warna, spacing, radius, shadow, tipe — tidak ada magic number.
- **Aksesibel sejak awal**: label, focus ring, hit target ≥44, dialog focus-trap.
- **Format uang/tanggal di util**, bukan di dalam komponen.

## Konvensi API

- **Varian = props datar** (`variant | size | tone | state`) yang memetakan ke `StyleSheet` registry. Bukan boolean flag (`isPrimary`). `style` selalu terakhir (override menang).
- **State** (`hover/pressed/focus/disabled`) dikelola per-primitive via `Pressable`, bukan prop global.
- **Slots = named props** (`leading / trailing / children / footer`), **bukan** compound (`Button.Icon`).
- **Responsif**: satu `useWindowDimensions` di `AppShell` → `BreakpointContext` + hook. Komponen baca dari context.
- **Context** hanya untuk: `Auth/Session`, `Toast`. Token statis di-import langsung.
- **Platform web-only** via `Platform.select`; cek `Platform.OS` dipusatkan di adapter kecil.

## Inventaris

Tier: **F0** dasar/wajib awal · **F1** order & staf · **F2** kas · **F3** dashboard · **T** tunda.

### A. Fondasi
| Komponen | Tujuan | Tier |
|---|---|---|
| Tokens | color/type/space/radius/shadow/z-index | F0 |
| Text | Display/H1/H2/H3/Body/Label/Caption | F0 |
| Box / Stack / Row | layout flex | F0 |
| Pressable | wrapper interaksi + state | F0 |
| Icon + icon set | ikon konsisten (bukan emoji) | F0 |
| Divider | pemisah | F0 |
| Spinner | loading inline | F0 |
| Skeleton | varian text/list/table | F0 |
| Screen | safe-area + scroll + KeyboardAvoiding | F0 |
| BreakpointContext | nilai breakpoint global | F0 |

### B. Input & Form
| Komponen | Tujuan | Tier |
|---|---|---|
| Button | primary/secondary/ghost/danger/link + loading/disabled | F0 |
| IconButton | aksi ikon | F0 |
| TextField | label/helper/error/prefix/suffix/multiline; preset SearchField, PasswordField | F0 |
| FormField | wrapper label+helper+error+aria-invalid | F0 |
| FormActions | bar submit/cancel | F0 |
| CurrencyField | integer rupiah, tabular | F0 |
| Select / Dropdown | pilihan tunggal (role, kategori, timezone) | F1 |
| Switch | kontrol pengaturan yang memerlukan on/off; tidak dipakai pada menu Katalog | F1 |
| Checkbox | pilihan | F1 |
| DateField | tanggal (kas entry) | F2 |
| ImagePicker | upload gambar + progress/error/remove | F1 |
| NumberStepper | qty keranjang | F1 |
| SegmentedControl | cash/QRIS, masuk/keluar | F1 |

### C. Display & Feedback
| Komponen | Tujuan | Tier |
|---|---|---|
| Card / Surface | kontainer | F0 |
| Badge (bertone) | status/role/active/promo/margin (satu base + wrapper tipis) | F0 |
| Avatar | inisial/gambar (staf) | F1 |
| StatCard | generik; preset KpiCard, BalanceCard | F2/F3 |
| EmptyState | ikon + pesan + CTA | F0 |
| QueryErrorState | error beda dari empty (retry) | F0 |
| Alert / Banner | inline info/warning/error | F0 |
| Toast + Provider | notifikasi ringan | F0 |
| Modal / Dialog | base + focus trap | F0 |
| ConfirmDialog | konfirmasi aksi destruktif | F0 |
| ReceiptView | struk (pakai Modal) | F1 |
| Skeleton | (lihat A) | F0 |
| ProgressBar | progres upload | T |

### D. Navigation & Layout
| Komponen | Tujuan | Tier |
|---|---|---|
| AppShell | responsif: Sidebar web / BottomNav mobile / Drawer | F0/F1 |
| PageHeader | judul + subjudul + actions (= TopBar) | F0 |
| Tabs | tab dalam halaman | F1 |
| RoleGuard | route guard per role | F0 |
| PermissionGate | sembunyikan HPP/saldo per role | F1 |
| Layar status | Launch/redirect, Onboarding (tanpa membership), 403, 404, SessionExpired | F0 |

### E. Data Display
| Komponen | Tujuan | Tier |
|---|---|---|
| DataTable (web) | tabel semantik + sort | F1 |
| ListView (mobile) | daftar + density mobile | F1 |
| useDataView + Cell/Row | logic bersama (bukan satu abstraksi bocor) | F1 |
| LoadMore | muat lagi (pilih ini, bukan Pagination) | F1 |
| SearchFilterBar + FilterChips | cari + filter | F1 |

### F. Domain
| Komponen | Tujuan | Tier |
|---|---|---|
| LoginForm | email/password + error network vs kredensial | F0 |
| CreateBusinessForm | buat warung (owner) | F0 |
| StaffInviteForm | email + role | F1 |
| MemberRow + RoleSelect | anggota; proteksi owner-terakhir & self-demote | F1 |
| PendingInviteRow | resend/revoke undangan | F1 |
| SettingsForm | nama, timezone picker, opening_balance, unsaved-changes guard | F2 |
| ProductCard | kartu menu + margin + badge | F1 |
| ProductForm | create/edit (HPP nullable, gambar) | F1 |
| CategoryPicker + CategoryForm | kategori (peringatan hapus→SET NULL) | F1 |
| MarginBadge | HPP null → "belum tersedia"; merah/kuning | F1 |
| MenuActions + ProductDetail | Detail, Edit, Nonaktifkan/Aktifkan kembali dengan konfirmasi; tanpa switch | F1 |
| ProductPickerGrid | katalog aktif + search/kategori | F1 |
| CartPanel + CartItem | qty/note/remove | F1 |
| PaymentMethodSelector | cash/QRIS | F1 |
| CashPanel | uang diterima + kembalian | F1 |
| CheckoutBar | total + bayar (anti double-submit) | F1 |
| ReceiptView | print web / share mobile | F1 |
| OrderQueueCard | KDS + timer/elapsed | F1 |
| OrderColumn | Kanban → tab di mobile | F1 |
| OrderDetail | items + note | F1 |
| CancelOrderAction | batal + alasan | F1 |
| KasEntryForm | masuk/keluar; blokir kategori "penjualan" | F2 |
| KasEntryRow | baris entri | F2 |
| DailyRecapCard | cash vs QRIS | F2 |
| BalanceCard | saldo | F2 |
| MonthSelector | bulan berjalan | F2 |
| KpiCard | omzet, transaksi, saldo | F3 |
| MarginWarningCard | merah ≤0, kuning <20% | F3 |
| BestSellerList | menu terlaris (HPP null dikecualikan) | F3 |
| PromoCard + PromoForm | display-only + toggle/jadwal | T |

### G. Cross-cutting & util
| Item | Tujuan |
|---|---|
| AuthProvider / SessionProvider | sesi + role |
| ErrorBoundary | tangkap error render |
| OfflineBanner | status jaringan / polling |
| LoadingScreen | loading layar penuh |
| formatRupiah | integer → "Rp 1.234.567" tabular |
| formatTanggal(timezone) | tanggal per timezone bisnis |
| formatAngkaTabular | angka rata |

## Prioritas bangun

1. Fondasi + Button, TextField, Card, Badge, Modal, Toast, EmptyState, Skeleton
2. Auth + guard + layar status + LoginForm, CreateBusinessForm
3. AppShell + PageHeader + DataView
4. Katalog: ProductCard, ProductForm, ProductDetail, MenuActions, CategoryPicker/Form, MarginBadge, ConfirmDialog
5. Kasir: ProductPickerGrid, CartPanel/CartItem, PaymentMethodSelector, CashPanel, CheckoutBar, ReceiptView
6. Dapur: OrderQueueCard, OrderColumn, OrderDetail, CancelOrderAction, polling hook
7. Kas: KasEntryForm/Row, DailyRecapCard, BalanceCard, MonthSelector, DateField
8. Staf + Pengaturan; Dashboard; Promo

## Ditunda (YAGNI)

ChartCard (butuh lib chart), Tooltip, SortMenu, RadioGroup, ProgressBar, Promo (F3/T), Drawer terpisah (varian AppShell), Pagination (pakai LoadMore).

## Peta layar → komponen

- `/masuk`: LoginForm, Tabs (Masuk/Buat Warung), Alert, Button.
- `/staf`: MemberRow+RoleSelect, PendingInviteRow, StaffInviteForm, ConfirmDialog, EmptyState.
- `/pengaturan`: SettingsForm, Select (timezone), CurrencyField (opening_balance).
- `/katalog`: ProductCard, SearchFilterBar, FilterChips, MenuActions, ProductDetail, MarginBadge, CategoryPicker, ImagePicker, tombol Tambah di header (web/mobile), ConfirmDialog. Alur lengkap: `docs/katalog-flow.md`.
- `/kasir`: ProductPickerGrid, CartPanel/CartItem, PaymentMethodSelector, CashPanel, CheckoutBar, ReceiptView, ConfirmDialog.
- `/dapur`: OrderColumn/OrderQueueCard, OrderDetail, CancelOrderAction, OfflineBanner/polling, PullToRefresh.
- `/kas`: KasEntryForm, KasEntryRow, DailyRecapCard, BalanceCard, MonthSelector, DateField.
- `/dashboard`: KpiCard, MarginWarningCard, BestSellerList, EmptyState, QueryErrorState.
- `/promo`: PromoCard, PromoForm, Switch, DateField.

## Design sheets (FigCraft page `02 — Components`)

Tiap komponen punya sheet di FigCraft. Typography = page `01 — Brand Identity`. Nama preview pada tabel berikut hanya arsip: semua PNG lama sudah dihapus; review langsung di FigCraft dan jangan mengekspor preview baru.

| # | Komponen | Preview |
|---|---|---|
| 01 | Button | `component-button.png` |
| 03 | TextField | `component-03-textfield.png` |
| 04 | Select / Dropdown | `component-04-select.png` |
| 05 | Switch · Checkbox · Segmented | `component-05-toggles.png` |
| 06 | CurrencyField & NumberStepper | `component-06-currency.png` |
| 07 | DateField & ImagePicker | `component-07-date.png` |
| 08 | Form (FormField · FormActions) | `component-08-form.png` |
| 09 | Card | `component-09-card.png` |
| 10 | Badge | `component-10-badge.png` |
| 11 | Avatar | `component-11-avatar.png` |
| 12 | Alert / Banner | `component-12-alert.png` |
| 13 | Toast | `component-13-toast.png` |
| 14 | Modal / Confirm | `component-14-modal.png` |
| 15 | Empty & Error | `component-15-empty.png` |
| 16 | Skeleton & Spinner | `component-16-skeleton.png` |
| 17 | StatCard / KPI | `component-17-statcard.png` |
| 18 | AppShell | `component-18-appshell.png` |
| 19 | PageHeader & Tabs | `component-19-pageheader.png` |
| 20 | DataTable & ListView | `component-20-datatable.png` |
| 21 | Search & Filter | `component-21-search.png` |
| 22 | ProductCard & ProductForm | `component-22-product.png` |
| 23 | Cart & Checkout | `component-23-checkout.png` |
| 24 | ReceiptView | `component-24-receipt.png` |
| 25 | KDS / OrderQueue | `component-25-kds.png` |
| 26 | Buku Kas | `component-26-kas.png` |
| 27 | Dashboard cards | `component-27-dashboard.png` |
| 28 | Promo | `component-28-promo.png` |
| 29 | Status Screens | `component-29-status.png` |
| 30 | Auth Forms | `component-30-auth.png` |
| 31 | Staff (Members · Invite) | `component-31-staff.png` |
| 32 | Settings Form | `component-32-settings.png` |

Catatan: Icon masih placeholder (kotak) di sheet; icon set final menyusul. Komponen non-visual (AuthProvider, ErrorBoundary, util formatRupiah/formatTanggal, hook polling) tidak punya sheet — cukup spesifikasi di dokumen ini.

## Component library (FigCraft masters) — page 02, id 179

Dibangun sebagai COMPONENT asli (bukan gambar ulang). Halaman WAJIB memakai **instance** + override teks (property seperti `Label`/`Title`/`Value`). Prefix `CMP/`.

| Master | id | Varian / property |
|---|---|---|
| CMP/Button | 2227 / 2231 / 2233 / 2235 | Primary / Secondary / Ghost / Danger (`Label`); Primary set 4022: Default 2227, Loading 4023, Disabled 4025 |
| CMP/Badge | 2237 / 2239 / 2241 / 2243 / 2245 | Neutral / Primary / Success / Warning / Danger (`Label`) |
| CMP/Chip | 2247 / 2249 | Default / Active (`Label`) |
| CMP/NavItem | set 2508; 2251 / 2253 | `State=Default/Active`, `Label`; dipakai di Sidebar |
| CMP/Sidebar | 2509 | web 241×900; 8 instance NavItem, nested properties exposed; contoh owner dengan Katalog aktif |
| CMP/BottomNav | 2256 / 2259 | Default / Active (`Label`) |
| CMP/PageHeader | 2262 | `Title`, `Subtitle` |
| CMP/SearchField | 2265 | `Placeholder` |
| CMP/KPI | 2267 | `Label`, `Value`, `Sub` |
| CMP/SectionHeader | 2271 | `Title` |
| CMP/EmptyState | 2273 | `Title`, `Desc` |
| CMP/ListRow | 2277 | `Title`, `Subtitle`, `Value` |
| .Deprecated/ActiveToggle | set 2568 | Disimpan sebagai riwayat desain; tidak diterbitkan dan tidak digunakan di Katalog |
| CMP/ProductCard | set 2613; web 2282 / 2638 | web 268×296; `Size=Web`, `State=Active/Inactive`, `Name`,`Category`,`Price`,`Margin`; instance aksi Detail, Edit, IconButton ⋯ |
| CMP/ProductCard/Mobile | 2422 / 2651 (set 2613) | 173×236; `Size=Mobile`, state & properti sama; Detail dan ⋯; edit dari action sheet |
| CMP/SearchField/Mobile | 2431 | `Placeholder` |
| CMP/PageHeader/Mobile | 2433 | `Title`, `Subtitle` |

Aturan: master berukuran tetap. Untuk mobile pakai master `/Mobile` (jangan skalakan master web). Elemen yang sudah punya master tidak boleh digambar ulang sebagai primitives di halaman.

Status ProductCard mengikuti `State`: badge Aktif atau Nonaktif netral. **Tidak ada switch**. Status diubah melalui Select pada form atau MenuActions → konfirmasi. Role baca tidak mendapat aksi edit/status. Katalog mobile memakai instance Button untuk **Tambah menu** dan **Kelola kategori** di header.

### Komponen alur Katalog (revisi interaksi)

| Komponen | Master | Kontrak |
|---|---|---|
| TextField / Select / CurrencyField | set 2670; 2668 / 2671 / 2677 | `State=Default/Error/Disabled`; Label, Value, Helper; boolean Select menampilkan chevron; ukuran mengikuti container |
| ProductForm | set 2945; web 2895, mobile 2946 | Form bersama untuk tambah/edit; lima field reusable, preview margin, ImagePicker; status memakai Select |
| ConfirmDialog | set 2690; default 2684, danger 2691, mobile 4027 | Title, Body, Feedback, HasField; instance Button dan field; dampak tindakan dijelaskan |
| ProductDetail | set 3047; owner 3024, kasir 3048 | Role kasir menyembunyikan HPP, margin, dan Edit; dialog web/halaman mobile |
| MenuActions | set 3120; web aktif/nonaktif 3113/3121, mobile 3694/3703 | Tiga instance MenuItem, label status mengikuti konteks; mobile punya Batal |
| MenuItem / IconButton | set 2702; 2700/2703; IconButton 2705 | Label aksi; tone danger tersedia; ⋯ berukuran 44×44 |
| CategoryManager | set 3658; web 3078, mobile 3659 | Tambah kategori, empat CategoryRow, Tutup |
| CategoryRow | set 3650; web 3071, mobile 3651 | Nama, jumlah menu, Ubah nama, Hapus |
| ImagePicker | set 2715; empty 2712, error 2716 | Pilih foto / coba lagi, pesan berlabel; pemilihan file memakai picker platform saat implementasi |
| MenuImageFallback | set 2727; web 2724, mobile 2728 | Ikon gambar vektor + “Belum ada foto”; bukan blok ungu tanpa penjelasan |
| Alert | set 3011; error 3008, success 3012, info 3015 | Title dan Body; feedback submit/offline/sukses |
| FormActions/Mobile | 3724 | Simpan/Batal tetap terlihat; form di area scroll tersendiri |
| LedgerRow Web | 7901 | 1136×64; `Date`, `Title`, `Category`, `Method`, `Amount`; nominal rata kanan tabular, aksi ⋯ 44px; pemasukan diberi warna hijau lewat override teks |
| LedgerRow Mobile | 7912 | 358×76; `Title`, `Meta`, `Amount`; aksi ⋯ 44px |
| ListRowWide | 8085 | 1136×72; `Title`, `Subtitle`, `Value`; dipakai Staf dan Promo web |
| ListRow/Mobile | 8090 | 358×72; `Title`, `Subtitle`, `Value`; dipakai Staf dan Promo mobile |

Catatan revisi komposisi: kartu KPI 2267 disusun satu baris tiga kolom (360px) dan teks `Sub` netral; Buku Kas memakai tabel berheader dengan footer total, bukan panel kosong. Baris daftar tidak boleh diskalakan melebar dari master sempit karena posisi anak tetap — gunakan master dengan lebar sesuai atau varian `/Mobile`.

### Komponen lintas halaman

| Komponen | Master | Kontrak |
|---|---|---|
| AuthBrand/Web | 8121 | Panel 560×900 untuk halaman auth web; logo, headline, tiga poin nilai. Form di kanan 640px dengan jarak 120px. Mobile tetap satu kolom. |
| Dialog konfirmasi | set 2690; default 2684, danger 2691, mobile 4027 | Aksi berbahaya memakai varian danger (Primary 2235); label tombol sesuai aksi (`Batalkan order`, `Hapus entri`, dst.). Field hanya muncul pada Catatan pesanan dan Alasan pembatalan. |

Pola halaman: konten mulai x=272 pada web 1440 (sidebar 241 + gutter 31); form penuh 640 dengan panel informasi 472 di kanan (Pengaturan, Tambah/Edit entri kas). Topbar adalah breadcrumb kecil 13px, bukan judul halaman. Halaman auth memakai panel brand di kiri dan form di kanan; halaman lain memakai sidebar + topbar + H1.

### Aturan mobile (revisi Reval)

- **Hanya statistik angka yang berbentuk kartu.** Buku Kas memakai `StatTile/Mobile/Wide` 8267 (358×76, nilai 22px) untuk saldo dan dua `StatTile/Mobile/Half` 8270 (171×68, nilai 15px) untuk tunai/QRIS. Kartu berisi label + nilai saja.
- **Section/list tidak dibungkus kartu.** Judul section + meta kecil langsung di atas daftar; baris memakai divider, latar transparan, tanpa rounded container. Header section diratakan di x16, sama dengan teks baris.
- Buku Kas mobile: `LedgerList` tanpa fill/stroke, header "Transaksi terbaru" + jumlah, 4 baris; Staf `MemberScroll` dan Promo `PromoScroll` tanpa fill/stroke; PromoGuide menjadi section teks biasa; Dashboard mobile menyembunyikan kartu pembungkus section dan menggeser isinya ke x16.
- Catatan/alerts mobile menjadi teks inline (owner guard, promo note, notice register), bukan kartu.
- Scroll daftar Katalog (`MenuScroll`) dan scroll form Katalog transparan; kartu item tetap.
- Master baris mobile `LedgerRow/Mobile` 7912 (judul 170 / meta 280 / nominal 110) dan `ListRow/Mobile` 8090 (judul 220 / subjudul 300 / nilai 98) memakai `fill:none`, sehingga teks tidak membungkus.

### Form mobile (revisi Reval)

- **Satu permukaan putih penuh** (frame `fill:#FFFFFF`), bukan kartu mengambang. Form internal (StackedForm 5299, ProductForm 2946) `fill:none`, `stroke:none`, `cornerRadius:0` sehingga menyatu dengan halaman. Tidak ada bingkai/radius/shadow.
- **Satu judul saja.** Judul halaman di `PageHeader/Mobile` 2433 (atau `Header`). `Title` di dalam form (mis. "Detail entri", "Detail undangan", "Detail role", "Detail promo") disembunyikan. `Description` tetap sebagai teks bantu 12px.
- **Topbar + header konsisten**: `Topbar` 4986 di y0 (breadcrumb modul) lalu `PageHeader` di y70; konten mulai y144 (Katalog: scroll mulai y128).
- **Footer aksi menempel di bawah**: `FormActions` di y764 (h76–80) + garis `1px #E6E1F2` di y763, semua form termasuk form pendek. Konten form scroll di area y144–y764.
- tidak ada tombol Cancel/Save duplikat di dalam scroll; hanya footer.
- Pemetaan: 6318/6471 entri kas, 6618 Pengaturan (section "Profil warung" tetap, bukan duplikat judul), 6724 undang staf, 6830 ubah role, 6936/7042 promo, 3298/3352 menu (Topbar "Katalog" ditambahkan).
- **Auth mobile** (Masuk 7153, Buat warung 7254, Atur kata sandi 7353, Lupa kata sandi 7449): frame putih, `Form` (5299) `fill:none`/`stroke:none`/`radius:0`. Brand "Karyawanku" + tagline sebagai header, lalu satu judul form. Tombol aksi inline setelah field; tidak ada card.
- **Layar daftar utama tetap berlatar `#F7F5FC`** (Dashboard, Katalog, Kasir, Dapur, Buku Kas, Staf, Promo) — itu kanvas aplikasi, bukan card. Yang dilarang adalah section/list yang dibungkus card di atas kanvas ini.
- **Modal tetap kartu** di atas scrim: Detail menu 3590 dan Kelola kategori 3614 (tombol `Tutup`), karena itu overlay, bukan halaman penuh.

Review seluruh layar/dialog/state di page **04 — Pages** (satu canvas: layar utama, form, dialog). Kontrak perilaku dan validasi: `docs/katalog-flow.md`. Prototype memakai data contoh Es Kopi Susu (aktif) dan Roti Bakar (nonaktif); kartu lain menunjukkan layout, bukan CRUD database.
