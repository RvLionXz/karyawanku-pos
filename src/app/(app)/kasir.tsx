import { useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { FadeIn } from '@/components/ui/FadeIn';
import { FullScreenModal } from '@/components/ui/FullScreenModal';
import { PageHeader } from '@/components/ui/PageHeader';
import { useCatalog } from '@/features/products/use-catalog';
import { useBusiness } from '@/features/settings/use-business';
import { colors, fonts, layout, spacing } from '@/constants/theme';
import { formatRupiah } from '@/lib/format';
import { checkoutOrder } from '@/lib/repositories/orders';
import type { PaymentMethod } from '@/types/entities';
import { CartPanel } from '@/features/kasir/cart-panel';
import { CatalogPanel } from '@/features/kasir/catalog-panel';
import { CheckoutDialog } from '@/features/kasir/checkout-dialog';
import { MobileOrder } from '@/features/kasir/mobile-order';
import { MobilePay } from '@/features/kasir/mobile-pay';
import { MobileReceipt } from '@/features/kasir/mobile-receipt';
import { resolveMethods } from '@/features/kasir/payment';
import { ReceiptModal } from '@/features/kasir/receipt-modal';
import { type ReceiptData } from '@/features/kasir/receipt';
import { useCart } from '@/features/kasir/use-cart';

type Step = 'catalog' | 'order' | 'pay';

export default function KasirScreen() {
  const { width } = useWindowDimensions();
  const isMobile = width < layout.tabletBreakpoint;

  const { products, categories, loading, error, reload, refresh } = useCatalog();
  const { business } = useBusiness();
  const cart = useCart();

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [step, setStep] = useState<Step>('catalog');
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const methods = resolveMethods(business?.enabled_payment_methods);

  async function handleConfirm(payload: {
    method: PaymentMethod;
    paidAmount: number;
    print: boolean;
  }) {
    const snapshot = cart.items;
    const discountActive = cart.discount !== null && cart.discount.value > 0;

    const order = await checkoutOrder({
      paymentMethod: payload.method,
      paidAmount: payload.paidAmount,
      discountType: discountActive && cart.discount ? cart.discount.type : null,
      discountValue: discountActive && cart.discount ? cart.discount.value : null,
      note: cart.note.trim() || null,
      items: cart.toCheckoutItems(),
    });

    setReceipt({
      order,
      items: snapshot,
      businessName: business?.name ?? 'Karyawanku',
      footer: business?.receipt_footer ?? null,
    });
    cart.clear();
    setCheckoutOpen(false);
    setStep('catalog');
    void refresh();
  }

  const catalog = (
    <CatalogPanel
      products={products}
      categories={categories}
      columns={isMobile ? 2 : 3}
      search={search}
      onSearchChange={setSearch}
      categoryId={categoryId}
      onCategoryChange={setCategoryId}
      qtyByProduct={cart.qtyByProduct}
      onSelect={cart.add}
      loading={loading}
      error={error}
      onRetry={() => void reload()}
    />
  );

  if (!isMobile) {
    return (
      <>
        <View style={styles.desktopRow}>
          <ScrollView style={styles.flex} contentContainerStyle={styles.leftContent}>
            <FadeIn>
              <PageHeader title="Kasir" subtitle="Pilih produk, atur jumlah, lalu bayar." />
              <View style={styles.catalogGap}>{catalog}</View>
            </FadeIn>
          </ScrollView>
          <View style={styles.right}>
            <CartPanel cart={cart} onCheckout={() => setCheckoutOpen(true)} />
          </View>
        </View>

        {checkoutOpen && cart.items.length > 0 ? (
          <CheckoutDialog
            items={cart.items}
            total={cart.totals.total}
            methods={methods}
            onConfirm={handleConfirm}
            onClose={() => setCheckoutOpen(false)}
          />
        ) : null}

        {receipt ? <ReceiptModal data={receipt} onClose={() => setReceipt(null)} /> : null}
      </>
    );
  }

  return (
    <>
      <View style={styles.flex}>
        <ScrollView style={styles.flex} contentContainerStyle={styles.mobileContent}>
          <FadeIn>
            <PageHeader title="Kasir" subtitle="Pilih produk, atur jumlah, lalu bayar." />
            <View style={styles.catalogGap}>{catalog}</View>
          </FadeIn>
        </ScrollView>

        {cart.totals.itemCount > 0 ? (
          <View style={styles.stickyBar}>
            <Text style={styles.stickyText}>
              {cart.totals.itemCount} item · {formatRupiah(cart.totals.total)}
            </Text>
            <Button label="Lihat pesanan" onPress={() => setStep('order')} />
          </View>
        ) : null}
      </View>

      <FullScreenModal visible={step === 'order'} onClose={() => setStep('catalog')}>
        <MobileOrder
          cart={cart}
          onBack={() => setStep('catalog')}
          onContinue={() => setStep('pay')}
        />
      </FullScreenModal>

      <FullScreenModal visible={step === 'pay'} onClose={() => setStep('order')}>
        <MobilePay
          items={cart.items}
          total={cart.totals.total}
          methods={methods}
          onBack={() => setStep('order')}
          onConfirm={handleConfirm}
        />
      </FullScreenModal>

      <FullScreenModal visible={receipt !== null} onClose={() => setReceipt(null)}>
        {receipt ? (
          <MobileReceipt data={receipt} onDone={() => setReceipt(null)} />
        ) : (
          <View style={styles.flex} />
        )}
      </FullScreenModal>
    </>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  desktopRow: {
    flex: 1,
    flexDirection: 'row',
  },
  leftContent: {
    padding: layout.contentPadding,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  right: {
    width: 380,
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
    backgroundColor: colors.surface,
  },
  catalogGap: {
    marginTop: spacing.lg,
  },
  mobileContent: {
    paddingHorizontal: layout.mobilePadding,
    paddingTop: layout.mobilePadding,
    paddingBottom: spacing.xxxl,
  },
  stickyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: layout.mobilePadding,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  stickyText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.ink,
  },
});
