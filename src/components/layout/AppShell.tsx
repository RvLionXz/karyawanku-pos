import { Slot, usePathname } from 'expo-router';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, layout, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';
import { SubscriptionStatusBanner } from '@/features/subscription/subscription-status-banner';
import { BottomNav } from './BottomNav';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

function isSubPage(pathname: string) {
  return (
    pathname.startsWith('/produk/') ||
    pathname.startsWith('/stok/') ||
    pathname.startsWith('/laporan/')
  );
}

export function AppShell() {
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const { session } = useAuth();
  const initial = (session?.user.email ?? 'K').charAt(0).toUpperCase();

  if (width >= layout.desktopBreakpoint) {
    return (
      <View style={styles.row}>
        <Sidebar />
        <View style={styles.content}>
          <Topbar />
          <SubscriptionStatusBanner />
          <View style={styles.flex}>
            <Slot />
          </View>
        </View>
      </View>
    );
  }

  if (isSubPage(pathname)) {
    return (
      <SafeAreaView style={styles.flex} edges={['top', 'bottom']}>
        <SubscriptionStatusBanner />
        <Slot />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.brand}>
          <Image
            source={require('../../../assets/brand/logo-color.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.role}>Pemilik</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
      </View>
      <SubscriptionStatusBanner />
      <View style={styles.flex}>
        <Slot />
      </View>
      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
  },
  header: {
    minHeight: layout.mobileHeader,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brand: {
    gap: 0,
  },
  logo: {
    height: 20,
    width: 82,
  },
  role: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.muted,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.primary,
  },
});
