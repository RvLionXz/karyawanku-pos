import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/FormMessage';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { colors, fonts, spacing } from '@/constants/theme';
import { PengaturanForm } from '@/features/settings/pengaturan-form';
import { useBusiness } from '@/features/settings/use-business';

export default function PengaturanScreen() {
  const { business, loading, error, reload } = useBusiness();

  if (loading) {
    return (
      <Screen header={<PageHeader title="Pengaturan" subtitle="Profil warung dan metode pembayaran." />}>
        <View style={styles.state}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.stateText}>Memuat pengaturan…</Text>
        </View>
      </Screen>
    );
  }

  if (error || !business) {
    return (
      <Screen header={<PageHeader title="Pengaturan" subtitle="Profil warung dan metode pembayaran." />}>
        <View style={styles.state}>
          <FormMessage tone="error">{error ?? 'Bisnis tidak ditemukan.'}</FormMessage>
          <Button label="Coba lagi" variant="secondary" onPress={() => void reload()} />
        </View>
      </Screen>
    );
  }

  return <PengaturanForm key={business.id} business={business} />;
}

const styles = StyleSheet.create({
  state: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxxl,
  },
  stateText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
});
