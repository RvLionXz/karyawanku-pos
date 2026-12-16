import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/constants/theme';
import { plans } from '@/features/landing/content';
import { CenteredHeading, Container, Cta, HoverCard, Reveal, landing, useIsDesktop } from './primitives';

export function Pricing({ onStart }: { onStart: () => void }) {
  const desktop = useIsDesktop();
  return (
    <View style={styles.block}>
      <Container>
        <Reveal variant="up">
          <CenteredHeading
            eyebrow="HARGA"
            title="Harga jujur, tanpa kejutan"
            subtitle="Mulai gratis, upgrade saat bisnismu tumbuh."
          />
        </Reveal>
        <View style={[styles.list, desktop && styles.listDesktop]}>
          {plans.map((plan, index) => {
            const dark = plan.popular;
            return (
              <Reveal
                key={plan.name}
                variant="up"
                delay={index * 120}
                style={desktop ? styles.revealFlex : undefined}
              >
                <HoverCard
                  style={[styles.card, desktop && styles.cardDesktop, dark && styles.cardPopular]}
                >
                  <Text style={[styles.planName, { color: dark ? landing.star : colors.primary }]}>
                    {plan.name}
                  </Text>
                  <View style={styles.priceRow}>
                    <Text style={[styles.price, { color: dark ? colors.surface : colors.ink }]}>
                      {plan.price}
                    </Text>
                    <Text style={[styles.period, { color: dark ? '#D9D0F3' : colors.muted }]}>
                      {plan.period}
                    </Text>
                  </View>
                  {plan.note ? (
                    <Text style={[styles.note, { color: dark ? '#D9D0F3' : colors.muted }]}>
                      {plan.note}
                    </Text>
                  ) : null}
                  <View style={[styles.divider, { backgroundColor: dark ? '#FFFFFF22' : colors.border }]} />
                  <View style={styles.featureList}>
                    {plan.features.map((feature) => (
                      <View key={feature} style={styles.featureRow}>
                        <View style={[styles.dot, { backgroundColor: dark ? '#FFFFFF1F' : colors.primarySoft }]}>
                          <Text style={[styles.check, { color: dark ? landing.star : colors.primary }]}>✓</Text>
                        </View>
                        <Text style={[styles.featureText, { color: dark ? '#EAE3FA' : colors.ink }]}>
                          {feature}
                        </Text>
                      </View>
                    ))}
                  </View>
                  <Cta
                    label={plan.cta}
                    variant={dark ? 'light' : 'soft'}
                    onPress={onStart}
                    style={styles.cardCta}
                  />
                </HoverCard>
              </Reveal>
            );
          })}
        </View>
      </Container>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.surface, paddingVertical: 64 },
  list: { gap: 20 },
  revealFlex: { flex: 1 },
  listDesktop: { flexDirection: 'row', alignItems: 'stretch' },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 26,
  },
  cardDesktop: { minHeight: 440 },
  cardPopular: { backgroundColor: colors.ink, borderColor: colors.ink },
  planName: { fontFamily: fonts.semiBold, fontSize: 15, letterSpacing: 0.4 },
  priceRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 10 },
  price: { fontFamily: fonts.semiBold, fontSize: 38, lineHeight: 42 },
  period: { fontFamily: fonts.regular, fontSize: 13, paddingBottom: 6 },
  note: { fontFamily: fonts.regular, fontSize: 11, marginTop: 4 },
  divider: { height: 1, marginVertical: 20 },
  featureList: { gap: 14, flexGrow: 1 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  check: { fontFamily: fonts.semiBold, fontSize: 11 },
  featureText: { flex: 1, fontFamily: fonts.regular, fontSize: 14 },
  cardCta: { marginTop: 24 },
});
