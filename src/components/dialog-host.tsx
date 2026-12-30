import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { closeDialog, useCurrentDialog, type DialogTone } from '@/lib/dialog';

const TONES: Record<DialogTone, { color: string; bg: string; icon: keyof typeof Ionicons.glyphMap }> = {
  danger: { color: '#DC2626', bg: '#FDE2E2', icon: 'trash-outline' },
  primary: { color: '#0B63F6', bg: '#DCE8FF', icon: 'help-circle-outline' },
  success: { color: '#16A34A', bg: '#D5F5E3', icon: 'checkmark-circle-outline' },
  info: { color: '#0B63F6', bg: '#DCE8FF', icon: 'information-circle-outline' },
};

/** Renders the dialog from `showDialog` / `confirmAction` / `notify`. Mount once in the root layout. */
export function DialogHost() {
  const theme = useTheme();
  const d = useCurrentDialog();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Fresh state for each dialog.
  const [shownId, setShownId] = useState<number | null>(null);
  if ((d?.id ?? null) !== shownId) {
    setShownId(d?.id ?? null);
    setBusy(false);
    setError('');
  }
  if (!d) return null;
  const tone = TONES[d.tone ?? 'primary'];
  const isQuestion = !!d.onConfirm;

  const cancel = () => {
    if (busy) return;
    closeDialog(d.id);
    d.onCancel?.();
  };
  const confirm = async () => {
    if (busy) return;
    if (!d.onConfirm) return closeDialog(d.id);
    try {
      const r = d.onConfirm();
      if (r instanceof Promise) {
        setBusy(true);
        await r;
      }
      closeDialog(d.id);
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    }
  };

  return (
    <Modal transparent visible animationType="fade" statusBarTranslucent onRequestClose={isQuestion ? cancel : confirm}>
      <Pressable style={styles.backdrop} onPress={isQuestion ? cancel : confirm} accessibilityLabel="Close dialog">
        {/* Inner Pressable stops taps on the card from closing it. */}
        <Pressable
          style={[styles.card, { backgroundColor: theme.card }]}
          onPress={() => {}}
          accessibilityRole="alert"
          accessibilityViewIsModal>
          <View style={[styles.icon, { backgroundColor: tone.bg }]}>
            <Ionicons name={tone.icon} size={30} color={tone.color} />
          </View>
          <Text style={[styles.title, { color: theme.text }]}>{d.title}</Text>
          {d.message ? <Text style={[styles.message, { color: theme.textSecondary }]}>{d.message}</Text> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.row}>
            {isQuestion ? (
              <Pressable
                onPress={cancel}
                disabled={busy}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.btn,
                  { backgroundColor: theme.backgroundElement, opacity: busy ? 0.5 : pressed ? 0.8 : 1 },
                ]}>
                <Text style={[styles.btnText, { color: theme.text }]}>{d.cancelLabel ?? 'Cancel'}</Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={confirm}
              disabled={busy}
              accessibilityRole="button"
              style={({ pressed }) => [styles.btn, { backgroundColor: tone.color, opacity: pressed ? 0.85 : 1 }]}>
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={[styles.btnText, { color: '#fff' }]}>{d.confirmLabel ?? 'OK'}</Text>
              )}
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 20, 55, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  icon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  title: { fontSize: 19, fontWeight: '700', textAlign: 'center' },
  message: { fontSize: 15, lineHeight: 21, textAlign: 'center' },
  error: { color: '#DC2626', fontWeight: '600', textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10, marginTop: 10, alignSelf: 'stretch' },
  btn: { flex: 1, minHeight: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  btnText: { fontSize: 15, fontWeight: '700' },
});
