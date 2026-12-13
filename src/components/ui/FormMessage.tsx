import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Tone = 'error' | 'info' | 'warning';

type FormMessageProps = {
  tone: Tone;
  children: ReactNode;
};

const textColors: Record<Tone, string> = {
  error: colors.danger,
  info: colors.primary,
  warning: colors.lowText,
};

export function FormMessage({ tone, children }: FormMessageProps) {
  return (
    <View style={[styles.base, tone === 'warning' && styles.warningBox]}>
      <Text style={[styles.text, { color: textColors[tone] }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
  },
  warningBox: {
    backgroundColor: colors.lowBg,
    padding: spacing.md,
  },
  text: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
  },
});
