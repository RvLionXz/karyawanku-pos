import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export type BadgeTone = 'success' | 'warning' | 'danger' | 'neutral' | 'primary';

const tones: Record<BadgeTone, { background: string; color: string }> = {
  success: { background: colors.safeBg, color: colors.safeText },
  warning: { background: colors.lowBg, color: colors.lowText },
  danger: { background: colors.outBg, color: colors.outText },
  neutral: { background: '#EFEDF6', color: colors.muted },
  primary: { background: colors.primarySoft, color: colors.primary },
};

export function Badge({ tone, label }: { tone: BadgeTone; label: string }) {
  const palette = tones[tone];

  return (
    <View style={[styles.base, { backgroundColor: palette.background }]}>
      <Text style={[styles.label, { color: palette.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
});
