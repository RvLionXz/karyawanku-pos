import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { FormMessage } from '@/components/ui/FormMessage';
import { SubPage } from '@/components/ui/SubPage';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { PAYMENT_LABEL } from '@/features/kasir/payment';
import { formatDateTime, formatRupiah } from '@/lib/format';
import { voidOrder, type OrderWithItems } from '@/lib/repositories/orders';

type VoidHandler = {
  submitting: boolean;
  error: string | null;
  confirm: () => void;
};

function useVoidSubmit(order: OrderWithItems, onDone: () => void): VoidHandler {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function confirm() {
    void (async () => {
      setSubmitting(true);
      setError(null);
      try {
        await voidOrder(order.id);
        onDone();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Gagal membatalkan transaksi.');
      } finally {
        setSubmitting(false);
      }
    })();
  }

  return { submitting, error, confirm };
}

function itemCount(order: OrderWithItems): number {
  return order.order_items.reduce((sum, item) => sum + item.qty, 0);
}

function SummaryBox({ order }: { order: OrderWithItems }) {
  return (
    <View style={styles.summary}>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryCode}>{order.code}</Text>
        <Text style={styles.summaryTotal}>{formatRupiah(order.total)}</Text>
      </View>
      <Text style={styles.summaryMeta}>
        {PAYMENT_LABEL[order.payment_method]} · {formatDateTime(order.created_at)}
      </Text>
    </View>
  );
}

export function VoidConfirmDialog({
  order,
  onClose,
  onConfirmed,
}: {
  order: OrderWithItems;
  onClose: () => void;
  onConfirmed: () => void;
}) {
  const handler = useVoidSubmit(order, onConfirmed);

  return (
    <Dialog
      visible
      title="Batalkan transaksi?"
      maxWidth={480}
      dismissable={!handler.submitting}
      onClose={onClose}
      footer={
        <View style={styles.dialogFooter}>
          <Button
            label="Kembali"
            variant="secondary"
            disabled={handler.submitting}
            onPress={onClose}
          />
          <Button
            label="Ya, batalkan"
            variant="danger"
            loading={handler.submitting}
            onPress={handler.confirm}
          />
        </View>
      }
    >
      <Text style={styles.body}>
        Stok {itemCount(order)} item akan dikembalikan dan transaksi ditandai Dibatalkan. Tindakan
        ini tidak bisa diurungkan.
      </Text>
      <SummaryBox order={order} />
      {handler.error ? <FormMessage tone="error">{handler.error}</FormMessage> : null}
    </Dialog>
  );
}

export function VoidConfirmPage({
  order,
  onBack,
  onConfirmed,
}: {
  order: OrderWithItems;
  onBack: () => void;
  onConfirmed: () => void;
}) {
  const handler = useVoidSubmit(order, onConfirmed);

  return (
    <SubPage
      title="Batalkan transaksi"
      onBack={onBack}
      footer={
        <>
          <View style={styles.footerItem}>
            <Button
              label="Kembali"
              variant="secondary"
              fullWidth
              disabled={handler.submitting}
              onPress={onBack}
            />
          </View>
          <View style={styles.footerItem}>
            <Button
              label="Ya, batalkan"
              variant="danger"
              fullWidth
              loading={handler.submitting}
              onPress={handler.confirm}
            />
          </View>
        </>
      }
    >
      <View style={styles.pageBody}>
        <View style={styles.icon}>
          <Text style={styles.iconText}>!</Text>
        </View>
        <Text style={styles.pageTitle}>Batalkan transaksi?</Text>
        <Text style={styles.body}>
          Stok {itemCount(order)} item akan dikembalikan dan transaksi ditandai Dibatalkan. Tindakan
          ini tidak bisa diurungkan.
        </Text>
        <View style={styles.pageDivider} />
        <SummaryBox order={order} />
        {handler.error ? <FormMessage tone="error">{handler.error}</FormMessage> : null}
      </View>
    </SubPage>
  );
}

const styles = StyleSheet.create({
  body: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.ink,
    marginBottom: spacing.md,
  },
  summary: {
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    padding: spacing.md,
    gap: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  summaryCode: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
  summaryTotal: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
  summaryMeta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  footerItem: {
    flex: 1,
  },
  dialogFooter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  pageBody: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  iconText: {
    fontFamily: fonts.semiBold,
    fontSize: 22,
    color: colors.danger,
  },
  pageTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 18,
    color: colors.ink,
  },
  pageDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
});
