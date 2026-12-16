import type { Invoice } from '@/types/entities';

export function remainingSeconds(invoice: Invoice, now: number): number | null {
  if (!invoice.expires_at) return null;
  return Math.max(0, Math.floor((new Date(invoice.expires_at).getTime() - now) / 1000));
}

export function isInvoiceClosed(invoice: Invoice, now: number): boolean {
  if (
    invoice.status === 'expired' ||
    invoice.status === 'cancelled' ||
    invoice.status === 'failed'
  ) {
    return true;
  }
  if (invoice.status !== 'pending') return false;
  const remaining = remainingSeconds(invoice, now);
  return remaining !== null && remaining === 0;
}

export function formatRemaining(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hours > 0) return `${hours} jam ${minutes} menit`;
  if (minutes > 0) return `${minutes} menit ${secs} detik`;
  return `${secs} detik`;
}
