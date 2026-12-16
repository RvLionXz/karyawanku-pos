import type { PlanCode, PlanLimits } from '@/types/entities';

export type PlanDetail = {
  code: PlanCode;
  name: string;
  tagline: string;
  priceMonthly: number;
  priceYearly: number;
  priceMonthlyNormal?: number;
  limits: PlanLimits;
  features: string[];
  highlight?: boolean;
};

export const PLAN_DETAILS: readonly PlanDetail[] = [
  {
    code: 'free',
    name: 'Gratis',
    tagline: 'Untuk warung rintisan dan uji coba.',
    priceMonthly: 0,
    priceYearly: 0,
    limits: {
      products: 30,
      photos: 15,
      monthly_orders: 300,
      retention_days: 90,
      watermark: true,
    },
    features: [
      '30 produk',
      '300 transaksi / bulan',
      '15 foto produk',
      'Laporan 90 hari',
      'Watermark struk',
    ],
  },
  {
    code: 'pro',
    name: 'Pro',
    tagline: 'Untuk warung atau kafe satu outlet.',
    priceMonthly: 59_000,
    priceYearly: 590_000,
    limits: {
      products: 150,
      photos: 100,
      monthly_orders: 1_500,
      retention_days: 365,
      watermark: false,
    },
    features: [
      '150 produk',
      '1.500 transaksi / bulan',
      '100 foto produk',
      'Laporan 12 bulan',
      'Tanpa watermark',
      'Trial 14 hari',
    ],
    highlight: true,
  },
  {
    code: 'bisnis',
    name: 'Bisnis',
    tagline: 'Untuk kafe atau resto yang ramai.',
    priceMonthly: 129_000,
    priceYearly: 1_290_000,
    priceMonthlyNormal: 149_000,
    limits: {
      products: 400,
      photos: 300,
      monthly_orders: 4_000,
      retention_days: 730,
      watermark: false,
    },
    features: [
      '400 produk',
      '4.000 transaksi / bulan',
      '300 foto produk',
      'Laporan 24 bulan',
      'Tanpa watermark',
      'Dukungan prioritas',
    ],
  },
];
