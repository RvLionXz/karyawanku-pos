import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/constants/theme';
import { trustLogos, type SectionKey } from '@/features/landing/content';
import { AspectImage, Container, Cta, Gradient, Reveal, landing, useIsDesktop } from './primitives';

const shotKasir = require('../../../assets/landing/kasir.png');
const shotMobile = require('../../../assets/landing/kasir-mobile.png');

type HeroProps = {
  onNavigate: (key: SectionKey) => void;
  onStart: () => void;
};

function DeviceMockup() {
  const desktop = useIsDesktop();
  return (
    <View style={styles.deviceWrap}>
      <View style={[styles.browser, desktop ? styles.browserDesktop : styles.browserMobile]}>
        <View style={styles.browserInner}>
          <View style={styles.browserBar}>
            <View style={[styles.dot, { backgroundColor: '#F87171' }]} />
            <View style={[styles.dot, { backgroundColor: '#FBBF24' }]} />
            <View style={[styles.dot, { backgroundColor: '#34D399' }]} />
          </View>
          <AspectImage source={shotKasir} ratio={1440 / 900} />
        </View>
      </View>
      {desktop ? (
        <View style={styles.phone}>
          <AspectImage source={shotMobile} ratio={390 / 844} />
        </View>
      ) : null}
    </View>
  );
}

export function Hero({ onNavigate, onStart }: HeroProps) {
  const desktop = useIsDesktop();
  return (
    <View>
      <View style={styles.heroBlock}>
        <Gradient id="heroGrad" stops={landing.heroStops} />
        <View style={styles.glowA} />
        <View style={styles.glowB} />
        <Container>
          <View style={[styles.heroRow, !desktop && styles.heroRowMobile]}>
            <View style={[styles.heroCopy, desktop && styles.heroCopyDesktop]}>
              <Reveal variant="up" distance={16}>
                <View style={styles.chip}>
                  <Text style={styles.chipText}>Aplikasi POS untuk UMKM</Text>
                </View>
              </Reveal>
              <Reveal variant="up" delay={90}>
                <Text style={[styles.h1, { fontSize: desktop ? 52 : 34 }]}>
                  Satu Aplikasi POS untuk Semua Kebutuhan Bisnis
                </Text>
              </Reveal>
              <Reveal variant="up" delay={170}>
                <Text style={styles.sub}>
                  Kelola kasir, stok, dan laporan warung dalam satu aplikasi yang cepat, rapi, dan mudah
                  dipakai.
                </Text>
              </Reveal>
              <Reveal variant="up" delay={250}>
                <View style={styles.btnRow}>
                  <Cta variant="light" label="Mulai Gratis" onPress={onStart} />
                  <Cta variant="ghostLight" label="Lihat Demo" onPress={() => onNavigate('fitur')} />
                </View>
              </Reveal>
              <Reveal variant="up" delay={330}>
                <Text style={styles.trustMini}>Gratis selamanya · Tanpa kartu kredit · Web & Android</Text>
              </Reveal>
            </View>
            <Reveal variant="scale" delay={220} style={[styles.heroMock, desktop && styles.heroMockDesktop]}>
              <DeviceMockup />
            </Reveal>
          </View>
        </Container>
      </View>

      <View style={styles.trust}>
        <Container>
          <Reveal variant="fade">
            <Text style={styles.trustHead}>
              Dirancang untuk warung, kedai, dan UMKM F&B di Indonesia
            </Text>
          </Reveal>
          <Reveal variant="up" delay={120}>
            <View style={styles.logoRow}>
              {trustLogos.map((logo) => (
                <Text key={logo} style={styles.trustLogo}>
                  {logo}
                </Text>
              ))}
            </View>
          </Reveal>
        </Container>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroBlock: {
    overflow: 'hidden',
    paddingTop: 104,
    paddingBottom: 56,
  },
  glowA: {
    position: 'absolute',
    width: 620,
    height: 620,
    borderRadius: 310,
    backgroundColor: '#8B5CF6',
    opacity: 0.28,
    top: -60,
    right: -160,
  },
  glowB: {
    position: 'absolute',
    width: 520,
    height: 520,
    borderRadius: 260,
    backgroundColor: '#8B5CF6',
    opacity: 0.18,
    bottom: -220,
    left: -160,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  heroRowMobile: { flexDirection: 'column', alignItems: 'stretch' },
  heroCopy: { flex: 1 },
  heroCopyDesktop: { maxWidth: 560 },
  chip: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF24',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginBottom: 20,
  },
  chipText: { fontFamily: fonts.medium, fontSize: 12, color: '#EDE8FB' },
  h1: { fontFamily: fonts.semiBold, lineHeight: 58, color: colors.surface },
  sub: {
    marginTop: 18,
    maxWidth: 520,
    fontFamily: fonts.regular,
    fontSize: 17,
    lineHeight: 27,
    color: '#D9D0F3',
  },
  btnRow: { flexDirection: 'row', gap: 14, marginTop: 28, flexWrap: 'wrap' },
  trustMini: {
    marginTop: 20,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: '#C9BCEF',
  },
  heroMock: { marginTop: 40, alignItems: 'center' },
  heroMockDesktop: { flex: 1, marginTop: 0 },
  deviceWrap: { width: '100%', maxWidth: 600, position: 'relative' },
  browser: { backgroundColor: landing.dark, borderRadius: 20, padding: 8 },
  browserDesktop: { width: 560 },
  browserMobile: { width: '100%' },
  browserInner: { backgroundColor: colors.surface, borderRadius: 14, overflow: 'hidden' },
  browserBar: { flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingVertical: 9, backgroundColor: '#F3F1FA' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  phone: {
    position: 'absolute',
    right: -8,
    bottom: -44,
    width: 150,
    padding: 5,
    borderRadius: 22,
    backgroundColor: landing.dark,
    overflow: 'hidden',
  },
  trust: { backgroundColor: colors.surface, paddingVertical: 34, borderBottomWidth: 1, borderBottomColor: colors.border },
  trustHead: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted, textAlign: 'center' },
  logoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 40,
    rowGap: 14,
    marginTop: 20,
  },
  trustLogo: { fontFamily: fonts.semiBold, fontSize: 16, color: '#9A93AE' },
});
