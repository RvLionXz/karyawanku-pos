const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
});

export function formatRupiah(value: number): string {
  return rupiahFormatter.format(value).replace(/\u00A0/g, ' ');
}

const numberFormatter = new Intl.NumberFormat('id-ID');

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function toInteger(value: string): number {
  return Number.parseInt(value || '0', 10) || 0;
}

export function formatDateTime(value: string | Date): string {
  return dateTimeFormatter.format(typeof value === 'string' ? new Date(value) : value);
}

export function formatDate(value: string | Date): string {
  return dateFormatter.format(typeof value === 'string' ? new Date(value) : value);
}
