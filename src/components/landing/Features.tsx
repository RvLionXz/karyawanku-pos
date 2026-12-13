import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/constants/theme';
import { features, type Feature } from '@/features/landing/content';
import { AspectImage, Container, Reveal, landing, useIsDesktop } from './primitives';

const shots: Record<Feature['image'], number> = {
  kasir: require('../../../assets/landing/kasir.png'),
  produk: require('../../../assets/landing/produk.png'),
  laporan: require('../../../assets/landing/laporan.png'),
};

function FeatureMedia({ image }: { image: Feature['image'] }) {
  return (
    <View style={styles.mediaWrap}>
      <View style={styles.bezel}>
        <View style={styles.inner}>
          <View style={styles.bar}>
            <View style={[styles.dot, { backgroundColor: '#F87171' }]} />
            <View style={[styles.dot, { backgroundColor: '#FBBF24' }]} />
            <View style={[styles.dot, { backgroundColor: '#34D399' }]} />
          </View>
          <AspectImage source={shots[image]} ratio={1440 / 900} />
        </View>
      </View>
    </View>
  );
}

export function Features() {
  const desktop = useIsDesktop();
  return (
    <View>
      {features.map((feature, index) => {
        const flip = index % 2 === 1;
        return (
          <View key={feature.title} style={[styles.block, flip && styles.blockAlt]}>
            <Container>
              <View style={[styles.row, desktop && (flip ? styles.rowReverse : styles.rowForward)]}>
                <Reveal
                  variant={flip ? 'right' : 'left'}
                  style={[styles.copy, desktop && styles.copyDesktop]}
                >
                  <Text style={styles.eyebrow}>{feature.eyebrow}</Text>
                  <Text style={[styles.title, { fontSize: desktop ? 32 : 24 }]}>{feature.title}</Text>
                  <Text style={styles.body}>{feature.body}</Text>
                  <View style={styles.bullets}>
                    {feature.bullets.map((bullet) => (
                      <View key={bullet} style={styles.bullet}>
                        <View style={styles.bulletDot}>
                          <Text style={styles.check}>✓</Text>
                        </View>
                        <Text style={styles.bulletText}>{bullet}</Text>
                      </View>
                    ))}
                  </View>
                </Reveal>
                <Reveal
                  variant={flip ? 'left' : 'right'}
                  delay={120}
                  style={[styles.media, desktop && styles.mediaDesktop]}
                >
                  <FeatureMedia image={feature.image} />
                </Reveal>
              </View>
            </Container>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.surface, paddingVertical: 64 },
  blockAlt: { backgroundColor: colors.bg },
  row: { alignItems: 'center', gap: 32 },
  rowForward: { flexDirection: 'row' },
  rowReverse: { flexDirection: 'row-reverse' },
  copy: { flexShrink: 1 },
  copyDesktop: { flex: 1, maxWidth: 520 },
  eyebrow: { fontFamily: fonts.semiBold, fontSize: 13, letterSpacing: 0.6, color: colors.primary },
  title: { marginTop: 10, fontFamily: fonts.semiBold, lineHeight: 40, color: colors.ink },
  body: { marginTop: 14, fontFamily: fonts.regular, fontSize: 16, lineHeight: 26, color: colors.muted },
  bullets: { marginTop: 22, gap: 14 },
  bullet: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bulletDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: { fontFamily: fonts.semiBold, fontSize: 12, color: colors.primary },
  bulletText: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  media: { width: '100%' },
  mediaDesktop: { flex: 1 },
  mediaWrap: { width: '100%' },
  bezel: { backgroundColor: landing.dark, borderRadius: 18, padding: 8 },
  inner: { backgroundColor: colors.surface, borderRadius: 12, overflow: 'hidden' },
  bar: { flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingVertical: 9, backgroundColor: '#F3F1FA' },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
