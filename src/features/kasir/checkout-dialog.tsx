import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { formatRupiah } from '@/lib/format';
import { CheckoutFields } from './checkout-fields';
import { useCheckout } from './use-checkout';
import type { CartItem } from './use-cart';
import type { PaymentMethod } from '@/types/entities';

type CheckoutDialogProps = {
  items: readonly CartItem[];
  total: number;
  methods: PaymentMethod[];
  onConfirm: (payload: {
    method: PaymentMethod;
    paidAmount: number;
    print: boolean;
  }) => Promise<void>;
  onClose: () => void;
};

export function CheckoutDialog({ items, total, methods, onConfirm, onClose }: CheckoutDialogProps) {
  const controller = useCheckout({ total, methods, onSubmit: onConfirm });
  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <Dialog
      visible
      title="Pembayaran"
      subtitle={`${items.length} jenis · ${itemCount} item`}
      maxWidth={520}
      dismissable={!controller.submitting}
      onClose={onClose}
      footer={
        <>
          <View style={styles.item}>
            <Button
              label="Batal"
              variant="secondary"
              fullWidth
              disabled={controller.submitting}
              onPress={onClose}
            />
          </View>
          <View style={styles.item}>
            <Button
              label={`${controller.isCash ? 'Bayar' : 'Tandai lunas'} ${formatRupiah(total)}`}
              fullWidth
              loading={controller.submitting}
              disabled={!controller.canPay}
              onPress={() => void controller.pay()}
            />
          </View>
        </>
      }
    >
      <CheckoutFields
        controller={controller}
        methods={methods}
        items={items}
        total={total}
        variant="grid"
      />
    </Dialog>
  );
}

const styles = StyleSheet.create({
  item: {
    flex: 1,
  },
});
