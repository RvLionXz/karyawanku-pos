import { Platform, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/constants/theme';
import { CenteredHeading, Container, HoverCard, Reveal, landing, useIsDesktop } from './primitives';

const LINKS = [
  {
    label: 'Profil GitHub Reval Maulidan',
    href: 'https://github.com/RvLionXz',
    author: true,
  },
  {
    label: 'Repositori karyawanku-pos',
    href: 'https://github.com/RvLionXz/karyawanku-pos',
  },
  {
    label: 'Android APK (GitHub Releases)',
    href: 'https://github.com/RvLionXz/karyawanku-pos/releases/latest',
  },
  {
    label: 'Kontak & laporan bug',
    href: 'https://github.com/RvLionXz/karyawanku-pos/issues',
  },
];

export function About() {
  const desktop = useIsDesktop();
  return (
    <View style={styles.block}>
      <Container>
        <Reveal variant="up">
          <CenteredHeading
            eyebrow="TENTANG KARYAWANKU"
            title="Tentang Karyawanku"
            subtitle="Aplikasi kasir ini dirancang dan dikembangkan oleh Reval Maulidan."
          />
        </Reveal>
        <Reveal variant="up" delay={100}>
          <HoverCard style={[styles.card, desktop && styles.cardDesktop]}>
            <Text style={styles.paragraph}>
              Karyawanku POS dirancang dan dikembangkan oleh Reval Maulidan, mahasiswa Teknologi
              Informasi UIN Ar-Raniry yang fokus di pengembangan web dan mobile. Aplikasi ini dibuat
              untuk membantu warung, kedai, dan UMKM F&B mencatat transaksi, mengelola stok, dan
              membaca laporan penjualan dengan rapi.
            </Text>
            <Text style={styles.paragraph}>
              Kode sumber proyek tersedia di GitHub. Masukan, laporan bug, dan pertanyaan teknis
              dapat disampaikan melalui GitHub Issues.
            </Text>
            <View style={styles.links}>
              {LINKS.map((link) => (
                <Text key={link.href} style={styles.linkItem}>
                  {Platform.OS === 'web' ? (
                    <a
                      href={link.href}
                      target={link.author ? undefined : '_blank'}
                      rel={link.author ? 'author' : 'noopener noreferrer'}
                      style={{ color: colors.primary, textDecoration: 'underline' }}
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Text>{link.label}</Text>
                  )}
                </Text>
              ))}
            </View>
          </HoverCard>
        </Reveal>
      </Container>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.surface, paddingVertical: 64 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 24,
    maxWidth: 760,
    alignSelf: 'center',
  },
  cardDesktop: { padding: 32 },
  paragraph: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 25,
    color: landing.inkSoft,
  },
  links: { marginTop: 18, gap: 8 },
  linkItem: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 22 },
});
