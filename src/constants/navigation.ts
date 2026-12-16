import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';

type IconName = ComponentProps<typeof Ionicons>['name'];

export type NavItem = {
  href: '/produk' | '/stok' | '/kasir' | '/laporan' | '/pengaturan' | '/langganan';
  label: string;
  icon: IconName;
};

export const SIDEBAR_NAV: readonly NavItem[] = [
  { href: '/produk', label: 'Produk', icon: 'cube-outline' },
  { href: '/stok', label: 'Stok', icon: 'layers-outline' },
  { href: '/laporan', label: 'Laporan', icon: 'bar-chart-outline' },
  { href: '/langganan', label: 'Langganan', icon: 'card-outline' },
  { href: '/pengaturan', label: 'Pengaturan', icon: 'settings-outline' },
];

export const BOTTOM_NAV: readonly NavItem[] = [
  { href: '/produk', label: 'Produk', icon: 'cube-outline' },
  { href: '/stok', label: 'Stok', icon: 'layers-outline' },
  { href: '/kasir', label: 'Kasir', icon: 'cash-outline' },
  { href: '/laporan', label: 'Laporan', icon: 'bar-chart-outline' },
  { href: '/pengaturan', label: 'Akun', icon: 'person-circle-outline' },
];
