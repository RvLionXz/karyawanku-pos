import { Redirect } from 'expo-router';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/features/auth/auth-context';
import { PaywallProvider } from '@/features/subscription/paywall-dialog';
import { SubscriptionProvider } from '@/features/subscription/subscription-context';

export default function AppLayout() {
  const { session, loading, configured } = useAuth();

  if (loading) {
    return null;
  }

  if (configured && !session) {
    return <Redirect href="/masuk" />;
  }

  return (
    <SubscriptionProvider>
      <PaywallProvider>
        <AppShell />
      </PaywallProvider>
    </SubscriptionProvider>
  );
}
