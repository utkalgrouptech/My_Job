import { useSyncExternalStore } from 'react';

/**
 * App-wide dialog queue, shown by <DialogHost /> in the root layout.
 * Use this instead of Alert.alert / window.confirm so dialogs look like the app.
 */
export type DialogTone = 'danger' | 'primary' | 'success' | 'info';

export interface DialogOptions {
  title: string;
  message?: string;
  tone?: DialogTone;
  /** Label of the main button. */
  confirmLabel?: string;
  /** Label of the secondary button; omit `onConfirm` for a single "OK" notice. */
  cancelLabel?: string;
  /** May return a promise; the dialog shows a spinner until it settles. */
  onConfirm?: () => void | Promise<unknown>;
  onCancel?: () => void;
}

export interface OpenDialog extends DialogOptions {
  id: number;
}

let queue: OpenDialog[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function showDialog(opts: DialogOptions) {
  queue = [...queue, { ...opts, id: nextId++ }];
  emit();
}

export function closeDialog(id: number) {
  queue = queue.filter((d) => d.id !== id);
  emit();
}

/** The dialog currently on screen (first in the queue), or null. */
export function useCurrentDialog(): OpenDialog | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => queue[0] ?? null,
    () => null,
  );
}

/* ----------------------------------------------------- convenience helpers */

const DANGER = /^(delete|remove|withdraw|clear|revoke|discard|cancel)\b/i;
const VERB = /^(delete|remove|withdraw|clear|revoke|discard|log out|restore|send|publish|update|save|close|reopen)\b/i;

/**
 * Asks before doing something. The button label and colour come from the title
 * ("Delete account?" → red "Delete" button) unless given in `opts`.
 */
export function confirmAction(
  title: string,
  message: string,
  onConfirm: () => void | Promise<unknown>,
  opts: Pick<DialogOptions, 'confirmLabel' | 'tone' | 'cancelLabel'> = {},
) {
  const verb = title.match(VERB)?.[1];
  showDialog({
    title,
    message,
    onConfirm,
    tone: opts.tone ?? (DANGER.test(title) ? 'danger' : 'primary'),
    confirmLabel: opts.confirmLabel ?? (verb ? verb[0].toUpperCase() + verb.slice(1).toLowerCase() : 'Confirm'),
    cancelLabel: opts.cancelLabel ?? 'Cancel',
  });
}

/** An informational message with a single OK button. */
export function notify(title: string, message?: string, tone: DialogTone = 'info') {
  showDialog({ title, message, tone, confirmLabel: 'OK' });
}
