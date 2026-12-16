import * as Linking from 'expo-linking';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/FormMessage';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { formatRupiah } from '@/lib/format';
import type { Invoice } from '@/types/entities';
import { formatRemaining, isInvoiceClosed, remainingSeconds } from './payment-status';

export function PaymentInstructions({ invoice, now }: { invoice: Invoice; now: number }) {
  const [helpOpen, setHelpOpen] = useState(false);

  if (invoice.status === 'paid') {
    return (
      <FormMessage tone="info">
        Pembayaran diterima. Paketmu aktif otomatis. Nomor invoice {invoice.number}.
      </FormMessage>
    );
  }

  const remaining = remainingSeconds(invoice, now);
  const closed = isInvoiceClosed(invoice, now);
  const review = invoice.status === 'paid_needs_review';
  const waiting = invoice.status === 'pending' && !closed;

  return (
    <View style={styles.stack}>
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total bayar</Text>
        <Text style={styles.total}>{formatRupiah(invoice.total_payment)}</Text>
        <Text style={styles.meta}>
          Invoice {invoice.number} · {invoice.plan_code.toUpperCase()} ·{' '}
          {invoice.billing_cycle === 'yearly' ? 'Tahunan' : 'Bulanan'}
        </Text>
      </View>

      <View style={styles.breakdown}>
        <BreakdownRow label="Harga paket" value={formatRupiah(invoice.amount)} />
        {invoice.fee_payer === 'customer' && invoice.fee_amount > 0 ? (
          <BreakdownRow label="Biaya layanan" value={formatRupiah(invoice.fee_amount)} />
        ) : null}
        <BreakdownRow label="Total" value={formatRupiah(invoice.total_payment)} strong />
        {invoice.fee_payer === 'merchant' && invoice.fee_amount > 0 ? (
          <Text style={styles.feeNote}>Biaya layanan ditanggung Karyawanku.</Text>
        ) : null}
      </View>

      {review ? (
        <FormMessage tone="warning">
          Pembayaran sedang diperiksa. Paket aktif setelah verifikasi selesai.
        </FormMessage>
      ) : null}

      {invoice.status === 'pending' && closed ? (
        <FormMessage tone="warning">
          Kode pembayaran sudah kedaluwarsa. Buat kode baru untuk melanjutkan.
        </FormMessage>
      ) : null}

      {waiting ? (
        <>
          <View style={styles.statusRow}>
            <Badge tone="warning" label="Menunggu pembayaran" />
            {remaining !== null ? (
              <Text style={styles.countdown}>Sisa {formatRemaining(remaining)}</Text>
            ) : null}
          </View>

          {invoice.payment_url ? (
            <Button
              label="Buka halaman pembayaran"
              fullWidth
              onPress={() => void Linking.openURL(invoice.payment_url ?? '')}
            />
          ) : null}

          {invoice.qr_string ? (
            <CodeBox label="Kode QRIS" help="Tekan lama kode untuk menyalin.">
              {invoice.qr_string}
            </CodeBox>
          ) : null}
          {invoice.va_number ? (
            <CodeBox label="Nomor Virtual Account" help="Tekan lama nomor untuk menyalin.">
              {invoice.va_number}
            </CodeBox>
          ) : null}
        </>
      ) : null}

      {invoice.status === 'pending' || review ? (
        <>
          <Pressable
            accessibilityRole="button"
            onPress={() => setHelpOpen((open) => !open)}
            style={styles.helpButton}
          >
            <Text style={styles.helpLabel}>Sudah bayar tapi belum aktif?</Text>
          </Pressable>
          {helpOpen ? (
            <FormMessage tone="info">
              Status diperbarui otomatis setelah pembayaran dikonfirmasi. Jika lebih dari 10
              menit, hubungi dukungan dengan nomor invoice {invoice.number}.
            </FormMessage>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

function BreakdownRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, strong && styles.rowStrong]}>{label}</Text>
      <Text style={[styles.rowValue, strong && styles.rowStrong]}>{value}</Text>
    </View>
  );
}

function CodeBox({
  label,
  help,
  children,
}: {
  label: string;
  help: string;
  children: string;
}) {
  return (
    <View style={styles.codeBox}>
      <Text style={styles.codeLabel}>{label}</Text>
      <Text selectable style={styles.code}>
        {children}
      </Text>
      <Text style={styles.codeHelp}>{help}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.md,
  },
  totalCard: {
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    padding: spacing.lg,
    gap: 2,
  },
  totalLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.primary,
  },
  total: {
    fontFamily: fonts.semiBold,
    fontSize: 24,
    color: colors.ink,
  },
  meta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  breakdown: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  rowLabel: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  rowValue: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.ink,
  },
  rowStrong: {
    fontFamily: fonts.semiBold,
    color: colors.ink,
  },
  feeNote: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  countdown: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.lowText,
  },
  codeBox: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    padding: spacing.md,
    gap: spacing.xs,
  },
  codeLabel: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
  code: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.ink,
  },
  codeHelp: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
  helpButton: {
    alignSelf: 'center',
    paddingVertical: spacing.sm,
  },
  helpLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primary,
  },
});
