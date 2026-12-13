import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { colors, fonts, layout, spacing } from '@/constants/theme';
import { FadeIn } from '@/components/ui/FadeIn';

type ScreenProps = {
  title?: string;
  subtitle?: string;
  header?: ReactNode;
  children?: ReactNode;
};

export function Screen({ title, subtitle, header, children }: ScreenProps) {
  const { width } = useWindowDimensions();
  const horizontal = width < layout.tabletBreakpoint ? layout.mobilePadding : layout.contentPadding;

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontal }]}
      keyboardShouldPersistTaps="handled"
    >
      <FadeIn>
        {header ?? (
          <>
            {title ? <Text style={styles.title}>{title}</Text> : null}
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </>
        )}
        {children ? <View style={styles.body}>{children}</View> : null}
      </FadeIn>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: layout.contentMaxWidth,
    alignSelf: 'center',
    paddingTop: layout.contentPadding,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 28,
    color: colors.ink,
  },
  subtitle: {
    marginTop: spacing.xs,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  body: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
});
