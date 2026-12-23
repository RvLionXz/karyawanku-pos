// Inject SEO + AEO/GEO metadata ke dist/index.html setelah `expo export`
// (output SPA "single"). Expo tidak menerapkan +html.tsx pada output single,
// jadi meta + konten statis disuntik pasca-build.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'dist', 'index.html');

if (!existsSync(file)) {
  console.error('inject-seo: dist/index.html tidak ada — jalankan expo export dulu.');
  process.exit(1);
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

const SITE = 'https://karyawanku.web.id';
const GITHUB = 'https://github.com/RvLionXz/karyawanku-pos';
const TITLE = 'Karyawanku POS — Aplikasi Kasir & Laporan untuk Warung UMKM';
const OG_IMAGE = `${SITE}/og-image.png`;
const OG_IMAGE_ALT = 'Karyawanku POS — aplikasi kasir dan laporan untuk warung UMKM';
const DESC =
  'Karyawanku POS: aplikasi kasir web & Android untuk warung dan UMKM. Transaksi cepat, stok otomatis, laporan penjualan, multi-metode pembayaran, mulai gratis.';

const faqs = [
  {
    q: 'Apakah Karyawanku bisa dipakai di HP dan komputer?',
    a: 'Bisa. Karyawanku berjalan di browser web maupun di aplikasi mobile, jadi kasir bisa dipakai dari perangkat apa pun.',
  },
  {
    q: 'Apakah butuh koneksi internet?',
    a: 'Ya, cukup koneksi internet ringan. Data tersimpan otomatis di cloud sehingga aman dan bisa diakses dari perangkat lain.',
  },
  {
    q: 'Apakah ada paket gratis dan trial?',
    a: 'Ada. Paket Gratis permanen untuk mulai jualan dengan 30 produk dan 300 transaksi per bulan. Paket Pro juga bisa dicoba gratis 14 hari sekali per akun.',
  },
  {
    q: 'Bisakah upgrade kapan saja?',
    a: 'Bisa. Upgrade berlaku setelah pembayaran terkonfirmasi, tanpa menghapus data tokomu. Opsi berhenti berlangganan akan segera hadir.',
  },
  {
    q: 'Berapa harga paket tahunan?',
    a: 'Pro Rp590.000/tahun dan Bisnis Rp1.290.000/tahun, hemat sekitar 2 bulan dibanding bulanan. Harga launch Bisnis Rp129.000/bulan dari normal Rp149.000.',
  },
  {
    q: 'Bagaimana kalau kuota transaksi habis?',
    a: 'Sementara ini kamu bisa upgrade paket untuk menambah kuota. Top-up kuota (Rp10.000 untuk +1.000 transaksi atau +50 foto) akan segera hadir.',
  },
  {
    q: 'Apakah data toko saya aman?',
    a: 'Data dienkripsi dan dipisah per toko, sehingga hanya akun yang berhak yang bisa mengaksesnya.',
  },
  {
    q: 'Bisakah mengelola lebih dari satu cabang?',
    a: 'Fitur multi-cabang belum tersedia dan sedang kami siapkan — akan segera hadir. Saat ini Karyawanku dirancang untuk satu toko per akun.',
  },
];

const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      url: `${SITE}/`,
      name: 'Karyawanku POS',
      inLanguage: 'id-ID',
      description: DESC,
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE}/#app`,
      name: 'Karyawanku POS',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web, Android',
      url: `${SITE}/`,
      description: DESC,
      inLanguage: 'id-ID',
      softwareVersion: pkg.version,
      featureList: [
        'Kasir cepat: keranjang, diskon, catatan, dan multi-metode pembayaran (tunai, QRIS, e-wallet, transfer)',
        'Produk & stok: kelola produk dan kategori, stok otomatis, riwayat perubahan stok, peringatan stok menipis',
        'Laporan penjualan: omzet, produk terlaris, metode pembayaran, riwayat dan detail transaksi dengan filter periode',
        'Tersedia di web dan Android dari satu akun',
        'Data tiap toko terisolasi (multi-tenant) dan hanya bisa diakses akun yang berhak',
      ],
      screenshot: OG_IMAGE,
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'IDR',
        lowPrice: '0',
        highPrice: '129000',
        offerCount: 3,
        url: `${SITE}/#harga`,
      },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'Karyawanku',
      url: `${SITE}/`,
      logo: {
        '@type': 'ImageObject',
        url: OG_IMAGE,
        width: 1200,
        height: 630,
      },
      founder: {
        '@type': 'Person',
        name: 'Reval Maulidan',
        url: 'https://github.com/RvLionXz',
      },
      sameAs: [GITHUB],
    },
  ],
};

const head = [
  `<title>${TITLE}</title>`,
  `<meta name="description" content="${DESC}" />`,
  `<meta name="keywords" content="aplikasi kasir, POS, warung, UMKM, laporan penjualan, stok, Karyawanku" />`,
  `<meta name="robots" content="index, follow, max-image-preview:large" />`,
  `<meta name="google-site-verification" content="sN_46CX9RufiA5Un9zKIeBg5mubnciV7tUEDrAE5gHg" />`,
  `<meta name="theme-color" content="#5830B8" />`,
  `<link rel="canonical" href="${SITE}/" />`,
  `<meta property="og:type" content="website" />`,
  `<meta property="og:site_name" content="Karyawanku POS" />`,
  `<meta property="og:title" content="${TITLE}" />`,
  `<meta property="og:description" content="${DESC}" />`,
  `<meta property="og:url" content="${SITE}/" />`,
  `<meta property="og:locale" content="id_ID" />`,
  `<meta property="og:image" content="${OG_IMAGE}" />`,
  `<meta property="og:image:width" content="1200" />`,
  `<meta property="og:image:height" content="630" />`,
  `<meta property="og:image:alt" content="${OG_IMAGE_ALT}" />`,
  `<meta name="twitter:card" content="summary_large_image" />`,
  `<meta name="twitter:title" content="${TITLE}" />`,
  `<meta name="twitter:description" content="${DESC}" />`,
  `<meta name="twitter:image" content="${OG_IMAGE}" />`,
  `<meta name="twitter:image:alt" content="${OG_IMAGE_ALT}" />`,
  `<script type="application/ld+json">${JSON.stringify(graph)}</script>`,
].join('\n    ');

const faqHtml = faqs.map((f) => `<dt>${f.q}</dt><dd>${f.a}</dd>`).join('');

const answer =
  'Karyawanku POS adalah aplikasi kasir (point of sale) berbasis web dan Android untuk warung, kedai, serta UMKM makanan dan minuman di Indonesia. ' +
  'Aplikasi ini membantu pemilik usaha mencatat transaksi dengan cepat, mengelola produk dan stok secara otomatis, menerima berbagai metode pembayaran seperti tunai, QRIS, e-wallet, dan transfer, serta melihat laporan penjualan seperti omzet harian, produk terlaris, dan riwayat transaksi. ' +
  'Semua data tersimpan di cloud, dipisah per toko, dan hanya dapat diakses oleh akun yang berhak. ' +
  'Karyawanku cocok untuk warung rintisan yang baru mulai mencatat penjualan hingga kafe atau resto yang membutuhkan laporan lebih rapi. ' +
  'Kamu bisa mulai gratis dengan paket Gratis (Rp0), lalu meningkat ke paket Pro Rp59.000/bulan atau Rp590.000/tahun, dan paket Bisnis Rp129.000/bulan (harga launch, normal Rp149.000) atau Rp1.290.000/tahun saat bisnis tumbuh. ' +
  'Fitur multi-cabang dan staf multi-pengguna belum tersedia dan akan segera hadir. ' +
  'Untuk mulai, buat akun di halaman Daftar gratis, tambahkan produk beserta harga dan stok, lalu buka menu Kasir untuk mencatat transaksi pertama. ' +
  'Karyawanku dirancang dan dikembangkan oleh Reval Maulidan.';

const noscript =
  `<noscript>` +
  `<h1>Karyawanku POS — aplikasi kasir untuk warung &amp; UMKM</h1>` +
  `<p>${answer}</p>` +
  `<h2>Fitur Karyawanku POS</h2>` +
  `<ul>` +
  `<li>Kasir cepat: keranjang, diskon, catatan, dan multi-metode pembayaran (tunai, QRIS, e-wallet, transfer).</li>` +
  `<li>Produk &amp; stok: kelola produk dan kategori, stok otomatis, riwayat perubahan stok, peringatan stok menipis.</li>` +
  `<li>Laporan: omzet, produk terlaris, metode pembayaran, serta riwayat dan detail transaksi dengan filter periode.</li>` +
  `<li>Web &amp; Android dari satu akun; data tiap toko terisolasi dan aman.</li>` +
  `</ul>` +
  `<h2>Paket &amp; harga</h2>` +
  `<ul>` +
  `<li>Gratis — Rp0 selamanya: 30 produk, 300 transaksi/bulan, 15 foto produk, laporan 90 hari.</li>` +
  `<li>Pro — Rp59.000/bulan atau Rp590.000/tahun: 150 produk, 1.500 transaksi/bulan, 100 foto produk, laporan 12 bulan, trial 14 hari.</li>` +
  `<li>Bisnis — Rp129.000/bulan (harga launch, normal Rp149.000/bulan) atau Rp1.290.000/tahun: 400 produk, 4.000 transaksi/bulan, 300 foto produk, laporan 24 bulan.</li>` +
  `</ul>` +
  `<h2>Cara mulai</h2>` +
  `<ol>` +
  `<li><a href="/daftar">Daftar gratis</a> untuk membuat akun dan bisnis baru.</li>` +
  `<li>Tambahkan produk, harga, kategori, dan stok di menu Produk.</li>` +
  `<li>Buka menu Kasir, pilih produk, lalu catat transaksi pertamamu.</li>` +
  `</ol>` +
  `<h2>FAQ</h2><dl>${faqHtml}</dl>` +
  `<p>Jelajahi <a href="/#fitur">fitur Karyawanku POS</a>, lihat <a href="/#harga">harga paket</a>, baca <a href="/#faq">FAQ</a>, <a href="/daftar">daftar gratis</a>, atau <a href="/masuk">masuk ke aplikasi</a>. Kode sumber tersedia di <a href="${GITHUB}">GitHub karyawanku-pos</a>. Aplikasi ini membutuhkan JavaScript — buka di browser modern.</p>` +
  `</noscript>`;

let html = readFileSync(file, 'utf8');

if (html.includes('data-karyawanku-seo')) {
  console.log('inject-seo: sudah ada, dilewati.');
  process.exit(0);
}

html = html.replace(/<html lang="en">/, '<html lang="id" data-karyawanku-seo>');
html = html.replace(/<title>Karyawanku<\/title>/, head);
html = html.replace(/<noscript>[\s\S]*?<\/noscript>/, noscript);

writeFileSync(file, html);

// Perbarui lastmod sitemap dengan tanggal build.
const sitemapFile = join(root, 'dist', 'sitemap.xml');
if (existsSync(sitemapFile)) {
  const today = new Date().toISOString().slice(0, 10);
  const sitemap = readFileSync(sitemapFile, 'utf8').replace(
    /<lastmod>[^<]*<\/lastmod>/g,
    `<lastmod>${today}</lastmod>`,
  );
  writeFileSync(sitemapFile, sitemap);
}

console.log('inject-seo: meta + konten statis (SEO/AEO) disuntikkan ke dist/index.html');
