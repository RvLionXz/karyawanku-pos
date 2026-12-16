import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { formatDate, formatRupiah } from '@/lib/format';
import type { Invoice, InvoiceStatus } from '@/types/entities';

const STATUS: Record<InvoiceStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'Menunggu pembayaran', tone: 'warning' },
  paid: { label: 'Lunas', tone: 'success' },
  paid_needs_review: { label: 'Sedang diperiksa', tone: 'warning' },
  expired: { label: 'Kedaluwarsa', tone: 'neutral' },
  cancelled: { label: 'Dibatalkan', tone: 'neutral' },
  failed: { label: 'Gagal', tone: 'danger' },
};

export function InvoiceList({ invoices, loading }: { invoices: readonly Invoice[]; loading: boolean }) {
  if (loading) {
    return (
      <View style={styles.state}>
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.muted}>Memuat riwayat…</Text>
      </View>
    );
  }

  if (invoices.length === 0) {
    return (
      <View style={styles.state}>
        <Text style={styles.muted}>Belum ada riwayat pembayaran.</Text>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {invoices.map((invoice) => {
        const status = STATUS[invoice.status] ?? { label: invoice.status, tone: 'neutral' as const };

        return (
          <View key={invoice.id} style={styles.row}>
            <View style={styles.left}>
              <Text style={styles.number}>{invoice.number}</Text>
              <Text style={styles.meta}>
                {formatDate(invoice.created_at)} · {invoice.plan_code.toUpperCase()} ·{' '}
                {invoice.billing_cycle === 'yearly' ? 'Tahunan' : 'Bulanan'}
              </Text>
            </View>
            <View style={styles.right}>
              <Text style={styles.amount}>{formatRupiah(invoice.total_payment)}</Text>
              <Badge tone={status.tone} label={status.label} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  left: {
    flexShrink: 1,
    gap: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  number: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.ink,
  },
  meta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  amount: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.ink,
  },
  state: {
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.xl,
  },
  muted: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
});
