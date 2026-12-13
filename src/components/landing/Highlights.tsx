import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/constants/theme';
import { stats, testimonials } from '@/features/landing/content';
import { CenteredHeading, Container, Gradient, HoverCard, Reveal, landing, useIsDesktop } from './primitives';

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

function Testimonials() {
  const desktop = useIsDesktop();
  return (
    <View style={styles.testiBlock}>
      <Container>
        <Reveal variant="up">
          <CenteredHeading eyebrow="TESTIMONI" title="Dipercaya pemilik warung di seluruh Indonesia" />
        </Reveal>
        <View style={[styles.testiList, desktop && styles.testiListDesktop]}>
          {testimonials.map((item, index) => (
            <Reveal
              key={item.name}
              variant="up"
              delay={index * 110}
              style={desktop ? styles.revealFlex : undefined}
            >
              <HoverCard style={[styles.card, desktop && styles.cardDesktop]}>
                <Text style={styles.stars}>★★★★★</Text>
                <Text style={styles.quote}>“{item.quote}”</Text>
                <View style={styles.person}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{item.initial}</Text>
                  </View>
                  <View style={styles.personMeta}>
                    <Text style={styles.personName}>{item.name}</Text>
                    <Text style={styles.personRole}>{item.role}</Text>
                  </View>
                </View>
              </HoverCard>
            </Reveal>
          ))}
        </View>
      </Container>
    </View>
  );
}

export function Highlights() {
  return (
    <View>
      <StatsBand />
      <Testimonials />
    </View>
  );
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
  testiBlock: { backgroundColor: colors.surface, paddingVertical: 64 },
  revealFlex: { flex: 1 },
  testiList: { gap: 20 },
  testiListDesktop: { flexDirection: 'row' },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 24,
  },
  cardDesktop: { minHeight: 250 },
  stars: { fontFamily: fonts.semiBold, fontSize: 14, color: landing.star, letterSpacing: 2 },
  quote: {
    marginTop: 14,
    flexGrow: 1,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 24,
    color: landing.inkSoft,
  },
  person: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 22 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: fonts.semiBold, fontSize: 15, color: colors.primary },
  personMeta: { flexShrink: 1 },
  personName: { fontFamily: fonts.semiBold, fontSize: 14, color: colors.ink },
  personRole: { marginTop: 2, fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
});
