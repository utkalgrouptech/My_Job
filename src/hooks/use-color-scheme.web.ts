/**
 * The app is designed for light mode only (several screens use fixed light
 * backgrounds), so always report 'light' regardless of the device setting.
 * Otherwise dark mode makes text invisible and text fields turn black.
 */
export function useColorScheme(): 'light' | 'dark' {
  return 'light';
}
