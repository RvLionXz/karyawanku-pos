import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import type { Product } from '@/types/entities';
import { StockHistoryPanel } from './stock-history';

type StockHistoryDialogProps = {
  product: Product;
  onClose: () => void;
};

export function StockHistoryDialog({ product, onClose }: StockHistoryDialogProps) {
  return (
    <Dialog
      visible
      title="Riwayat stok"
      subtitle={`${product.name} · stok sekarang ${product.stock}`}
      maxWidth={520}
      onClose={onClose}
      footer={<Button label="Tutup" variant="secondary" onPress={onClose} />}
    >
      <StockHistoryPanel productId={product.id} />
    </Dialog>
  );
}
