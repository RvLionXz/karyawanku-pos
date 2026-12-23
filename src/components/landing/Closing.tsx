import { useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts } from '@/constants/theme';
import { footerColumns, type FooterLinkItem, type SectionKey } from '@/features/landing/content';
import { Container, Cta, Gradient, Reveal, landing, useIsDesktop } from './primitives';

function FinalCta({ onStart }: { onStart: () => void }) {
  const desktop = useIsDesktop();
  return (
    <View style={styles.ctaSection}>
      <Container>
        <Reveal variant="scale" style={styles.ctaCard}>
          <Gradient id="ctaGrad" stops={landing.heroStops} />
          <View style={styles.ctaGlow} />
          <View style={styles.ctaContent}>
            <Text style={[styles.ctaTitle, { fontSize: desktop ? 32 : 24 }]}>
              Siap memodernisasi warungmu?
            </Text>
            <Text style={styles.ctaSub}>
              Mulai gratis hari ini dan rasakan bedanya dalam satu hari kerja.
            </Text>
            <View style={styles.ctaButtons}>
              <Cta variant="light" label="Mulai Gratis" onPress={onStart} />
              <Cta variant="ghostLight" label="Jadwalkan Demo" onPress={onStart} />
            </View>
          </View>
        </Reveal>
      </Container>
    </View>
  );
}

const sectionFromHash = (href: string): SectionKey | null => {
  const match = href.match(/^\/?#(\w+)$/);
  return (match?.[1] as SectionKey | undefined) ?? null;
};

function FooterLink({
  link,
  onNavigate,
  onRoute,
}: {
  link: FooterLinkItem;
  onNavigate: (key: SectionKey) => void;
  onRoute: (href: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  if (Platform.OS === 'web') {
    return (
      <a
        href={link.href}
        target={link.external ? '_blank' : undefined}
        rel={link.external ? 'noopener noreferrer' : undefined}
        style={{ textDecoration: 'none' }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <Text style={[styles.footerLink, hovered && styles.footerLinkHover]}>{link.label}</Text>
      </a>
    );
  }
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => {
        const section = sectionFromHash(link.href);
        if (section) {
          onNavigate(section);
        } else {
          onRoute(link.href);
        }
      }}
    >
      <Text style={styles.footerLink}>{link.label}</Text>
    </Pressable>
  );
}

function FooterLinks({ onNavigate }: { onNavigate: (key: SectionKey) => void }) {
  const router = useRouter();
  const onRoute = (href: string) => {
    if (href === '/daftar' || href === '/masuk') {
      router.push(href);
    } else {
      void Linking.openURL(href);
    }
  };
  return (
    <View style={styles.footerRows}>
      {footerColumns.map((column) => (
        <View key={column.title} style={styles.footerCol}>
          <Text style={styles.colTitle}>{column.title}</Text>
          {column.links.map((link) => (
            <FooterLink key={link.label} link={link} onNavigate={onNavigate} onRoute={onRoute} />
          ))}
        </View>
      ))}
    </View>
  );
}

function Footer({ onNavigate }: { onNavigate: (key: SectionKey) => void }) {
  const desktop = useIsDesktop();
  return (
    <View style={styles.footer}>
      <Container>
        <Reveal variant="up">
          <View style={[styles.footerTop, desktop && styles.footerTopDesktop]}>
            <View style={styles.brand}>
              <View style={styles.brandRow}>
                <View style={styles.brandMark}>
                  <Text style={styles.brandK}>K</Text>
                </View>
                <Text style={styles.brandName}>Karyawanku</Text>
              </View>
              <Text style={styles.brandTag}>
                Satu aplikasi POS untuk semua kebutuhan warung: kasir, stok, dan laporan.
              </Text>
            </View>
            <FooterLinks onNavigate={onNavigate} />
          </View>
        </Reveal>
        <View style={styles.footerDivider} />
        <View style={[styles.footerBottom, desktop && styles.footerBottomDesktop]}>
          <Text style={styles.copyright}>© 2026 Karyawanku. Semua hak dilindungi.</Text>
          <Text style={styles.made}>Dibuat untuk UMKM Indonesia</Text>
        </View>
      </Container>
    </View>
  );
}

export function Closing({
  onStart,
  onNavigate,
}: {
  onStart: () => void;
  onNavigate: (key: SectionKey) => void;
}) {
  return (
    <View>
      <FinalCta onStart={onStart} />
      <Footer onNavigate={onNavigate} />
    </View>
  );
}

const styles = StyleSheet.create({
  ctaSection: { backgroundColor: colors.surface, paddingVertical: 24 },
  ctaCard: { borderRadius: 24, overflow: 'hidden' },
  ctaGlow: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: '#8B5CF6',
    opacity: 0.35,
    right: -120,
    top: -140,
  },
  ctaContent: { paddingHorizontal: 32, paddingVertical: 44 },
  ctaTitle: { fontFamily: fonts.semiBold, lineHeight: 40, color: colors.surface },
  ctaSub: {
    marginTop: 12,
    maxWidth: 560,
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 25,
    color: '#D9D0F3',
  },
  ctaButtons: { flexDirection: 'row', gap: 14, marginTop: 26, flexWrap: 'wrap' },
  footer: { backgroundColor: landing.dark, paddingVertical: 56 },
  footerTop: { gap: 32 },
  footerTopDesktop: { flexDirection: 'row', justifyContent: 'space-between' },
  brand: { maxWidth: 320 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandK: { fontFamily: fonts.semiBold, fontSize: 22, color: colors.surface },
  brandName: { fontFamily: fonts.semiBold, fontSize: 20, color: colors.surface },
  brandTag: { marginTop: 16, fontFamily: fonts.regular, fontSize: 14, lineHeight: 22, color: '#B9B2CC' },
  footerRows: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 56, rowGap: 24 },
  footerCol: { gap: 10, minWidth: 120 },
  colTitle: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.surface },
  footerLink: { fontFamily: fonts.regular, fontSize: 14, color: '#B9B2CC' },
  footerLinkHover: { color: '#FFFFFF' },
  footerDivider: { height: 1, backgroundColor: '#2A2340', marginTop: 40 },
  footerBottom: { marginTop: 20, gap: 8 },
  footerBottomDesktop: { flexDirection: 'row', justifyContent: 'space-between' },
  copyright: { fontFamily: fonts.regular, fontSize: 13, color: '#8E87A3' },
  made: { fontFamily: fonts.regular, fontSize: 13, color: '#8E87A3' },
});
