import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Button } from '@/components/ui/Button';
import { FormMessage } from '@/components/ui/FormMessage';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { colors, fonts, layout, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';
import type { Business } from '@/types/entities';
import { BusinessProfileFields } from './business-profile-fields';
import { PaymentMethodPicker } from './payment-method-picker';
import { useBusinessForm } from './use-business-form';

type PengaturanFormProps = {
  business: Business;
};

export function PengaturanForm({ business }: PengaturanFormProps) {
  const { width } = useWindowDimensions();
  const isMobile = width < layout.tabletBreakpoint;
  const { signOut } = useAuth();
  const controller = useBusinessForm(business);
  const { values, errors, dirty, saving, error, saved, toggleMethod, save, reset } = controller;

  const canSave = dirty && !errors.name;

  const message = saved ? (
    <FormMessage tone="info">Perubahan berhasil disimpan.</FormMessage>
  ) : error ? (
    <FormMessage tone="error">{error}</FormMessage>
  ) : null;

  if (isMobile) {
    return (
      <Screen header={<PageHeader title="Pengaturan" subtitle="Profil warung dan metode pembayaran." />}>
        {message}
        <SubscriptionLink />
        <BusinessProfileFields controller={controller} stacked />

        <View style={styles.divider} />

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Metode pembayaran</Text>
            <Text style={styles.sectionMeta}>Yang aktif muncul di Kasir</Text>
          </View>
          <PaymentMethodPicker selected={values.methods} onToggle={toggleMethod} />
          <Text style={styles.helper}>Minimal satu metode harus aktif.</Text>
        </View>

        <Button
          label="Simpan perubahan"
          fullWidth
          loading={saving}
          disabled={!canSave}
          onPress={() => void save()}
        />

        <Pressable accessibilityRole="button" onPress={() => void signOut()} style={styles.logout}>
          <Text style={styles.logoutLabel}>Keluar dari akun</Text>
        </Pressable>
      </Screen>
    );
  }

  return (
    <Screen
      header={
        <PageHeader title="Pengaturan" subtitle="Profil warung dan metode pembayaran.">
          <Button label="Batal" variant="secondary" disabled={!dirty || saving} onPress={reset} />
          <Button label="Simpan perubahan" loading={saving} disabled={!canSave} onPress={() => void save()} />
        </PageHeader>
      }
    >
      {message}
      <SubscriptionLink />
      <View style={styles.columns}>
        <View style={styles.left}>
          <SectionCard title="Profil warung" meta="Tampil di struk dan laporan">
            <BusinessProfileFields controller={controller} />
          </SectionCard>
        </View>
        <View style={styles.right}>
          <SectionCard title="Metode pembayaran" meta="Yang aktif muncul di Kasir" metaBelow>
            <PaymentMethodPicker selected={values.methods} onToggle={toggleMethod} />
            <Text style={styles.helper}>Minimal satu metode harus aktif.</Text>
          </SectionCard>
        </View>
      </View>
    </Screen>
  );
}

function SectionCard({
  title,
  meta,
  metaBelow = false,
  children,
}: {
  title: string;
  meta?: string;
  metaBelow?: boolean;
  children: ReactNode;
}) {
  return (
    <View style={styles.card}>
      <View style={[styles.cardHead, metaBelow && styles.cardHeadColumn]}>
        <Text style={styles.cardTitle}>{title}</Text>
        {meta ? <Text style={styles.cardMeta}>{meta}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function SubscriptionLink() {
  return (
    <Link href="/langganan" asChild>
      <Pressable accessibilityRole="button" style={styles.subscriptionLink}>
        <Ionicons name="card-outline" size={18} color={colors.primary} />
        <View style={styles.subscriptionText}>
          <Text style={styles.subscriptionTitle}>Langganan</Text>
          <Text style={styles.subscriptionMeta}>Paket, pemakaian, dan riwayat pembayaran</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  columns: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
  },
  left: {
    flex: 2,
    minWidth: 0,
  },
  right: {
    flex: 1,
    minWidth: 0,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  cardHeadColumn: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 2,
  },
  cardTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.ink,
  },
  cardMeta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  section: {
    gap: spacing.sm,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: colors.ink,
  },
  sectionMeta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  helper: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
  },
  logout: {
    alignSelf: 'center',
    paddingVertical: spacing.md,
  },
  logoutLabel: {
    fontFamily: fonts.semiBold,
    fontSize: 13,
    color: colors.danger,
  },
  subscriptionLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  subscriptionText: {
    flex: 1,
    gap: 2,
  },
  subscriptionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
  subscriptionMeta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
});
