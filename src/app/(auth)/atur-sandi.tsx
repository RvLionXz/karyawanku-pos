import { useRouter } from 'expo-router';
import { useState } from 'react';
import { AuthFooter } from '@/components/auth/AuthFooter';
import { AuthLayout } from '@/components/ui/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/FormMessage';
import { useAuth } from '@/features/auth/auth-context';
import { useAuthAction } from '@/features/auth/use-auth-action';
import { SUPABASE_SETUP_NOTICE } from '@/lib/supabase/client';

export default function AturSandiScreen() {
  const router = useRouter();
  const { updatePassword, configured } = useAuth();
  const { loading, error, setError, run } = useAuthAction();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');

  function handleSubmit() {
    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }

    if (password !== confirmation) {
      setError('Konfirmasi sandi belum sama.');
      return;
    }

    void run(async () => {
      await updatePassword(password);
      router.replace('/masuk');
    });
  }

  return (
    <AuthLayout
      title="Atur sandi baru"
      subtitle="Buat sandi baru minimal 8 karakter."
      notice={configured ? null : SUPABASE_SETUP_NOTICE}
      onBack={() => router.replace('/masuk')}
      footer={<AuthFooter linkLabel="Kembali ke masuk" href="/masuk" />}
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
        helper="Ulangi sandi yang sama"
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
      />
      {error ? <FormMessage tone="error">{error}</FormMessage> : null}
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
