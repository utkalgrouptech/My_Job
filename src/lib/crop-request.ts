import { useSyncExternalStore } from 'react';

import type { CropKind, Rect, Size } from './crop';

/** One open crop session, shown by <CropHost /> in the root layout. */
export interface CropRequest extends Size {
  id: number;
  uri: string;
  kind: CropKind;
  resolve: (rect: Rect | null) => void;
}

let current: CropRequest | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Opens the cropper; resolves with the chosen pixel rectangle, or null if cancelled. */
export function requestCrop(image: { uri: string; kind: CropKind } & Size): Promise<Rect | null> {
  return new Promise((resolve) => {
    current?.resolve(null);
    current = { ...image, id: nextId++, resolve };
    emit();
  });
}

export function finishCrop(rect: Rect | null) {
  const c = current;
  current = null;
  emit();
  c?.resolve(rect);
}

export function useCropRequest(): CropRequest | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => null,
  );
}
