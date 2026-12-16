# Edge Functions Paywuz — Karyawanku

Dokumen singkat untuk penagihan langganan via Paywuz (lihat `docs/langganan.md` bagian 6 dan 8).

## Secret yang harus diset

| Secret | Wajib | Keterangan |
|---|---|---|
| `PAYWUZ_API_KEY` | ya | API key Paywuz (sandbox `pk_sand_…`, live `pk_live_…`). Jangan pernah commit. |
| `CRON_SECRET` | ya | Header `x-cron-secret` untuk `paywuz-reconcile`. Buat string acak panjang. |
| `PAYWUZ_BASE_URL` | tidak | Default `https://api.paywuz.id/v2`. |

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY` sudah disediakan otomatis oleh Supabase Edge Functions.

```bash
supabase secrets set PAYWUZ_API_KEY=ganti-dengan-key \
  CRON_SECRET=ganti-dengan-secret-acak \
  PAYWUZ_BASE_URL=https://api.paywuz.id/v2
```

## Deploy

`supabase/config.toml` sudah mengatur `verify_jwt` (`create-invoice` true, `webhook` & `reconcile` false), jadi cukup:

```bash
supabase functions deploy paywuz-create-invoice
supabase functions deploy paywuz-webhook
supabase functions deploy paywuz-reconcile
```

## URL webhook

Daftarkan di dashboard Paywuz:

```
https://<ref-proyek>.supabase.co/functions/v1/paywuz-webhook
```

Webhook memverifikasi header `X-Paywuz-Signature` = HMAC-SHA256(raw body, `PAYWUZ_API_KEY`) dengan format `sha256=<hex>` (tanpa prefix juga diterima).

## Uji buat invoice

```bash
curl -X POST "https://<ref-proyek>.supabase.co/functions/v1/paywuz-create-invoice" \
  -H "Authorization: Bearer <access_token_pengguna>" \
  -H "Content-Type: application/json" \
  -d '{
    "plan_code": "pro",
    "billing_cycle": "monthly",
    "method": "qris",
    "customer": {
      "name": "Nama Pemilik",
      "phone": "081234567890",
      "email": "pemilik@example.com"
    }
  }'
```

Paket `free` ditolak (tidak dijual). `customer` wajib lengkap untuk `method: "qris"`; untuk `va` boleh kosong dan akan memakai data bisnis/akun.

## Reconcile

`paywuz-reconcile` menerima `GET` atau `POST` dengan header `x-cron-secret`. Jadwalkan lewat cron/pg_cron setiap beberapa menit:

```bash
curl -X POST "https://<ref-proyek>.supabase.co/functions/v1/paywuz-reconcile" \
  -H "x-cron-secret: <CRON_SECRET>"
```

## Catatan

- Kode **belum diuji live** ke API Paywuz asli (API key belum ada). Asumsi bentuk respons Paywuz: field data bisa dibungkus `{ data: ... }` atau langsung, dengan `id`, `status`, `payment.{url,qrString,vaNumber,expiresAt}`; fallback `url`/`vaNumber`/`expiresAt` di level atas. Verifikasi ulang saat uji sandbox.
- Jangan commit secret atau log payload sensitif.
