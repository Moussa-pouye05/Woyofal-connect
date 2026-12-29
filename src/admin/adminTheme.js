import { Platform } from 'react-native';

export const ADMIN_COLORS = {
  navy: '#0A2463',
  navyLight: '#13317C',
  royal: '#0047AB',
  royalHover: '#003A8C',
  amber: '#FFB703',
  workspaceBg: '#F5F7FA',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  softBlueBg: '#E8F0FE',
  textPrimary: '#0A2463',
  textSecondary: '#64748B',
  successText: '#16A34A',
  successBg: '#DCFCE7',
  warningText: '#D97706',
  warningBg: '#FEF3C7',
  errorText: '#DC2626',
  errorBg: '#FEF2F2',
  white: '#FFFFFF',
};

export const ADMIN_FONTS = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
};

export const TABULAR_NUMS_STYLE = {
  fontVariant: ['tabular-nums'],
};

export const ADMIN_CARD_SHADOW = Platform.select({
  web: {
    boxShadow: '0px 4px 12px rgba(10, 36, 99, 0.06)',
  },
  default: {
    shadowColor: '#0A2463',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
});

export const ADMIN_TOOLTIP_SHADOW = Platform.select({
  web: {
    boxShadow: '0px 8px 20px rgba(10, 36, 99, 0.12)',
  },
  default: {
    shadowColor: '#0A2463',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 5,
  },
});
