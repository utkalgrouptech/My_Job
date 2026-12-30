import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';

import { showDialog } from '@/lib/dialog';

/**
 * Android hardware / gesture back on the last screen asks before closing the app.
 * While there is a screen (or tab) to go back to, navigation handles the press as usual.
 */
export function ExitGuard() {
  const asking = useRef(false);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (router.canGoBack()) return false;
      if (!asking.current) {
        asking.current = true;
        showDialog({
          title: 'Exit app?',
          message: 'Are you sure you want to exit MyJob?',
          tone: 'primary',
          confirmLabel: 'Exit',
          cancelLabel: 'Stay',
          onConfirm: () => {
            asking.current = false;
            BackHandler.exitApp();
          },
          onCancel: () => {
            asking.current = false;
          },
        });
      }
      return true;
    });
    return () => sub.remove();
  }, []);
  return null;
}
