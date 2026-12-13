import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { SubPage } from '@/components/ui/SubPage';
import { formatRupiah } from '@/lib/format';
import { CheckoutFields } from './checkout-fields';
import { useCheckout } from './use-checkout';
import type { CartItem } from './use-cart';
import type { PaymentMethod } from '@/types/entities';

type MobilePayProps = {
  items: readonly CartItem[];
  total: number;
  methods: PaymentMethod[];
  onBack: () => void;
  onConfirm: (payload: {
    method: PaymentMethod;
    paidAmount: number;
    print: boolean;
  }) => Promise<void>;
};

export function MobilePay({ items, total, methods, onBack, onConfirm }: MobilePayProps) {
  const controller = useCheckout({ total, methods, onSubmit: onConfirm });
  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <SubPage
      title="Pembayaran"
      subtitle={`${itemCount} item · ${formatRupiah(total)}`}
      onBack={onBack}
      footer={
        <View style={styles.item}>
          <Button
            label={`${controller.isCash ? 'Bayar' : 'Tandai lunas'} ${formatRupiah(total)}`}
            fullWidth
            loading={controller.submitting}
            disabled={!controller.canPay}
            onPress={() => void controller.pay()}
          />
        </View>
      }
    >
      <CheckoutFields
        controller={controller}
        methods={methods}
        items={items}
        total={total}
        variant="list"
      />
    </SubPage>
  );
}

const styles = StyleSheet.create({
  item: {
    flex: 1,
  },
});
