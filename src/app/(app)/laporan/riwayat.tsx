import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Button } from '@/components/ui/Button';
import { CompactSelect } from '@/components/ui/CompactSelect';
import { FormMessage } from '@/components/ui/FormMessage';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { SubPage } from '@/components/ui/SubPage';
import { colors, fonts, layout, radius, spacing } from '@/constants/theme';
import { OrderDetailDialog } from '@/features/reports/order-detail-dialog';
import { OrderMobileRow, OrderTableHeader, OrderTableRow } from '@/features/reports/order-rows';
import {
  PERIOD_OPTIONS,
  STATUS_OPTIONS,
  defaultCustomRange,
  periodTitle,
  type DateRange,
  type ReportPeriod,
} from '@/features/reports/period';
import { DateRangeFields } from '@/features/reports/date-range-fields';
import { useReportOrders } from '@/features/reports/use-orders';

const PAGE_SIZE = 10;

export default function RiwayatTransaksiScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isMobile = width < layout.tabletBreakpoint;

  const [period, setPeriod] = useState<ReportPeriod>('month');
  const [custom, setCustom] = useState<DateRange>(defaultCustomRange);
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(0);
  const [detailId, setDetailId] = useState<string | null>(null);

  const state = useReportOrders(period, custom);
  const filtered =
    status === 'all' ? state.orders : state.orders.filter((order) => order.status === status);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount - 1);
  const rows = filtered.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/laporan');
  }

  function openOrder(id: string) {
    if (isMobile) router.push({ pathname: '/laporan/[orderId]', params: { orderId: id } });
    else setDetailId(id);
  }

  async function handleChanged() {
    setDetailId(null);
    await state.reload();
  }

  const filters = (
    <View style={styles.filterStack}>
      <View style={[styles.filters, isMobile && styles.filtersMobile]}>
        <CompactSelect
          value={period}
          options={PERIOD_OPTIONS}
          onChange={(value) => {
            setPeriod(value as ReportPeriod);
            setPage(0);
          }}
        />
        <CompactSelect
          value={status}
          options={STATUS_OPTIONS}
          onChange={(value) => {
            setStatus(value);
            setPage(0);
          }}
        />
      </View>
      {period === 'custom' ? (
        <DateRangeFields
          range={custom}
          onChange={(range) => {
            setCustom(range);
            setPage(0);
          }}
        />
      ) : null}
    </View>
  );

  const headline = `${filtered.length} transaksi · ${periodTitle(period, custom)}`;

  const content = state.loading ? (
    <View style={styles.state}>
      <ActivityIndicator color={colors.primary} />
      <Text style={styles.stateText}>Memuat transaksi…</Text>
    </View>
  ) : state.error ? (
    <View style={styles.stateCard}>
      <FormMessage tone="error">{state.error}</FormMessage>
      <Button label="Coba lagi" variant="secondary" onPress={() => void state.reload()} />
    </View>
  ) : filtered.length === 0 ? (
    <Text style={styles.emptyRow}>Belum ada transaksi untuk filter ini.</Text>
  ) : isMobile ? (
    <View>
      {rows.map((order) => (
        <OrderMobileRow key={order.id} order={order} onOpen={() => openOrder(order.id)} />
      ))}
      <Pagination
        page={current}
        pageCount={pageCount}
        total={filtered.length}
        shown={rows.length}
        onChange={setPage}
      />
    </View>
  ) : (
    <View style={styles.table}>
      <OrderTableHeader />
      {rows.map((order) => (
        <OrderTableRow key={order.id} order={order} onOpen={() => openOrder(order.id)} />
      ))}
      <Pagination
        page={current}
        pageCount={pageCount}
        total={filtered.length}
        shown={rows.length}
        offset={current * PAGE_SIZE}
        stacked={false}
        onChange={setPage}
      />
    </View>
  );

  const dialog = detailId ? (
    <OrderDetailDialog
      orderId={detailId}
      onClose={() => setDetailId(null)}
      onChanged={handleChanged}
    />
  ) : null;

  if (isMobile) {
    return (
      <>
        <SubPage title="Riwayat transaksi" subtitle={headline} onBack={goBack}>
          {filters}
          {content}
        </SubPage>
        {dialog}
      </>
    );
  }

  return (
    <>
      <Screen header={<PageHeader title="Riwayat transaksi" subtitle={headline}>{filters}</PageHeader>}>
        <View style={styles.tableWrap}>{content}</View>
      </Screen>
      {dialog}
    </>
  );
}

function Pagination({
  page,
  pageCount,
  total,
  shown,
  offset = 0,
  stacked = true,
  onChange,
}: {
  page: number;
  pageCount: number;
  total: number;
  shown: number;
  offset?: number;
  stacked?: boolean;
  onChange: (page: number) => void;
}) {
  const from = total === 0 ? 0 : offset + 1;
  const to = offset + shown;

  return (
    <View style={[styles.pagination, stacked && styles.paginationStacked]}>
      <Text style={styles.paginationText}>
        Menampilkan {from}–{to} dari {total} transaksi
      </Text>
      {pageCount > 1 ? (
        <View style={[styles.paginationActions, stacked && styles.paginationActionsStacked]}>
          <Button
            label="Sebelumnya"
            variant="secondary"
            disabled={page === 0}
            onPress={() => onChange(page - 1)}
          />
          <Button
            label="Berikutnya"
            disabled={page >= pageCount - 1}
            onPress={() => onChange(page + 1)}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  filterStack: {
    gap: spacing.sm,
  },
  filtersMobile: {
    marginBottom: spacing.lg,
  },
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
  tableWrap: {
    width: '100%',
  },
  table: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  emptyRow: {
    paddingVertical: spacing.xxl,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
  paginationStacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
    borderTopWidth: 0,
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
  },
  paginationText: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.muted,
  },
  paginationActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  paginationActionsStacked: {
    justifyContent: 'space-between',
  },
});
