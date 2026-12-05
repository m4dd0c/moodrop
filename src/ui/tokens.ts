export const palette = {
  light: { bg: '#F6F1EA', surface: '#FFFFFF', chip: '#E8E0D5', ink: '#1F1B16', muted: '#6B625A', accent: '#C65D3B', onAccent: '#FFFFFF', shadow: '#1F1B16' },
  dark: { bg: '#171411', surface: '#221E1A', chip: '#2E2823', ink: '#F3EDE4', muted: '#A39A90', accent: '#D8704D', onAccent: '#FFFFFF', shadow: '#000000' },
};
export type Palette = typeof palette.light;

export const radius = { sm: 14, md: 20, lg: 28, pill: 999 };
export const space = { xs: 6, sm: 10, md: 16, lg: 24, xl: 36 };
export const fonts = {
  serif: 'Fraunces_600SemiBold',
  sans: 'DMSans_400Regular',
  sansMedium: 'DMSans_500Medium',
};
