import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { useSubscription } from './subscription-context';

export function SubscriptionStatusBanner() {
  const router = useRouter();
  const { entitlements } = useSubscription();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  if (!entitlements) return null;

  const { status, usage, limits, grace_until, current_period_end } = entitlements;
  const ratio = limits.monthly_orders > 0 ? usage.trx_this_month / limits.monthly_orders : 0;

  let tone: 'warning' | 'danger' | null = null;
  let message = '';
  let action = '';

  if (status === 'expired' || status === 'archived') {
    tone = 'danger';
    message = 'Langganan berakhir. Data kamu aman — hanya transaksi baru yang terkunci.';
    action = 'Perpanjang';
  } else if (status === 'grace') {
    tone = 'warning';
    const days = Math.max(
      1,
      Math.ceil(
        (new Date(grace_until ?? current_period_end).getTime() - now) / 86_400_000,
      ),
    );
    message = `Masa aktif habis dalam ${days} hari. Perpanjang sekarang agar kasir tetap jalan.`;
    action = 'Perpanjang';
  } else if (ratio >= 1) {
    tone = 'danger';
    message =
      'Kuota transaksi bulan ini sudah penuh. Transaksi baru bisa dicatat setelah upgrade.';
    action = 'Upgrade';
  } else if (ratio >= 0.8) {
    tone = 'warning';
    const remaining = Math.max(0, limits.monthly_orders - usage.trx_this_month);
    message = `Kuota transaksi bulan ini terpakai ${Math.floor(ratio * 100)}%. Masih cukup ±${remaining} transaksi lagi.`;
    action = 'Lihat Paket';
  }

  if (!tone) return null;

  const palette =
    tone === 'danger'
      ? { background: colors.outBg, foreground: colors.outText }
      : { background: colors.lowBg, foreground: colors.lowText };

  return (
    <View style={[styles.wrap, { backgroundColor: palette.background }]}>
      <Text style={[styles.text, { color: palette.foreground }]}>{message}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/langganan')}
        style={[styles.button, { backgroundColor: palette.foreground }]}
      >
        <Text style={styles.buttonLabel}>{action}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  text: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 220,
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
  },
  button: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  buttonLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.surface,
  },
});
