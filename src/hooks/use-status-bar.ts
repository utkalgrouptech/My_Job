import { useFocusEffect } from 'expo-router';
import { StatusBar, type StatusBarStyle } from 'expo-status-bar';
import { useCallback } from 'react';

/** App-wide default: dark icons (time, Wi-Fi, battery) on the app's white screens. */
export const DEFAULT_STATUS_BAR: StatusBarStyle = 'dark';

/**
 * Uses `style` while this screen is focused, and goes back to the default when it isn't.
 * Use 'light' on screens whose top is blue or dark (profile banners, job header images), so the
 * icons stay visible. (A focus effect works for tab screens, which stay mounted in the background.)
 */
export function useStatusBarStyle(style: StatusBarStyle) {
  useFocusEffect(
    useCallback(() => {
      StatusBar.setStyle(style, true);
      return () => StatusBar.setStyle(DEFAULT_STATUS_BAR, true);
    }, [style]),
  );
}
