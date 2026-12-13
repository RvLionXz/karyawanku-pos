import { Ionicons } from '@expo/vector-icons';
import { Link, usePathname } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SIDEBAR_NAV } from '@/constants/navigation';
import { colors, fonts, layout, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();
  const { session, signOut } = useAuth();
  const account = session?.user.email ?? 'Karyawanku';
  const initial = account.charAt(0).toUpperCase();

  return (
    <View style={styles.sidebar}>
      <Image
        source={require('../../../assets/brand/logo-color.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      <Link href="/kasir" asChild>
        <Pressable
          style={StyleSheet.flatten([styles.kasir, pathname === '/kasir' && styles.kasirActive])}
        >
          <Ionicons name="cash-outline" size={20} color={colors.surface} />
          <Text style={styles.kasirLabel}>Kasir</Text>
        </Pressable>
      </Link>

      <View style={styles.nav}>
        {SIDEBAR_NAV.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link key={item.href} href={item.href} asChild>
              <Pressable
                style={StyleSheet.flatten([styles.navItem, active && styles.navItemActive])}
              >
                <Ionicons name={item.icon} size={18} color={active ? colors.primary : colors.muted} />
                <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>
              </Pressable>
            </Link>
          );
        })}
      </View>

      <View style={styles.bottom}>
        <Pressable
          accessibilityRole="button"
          style={styles.signOut}
          onPress={() => void signOut()}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.muted} />
          <Text style={styles.signOutLabel}>Keluar</Text>
        </Pressable>

        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={styles.account}>
            <Text style={styles.accountName} numberOfLines={1}>
              {account}
            </Text>
            <Text style={styles.accountRole}>Pemilik</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: layout.sidebar,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  logo: {
    height: 26,
    width: 108,
    marginBottom: spacing.sm,
  },
  kasir: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  kasirActive: {
    backgroundColor: colors.primaryDark,
  },
  kasirLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.surface,
  },
  nav: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 40,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
  },
  navItemActive: {
    backgroundColor: colors.primarySoft,
  },
  navLabel: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.muted,
  },
  navLabelActive: {
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
  bottom: {
    marginTop: 'auto',
    gap: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.lg,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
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
  account: {
    flex: 1,
  },
  accountName: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.ink,
  },
  accountRole: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 40,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
  },
  signOutLabel: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.muted,
  },
});
