import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthBrandPanel } from '@/components/auth/AuthBrandPanel';
import { FadeIn } from '@/components/ui/FadeIn';
import { FormMessage } from '@/components/ui/FormMessage';
import { colors, fonts, layout, spacing } from '@/constants/theme';

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  notice?: string | null;
  onBack?: () => void;
};

export function AuthLayout({ title, subtitle, children, footer, notice, onBack }: AuthLayoutProps) {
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
            <View style={styles.formColumn}>
              <FadeIn y={14}>{content}</FadeIn>
            </View>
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
          <View style={styles.mobileFrame}>
            {onBack ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Kembali"
                onPress={onBack}
                style={styles.backButton}
              >
                <Ionicons name="arrow-back" size={20} color={colors.ink} />
              </Pressable>
            ) : (
              <Image
                source={require('../../../assets/brand/logo-color.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            )}
            <View style={[styles.mobileColumn, onBack ? styles.mobileColumnBack : null]}>
              <FadeIn y={14}>{content}</FadeIn>
            </View>
          </View>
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
    minWidth: 0,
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
    minHeight: 424,
    alignSelf: 'center',
  },
  mobilePage: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  mobileScroll: {
    flexGrow: 1,
    padding: spacing.xl,
    paddingTop: spacing.xxxl + spacing.sm,
  },
  logo: {
    width: 133,
    height: 32,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  mobileColumn: {
    marginTop: spacing.xxxl + spacing.xl,
  },
  mobileColumnBack: {
    marginTop: spacing.xxl,
  },
  mobileFrame: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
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
    gap: spacing.xxl,
  },
  footer: {
    marginTop: spacing.xl,
  },
});
