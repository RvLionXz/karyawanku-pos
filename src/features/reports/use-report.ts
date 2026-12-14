import { useCallback, useEffect, useState } from 'react';
import { getReportSummary, type ReportSummary } from '@/lib/repositories/reports';
import { rangeFor, type DateRange, type ReportPeriod } from '@/features/reports/period';

export type ReportState = {
  summary: ReportSummary | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
};

export function useReport(period: ReportPeriod, custom?: DateRange): ReportState {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fromTime = custom?.from.getTime() ?? 0;
  const toTime = custom?.to.getTime() ?? 0;

  const load = useCallback(async () => {
    try {
      const range = rangeFor(
        period,
        custom ? { from: new Date(fromTime), to: new Date(toTime) } : undefined,
      );
      const next = await getReportSummary(range);
      setSummary(next);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Gagal memuat laporan.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, fromTime, toTime]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    await load();
  }, [load]);

  useEffect(() => {
    // Memuat ringkasan saat periode berubah; setState setelah await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { summary, loading, error, reload };
}
