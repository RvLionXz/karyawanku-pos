import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AuthLayout } from '@/components/ui/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { colors, fonts } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';
import { SUPABASE_SETUP_NOTICE } from '@/lib/supabase/client';

export default function DaftarScreen() {
  const router = useRouter();
  const { signUp, configured } = useAuth();
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!businessName || !email || !password) {
      setError('Semua kolom wajib diisi.');
      return;
    }

    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }

    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const { needsEmailConfirmation } = await signUp({
        businessName: businessName.trim(),
        email: email.trim(),
        password,
      });

      if (needsEmailConfirmation) {
        setInfo('Akun dibuat. Cek email untuk konfirmasi, lalu masuk.');
      } else {
        router.replace('/kasir');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal mendaftar. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Buat akun"
      subtitle="Siapkan warungmu dalam satu menit."
      notice={configured ? null : SUPABASE_SETUP_NOTICE}
      footer={
        <View style={styles.inline}>
          <Text style={styles.muted}>Sudah punya akun? </Text>
          <Link href="/masuk" style={styles.link}>
            Masuk
          </Link>
        </View>
      }
    >
      <Field
        label="Nama warung *"
        value={businessName}
        onChangeText={setBusinessName}
        placeholder="Nama warung"
        autoCapitalize="words"
        autoComplete="organization"
        helper="Tampil di struk dan laporan."
      />
      <Field
        label="Email *"
        value={email}
        onChangeText={setEmail}
        placeholder="nama@email.com"
        keyboardType="email-address"
        autoComplete="email"
      />
      <Field
        label="Kata sandi *"
        value={password}
        onChangeText={setPassword}
        placeholder="Minimal 8 karakter"
        secureTextEntry
        autoComplete="new-password"
        helper="Minimal 8 karakter."
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {info ? <Text style={styles.info}>{info}</Text> : null}
      <Button
        label="Daftar"
        onPress={handleSubmit}
        loading={loading}
        disabled={!configured}
        fullWidth
      />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
  info: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.primary,
  },
});
