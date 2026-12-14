import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { CompactSelect } from '@/components/ui/CompactSelect';
import { FormMessage } from '@/components/ui/FormMessage';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { colors, fonts, layout, radius, spacing } from '@/constants/theme';
import { formatRupiah } from '@/lib/format';
import { BestSellerChart } from '@/features/reports/bar-chart';
import { DateRangeFields } from '@/features/reports/date-range-fields';
import { OrderDetailDialog } from '@/features/reports/order-detail-dialog';
import { OrderTableHeader, OrderTableRow } from '@/features/reports/order-rows';
import { PaymentBreakdown } from '@/features/reports/payment-breakdown';
import { PERIOD_OPTIONS, defaultCustomRange, periodScope, periodTitle, type DateRange, type ReportPeriod } from '@/features/reports/period';
import { ReportCard } from '@/features/reports/report-card';
import { StatCard } from '@/features/reports/stat-card';
import { useReport } from '@/features/reports/use-report';
import { useReportOrders } from '@/features/reports/use-orders';

export default function LaporanScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isMobile = width < layout.tabletBreakpoint;

  const [period, setPeriod] = useState<ReportPeriod>('month');
  const [custom, setCustom] = useState<DateRange>(defaultCustomRange);
  const [detailId, setDetailId] = useState<string | null>(null);

  const report = useReport(period, custom);
  const orders = useReportOrders(period, custom);

  const summary = report.summary;
  const month = periodTitle(period, custom);
  const scope = periodScope(period);

  function goRiwayat() {
    router.push('/laporan/riwayat');
  }

  async function handleChanged() {
    setDetailId(null);
    await Promise.all([report.reload(), orders.reload()]);
  }

  const select = (
    <CompactSelect
      value={period}
      options={PERIOD_OPTIONS}
      onChange={(value) => setPeriod(value as ReportPeriod)}
    />
  );

  const customFields =
    period === 'custom' ? <DateRangeFields range={custom} onChange={setCustom} /> : null;

  if (report.loading && !summary) {
    return (
      <Screen header={<PageHeader title="Laporan" subtitle={`Ringkasan penjualan · ${month}`} />}>
        <View style={styles.state}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.stateText}>Memuat laporan…</Text>
        </View>
      </Screen>
    );
  }

  if (report.error || !summary) {
    return (
      <Screen header={<PageHeader title="Laporan" subtitle={`Ringkasan penjualan · ${month}`} />}>
        <View style={styles.stateCard}>
          <FormMessage tone="error">{report.error ?? 'Gagal memuat laporan.'}</FormMessage>
          <Button label="Coba lagi" variant="secondary" onPress={() => void report.reload()} />
        </View>
      </Screen>
    );
  }

  if (isMobile) {
    return (
      <Screen header={<PageHeader title="Laporan" subtitle={month}>{select}</PageHeader>}>
        {customFields}
        <StatCard
          filled
          label="Omzet"
          value={formatRupiah(summary.revenue)}
          sub={`${summary.orderCount} transaksi lunas`}
        />
        <View style={styles.pair}>
          <StatCard
            label="Transaksi"
            value={String(summary.orderCount)}
            sub={`${summary.voidCount} dibatalkan`}
          />
          <StatCard
            label="Rata-rata"
            value={formatRupiah(summary.average)}
            sub="Per transaksi lunas"
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Produk terlaris</Text>
            <Text style={styles.sectionMeta}>Omzet</Text>
          </View>
          <BestSellerChart data={summary.bestSellers.slice(0, 3)} />
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Metode bayar</Text>
            <Text style={styles.sectionMeta}>{scope}</Text>
          </View>
          <PaymentBreakdown payments={summary.payments} total={summary.revenue} compact />
        </View>

        <View style={styles.divider} />

        <Pressable accessibilityRole="button" onPress={goRiwayat} style={styles.historyLink}>
          <Text style={styles.historyText}>Riwayat transaksi</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Pressable>
      </Screen>
    );
  }

  return (
    <Screen
      header={
        <PageHeader title="Laporan" subtitle={`Ringkasan penjualan · ${month}`}>
          {select}
        </PageHeader>
      }
    >
      {customFields}
      <View style={styles.statRow}>
        <StatCard
          filled
          label="Omzet"
          value={formatRupiah(summary.revenue)}
          sub={`${summary.orderCount} transaksi lunas`}
        />
        <StatCard
          label="Transaksi"
          value={String(summary.orderCount)}
          sub={`${summary.voidCount} dibatalkan`}
        />
        <StatCard
          label="Rata-rata / transaksi"
          value={formatRupiah(summary.average)}
          sub="Dihitung dari transaksi non-void"
        />
      </View>

      <View style={styles.chartsRow}>
        <View style={styles.chartWide}>
          <ReportCard title="Produk terlaris" meta={`Omzet · ${scope}`}>
            <BestSellerChart data={summary.bestSellers} />
          </ReportCard>
        </View>
        <View style={styles.chartNarrow}>
          <ReportCard title="Metode bayar" meta={scope}>
            <PaymentBreakdown payments={summary.payments} total={summary.revenue} />
          </ReportCard>
        </View>
      </View>

      <ReportCard title="Riwayat transaksi" action="Lihat semua →" onAction={goRiwayat}>
        <View style={styles.table}>
          <OrderTableHeader />
          {orders.loading && orders.orders.length === 0 ? (
            <View style={styles.state}>
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : orders.orders.length === 0 ? (
            <Text style={styles.emptyRow}>Belum ada transaksi pada periode ini.</Text>
          ) : (
            orders.orders.slice(0, 6).map((order) => (
              <OrderTableRow
                key={order.id}
                order={order}
                onOpen={() => setDetailId(order.id)}
              />
            ))
          )}
        </View>
      </ReportCard>

      {detailId ? (
        <OrderDetailDialog
          orderId={detailId}
          onClose={() => setDetailId(null)}
          onChanged={handleChanged}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  state: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxxl,
  },
  stateCard: {
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.xl,
  },
  stateText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
  },
  pair: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  chartsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  chartWide: {
    flex: 2,
    minWidth: 0,
  },
  chartNarrow: {
    flex: 1,
    minWidth: 0,
  },
  section: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 15,
    color: colors.ink,
  },
  sectionMeta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  historyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  historyText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
  },
  table: {
    marginTop: spacing.xs,
    marginHorizontal: -spacing.lg,
    marginBottom: -spacing.lg,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  emptyRow: {
    paddingVertical: spacing.xl,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
});
