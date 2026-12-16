import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/FormMessage';
import { Segmented } from '@/components/ui/Segmented';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { formatRupiah } from '@/lib/format';
import type { BillingCycle } from '@/types/entities';
import { isInvoiceClosed } from './payment-status';
import { PaymentInstructions } from './payment-instructions';
import type { PlanDetail } from './plan-catalog';
import type { InvoiceFlow } from './use-create-invoice';

type PaymentDialogProps = {
  visible: boolean;
  plan: PlanDetail | null;
  cycle: BillingCycle;
  flow: InvoiceFlow;
  onClose: () => void;
};

const METHOD_OPTIONS = [
  { value: 'qris', label: 'QRIS' },
  { value: 'va', label: 'Transfer VA' },
];

const VA_FEE = 3400;

export function PaymentDialog({ visible, plan, cycle, flow, onClose }: PaymentDialogProps) {
  const { invoice } = flow;
  const closed = invoice ? isInvoiceClosed(invoice, flow.now) : false;
  const price = plan ? (cycle === 'monthly' ? plan.priceMonthly : plan.priceYearly) : 0;
  const fee = flow.method === 'va' ? VA_FEE : 0;
  const estimate = price + fee;

  const footer = (
    <View style={styles.footer}>
      {!invoice && plan ? (
        <Button
          label="Buat kode pembayaran"
          fullWidth
          loading={flow.creating}
          onPress={() => void flow.create(plan.code, cycle)}
        />
      ) : invoice && closed && plan ? (
        <Button
          label="Buat kode baru"
          fullWidth
          loading={flow.creating}
          onPress={() => void flow.create(plan.code, cycle)}
        />
      ) : (
        <Button label="Tutup" variant="secondary" fullWidth onPress={onClose} />
      )}
    </View>
  );

  return (
    <Dialog
      visible={visible}
      title={invoice ? 'Pembayaran' : `Berlangganan ${plan?.name ?? ''}`}
      subtitle={invoice ? invoice.number : 'Pilih metode bayar lalu buat kode pembayaran.'}
      maxWidth={480}
      dismissable={!flow.creating}
      onClose={onClose}
      footer={footer}
    >
      {invoice ? (
        <PaymentInstructions invoice={invoice} now={flow.now} />
      ) : plan ? (
        <View style={styles.form}>
          <View style={styles.summary}>
            <SummaryRow
              label="Paket"
              value={`${plan.name} · ${cycle === 'monthly' ? 'Bulanan' : 'Tahunan'}`}
            />
            <SummaryRow label="Harga" value={formatRupiah(price)} />
            {fee > 0 ? (
              <SummaryRow label="Biaya layanan" value={formatRupiah(fee)} />
            ) : null}
            <SummaryRow label="Perkiraan total" value={formatRupiah(estimate)} strong />
            <Text style={styles.feeNote}>
              {flow.method === 'qris'
                ? 'Biaya layanan QRIS ditanggung Karyawanku.'
                : 'Biaya layanan VA ditanggung pembeli.'}
            </Text>
          </View>

          <Text style={styles.section}>Metode pembayaran</Text>
          <Segmented
            options={METHOD_OPTIONS}
            value={flow.method}
            onChange={(value) => flow.setMethod(value as 'qris' | 'va')}
          />

          <Text style={styles.section}>Data pelanggan (wajib untuk QRIS)</Text>
          <Field
            label="Nama"
            value={flow.customer.name}
            onChangeText={(value) => flow.setCustomer({ ...flow.customer, name: value })}
            placeholder="Nama lengkap"
            autoCapitalize="words"
          />
          <Field
            label="Telepon"
            value={flow.customer.phone}
            onChangeText={(value) => flow.setCustomer({ ...flow.customer, phone: value })}
            placeholder="08xxxxxxxxxx"
            keyboardType="phone-pad"
          />
          <Field
            label="Email"
            value={flow.customer.email}
            onChangeText={(value) => flow.setCustomer({ ...flow.customer, email: value })}
            placeholder="nama@email.com"
            keyboardType="email-address"
          />
        </View>
      ) : null}
      {flow.error ? <FormMessage tone="error">{flow.error}</FormMessage> : null}
    </Dialog>
  );
}

function SummaryRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, strong && styles.summaryStrong]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    flex: 1,
  },
  form: {
    gap: spacing.md,
  },
  summary: {
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  summaryLabel: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  summaryValue: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.ink,
  },
  summaryStrong: {
    fontFamily: fonts.semiBold,
  },
  feeNote: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
  section: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
});
