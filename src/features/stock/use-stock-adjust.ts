import { useState } from 'react';
import { digitsOnly, toInteger } from '@/lib/format';
import { adjustStock, type StockAdjustMode } from '@/lib/repositories/stock';
import type { Product } from '@/types/entities';

type UseStockAdjustParams = {
  product: Product;
  onSaved: () => Promise<void> | void;
};

export function useStockAdjust({ product, onSaved }: UseStockAdjustParams) {
  const [mode, setMode] = useState<StockAdjustMode>('in');
  const [qty, setQty] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState<Date>(() => new Date());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qtyError, setQtyError] = useState<string | null>(null);

  const amount = toInteger(qty);
  const after = mode === 'in' ? product.stock + amount : amount;

  function validate(): boolean {
    if (mode === 'in' && amount <= 0) {
      setQtyError('Jumlah stok masuk harus lebih dari 0.');
      return false;
    }

    setQtyError(null);
    return true;
  }

  async function submit() {
    if (!validate()) return;

    setSaving(true);
    setError(null);

    try {
      await adjustStock(product.id, mode, amount, note, date);
      await onSaved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal menyimpan stok.');
    } finally {
      setSaving(false);
    }
  }

  return {
    mode,
    setMode,
    qty,
    setQty: (value: string) => setQty(digitsOnly(value)),
    note,
    setNote,
    date,
    setDate,
    after,
    saving,
    error,
    qtyError,
    submit,
  };
}

export type StockAdjustController = ReturnType<typeof useStockAdjust>;
