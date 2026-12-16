import { useRouter } from 'expo-router';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { colors, fonts, spacing } from '@/constants/theme';

type PaywallReason = 'quota' | 'expired';

type PaywallContextValue = {
  notifyError: (message: string) => void;
};

const PaywallContext = createContext<PaywallContextValue | null>(null);

const PAYWALL_PATTERN = /kuota|langganan|berakhir|masa aktif habis/i;

const COPY: Record<PaywallReason, { title: string; body: string; action: string }> = {
  quota: {
    title: 'Kuota paket habis',
    body: 'Data kamu aman. Upgrade paket untuk mencatat transaksi dan produk baru lagi.',
    action: 'Upgrade',
  },
  expired: {
    title: 'Langganan berakhir',
    body: 'Data kamu aman — hanya transaksi baru yang terkunci. Perpanjang untuk melanjutkan.',
    action: 'Perpanjang',
  },
};

export function PaywallProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [reason, setReason] = useState<PaywallReason | null>(null);

  const notifyError = useCallback((message: string) => {
    if (!PAYWALL_PATTERN.test(message)) return;
    setReason(/kuota/i.test(message) ? 'quota' : 'expired');
  }, []);

  const value = useMemo(() => ({ notifyError }), [notifyError]);
  const copy = reason ? COPY[reason] : null;

  return (
    <PaywallContext.Provider value={value}>
      {children}
      <Dialog
        visible={reason !== null}
        title={copy?.title ?? ''}
        maxWidth={420}
        onClose={() => setReason(null)}
        footer={
          <View style={styles.footer}>
            <Button
              label={copy?.action ?? 'Lihat paket'}
              fullWidth
              onPress={() => {
                setReason(null);
                router.push('/langganan');
              }}
            />
          </View>
        }
      >
        <Text style={styles.body}>{copy?.body}</Text>
        <Text style={styles.help}>
          Sudah bayar tapi belum aktif? Buka halaman Langganan untuk memeriksa status.
        </Text>
      </Dialog>
    </PaywallContext.Provider>
  );
}

export function usePaywall(): PaywallContextValue {
  const context = useContext(PaywallContext);
  return context ?? { notifyError: () => undefined };
}

const styles = StyleSheet.create({
  footer: {
    flex: 1,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.ink,
  },
  help: {
    marginTop: spacing.md,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
  },
});
