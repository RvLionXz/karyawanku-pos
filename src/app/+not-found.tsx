import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, spacing } from '@/constants/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Tidak ditemukan' }} />
      <View style={styles.container}>
        <Text style={styles.code}>404</Text>
        <Text style={styles.title}>Halaman tidak ditemukan.</Text>
        <Link href="/kasir" style={styles.link}>
          Kembali ke Kasir
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bg,
    padding: spacing.xl,
  },
  code: {
    fontFamily: fonts.semiBold,
    fontSize: 48,
    color: colors.primary,
  },
  title: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.muted,
  },
  link: {
    marginTop: spacing.sm,
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.primary,
  },
});
