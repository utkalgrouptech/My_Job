import Constants from 'expo-constants';

/**
 * App settings from .env (see .env.example). Expo inlines EXPO_PUBLIC_* variables when the app is
 * bundled, and only when written out in full as `process.env.EXPO_PUBLIC_...` — so read them here,
 * nowhere else. These values end up inside the app: never put secrets in them.
 */

/** Backend base URL, e.g. https://api.myjob.com. Empty in development = use the Metro host. */
const apiUrlFromEnv = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');
/** Backend port used in development when EXPO_PUBLIC_API_URL is empty. */
const devApiPort = (process.env.EXPO_PUBLIC_API_PORT ?? '').trim();

function apiUrl(): string {
  if (apiUrlFromEnv) return apiUrlFromEnv;
  // Development: the backend runs on the same computer as Metro, so a phone on the same Wi-Fi
  // reaches it at Metro's address.
  const host = Constants.expoConfig?.hostUri?.split(':')[0] || 'localhost';
  if (!devApiPort && __DEV__) console.warn('Set EXPO_PUBLIC_API_URL or EXPO_PUBLIC_API_PORT in MyJobApp/.env');
  return `http://${host}${devApiPort ? `:${devApiPort}` : ''}`;
}

export const config = {
  apiUrl: apiUrl(),
  /** Shown as "Help & Support"; the menu item is hidden when empty. */
  supportEmail: (process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? '').trim(),
  /** From app.json — the single place the version is set. */
  appVersion: Constants.expoConfig?.version ?? '',
} as const;
