import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DEFAULT_STATUS_BAR } from '@/hooks/use-status-bar';

import { CropHost } from '@/components/crop-host';
import { DialogHost } from '@/components/dialog-host';
import { ExitGuard } from '@/components/exit-guard';
import { ToastHost } from '@/components/toast-host';
import { Colors } from '@/constants/theme';
import { useIconFonts } from '@/lib/fonts';
import { StoreProvider, useStore } from '@/lib/store';

SplashScreen.preventAutoHideAsync();

/** Headers share the page colour, so each screen reads as one surface with cards on it. */
function navTheme(dark: boolean) {
  const base = dark ? DarkTheme : DefaultTheme;
  const { background, text } = Colors[dark ? 'dark' : 'light'];
  return { ...base, colors: { ...base.colors, background, card: background, text } };
}

function Routes({ fontsReady }: { fontsReady: boolean }) {
  const { ready, user } = useStore();
  const show = ready && fontsReady;

  useEffect(() => {
    if (show) SplashScreen.hideAsync();
  }, [show]);

  if (!show) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!user}>
        <Stack.Screen name="auth" />
      </Stack.Protected>
      <Stack.Protected guard={user?.role === 'seeker'}>
        <Stack.Screen name="seeker" />
      </Stack.Protected>
      <Stack.Protected guard={user?.role === 'company' || user?.role === 'hr'}>
        <Stack.Screen name="company" />
      </Stack.Protected>
      <Stack.Protected guard={user?.role === 'college'}>
        <Stack.Screen name="college" />
      </Stack.Protected>
      <Stack.Protected guard={user?.role === 'interviewer'}>
        <Stack.Screen name="interviewer" />
      </Stack.Protected>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="hub" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  // Icons render only after their font is in, so they never start their own (crash-prone) load.
  const fontsReady = useIconFonts();
  return (
    <ThemeProvider value={navTheme(colorScheme === 'dark')}>
      {/* dark time / Wi-Fi / battery icons on the white screens (screens with a blue top switch to light) */}
      <StatusBar style={DEFAULT_STATUS_BAR} />
      <StoreProvider>
        <Routes fontsReady={fontsReady} />
        {fontsReady ? (
          <>
            <DialogHost />
            <ToastHost />
            <CropHost />
            <ExitGuard />
          </>
        ) : null}
      </StoreProvider>
    </ThemeProvider>
  );
}
