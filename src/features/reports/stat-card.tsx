import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type StatCardProps = {
  label: string;
  value: string;
  sub?: string;
  filled?: boolean;
};

export function StatCard({ label, value, sub, filled = false }: StatCardProps) {
  return (
    <View style={[styles.card, filled && styles.filled]}>
      <Text style={[styles.label, filled && styles.onFilled]}>{label}</Text>
      <Text style={[styles.value, filled && styles.valueFilled]} numberOfLines={1}>
        {value}
      </Text>
      {sub ? <Text style={[styles.sub, filled && styles.onFilled]}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 0,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  filled: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
  value: {
    marginTop: spacing.xs,
    fontFamily: fonts.semiBold,
    fontSize: 26,
    color: colors.ink,
  },
  valueFilled: {
    color: colors.surface,
  },
  sub: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
  onFilled: {
    color: 'rgba(255,255,255,0.78)',
  },
});
