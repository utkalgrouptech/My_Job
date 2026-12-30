import { Ionicons } from '@expo/vector-icons';
import * as Font from 'expo-font';
import { useEffect, useState } from 'react';

/** Every icon font the app uses. */
const ICON_FONTS = { ...Ionicons.font };
const ATTEMPTS = 3;

/**
 * Loads the icon fonts once, before any icon renders.
 *
 * Why: on web, each <Ionicons> otherwise starts its own font load, and if the browser's font check
 * takes longer than expo-font's 12s limit (e.g. on the first, slow dev bundle or a slow network)
 * the rejection is uncaught and crashes the app. Loading here — with retries, and never throwing —
 * means icons find the font already loaded. A failed load is not cached, so retrying is real.
 */
async function loadIconFonts() {
  for (let i = 1; i <= ATTEMPTS; i++) {
    try {
      await Font.loadAsync(ICON_FONTS);
      return;
    } catch (e) {
      if (i === ATTEMPTS) console.warn('Icon font failed to load; icons may show as boxes.', e);
      else await new Promise((r) => setTimeout(r, 500 * i));
    }
  }
}

/** True once the icon fonts are loaded (or loading finally gave up). */
export function useIconFonts() {
  const [done, setDone] = useState(() => Object.keys(ICON_FONTS).every((f) => Font.isLoaded(f)));
  useEffect(() => {
    if (done) return;
    let alive = true;
    loadIconFonts().finally(() => alive && setDone(true));
    return () => {
      alive = false;
    };
  }, [done]);
  return done;
}
