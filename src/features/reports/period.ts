export type ReportPeriod = 'today' | 'week' | 'month' | 'custom';

export type DateRange = { from: Date; to: Date };

export const PERIOD_OPTIONS = [
  { value: 'today', label: 'Hari ini' },
  { value: 'week', label: 'Minggu ini' },
  { value: 'month', label: 'Bulan ini' },
  { value: 'custom', label: 'Pilih tanggal' },
] as const;

export const STATUS_OPTIONS = [
  { value: 'all', label: 'Semua status' },
  { value: 'paid', label: 'Lunas' },
  { value: 'void', label: 'Dibatalkan' },
] as const;

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function endOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

function startOfWeek(date: Date): Date {
  const offset = (date.getDay() + 6) % 7;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - offset);
}

export function defaultCustomRange(): DateRange {
  const now = new Date();
  return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: now };
}

export function clampRange(range: DateRange, changed: 'from' | 'to', date: Date): DateRange {
  if (changed === 'from') {
    return { from: date, to: date > range.to ? date : range.to };
  }
  return { from: date > range.from ? range.from : date, to: date };
}

export function rangeFor(
  period: ReportPeriod,
  custom?: DateRange,
): { from: string; to: string } {
  const now = new Date();

  if (period === 'custom') {
    const source = custom ?? defaultCustomRange();
    return {
      from: startOfDay(source.from).toISOString(),
      to: endOfDay(source.to).toISOString(),
    };
  }

  const start =
    period === 'today'
      ? startOfDay(now)
      : period === 'week'
        ? startOfWeek(now)
        : new Date(now.getFullYear(), now.getMonth(), 1);

  return { from: start.toISOString(), to: now.toISOString() };
}

const shortDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' });
const longDate = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const monthLabel = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' });

function formatRange(from: Date, to: Date): string {
  const sameDay =
    from.getFullYear() === to.getFullYear() &&
    from.getMonth() === to.getMonth() &&
    from.getDate() === to.getDate();
  if (sameDay) return longDate.format(from);
  return `${shortDate.format(from)} – ${shortDate.format(to)}`;
}

export function periodTitle(period: ReportPeriod, custom?: DateRange): string {
  const now = new Date();

  if (period === 'today') return longDate.format(now);
  if (period === 'month') return monthLabel.format(now);
  if (period === 'week') return formatRange(startOfWeek(now), now);

  const source = custom ?? defaultCustomRange();
  return formatRange(source.from, source.to);
}

export function periodScope(period: ReportPeriod): string {
  if (period === 'today') return 'hari ini';
  if (period === 'week') return 'minggu ini';
  if (period === 'month') return 'bulan ini';
  return 'rentang dipilih';
}
