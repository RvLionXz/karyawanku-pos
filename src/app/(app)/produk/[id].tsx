import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/ui/Screen';

export default function EditProdukScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <Screen title="Edit produk" subtitle={id ? `Produk ${id}` : 'Perbarui data produk.'} />;
}
