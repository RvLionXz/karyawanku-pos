import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';

export default function PengaturanScreen() {
  const { session, signOut } = useAuth();

  return (
    <Screen title="Pengaturan" subtitle="Profil warung dan metode pembayaran.">
      <View style={styles.account}>
        <View style={styles.info}>
          <Text style={styles.label}>Akun</Text>
          <Text style={styles.email}>{session?.user.email ?? '—'}</Text>
        </View>
        <Button label="Keluar" variant="danger" onPress={() => void signOut()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  account: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  info: {
    flexShrink: 1,
    gap: 2,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
  email: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.ink,
  },
});
