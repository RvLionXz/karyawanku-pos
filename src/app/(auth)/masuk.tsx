import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AuthFooter } from '@/components/auth/AuthFooter';
import { AuthLayout } from '@/components/ui/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/FormMessage';
import { TextLink } from '@/components/ui/TextLink';
import { useAuth } from '@/features/auth/auth-context';
import { useAuthAction } from '@/features/auth/use-auth-action';
import { SUPABASE_SETUP_NOTICE } from '@/lib/supabase/client';

export default function MasukScreen() {
  const router = useRouter();
  const { signIn, configured } = useAuth();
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
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  forgot: {
    alignItems: 'flex-end',
    marginTop: -8,
  },
});
