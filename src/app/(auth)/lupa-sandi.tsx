import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AuthLayout } from '@/components/ui/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { colors, fonts, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';
import { SUPABASE_SETUP_NOTICE } from '@/lib/supabase/client';

export default function LupaSandiScreen() {
  const { resetPassword, configured } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email) {
      setError('Email wajib diisi.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal mengirim tautan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Lupa sandi?"
      subtitle="Masukkan email, kami kirim tautan untuk atur ulang."
      notice={configured ? null : SUPABASE_SETUP_NOTICE}
      footer={
        <View style={styles.footer}>
          <Link href="/masuk" style={styles.link}>
            Kembali ke masuk
          </Link>
          <Text style={styles.note}>Tautan berlaku 30 menit.</Text>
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
        editable={!sent}
        returnKeyType="send"
        onSubmitEditing={handleSubmit}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {sent ? (
        <Text style={styles.info}>Tautan sudah dikirim. Cek kotak masuk email kamu.</Text>
      ) : (
        <Button
          label="Kirim tautan"
          onPress={handleSubmit}
          loading={loading}
          disabled={!configured}
          fullWidth
        />
      )}
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  link: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: colors.primary,
  },
  note: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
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
