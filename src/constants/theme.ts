export const colors = {
  primary: '#5830B8',
  primaryDark: '#402090',
  primarySoft: '#EDE8FB',
  ink: '#1B1430',
  muted: '#6B6480',
  border: '#E6E1F2',
  bg: '#F7F5FC',
  surface: '#FFFFFF',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  safeBg: '#DCFCE7',
  safeText: '#166534',
  lowBg: '#FEF3C7',
  lowText: '#92400E',
  outBg: '#FEE2E2',
  outText: '#991B1B',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semiBold: 'Poppins_600SemiBold',
} as const;

export const layout = {
  desktopBreakpoint: 1024,
  tabletBreakpoint: 768,
  sidebar: 240,
  topbar: 64,
  mobileHeader: 56,
  bottomNav: 56,
  contentPadding: 24,
  mobilePadding: 16,
  contentMaxWidth: 1180,
} as const;
