import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { AuthFooter } from '@/components/auth/AuthFooter';
import { GoogleIcon } from '@/components/auth/GoogleIcon';
import { AuthLayout } from '@/components/ui/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/FormMessage';
import { TextLink } from '@/components/ui/TextLink';
import { colors, fonts, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';
import { useAuthAction } from '@/features/auth/use-auth-action';
import { SUPABASE_SETUP_NOTICE } from '@/lib/supabase/client';

export default function MasukScreen() {
  const router = useRouter();
  const { signIn, signInWithGoogle, configured } = useAuth();
  const { loading, error, setError, run } = useAuthAction();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleSubmit() {
    if (!email || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    void run(async () => {
      await signIn(email.trim(), password);
      router.replace('/kasir');
    });
  }

  function handleGoogle() {
    void run(() => signInWithGoogle());
  }

  return (
    <AuthLayout
      title="Masuk"
      subtitle="Kelola warungmu dari satu tempat."
      notice={configured ? null : SUPABASE_SETUP_NOTICE}
      footer={<AuthFooter prompt="Belum punya akun?" linkLabel="Daftar" href="/daftar" />}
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
      <View style={styles.forgot}>
        <TextLink href="/lupa-sandi">Lupa sandi?</TextLink>
      </View>
      {error ? <FormMessage tone="error">{error}</FormMessage> : null}
      <Button
        label="Masuk"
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
            label="Lanjutkan dengan Google"
            variant="secondary"
            icon={<GoogleIcon />}
            onPress={handleGoogle}
            loading={loading}
            disabled={!configured}
            fullWidth
          />
        </>
      ) : null}
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  forgot: {
    alignItems: 'flex-end',
  },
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
});
