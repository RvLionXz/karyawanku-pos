export type ReportPeriod = 'today' | 'month';

export const PERIOD_OPTIONS = [
  { value: 'today', label: 'Hari ini' },
  { value: 'month', label: 'Bulan ini' },
] as const;

export const STATUS_OPTIONS = [
  { value: 'all', label: 'Semua status' },
  { value: 'paid', label: 'Lunas' },
  { value: 'void', label: 'Dibatalkan' },
] as const;

export function rangeFor(period: ReportPeriod): { from: string; to: string } {
  const now = new Date();
  const start =
    period === 'today'
      ? new Date(now.getFullYear(), now.getMonth(), now.getDate())
      : new Date(now.getFullYear(), now.getMonth(), 1);

  return { from: start.toISOString(), to: now.toISOString() };
}

export function periodTitle(period: ReportPeriod): string {
  const now = new Date();

  if (period === 'today') {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(now);
  }

  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(now);
}
