import type { ReactNode } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthBrandPanel } from '@/components/auth/AuthBrandPanel';
import { FormMessage } from '@/components/ui/FormMessage';
import { colors, fonts, layout, spacing } from '@/constants/theme';

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  notice?: string | null;
};

export function AuthLayout({ title, subtitle, children, footer, notice }: AuthLayoutProps) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= layout.desktopBreakpoint;

  const content = (
    <>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {notice ? (
        <View style={styles.notice}>
          <FormMessage tone="warning">{notice}</FormMessage>
        </View>
      ) : null}
      <View style={styles.form}>{children}</View>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </>
  );

  if (isDesktop) {
    return (
      <View style={styles.split}>
        <AuthBrandPanel />
        <View style={styles.formSide}>
          <ScrollView contentContainerStyle={styles.formScroll} keyboardShouldPersistTaps="handled">
            <View style={styles.formColumn}>{content}</View>
          </ScrollView>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.mobilePage} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.mobileScroll} keyboardShouldPersistTaps="handled">
          <Image
            source={require('../../../assets/brand/logo-color.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <View style={styles.mobileColumn}>{content}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  split: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.surface,
  },
  formSide: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  formScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 48,
  },
  formColumn: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  mobilePage: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  mobileScroll: {
    flexGrow: 1,
    padding: spacing.xl,
    paddingTop: spacing.xxxl,
  },
  logo: {
    width: 133,
    height: 32,
  },
  mobileColumn: {
    marginTop: spacing.xxxl + spacing.sm,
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
  notice: {
    marginTop: spacing.lg,
  },
  form: {
    marginTop: spacing.xl,
    gap: spacing.xl,
  },
  footer: {
    marginTop: spacing.xl,
  },
});
