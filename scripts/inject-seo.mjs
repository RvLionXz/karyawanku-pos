// Inject SEO + AEO/GEO metadata ke dist/index.html setelah `expo export`
// (output SPA "single"). Expo tidak menerapkan +html.tsx pada output single,
// jadi meta + konten statis disuntik pasca-build.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'index.html');

if (!existsSync(file)) {
  console.error('inject-seo: dist/index.html tidak ada — jalankan expo export dulu.');
  process.exit(1);
}

const SITE = 'https://karyawanku.web.id';
const GITHUB = 'https://github.com/RvLionXz/karyawanku-pos';
const TITLE = 'Karyawanku POS — Aplikasi Kasir & Laporan untuk Warung UMKM';
const DESC =
  'Karyawanku POS: aplikasi kasir (POS) ringan untuk warung & UMKM F&B. Transaksi cepat, stok otomatis, multi-metode bayar, dan laporan penjualan — di web dan Android.';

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
    q: 'Bisakah mengelola lebih dari satu cabang?',
    a: 'Bisa pada paket Bisnis. Kamu dapat memantau stok dan laporan semua cabang dalam satu dasbor.',
  },
  {
    q: 'Apakah data toko saya aman?',
    a: 'Data dienkripsi dan dipisah per toko, sehingga hanya akun yang berhak yang bisa mengaksesnya.',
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
      name: 'Karyawanku POS',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web, Android',
      url: `${SITE}/`,
      description: DESC,
      inLanguage: 'id-ID',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'IDR' },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'Karyawanku',
      url: `${SITE}/`,
      sameAs: [GITHUB],
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    {
      '@type': 'HowTo',
      name: 'Cara mulai pakai Karyawanku POS',
      totalTime: 'PT5M',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Daftar akun',
          text: 'Buat akun di halaman Daftar; bisnis otomatis dibuat untuk pemilik.',
          url: `${SITE}/daftar`,
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Tambah produk',
          text: 'Buka menu Produk lalu tambahkan barang: nama, harga, kategori, dan stok.',
          url: `${SITE}/produk`,
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Mulai transaksi',
          text: 'Buka Kasir, pilih produk, lalu proses pembayaran tunai atau non-tunai.',
          url: `${SITE}/kasir`,
        },
      ],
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
  `<meta property="og:type" content="website" />`,
  `<meta property="og:site_name" content="Karyawanku POS" />`,
  `<meta property="og:title" content="${TITLE}" />`,
  `<meta property="og:description" content="${DESC}" />`,
  `<meta property="og:url" content="${SITE}/" />`,
  `<meta property="og:locale" content="id_ID" />`,
  `<meta name="twitter:card" content="summary" />`,
  `<meta name="twitter:title" content="${TITLE}" />`,
  `<meta name="twitter:description" content="${DESC}" />`,
  `<script type="application/ld+json">${JSON.stringify(graph)}</script>`,
].join('\n    ');

const faqHtml = faqs
  .map((f) => `<dt>${f.q}</dt><dd>${f.a}</dd>`)
  .join('');

const noscript =
  `<noscript>` +
  `<h1>Karyawanku POS — aplikasi kasir untuk warung &amp; UMKM</h1>` +
  `<p>${DESC}</p>` +
  `<h2>Fitur</h2>` +
  `<ul>` +
  `<li>Kasir cepat: pembayaran tunai &amp; QRIS, keranjang, diskon, struk.</li>` +
  `<li>Produk &amp; stok: stok otomatis, riwayat, peringatan stok menipis.</li>` +
  `<li>Laporan: omzet, produk terlaris, metode bayar, riwayat transaksi.</li>` +
  `<li>Web &amp; Android dari satu akun, data per toko terisolasi.</li>` +
  `</ul>` +
  `<h2>FAQ</h2><dl>${faqHtml}</dl>` +
  `<p>Mulai di <a href="${SITE}/daftar">${SITE}/daftar</a>. Aplikasi ini membutuhkan JavaScript — buka di browser modern.</p>` +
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
console.log('inject-seo: meta + konten statis (SEO/AEO) disuntikkan ke dist/index.html');
