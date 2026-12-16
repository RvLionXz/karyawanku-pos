import { StyleSheet, Text, View } from 'react-native';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { formatDate } from '@/lib/format';
import type { Entitlements } from '@/types/entities';

function daysLeft(target: string | null): number {
  if (!target) return 0;
  const diff = new Date(target).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86_400_000));
}

export function CurrentPlanCard({ entitlements }: { entitlements: Entitlements }) {
  const { plan, status, billing_cycle, current_period_end, grace_until, trial_end, cancel_at_period_end } =
    entitlements;

  let tone: BadgeTone = 'success';
  let badge = 'Aktif';
  let headline = `Paket ${plan.name} aktif sampai ${formatDate(current_period_end)}`;
  let note = billing_cycle === 'yearly' ? 'Tagihan tahunan.' : 'Tagihan bulanan.';

  if (status === 'expired' || status === 'archived') {
    tone = 'danger';
    badge = 'Berakhir';
    headline = 'Langganan berakhir';
    note = 'Data kamu aman dan tidak dihapus. Perpanjang untuk membuka transaksi baru.';
  } else if (status === 'grace') {
    tone = 'warning';
    badge = 'Segera berakhir';
    headline = `Masa aktif habis dalam ${daysLeft(grace_until ?? current_period_end)} hari`;
    note = 'Perpanjang sekarang agar kasir tetap jalan.';
  } else if (status === 'trialing') {
    headline = `Trial ${plan.name} sampai ${formatDate(trial_end ?? current_period_end)}`;
    note = 'Setelah trial berakhir, pilih paket agar transaksi tetap jalan.';
  } else if (plan.code === 'free') {
    headline = `Paket ${plan.name}`;
    note = 'Gratis selamanya. Upgrade kapan saja saat warungmu tumbuh.';
  }

  if (cancel_at_period_end && status !== 'expired') {
    note = `Akan berhenti di akhir periode (${formatDate(current_period_end)}).`;
  }

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.title}>Paket saat ini</Text>
        <Badge tone={tone} label={badge} />
      </View>
      <Text style={styles.headline}>{headline}</Text>
      <Text style={styles.note}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
  headline: {
    fontFamily: fonts.semiBold,
    fontSize: 17,
    color: colors.ink,
  },
  note: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
});
