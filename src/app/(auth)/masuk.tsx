import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AuthLayout } from '@/components/ui/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { colors, fonts, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';
import { SUPABASE_SETUP_NOTICE } from '@/lib/supabase/client';

export default function MasukScreen() {
  const router = useRouter();
  const { signIn, configured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await signIn(email.trim(), password);
      router.replace('/kasir');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal masuk. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Masuk"
      subtitle="Kelola warungmu dari satu tempat."
      notice={configured ? null : SUPABASE_SETUP_NOTICE}
      footer={
        <View style={styles.footer}>
          <Link href="/lupa-sandi" style={styles.link}>
            Lupa sandi?
          </Link>
          <View style={styles.inline}>
            <Text style={styles.muted}>Belum punya akun? </Text>
            <Link href="/daftar" style={styles.link}>
              Daftar
            </Link>
          </View>
        </View>
      }
    >
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="nama@email.com"
        keyboardType="email-address"
        autoComplete="email"
      />
      <Field
        label="Kata sandi"
        value={password}
        onChangeText={setPassword}
        placeholder="Masukkan kata sandi"
        secureTextEntry
        autoComplete="current-password"
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button
        label="Masuk"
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
    gap: spacing.sm,
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  muted: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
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
