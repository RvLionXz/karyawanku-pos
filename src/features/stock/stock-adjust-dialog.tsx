import { Dialog } from '@/components/ui/Dialog';
import type { Product } from '@/types/entities';
import { StockAdjustActions } from './stock-adjust-actions';
import { StockAdjustFields } from './stock-adjust-fields';
import { useStockAdjust } from './use-stock-adjust';

type StockAdjustDialogProps = {
  product: Product;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
};

export function StockAdjustDialog({ product, onClose, onSaved }: StockAdjustDialogProps) {
  const controller = useStockAdjust({ product, onSaved });

  return (
    <Dialog
      visible
      title="Ubah stok"
      subtitle={`${product.name} · stok sekarang ${product.stock}`}
      maxWidth={520}
      dismissable={!controller.saving}
      onClose={onClose}
      footer={<StockAdjustActions controller={controller} onCancel={onClose} />}
    >
      <StockAdjustFields controller={controller} />
    </Dialog>
  );
}
