import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1A1A1A',
    background: '#FBFBFF',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#EDEDF5',
    textSecondary: '#6B6B80',
    primary: '#1A1A1A',
    accent: '#CCFF00',
    secondary: '#6200EE',
  },
  dark: {
    text: '#F4F4F9',
    background: '#1A1A1A',
    backgroundElement: '#2A2A2A',
    backgroundSelected: '#333340',
    textSecondary: '#9090A0',
    primary: '#1A1A1A',
    accent: '#CCFF00',
    secondary: '#8B3DFF',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    display: 'Anton_400Regular',
    sans: 'PublicSans_400Regular',
    sansBold: 'PublicSans_700Bold',
    mono: 'ui-monospace',
  },
  default: {
    display: 'Anton_400Regular',
    sans: 'PublicSans_400Regular',
    sansBold: 'PublicSans_700Bold',
    mono: 'monospace',
  },
  web: {
    display: 'var(--font-display)',
    sans: 'var(--font-body)',
    sansBold: 'var(--font-body)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
