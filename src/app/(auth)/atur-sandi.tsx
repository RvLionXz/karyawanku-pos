import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AuthLayout } from '@/components/ui/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { colors, fonts } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';
import { SUPABASE_SETUP_NOTICE } from '@/lib/supabase/client';

export default function AturSandiScreen() {
  const router = useRouter();
  const { updatePassword, configured } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }

    if (password !== confirmation) {
      setError('Konfirmasi sandi belum sama.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await updatePassword(password);
      router.replace('/masuk');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal menyimpan sandi. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Atur sandi baru"
      subtitle="Buat sandi baru minimal 8 karakter."
      notice={configured ? null : SUPABASE_SETUP_NOTICE}
      footer={
        <View style={styles.footer}>
          <Link href="/masuk" style={styles.link}>
            Kembali ke masuk
          </Link>
        </View>
      }
    >
      <Field
        label="Kata sandi baru *"
        value={password}
        onChangeText={setPassword}
        placeholder="Minimal 8 karakter"
        secureTextEntry
        autoComplete="new-password"
        helper="Minimal 8 karakter."
      />
      <Field
        label="Konfirmasi sandi *"
        value={confirmation}
        onChangeText={setConfirmation}
        placeholder="Ulangi sandi baru"
        secureTextEntry
        autoComplete="new-password"
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button
        label="Simpan sandi"
        onPress={handleSubmit}
        loading={loading}
        disabled={!configured}
        fullWidth
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
  },
  link: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primary,
  },
  error: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.danger,
  },
});
