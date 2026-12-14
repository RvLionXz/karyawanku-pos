// Inject SEO meta ke dist/index.html setelah `expo export` (output SPA "single").
// Expo tidak menerapkan +html.tsx pada output single, jadi meta disuntik pasca-build.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'index.html');

if (!existsSync(file)) {
  console.error('inject-seo: dist/index.html tidak ada — jalankan expo export dulu.');
  process.exit(1);
}

const SITE = 'https://karyawanku.web.id';
const TITLE = 'Karyawanku POS — Aplikasi Kasir & Laporan untuk Warung UMKM';
const DESC =
  'Karyawanku POS: aplikasi kasir (POS) ringan untuk warung & UMKM F&B. Transaksi cepat, stok otomatis, multi-metode bayar, dan laporan penjualan — di web dan Android.';

const ld = JSON.stringify({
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
    },
    {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'Karyawanku',
      url: `${SITE}/`,
    },
  ],
});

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
  `<script type="application/ld+json">${ld}</script>`,
].join('\n    ');

const noscript = `<noscript><h1>Karyawanku POS</h1><p>${DESC} Aplikasi ini membutuhkan JavaScript — buka di browser modern.</p></noscript>`;

let html = readFileSync(file, 'utf8');

if (html.includes('data-karyawanku-seo')) {
  console.log('inject-seo: sudah ada, dilewati.');
  process.exit(0);
}

html = html.replace(/<html lang="en">/, '<html lang="id" data-karyawanku-seo>');
html = html.replace(/<title>Karyawanku<\/title>/, head);
html = html.replace(/<noscript>[\s\S]*?<\/noscript>/, noscript);

writeFileSync(file, html);
console.log('inject-seo: meta SEO disuntikkan ke dist/index.html');
