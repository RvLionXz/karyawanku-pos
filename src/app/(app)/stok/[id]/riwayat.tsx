import { useLocalSearchParams, useRouter } from 'expo-router';
import { SubPage } from '@/components/ui/SubPage';
import { StockHistoryPanel } from '@/features/stock/stock-history';

export default function RiwayatStokScreen() {
  const router = useRouter();
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/stok');
  }

  return (
    <SubPage title="Riwayat stok" subtitle={name} onBack={goBack}>
      <StockHistoryPanel productId={id} />
    </SubPage>
  );
}
