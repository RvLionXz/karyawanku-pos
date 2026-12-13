import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { FadeIn } from '@/components/ui/FadeIn';
import { colors, fonts, layout, radius, spacing } from '@/constants/theme';

type SubPageProps = {
  title: string;
  subtitle?: string;
  onBack: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

export function SubPage({ title, subtitle, onBack, children, footer }: SubPageProps) {
  const { width } = useWindowDimensions();
  const horizontal = width < layout.tabletBreakpoint ? layout.mobilePadding : layout.contentPadding;

  return (
    <View style={styles.page}>
      <View style={[styles.header, { paddingHorizontal: horizontal }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          onPress={onBack}
          style={styles.back}
        >
          <Ionicons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </View>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.body, { paddingHorizontal: horizontal }]}
        keyboardShouldPersistTaps="handled"
      >
        <FadeIn>{children}</FadeIn>
      </ScrollView>
      {footer ? (
        <View style={[styles.footer, { paddingHorizontal: horizontal }]}>{footer}</View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: radius.md + 2,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 22,
    color: colors.ink,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  body: {
    width: '100%',
    maxWidth: layout.contentMaxWidth,
    alignSelf: 'center',
    paddingBottom: spacing.xxl,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
});
