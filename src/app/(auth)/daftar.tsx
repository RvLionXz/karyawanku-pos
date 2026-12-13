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

export default function DaftarScreen() {
  const router = useRouter();
  const { signUp, configured } = useAuth();
  const { loading, error, setError, run } = useAuthAction();
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [info, setInfo] = useState<string | null>(null);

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
        label="Nama warung"
        value={businessName}
        onChangeText={setBusinessName}
        placeholder="Nama warung"
        autoCapitalize="words"
        autoComplete="organization"
        helper="Tampil di struk dan laporan."
      />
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
    </AuthLayout>
  );
}
