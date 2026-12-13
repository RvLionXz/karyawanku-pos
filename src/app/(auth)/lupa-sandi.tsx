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

export default function LupaSandiScreen() {
  const router = useRouter();
  const { resetPassword, configured } = useAuth();
  const { loading, error, setError, run } = useAuthAction();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  function handleSubmit() {
    if (!email) {
      setError('Email wajib diisi.');
      return;
    }

    void run(async () => {
      await resetPassword(email.trim());
      setSent(true);
    });
  }

  return (
    <AuthLayout
      title="Lupa sandi?"
      subtitle="Masukkan email, kami kirim tautan untuk atur ulang."
      notice={configured ? null : SUPABASE_SETUP_NOTICE}
      onBack={() => router.replace('/masuk')}
      footer={
        <AuthFooter
          linkLabel="Kembali ke masuk"
          href="/masuk"
          note="Tautan berlaku 30 menit."
        />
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
      {error ? <FormMessage tone="error">{error}</FormMessage> : null}
      {sent ? (
        <FormMessage tone="info">Tautan sudah dikirim. Cek kotak masuk email kamu.</FormMessage>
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
