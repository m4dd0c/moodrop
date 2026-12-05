import { useColorScheme } from 'react-native';
import { palette, Palette } from './tokens';

export function useTheme(): Palette & { dark: boolean } {
  const dark = useColorScheme() === 'dark';
  return { ...(dark ? palette.dark : palette.light), dark };
}
