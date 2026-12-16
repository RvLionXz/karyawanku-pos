# Rancangan Langganan & Penagihan — Karyawanku POS

Versi 1.1 · Desember 2026 · Pemilik: Reval Maulidan
Status: hasil review 4 agent (bisnis, tech, ops/finance, UX) + keputusan PM

Rancangan ini mengatur **langganan berbayar pengguna ke platform Karyawanku** (billing/subscription) memakai **Paywuz** sebagai payment gateway. Ini bukan untuk pembayaran transaksi pelanggan di kasir (POS tetap mencatat pembayaran tunai/non-tunai seperti sekarang).

Perubahan v1.0 → v1.1: harga Pro/Bisnis, retensi Gratis, grace, top-up, aturan prorasi, idempotensi pembayaran, snapshot invoice, RLS tulis, egress & ambang Supabase Pro, copy UX.

---

## 1. Tujuan & ruang lingkup

**Tujuan**
- Menjual langganan platform (Gratis, Pro, Bisnis) dengan pembayaran online via QRIS/Virtual Account.
- Menjaga biaya Supabase tetap terkendali lewat kuota yang ditegakkan di server.
- Memberi jalan upgrade yang jelas dari Gratis ke Pro/Bisnis.

**Dalam lingkup**
- Paket, harga, kuota, dan pembeda fitur.
- Siklus hidup langganan (trial, aktif, tenggang, kedaluwarsa).
- Invoice langganan + integrasi Paywuz (create transaksi + webhook).
- Skema database, Edge Functions Supabase, aturan penegakan kuota, dan UX halaman langganan.
- Kebijakan upgrade/downgrade (prorasi sederhana) dan top-up kuota.

**Di luar lingkup (fase awal)**
- Pembayaran transaksi penjualan POS.
- Pajak/faktur pajak, dunning otomatis via WhatsApp/email (fase berikut), dan refund otomatis.
- Fitur yang belum ada (staf multi-user, multi-cabang) — hanya roadmap, tidak dijual sebagai fitur aktif.

---

## 2. Prinsip

1. **Uang integer rupiah**, tanpa desimal.
2. **Harga & nominal invoice dihitung server**, bukan dari client.
3. **Kuota ditegakkan di server** (RPC/trigger/Edge Function), bukan hanya di UI.
4. **Lebih batas = blokir input baru, bukan hapus data.** Data pengguna tidak dihapus otomatis.
5. **Retensi = jendela tampil**, bukan penghapusan data. Data tetap ada di database.
6. **Masa aktif baru mulai setelah pembayaran terkonfirmasi** (webhook Paywuz), bukan saat invoice dibuat.
7. **Satu invoice = satu transaksi Paywuz** yang unik; webhook & reconcile idempotent lewat satu fungsi `apply_payment`.
8. **Rahasia** (`PAYWUZ_API_KEY`) hanya di secret Supabase, tidak pernah di client/repo.
9. **Zona waktu** perhitungan periode/bulan memakai `Asia/Jakarta`.

---

## 3. Paket & harga

| | **Gratis** | **Pro** | **Bisnis** |
|---|---|---|---|
| Harga bulanan | Rp0 | **Rp59.000** | **Rp129.000** (harga launch; normal Rp149.000) |
| Harga tahunan | – | **Rp590.000** (≈ hemat 2 bulan) | **Rp1.290.000** (≈ hemat 2 bulan) |
| Target | Warung rintisan, uji coba | Warung/kafe 1 outlet | Kafe/resto ramai |
| Produk | 30 | 150 | 400 |
| Foto produk (total) | 15 (~3 MB) | 100 (~20 MB) | 300 (~60 MB) |
| Transaksi / bulan | 300 | 1.500 | 4.000 |
| Retensi laporan (tampil) | 90 hari | 12 bulan | 24 bulan |
| Watermark struk | Ya | Tidak | Tidak |
| Dukungan | Standar | Standar | Prioritas |
| Trial Pro | – | 14 hari, sekali per akun terverifikasi | – |

**Top-up kuota** (menggantikan blokir keras saat habis): Rp10.000 per **+1.000 transaksi** atau **+50 foto** untuk paket berbayar; kuota top-up berlaku sampai akhir periode berjalan.

**Roadmap (tidak dijual sebagai fitur aktif):**
- Staf multi-user + role (rencana Pro +2, Bisnis +5).
- Multi-cabang + paket **Jaringan Rp299rb** (ditunda sampai fitur siap).

Dengan harga baru: fee QRIS Pro = Rp59.000×0,7% + Rp290 = **Rp703** (net Rp58.297); Bisnis Rp129.000 → fee **Rp1.193** (net Rp127.807).

---

## 4. Dasar angka (data Supabase)

Data aktual proyek `karyawanku` (Des 2026): 6 bisnis, 29 produk, 73 order, 113 order_items, 148 stock_movements; storage 21 foto = 3,04 MB.

- Perkiraan ukuran per order (order + item + movement stok): **±4,6–6 KB**.
- Rata-rata foto aktual **±145 KB**; target kompresi client **≤300 KB**, asumsi perencanaan **200 KB/foto**.
- Supabase Free: 500 MB DB, 1 GB storage, 5 GB egress/bulan (tanpa backup harian).
- Supabase Pro: $25/bln ≈ Rp400.000; **realistis Rp450.000–460.000** termasuk PPN digital ±11% + selisih kurs/biaya kartu. 8 GB DB, 100 GB storage, 250 GB bandwidth, backup harian.

**Ambang pindah ke Supabase Pro**
- Naik saat **≥8–10 pelanggan berbayar** (netPro ≥ Rp58rb × 8 ≈ biaya Pro) **ATAU** resource mencapai **70%** (DB >400 MB, storage >700 MB, egress >3,5 GB/bulan) — kesehatan resource dipantau via alert.

**Kapasitas perkiraan per 1 proyek Pro (planning, untuk desain kuota):**

| Profil | Kuota padan | Bisnis per Pro | Infra/bisnis/bln |
|---|---|---:|---:|
| Kecil (pengguna Gratis) | 30 produk, 15 foto, 300 tx | ±150 | ±Rp3.000 (biaya murni, bukan break-even) |
| Sedang (Pro) | 150 produk, 100 foto, 1.500 tx | ±50 | ±Rp9.000 |
| Besar (Bisnis) | 400 produk, 300 foto, 4.000 tx | ±12 | ±Rp38.000 |

Catatan: angka di atas adalah estimasi desain, bukan hasil pengukuran beban. **Egress foto adalah pengikat tersembunyi** — perlu optimasi: thumbnail/transform Supabase untuk daftar, cache/CDN, kompresi client; batasi Free ±40–50 user per proyek sampai egress terukur. Margin Pro (59rb) ≈ Rp49rb/bisnis; Bisnis (129rb) ≈ Rp90rb/bisnis setelah infra & fee.

---

## 5. Siklus hidup langganan

Status langganan dipisahkan dari status pembayaran invoice.

```
Gratis/baru ──▶ trial Pro (14h) ──▶ active ──(gagal bayar saat renewal)──▶ grace (7 hari) ──▶ expired (read-only)
                                     ▲                                             │
                                     └──────────── bayar (webhook sukses) ◀────────┘
expired ──(90 hari)──▶ archived (data tetap ada; foto arsip boleh diringankan setelah pemberitahuan)
```

- **trialing**: 14 hari fitur Pro, sekali per akun terverifikasi; upgrade saat trial → trial berakhir, periode berbayar mulai langsung.
- **active**: semua fitur sesuai kuota berjalan.
- **grace** (7 hari): akses tulis penuh; tampilkan peringatan menonjol; pengingat H-7/H-3/H-0/H+2 (banner; WA/email fase berikut).
- **expired**: **read-only** — pemilik masih bisa melihat data/riwayat sesuai retensi; transaksi baru, produk baru, upload foto, dan perubahan stok diblokir. Data **tidak dihapus**.
- **archived**: setelah 90 hari tidak aktif; data transaksi tetap; foto arsip boleh dipadatkan/dibersihkan setelah pemberitahuan (hemat storage).
- **Renewal**: invoice dibuat H-3 sebelum `period_end`. Bayar sebelum/di dalam grace → periode baru memperpanjang dari `period_end` lama (tidak memotong masa grace). Bayar setelah expired → periode baru mulai dari waktu pembayaran.
- **Upgrade**: berlaku segera; biaya prorasi = `ceil((harga_baru − harga_lama) × sisa_hari / hari_periode)`, minimal 0; catat `proration_invoice_id` agar tidak dobel. Upgrade dari trial: bayar penuh, periode mulai sekarang.
- **Downgrade**: berlaku di renewal berikutnya; simpan `scheduled_plan_code`. Jika data sudah melebihi kuota paket baru → mode read-only untuk fitur terdampak sampai pengguna menghapus data atau menambah paket; tampilkan pratinjau sebelum konfirmasi.
- **Pembatalan**: `cancel_at_period_end = true`; akses penuh sampai akhir periode.
- **Void transaksi**: tidak mengembalikan kuota transaksi bulanan (kecuali kebijakan admin).
- **Refund**: tahunan dibayar di muka; tidak ada refund tunai setelah 7 hari sejak pembayaran. Kredit prorata manual hanya bila layanan gagal (kebijakan admin).

---

## 6. Alur pembayaran Paywuz

1. Pengguna memilih paket di halaman **Langganan** (upgrade/renewal/top-up).
2. Client memanggil Edge Function `paywuz-create-invoice` (JWT user). Server:
   - menghitung `amount` dari tabel paket (snapshot `plan_code`, `billing_cycle`, `amount`, `period_end_before` ke invoice);
   - menolak bila masih ada invoice `pending` untuk bisnis yang sama (satu invoice pending per bisnis);
   - membuat `invoice.number` acak (bukan sekuensial) yang dipakai sebagai `orderId` Paywuz;
   - memanggil Paywuz API v2: QRIS `POST /v2/transactions/qris` (berlaku ~60 menit) atau VA `POST /v2/transactions/va` (~720 menit); `metadata` = {business_id, invoice_id, plan_code};
   - menyimpan `payment_url`, `qr_string`/`va_number`, `expires_at`, `provider_order_id`.
3. Client menampilkan QR / nomor VA / tombol buka `payment.url` + status menunggu + hitung mundur (realtime via SELECT policy `invoices` per bisnis).
4. Webhook Paywuz ke Edge Function `paywuz-webhook`:
   - verifikasi `X-Paywuz-Signature` = HMAC-SHA256(raw body, API key), timing-safe;
   - simpan `X-Paywuz-Delivery` unik di `webhook_events`; ACK 2xx < 15 detik; jangan tandai processed sebelum transaksi DB selesai (gagal → 5xx agar di-retry);
   - panggil RPC tunggal **`apply_payment(invoice_id, event, payload)`**: kunci baris invoice `FOR UPDATE`, cek status masih `pending`/`paid_needs_review`, cocokkan `orderId` & `amount`; jika sudah `paid` → no-op (idempotent); tandai invoice `paid`, aktifkan/perpanjang langganan dari snapshot invoice, catat `subscription_events`;
   - tangani event/urutan ganda & tidak berurutan (`settlement` lalu `paid`): ranking event, hanya satu yang mengeksekusi perpanjangan.
5. **Double-pay**: bila invoice kedua dibayar saat langganan sudah diperpanjang invoice lain (`period_end` sudah berubah) → invoice ditandai `paid_needs_review`, tidak auto-extend; admin memutuskan refund/kredit.
6. **Reconcile** (`paywuz-reconcile`, terjadwal): ambil invoice `pending` → cek `GET /v2/transactions/:orderId` (jangan tahan lock saat HTTP); panggil `apply_payment` yang sama; expire invoice lewat `expires_at` (+skew) hanya bila Paywuz tidak bilang lunas.
7. Invoice kedaluwarsa → pengguna membuat invoice baru.

**Biaya (fee)**
- QRIS: flat Rp290 + 0,7% → ditanggung **merchant** (`feePaidBy: "merchant"`); pembeli bayar pas harga paket.
- VA: flat ±Rp3.400 → hanya untuk paket tahunan/nominal besar, atau ditanggungkan ke pembeli dengan rincian jelas.
- Limit Paywuz: create 60/menit, cek status 120/menit, cancel 20/menit.

---

## 7. Skema database

Semua tabel di `public` dengan RLS aktif. Penulisan pengguna via RPC terkontrol; Edge Function memakai service role.

**plans** — `code` (PK: free/pro/bisnis/jaringan), `name`, `price_monthly` int, `price_yearly` int, `limits` jsonb (produk, foto, transaksi_bulanan, retensi_hari, watermark), `is_active`, `sort_order`.

**subscriptions** — satu baris per bisnis (unik `business_id`):
`id`, `business_id` FK, `plan_code` FK plans, `billing_cycle` (monthly|yearly), `scheduled_plan_code` FK plans null, `status` (trialing|active|grace|expired|archived), `current_period_start`, `current_period_end`, `grace_until`, `trial_end`, `trial_used` bool, `cancel_at_period_end` bool, `started_at`, `ended_at`, `created_at`, `updated_at`.

**invoices** — `id`, `business_id`, `subscription_id`, `number` unik acak, `plan_code`, `billing_cycle`, `amount` int, `fee_amount` int, `fee_payer`, `total_payment` int, `net_amount` int, `status` (pending|paid|paid_needs_review|expired|cancelled|failed), `provider` ('paywuz'), `provider_order_id` unik, `provider_trx_id`, `payment_url`, `qr_string`, `va_number`, `period_end_before`, `proration_invoice_id`, `expires_at`, `paid_at`, `created_at`.
- Partial unique index: **satu invoice `pending` per `business_id`**.

**webhook_events** — `id`, `provider`, `provider_delivery_id` unik, `event`, `payload` jsonb, `processed_at`, `created_at`.

**usage_counters** — `business_id`, `period` ('YYYY-MM', Asia/Jakarta), `trx_count` int, `storage_bytes` bigint, `updated_at`, PK (`business_id`, `period`).

**subscription_events** — audit: `id`, `business_id`, `type` (created|trial_started|activated|extended|upgraded|downgraded|payment_failed|grace_started|expired|archived|paid_needs_review), `data` jsonb, `created_at`.

**Penegakan kuota (server-side)**
- RPC `entitlements(business_id)` → status langganan + limit paket + pemakaian (produk, foto, transaksi bulan ini).
- `checkout_order`: dalam transaksi yang sama, update `usage_counters` atomik (`insert … on conflict do update set trx_count = trx_count + 1 where trx_count < limit returning`); tolak bila langganan expired/archived atau kuota penuh. Rekonsiliasi counter berkala dari tabel `orders`.
- Tambah produk / upload foto: cek jumlah produk & total foto (hitung dari `storage.objects` prefix `business_id/` atau counter) + status langganan.
- **RLS tulis** (products, categories, orders, stock_movements) mensyaratkan langganan `trialing|active|grace`; `for all` diganti select + policy tulis terpisah. `void_order` dan `adjust_stock` juga cek status.
- `invoices`: SELECT policy per `business_id` (untuk status realtime); INSERT/UPDATE hanya service role.
- Retensi laporan = filter query server, bukan hapus.

---

## 8. Arsitektur teknis

- **Supabase Edge Functions** (Deno):
  - `paywuz-create-invoice` — butuh JWT pengguna; validasi bisnis & paket; snapshot invoice; panggil Paywuz; kembalikan instruksi bayar.
  - `paywuz-webhook` — publik; verifikasi HMAC; idempotent; panggil `apply_payment`.
  - `paywuz-reconcile` — terjadwal; cek pending & kedaluwarsa.
  - Modul bersama: verifikasi HMAC, `apply_payment`, reconcile.
- **Helper SQL**: `apply_payment(invoice_id, …)`, `entitlements(business_id)`, `assert_can_write(business_id)`.
- **Secret**: `PAYWUZ_API_KEY` (sandbox `pk_sand_…`, lalu live `pk_live_…`), opsional `PAYWUZ_BASE_URL`.
- **Client (Expo web + Android)**: halaman Langganan, banner status, modal paywall, tampilan QR/VA/tautan, riwayat invoice. Komunikasi via RPC/Edge Function; hanya membaca entitlement dari server.
- **Paywuz dashboard**: daftar proyek, setujui website `karyawanku.web.id`, URL webhook = `https://<ref>.supabase.co/functions/v1/paywuz-webhook`.

---

## 9. UX halaman Langganan

Bahasa manusia, hindari jargon ("grace/expired/read-only/prorasi").

- Kartu paket aktif + status: "Aktif sampai 16 Jan 2027" / "Masa aktif habis dalam 3 hari" / "Langganan berakhir".
- Bar pemakaian: produk, foto, transaksi bulan ini.
- Tombol **Upgrade**, **Perpanjang**, **Ganti paket**; riwayat invoice bernomor yang bisa dilihat/diunduh ulang; rincian harga sebelum bayar (paket, periode, total).
- Halaman pembayaran: QR code (QRIS default), nomor VA, tombol "Buka halaman pembayaran", hitung mundur, status realtime "Menunggu pembayaran → Lunas"; QR kedaluwarsa → tombol "Buat kode baru".
- Copy contoh:
  - 80%: "Kuota transaksi bulan ini terpakai 80%. Masih cukup ±60 transaksi lagi." + tombol "Lihat Paket".
  - 100%: "Kuota transaksi bulan ini sudah penuh. Transaksi baru bisa dicatat setelah upgrade." Tombol utama "Upgrade Sekarang".
  - Grace: "Masa aktif habis dalam 3 hari. Perpanjang sekarang agar kasir tetap jalan."
  - Expired: "Langganan berakhir. Data kamu aman — hanya transaksi baru yang terkunci." + "Perpanjang".
  - Berhasil: "Pembayaran diterima. Paket Pro aktif sampai 16 Jan 2027." + nomor invoice.
- Modal paywall selalu sertakan alasan + 1 aksi; tombol bantuan "Sudah bayar tapi belum aktif?".
- Pratinjau downgrade: "Paket baru batas 30 produk, kamu punya 47. Hapus 17 produk dulu." Jaminan "data tidak dihapus" tertulis di layar expired/downgrade.
- Watermark Gratis dijelaskan sebagai fitur paket, bukan jebakan.

---

## 10. Keamanan & anti-abuse

- Semua kuota dicek server-side dan atomik; jangan percaya client.
- Satu bisnis aktif per pemilik; trial sekali per akun terverifikasi (email/phone OTP; fase awal: email terverifikasi).
- Foto dikompres di client (≤300 KB); batas per file & total storage per bisnis; bersihkan objek orphan saat hapus produk/ganti foto.
- Rate limit endpoint laporan/pembuatan invoice; webhook wajib signature valid.
- Tidak ada penghapusan data otomatis saat expired; hanya read-only.
- Audit setiap perubahan status langganan di `subscription_events`.

---

## 11. Tahapan implementasi

1. **Phase 0 — Sandbox**: buat proyek Paywuz (sandbox), simpan API key di secret Supabase, daftarkan URL webhook, uji 1 transaksi QRIS sandbox.
2. **Phase 1 — Data**: migrasi tabel (`plans`, `subscriptions`, `invoices`, `webhook_events`, `usage_counters`, `subscription_events`) + kolom snapshot + partial unique index pending invoice + seed paket.
3. **Phase 2 — Server**: helper SQL (`entitlements`, `apply_payment`, `assert_can_write`) + penegakan kuota di `checkout_order` + RLS tulis; Edge Functions create/webhook/reconcile.
4. **Phase 3 — Uji sandbox**: webhook ganda, out-of-order, double-pay, checkout paralel, expired read-only, reconcile.
5. **Phase 4 — Client**: halaman Langganan, tampilan QR/VA, banner & paywall, integrasi kuota di kasir/produk/stok, riwayat invoice.
6. **Phase 5 — Go-live**: KYC & API key live Paywuz, uji 1 pembayaran nyata, monitor.

---

## 12. Risiko & mitigasi

| Risiko | Mitigasi |
|---|---|
| Abuse tier Gratis (DB/egress/storage) | Hard cap server-side, kompres foto, watermark, batas Free per proyek (±40–50) sampai egress terukur, verifikasi akun |
| Egress foto membengkak | Thumbnail/transform untuk daftar, cache/CDN, kompresi client, monitoring 70% |
| Webhook ganda/terlambat/tidak berurutan | `apply_payment` idempotent + lock invoice, delivery unik, ranking event, reconcile terjadwal |
| Double-pay dua invoice pending | Partial unique index satu pending per bisnis; `paid_needs_review` bila `period_end` sudah berubah |
| Perubahan harga antara create dan bayar | Snapshot `plan_code`/`amount`/`period_end_before` di invoice |
| Fee VA membengkak | VA hanya untuk tahunan/nominal besar atau bebankan ke pembeli |
| Biaya tersembunyi Supabase | Hitung pajak/kurs (Rp450–460rb), ambang ≥8–10 pelanggan, alert resource 70% |
| Support > biaya infra | Harga Pro Rp59rb, Bisnis Rp129rb; prioritas hanya di Bisnis; ukur beban |
| Data melebihi kuota setelah downgrade | Read-only terdampak, tidak hapus data; pratinjau sebelum konfirmasi |
| Refund tahunan | Kebijakan tertulis: tanpa refund tunai >7 hari; kredit manual bila layanan gagal |
| Kebocoran API key | Hanya di secret Supabase; rotasi bila perlu |

---

## 13. Metrik & kanal (fase berikut)

- **Funnel**: daftar → aktivasi (≥1 transaksi) → pakai 7 hari → upgrade Pro → retensi/ churn.
- **Metrik**: MRR, ARPU, konversi Gratis→Pro, churn bulanan, pemakaian kuota rata-rata.
- **Dunning**: banner in-app dulu; lanjut WhatsApp/email H-7/H-3/H-0/H+2, tombol "Sudah bayar tapi belum aktif?".

---

## 14. Keputusan PM (final draft — dapat diubah Reval)

1. Harga: Gratis Rp0; **Pro Rp59.000/bln (Rp590.000/thn)**; **Bisnis Rp129.000/bln launch (normal Rp149.000; Rp1.290.000/thn)**.
2. Kuota: Gratis 30 produk/15 foto/300 tx/retensi 90 hari/watermark; Pro 150/100/1.500/12 bulan; Bisnis 400/300/4.000/24 bulan.
3. Gratis permanen dengan hard cap; trial Pro 14 hari sekali per akun.
4. Grace **7 hari**; expired **read-only** (data aman, tidak dihapus); foto arsip boleh dipadatkan setelah pemberitahuan.
5. Top-up kuota: Rp10.000/+1.000 tx atau +50 foto.
6. Fee QRIS ditanggung merchant; VA untuk tahunan/nominal besar atau dibebankan ke pembeli.
7. Prorasi upgrade sederhana (selisih sisa hari); downgrade di renewal; catat prorasi agar tidak dobel.
8. Naik Supabase Pro saat ≥8–10 pelanggan berbayar atau resource 70%.
9. Fitur staf & multi-cabang tidak dijual sampai rilis; paket Jaringan ditunda.

**Masih perlu keputusan Reval:** setuju Rp59rb & Rp129rb (launch), atau tetap Rp49rb & Rp149rb?
