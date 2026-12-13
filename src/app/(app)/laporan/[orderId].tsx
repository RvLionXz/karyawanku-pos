import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/ui/Screen';

export default function DetailTransaksiScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();

  return (
    <Screen
      title="Detail transaksi"
      subtitle={orderId ? `Transaksi ${orderId}` : 'Rincian pembayaran dan cetak ulang.'}
    />
  );
}
