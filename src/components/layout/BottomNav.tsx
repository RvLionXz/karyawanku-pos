import { Ionicons } from '@expo/vector-icons';
import { Link, usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BOTTOM_NAV } from '@/constants/navigation';
import { colors, fonts, radius, spacing } from '@/constants/theme';

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BottomNav() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]}>
      {BOTTOM_NAV.map((item) => {
        const active = isActive(pathname, item.href);

        if (item.href === '/kasir') {
          return (
            <Link key={item.href} href={item.href} asChild>
              <Pressable style={styles.item}>
                <View style={[styles.kasir, active && styles.kasirActive]}>
                  <Ionicons name={item.icon} size={22} color={colors.surface} />
                </View>
                <Text style={[styles.label, active && styles.labelActive]}>{item.label}</Text>
              </Pressable>
            </Link>
          );
        }

        return (
          <Link key={item.href} href={item.href} asChild>
            <Pressable style={styles.item}>
              <View style={[styles.iconBox, active && styles.iconBoxActive]}>
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={active ? colors.surface : colors.muted}
                />
              </View>
              <Text style={[styles.label, active && styles.labelActive]}>{item.label}</Text>
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    minHeight: 56,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingVertical: spacing.xs,
  },
  iconBox: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: {
    backgroundColor: colors.primary,
  },
  kasir: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -18,
    shadowColor: colors.primary,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  kasirActive: {
    backgroundColor: colors.primaryDark,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: colors.muted,
  },
  labelActive: {
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
});
