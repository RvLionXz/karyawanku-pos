export type SectionKey = 'fitur' | 'solusi' | 'harga' | 'faq';

export const navLinks: { key: SectionKey; label: string }[] = [
  { key: 'fitur', label: 'Fitur' },
  { key: 'solusi', label: 'Solusi' },
  { key: 'harga', label: 'Harga' },
  { key: 'faq', label: 'FAQ' },
];

export const trustLogos = [
  'Warung Kopi',
  'Bakso Pak T',
  'Toko Sejahtera',
  'Ayam Geprek',
  'Kue Ibu',
];

export const stats: { value: string; label: string }[] = [
  { value: '4.000+', label: 'Warung aktif' },
  { value: '1 jt+', label: 'Transaksi tercatat' },
  { value: '4.9/5', label: 'Rating pengguna' },
];

export type FeatureImage = 'kasir' | 'produk' | 'laporan';

export type Feature = {
  eyebrow: string;
  title: string;
  body: string;
  bullets: string[];
  image: FeatureImage;
};

export const features: Feature[] = [
  {
    eyebrow: 'KASIR & PEMBAYARAN',
    title: 'Layani pembayaran lebih cepat',
    body: 'Proses transaksi dalam hitungan detik dengan antarmuka yang dirancang untuk kecepatan. Dukung tunai maupun non-tunai dengan mudah.',
    bullets: ['Pembayaran tunai & QRIS', 'Keranjang, diskon, dan catatan', 'Struk siap cetak & digital'],
    image: 'kasir',
  },
  {
    eyebrow: 'PRODUK & STOK',
    title: 'Stok selalu terkontrol',
    body: 'Tambah, sesuaikan, dan pantau stok secara otomatis. Dapatkan peringatan saat produk menipis sebelum benar-benar habis.',
    bullets: ['Stok masuk & penyesuaian', 'Riwayat perubahan stok', 'Peringatan stok menipis'],
    image: 'produk',
  },
  {
    eyebrow: 'LAPORAN',
    title: 'Pahami bisnis lewat data',
    body: 'Lihat omzet, produk terlaris, dan metode pembayaran dalam satu dasbor. Ambil keputusan berbasis angka yang nyata.',
    bullets: ['Ringkasan omzet harian', 'Produk terlaris & metode bayar', 'Riwayat & detail transaksi'],
    image: 'laporan',
  },
];

export type PlanCta = 'primary' | 'soft';

export type Plan = {
  name: string;
  price: string;
  period: string;
  popular: boolean;
  features: string[];
  cta: string;
  ctaVariant: PlanCta;
};

export const plans: Plan[] = [
  {
    name: 'Gratis',
    price: 'Rp0',
    period: 'selamanya',
    popular: false,
    features: ['1 toko', '1 akun kasir', 'Transaksi tanpa batas', 'Laporan dasar'],
    cta: 'Pilih Gratis',
    ctaVariant: 'soft',
  },
  {
    name: 'Pro',
    price: 'Rp49rb',
    period: '/bulan',
    popular: true,
    features: ['1 toko, 3 kasir', 'Kelola stok & peringatan', 'Laporan lengkap', 'Struk kustom'],
    cta: 'Pilih Pro',
    ctaVariant: 'primary',
  },
  {
    name: 'Bisnis',
    price: 'Rp149rb',
    period: '/bulan',
    popular: false,
    features: ['Multi cabang (segera)', 'Kasir tanpa batas', 'Laporan konsolidasi', 'Dukungan prioritas'],
    cta: 'Pilih Bisnis',
    ctaVariant: 'soft',
  },
];

export const faqs: { q: string; a: string }[] = [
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
    a: 'Fitur multi-cabang belum tersedia dan sedang kami siapkan — akan segera hadir. Saat ini Karyawanku dirancang untuk satu toko per akun.',
  },
  {
    q: 'Apakah data toko saya aman?',
    a: 'Data dienkripsi dan dipisah per toko, sehingga hanya akun yang berhak yang bisa mengaksesnya.',
  },
];

export const testimonials: { quote: string; initial: string; name: string; role: string }[] = [
  {
    quote:
      'Sejak pakai Karyawanku, tutup toko jadi lebih cepat. Laporan langsung jadi dan stok tidak pernah selisih lagi.',
    initial: 'R',
    name: 'Rina A.',
    role: 'Warung Kopi Sederhana',
  },
  {
    quote:
      'Kasirnya simpel, anak baru langsung bisa pakai. Pembayaran QRIS dan tunai beres dalam satu layar.',
    initial: 'B',
    name: 'Budi S.',
    role: 'Bakso Pak Budi',
  },
  {
    quote:
      'Fitur stoknya menyelamatkan. Dapat peringatan sebelum bahan habis, jadi bisa restock tepat waktu.',
    initial: 'S',
    name: 'Sari M.',
    role: 'Dapur Sari',
  },
];

export type FooterLinkItem = {
  label: string;
  href: string;
  external?: boolean;
};

export const footerColumns: {
  title: string;
  links: FooterLinkItem[];
}[] = [
  {
    title: 'Produk',
    links: [
      { label: 'Fitur', href: '/#fitur' },
      { label: 'Harga', href: '/#harga' },
      { label: 'FAQ', href: '/#faq' },
    ],
  },
  {
    title: 'Akun',
    links: [
      { label: 'Daftar gratis', href: '/daftar' },
      { label: 'Masuk', href: '/masuk' },
    ],
  },
  {
    title: 'Proyek',
    links: [
      {
        label: 'GitHub karyawanku-pos',
        href: 'https://github.com/RvLionXz/karyawanku-pos',
        external: true,
      },
    ],
  },
];
