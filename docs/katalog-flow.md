# Katalog — kontrak interaksi & CRUD

Status: revisi berdasarkan koreksi Reval. Acuan: `sitemap.md`. Desain dan prototype: `UI:UX/UI:UX.figcraft`, seluruh layar/form/dialog/state pada satu page **04 — Pages**.

## Tujuan dan hak akses

Katalog dipakai untuk menemukan menu serta mengelola nama, kategori, harga, HPP, foto, dan status jualnya. Ini layar administrasi, bukan layar memasukkan pesanan.

| Pengguna | Lihat/cari/filter/detail | HPP/margin | Tambah/edit/status/kategori |
|---|---|---|---|
| Owner | Ya | Ya | Ya |
| Kasir | Ya | Disembunyikan | Tidak |
| Marketing, finance | Ya | Ya | Tidak |
| Dapur | Tidak; kembali ke home role | Tidak | Tidak |

## List dan aksi per menu

- Header: **Katalog menu**, jumlah menu, **Tambah menu**, **Kelola kategori** (dua aksi terakhir owner).
- Cari nama, filter status **Semua/Aktif/Nonaktif**, pemilih kategori terpisah, urutan nama/harga/margin. Jangan mencampur status dan kategori menjadi satu kelompok pilihan.
- Kartu: gambar/fallback bermakna, nama, kategori, harga, badge status. Margin hanya muncul untuk role yang berhak; nilai sehat netral, <20% peringatan, ≤0% bahaya, HPP kosong tertulis **Margin belum tersedia**. Badge promo hanya jika ada promo aktif.
- Klik nama/gambar atau **Detail** → detail. Owner mendapat **Edit** dan **⋯**. Tidak ada switch di kartu, daftar, atau detail.
- **⋯** membuka menu aksi: **Lihat detail**, **Edit menu**, **Nonaktifkan menu** (atau **Aktifkan kembali**). Tidak ada duplikasi/hapus permanen yang tidak diminta.
- Selesai menyimpan/menutup detail kembali ke pencarian, filter, urutan dan posisi daftar sebelumnya. **Muat lagi** menambah hasil; tidak membuat pagination baru.
- Mobile: tombol tambah di header; detail/form halaman penuh, menu aksi bottom sheet. Daftar bisa digulir; jangan memotong akses kontrol untuk memaksakan semua isi muat satu layar.

## Alur menu (create, read, update, pengganti delete)

| Pemicu | Tampilan | Isi/aturan | Aksi & hasil |
|---|---|---|---|
| Tambah menu | Halaman form, web maksimal 640px; mobile penuh | Nama*, kategori opsional (Tanpa kategori), harga jual*, HPP opsional, status jual, gambar opsional | **Simpan menu** / **Batal**. Sukses → list + toast; form gagal tetap utuh |
| Detail | Dialog web; halaman penuh mobile | Nama, gambar/fallback, kategori, harga, HPP/margin sesuai role, status, penjelasan tersedia/tidak tersedia di Kasir | **Tutup**; owner **Edit menu**. Tidak mengubah data |
| Edit | Form yang sama, terisi | Semua field lama; pilihan **Status jual: Aktif / Nonaktif** memakai Select. Pilihan belum berlaku sebelum disimpan | **Simpan perubahan** / **Batal**; tidak ada perubahan → Simpan nonaktif |
| ⋯ → Nonaktifkan | Dialog konfirmasi | Sebut nama menu. “Tidak akan tersedia untuk pesanan baru. Riwayat transaksi tetap tersimpan. Promo menu ini disembunyikan.” | **Batal** / **Nonaktifkan**. Ubah hanya setelah berhasil; gagal tetap Aktif + pesan coba lagi |
| ⋯ → Aktifkan kembali | Dialog konfirmasi | Sebut nama menu; tersedia lagi di Kasir; tampilkan harga jual agar owner tahu harga yang dipulihkan | **Batal** / **Aktifkan menu**. Gagal tetap Nonaktif |
| Kembali/Batal/tutup form kotor | Dialog buang perubahan | “Perubahan belum disimpan”; data apa yang dibuang tidak perlu ditampilkan ulang | **Tetap mengedit** / **Buang perubahan**. Tidak muncul untuk form belum berubah |

Tidak ada hapus permanen menu: sitemap menetapkan nonaktif via flag agar riwayat aman. Perubahan nama/harga/HPP tidak menulis ulang snapshot transaksi lama. Perubahan harga saat checkout diperiksa ulang oleh server sesuai kontrak order.

### Field dan validasi

| Field | Default | Validasi & bantuan |
|---|---|---|
| Nama menu* | Kosong | Trim; wajib; kesalahan tampil di bawah field. Jangan mengarang aturan unik nama menu |
| Kategori | Tanpa kategori | Pilih kategori bisnis aktif. Opsi **Kelola kategori** menuju pengelolaan; draft menu dipertahankan |
| Harga jual* | Kosong | Integer rupiah >0; bukan angka negatif/desimal |
| HPP | Kosong | Integer ≥0 atau kosong/null; 0 valid dan berbeda dari kosong. Kosong → margin belum tersedia |
| Margin (read-only) | Belum tersedia | `(harga−hpp)/harga ×100%`; update preview saat harga/HPP valid. HPP di atas harga diizinkan dengan peringatan rugi, bukan diblokir |
| Status jual | Aktif | Select **Aktif / Nonaktif** dengan penjelasan; tidak ada switch. Perubahan berlaku setelah Simpan |
| Foto | Tanpa foto | Opsional; pilih/ganti/hapus foto, preview, progres, retry. Panduan desain JPG/PNG ≤2MB; batas harus ditegakkan ulang saat implementasi upload |

Form menyimpan hanya setelah semua valid dan upload yang dipilih selesai. Error upload tidak diam-diam membuang foto: **Coba lagi** atau **Hapus foto** secara eksplisit. Submit loading mencegah kirim ganda; input/draft tidak hilang bila jaringan gagal.

## Kategori (CRUD lengkap)

| Pemicu | Dialog | Isi | Hasil |
|---|---|---|---|
| Kelola kategori | Daftar kategori web; halaman penuh mobile | Nama kategori, jumlah menu, **Tambah kategori**, aksi **Ubah/Hapus** per baris | Tutup kembali ke asal (list atau form dengan draft tetap utuh) |
| Tambah kategori | Form singkat; menggantikan dialog pengelola | Nama kategori* | **Batal / Simpan kategori**. Nama kosong ditolak; duplikat dalam bisnis dicegah dengan pesan jelas |
| Ubah nama kategori | Form yang sama, terisi | Nama lama, nama baru*; jumlah menu yang ikut berubah labelnya | **Batal / Simpan nama**; bukan membuat kategori baru |
| Hapus kategori | Konfirmasi | Nama kategori + jumlah menu terdampak; “Menu tidak dihapus. Kategori menu menjadi Tanpa kategori.” | **Batal / Hapus kategori**. Jumlah 0 tetap dijelaskan; error mempertahankan kategori |

Dialog kategori tidak ditumpuk bertingkat. Form/konfirmasi menggantikan pengelola, lalu kembali ke pengelola saat selesai/batal. Urutan fokus kembali ke pemicu. Kategori yang dihapus dari layar lain membuat picker refresh, bukan menyimpan referensi usang.

## Daftar tampilan yang harus bisa direview

1. Katalog owner web dan mobile, tanpa switch.
2. Menu aksi aktif dan nonaktif.
3. Detail web dan mobile; versi kasir tanpa HPP/margin/aksi edit.
4. Tambah menu web/mobile, edit terisi web/mobile.
5. Form validasi gagal, menyimpan, simpan gagal (data tetap ada), upload progres/gagal.
6. Konfirmasi nonaktifkan, aktifkan kembali, dan buang perubahan.
7. Kelola kategori; tambah; ubah nama; hapus berdampak; kategori kosong/validasi/error.
8. List loading, katalog kosong, pencarian tanpa hasil, gagal muat + coba lagi, offline.
9. Setelah simpan/status berhasil: daftar terbaru + toast yang menyebut aksi dan nama menu.

## Kontrak state dan aksesibilitas

- Loading berbeda dari kosong/error. Gagal memuat tidak boleh menampilkan “belum ada menu”.
- Kosong owner → Tambah menu; role baca → hubungi owner. No-result → **Reset filter**. Error → **Coba lagi**.
- Offline: jelaskan data terakhir; perubahan diblokir, draft tetap ada. Tidak menjanjikan antrean mutasi offline.
- Modal: judul jelas, fokus masuk/focus trap, Escape/tutup bila aman, fokus kembali ke pemicu. Konfirmasi berisiko tidak ditutup dengan klik latar; saat proses tidak dapat dikirim ulang.
- Halaman form: fokus ke error pertama setelah submit; label/helper selalu terlihat; keyboard/safe-area tidak menutup tombol simpan di mobile.
- Kontrol akses diperiksa ulang saat menyimpan. Role berubah/sesi habis → hentikan mutasi dan pertahankan draft untuk login ulang.
- Prototype FigCraft memperlihatkan perpindahan layar dengan data contoh; validasi, upload, dan penyimpanan nyata dikerjakan saat coding, bukan diklaim berjalan dari mockup.
- Jalur contoh prototype: **Es Kopi Susu** (Detail/Edit/Nonaktifkan) dan **Roti Bakar** (Detail/Edit/Aktifkan kembali). Kartu lain memperlihatkan layout; prototype tidak mengikat data dinamis. State error/loading/unggah/offline dapat diperiksa langsung di canvas.
- Pemilihan foto memakai picker file/foto bawaan platform. Izin ditolak atau pengguna membatalkan tidak menghapus draft; pilihan ganti/hapus foto tetap tersedia. Tidak membuat dialog aplikasi yang berpura-pura menjadi permission OS.
- Jika data berubah di sesi lain atau menu sudah tidak ditemukan, jangan menimpa diam-diam: tampilkan pesan, pertahankan isian yang aman, dan tawarkan memuat data terbaru. Tidak menambah layar audit-log di luar sitemap.
