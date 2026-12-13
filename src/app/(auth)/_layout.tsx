import { Redirect, Stack, usePathname } from 'expo-router';
import { colors } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';

export default function AuthLayout() {
  const { session, loading } = useAuth();
  const pathname = usePathname();

  if (loading) {
    return null;
  }

  if (session && pathname !== '/atur-sandi') {
    return <Redirect href="/kasir" />;
  }

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />;
}
