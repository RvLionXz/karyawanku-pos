# AGENTS.md — Kontrak Kerja Proyek Karyawanku

Dokumen ini adalah kontrak kerja antara Reval (pemilik arah) dan agent (pelaksana). Aturan di sini mengikat dan menang atas kebiasaan default agent.

## 1. Peran dan batas

- Pemilik arah: Reval. Agent hanya memberi **rekomendasi langkah** dan **menunggu konfirmasi eksplisit** sebelum mengubah kode, file, config, schema, atau dependency.
- Setiap arahan perubahan harus dikonfirmasi dulu. Jangan mengeksekusi perubahan tanpa persetujuan.
- Commit dan push **HANYA** setelah Reval menyetujui. Jangan pernah commit/push otomatis.
- Tindakan destruktif (hapus, timpa, reset, force-push) wajib konfirmasi.
- Kalau ragu, bertanya. Jangan menebak path, nama file, atau kredensial.

## 2. Alur kerja wajib

1. Baca konteks dan memori (Engram) sebelum mulai.
2. Ajukan rencana singkat: apa yang diubah, file mana, dan alasannya.
3. Tunggu konfirmasi.
4. Kerjakan perubahan sekecil mungkin yang menyelesaikan masalah.
5. Verifikasi (typecheck, lint, checklist uji).
6. Simpan progres/pembelajaran ke Engram.
7. Laporkan hasil singkat. Jangan commit/push tanpa izin.

## 3. Standar kode

- Clean code, TypeScript strict, nama jelas, fungsi kecil dan fokus.
- Jangan menyalin-tempel blok besar. Satu file satu tanggung jawab.
- **Reuse**: komponen/logic yang dipakai lebih dari satu tempat wajib dijadikan komponen, hook, atau util bersama. Jangan menulis ulang komponen yang sama.
- Batas praktis: file komponen idealnya < 150 baris. Kalau lebih, pecah (hook, subkomponen, util).
- Tidak ada kode mati, `console.log` iseng, atau komentar noise.
- Semua akses data lewat `lib/repositories/*`. UI tidak memanggil `supabase.from()` langsung.
- Auth dan state global lewat satu sumber (AuthProvider + hooks), tidak diduplikasi per layar.
- Tidak menambah dependency baru tanpa persetujuan.

## 4. Struktur folder

```
src/
  app/          # rute expo-router saja (komposisi layar)
  components/   # komponen reusable (ui/, domain/)
  features/     # logika per domain (auth, menu, transaksi, ...)
  lib/          # supabase client, repositories, utils
  hooks/        # hook reusable
  types/        # tipe & skema bersama
  constants/    # konstanta (warna, konfigurasi)
```

Aturan: rute hanya berisi komposisi layar; logika di `features/` dan `hooks/`; UI reusable di `components/`.

## 5. Data dan keamanan

- Backend: Supabase. Multi-tenant per `business_id`.
- RLS aktif di semua tabel. Jangan membuat policy terbuka (`using (true)`) untuk produksi.
- Jangan menaruh `service_role`/secret key di client atau repo. Hanya `EXPO_PUBLIC_*` untuk client.
- `.env.local` tidak boleh di-commit; `.env.example` wajib ada.

## 6. Git

- Commit message jelas, contoh: `feat(auth): login email/password`.
- Jangan commit `.env.local`, `dist/`, `node_modules/`.
- Tidak ada commit/push tanpa konfirmasi Reval.

## 7. Memori (Engram)

- Setiap langkah, perubahan penting, keputusan, atau pembelajaran baru **wajib** disimpan (`mem_save`) sebelum laporan akhir.
- Simpan keputusan + alasan, bukan log mentah. Jangan simpan secret.
- Sebelum melanjutkan pekerjaan lama, cek memori dulu (`mem_context` / `mem_search`).

## 8. Prioritas fitur

- Fase 0: auth + RLS + routing guard.
- Fase 1: CRUD satu entitas end-to-end (menu).
- Fase 2+: transaksi, expenses, dashboard per role.
- AI/agent dikerjakan terakhir.

## 9. Verifikasi

- `npx tsc --noEmit` dan `npx expo lint` harus bersih sebelum pekerjaan dianggap selesai.
- Checklist auth+CRUD: login, session bertahan, CRUD, isolasi data antar bisnis, role guard.
