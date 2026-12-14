import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { AuthFooter } from '@/components/auth/AuthFooter';
import { GoogleIcon } from '@/components/auth/GoogleIcon';
import { AuthLayout } from '@/components/ui/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/FormMessage';
import { colors, fonts, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';
import { useAuthAction } from '@/features/auth/use-auth-action';
import { SUPABASE_SETUP_NOTICE } from '@/lib/supabase/client';

export default function DaftarScreen() {
  const router = useRouter();
  const { signUp, signInWithGoogle, configured } = useAuth();
  const { loading, error, setError, run } = useAuthAction();
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [info, setInfo] = useState<string | null>(null);

  function handleGoogle() {
    setInfo(null);
    void run(() => signInWithGoogle());
  }

  function handleSubmit() {
    if (!businessName || !email || !password) {
      setError('Semua kolom wajib diisi.');
      return;
    }

    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }

    setInfo(null);

    void run(async () => {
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
    });
  }

  return (
    <AuthLayout
      title="Buat akun"
      subtitle="Siapkan warungmu dalam satu menit."
      notice={configured ? null : SUPABASE_SETUP_NOTICE}
      footer={<AuthFooter prompt="Sudah punya akun?" linkLabel="Masuk" href="/masuk" />}
    >
      <Field
        label="Nama warung *"
        value={businessName}
        onChangeText={setBusinessName}
        placeholder="Nama warung"
        autoCapitalize="words"
        autoComplete="organization"
        helper="Tampil di struk"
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
      {error ? <FormMessage tone="error">{error}</FormMessage> : null}
      {info ? <FormMessage tone="info">{info}</FormMessage> : null}
      <Button
        label="Daftar"
        onPress={handleSubmit}
        loading={loading}
        disabled={!configured}
        fullWidth
      />
      {Platform.OS === 'web' ? (
        <>
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>atau</Text>
            <View style={styles.dividerLine} />
          </View>
          <Button
            label="Daftar dengan Google"
            variant="secondary"
            icon={<GoogleIcon />}
            onPress={handleGoogle}
            loading={loading}
            disabled={!configured}
            fullWidth
          />
          <Text style={styles.hint}>
            Nama warung otomatis “Karyawanku” — ubah di Pengaturan setelah masuk.
          </Text>
        </>
      ) : null}
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.muted,
  },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
    textAlign: 'center',
  },
});
