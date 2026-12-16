import { usePathname } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, layout, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';

const PAGE_TITLES: { prefix: string; label: string }[] = [
  { prefix: '/kasir', label: 'Kasir' },
  { prefix: '/produk', label: 'Produk' },
  { prefix: '/stok', label: 'Stok' },
  { prefix: '/laporan', label: 'Laporan' },
  { prefix: '/langganan', label: 'Langganan' },
  { prefix: '/pengaturan', label: 'Pengaturan' },
];

function pageTitle(pathname: string): string {
  return PAGE_TITLES.find((entry) => pathname.startsWith(entry.prefix))?.label ?? 'Karyawanku';
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function Topbar() {
  const pathname = usePathname();
  const { session } = useAuth();
  const initial = (session?.user.email ?? 'K').charAt(0).toUpperCase();

  return (
    <View style={styles.bar}>
      <Text style={styles.breadcrumb}>{pageTitle(pathname)}</Text>
      <View style={styles.right}>
        <Text style={styles.date}>{dateFormatter.format(new Date())}</Text>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: layout.topbar,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  breadcrumb: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.muted,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  date: {
    fontFamily: fonts.regular,
    fontSize: 12,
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
