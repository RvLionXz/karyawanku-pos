import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/constants/theme';
import { stats } from '@/features/landing/content';
import { Container, Gradient, Reveal, landing, useIsDesktop } from './primitives';

function StatsBand() {
  const desktop = useIsDesktop();
  return (
    <View style={styles.statsBlock}>
      <Gradient id="statsGrad" stops={landing.bandStops} />
      <Container>
        <View style={[styles.statsRow, desktop && styles.statsRowDesktop]}>
          <Reveal variant="left" style={styles.statsCopy}>
            <Text style={styles.statsEyebrow}>KENAPA KARYAWANKU</Text>
            <Text style={[styles.statsTitle, { fontSize: desktop ? 30 : 24 }]}>
              Dibuat untuk warung yang ingin tumbuh
            </Text>
            <Text style={styles.statsBody}>
              Semua yang kamu butuhkan untuk mengelola warung dalam satu aplikasi.
            </Text>
          </Reveal>
          <View style={styles.statsGrid}>
            {stats.map((stat, index) => (
              <Reveal key={stat.label} variant="up" delay={index * 110} style={styles.stat}>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </Reveal>
            ))}
          </View>
        </View>
      </Container>
    </View>
  );
}

export function Highlights() {
  return <StatsBand />;
}

const styles = StyleSheet.create({
  statsBlock: { overflow: 'hidden', paddingVertical: 56 },
  statsRow: { gap: 36 },
  statsRowDesktop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statsCopy: { flexShrink: 1, maxWidth: 520 },
  statsEyebrow: { fontFamily: fonts.semiBold, fontSize: 13, letterSpacing: 0.6, color: '#C9BCEF' },
  statsTitle: { marginTop: 10, fontFamily: fonts.semiBold, lineHeight: 38, color: colors.surface },
  statsBody: { marginTop: 14, fontFamily: fonts.regular, fontSize: 16, lineHeight: 26, color: '#D9D0F3' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 32 },
  stat: { minWidth: 120 },
  statValue: { fontFamily: fonts.semiBold, fontSize: 38, color: colors.surface },
  statLabel: { marginTop: 4, fontFamily: fonts.regular, fontSize: 14, color: '#D9D0F3' },
});
