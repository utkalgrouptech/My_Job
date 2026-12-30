import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Avatar, PRIMARY, RED, T } from '@/components/ui';
import { confirmAction } from '@/lib/dialog';
import { imageUrl, isImageUrl } from '@/lib/images';
import { useStore } from '@/lib/store';
import { showToast } from '@/lib/toast';
import { pickAndUploadImage, type ImageKind, type ImageUploadStage } from '@/lib/upload';
import { UploadCancelled, formatBytes } from '@/lib/upload-progress';

/** Upload state shown on the image, plus "saving" while the URL is stored on the profile. */
type Stage = ImageUploadStage | { phase: 'saving' };

/**
 * Cover photo + profile photo (or company logo) editor. Picking an image uploads it to
 * Cloudinary and saves it to the profile right away; Remove deletes it.
 */
export function PhotoEditor({ logo }: { /** Company account: the round image is the logo. */ logo?: boolean }) {
  const { user, setPhoto } = useStore();
  const [busy, setBusy] = useState<ImageKind | null>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const abort = useRef<AbortController | null>(null);
  if (!user) return null;

  const photoLabel = logo ? 'Company logo' : 'Profile photo';
  const label = { avatar: photoLabel, cover: logo ? 'Company cover photo' : 'Cover photo' };

  const change = async (kind: ImageKind) => {
    if (busy) return;
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      const url = await pickAndUploadImage(
        kind,
        kind === 'cover' ? 'cover' : logo ? 'logo' : 'photo',
        (s) => {
          setBusy(kind);
          setStage(s);
        },
        ctrl.signal,
      );
      if (!url) return;
      // Uploaded; now saving it to the profile.
      setStage({ phase: 'saving' });
      const r = await setPhoto(kind, url);
      if (!r.ok) throw new Error(r.error);
      showToast(`${label[kind]} updated`);
    } catch (e) {
      if (e instanceof UploadCancelled) showToast('Upload cancelled', 'info');
      else showToast(e instanceof Error ? e.message : 'Upload failed. Please try again.', 'error');
    } finally {
      abort.current = null;
      setBusy(null);
      setStage(null);
    }
  };
  const cancel = () => abort.current?.abort();
  const pct = stage?.phase === 'uploading' ? Math.round(stage.progress * 100) : stage?.phase === 'saving' ? 100 : 0;
  const canCancel = stage?.phase === 'uploading' || stage?.phase === 'preparing';

  const remove = (kind: ImageKind) =>
    confirmAction(
      `Delete ${label[kind].toLowerCase()}?`,
      'It will be permanently deleted. You can upload a new one anytime.',
      async () => {
        setBusy(kind);
        const r = await setPhoto(kind, '');
        setBusy(null);
        if (!r.ok) throw new Error(r.error); // shown inside the dialog; image is kept
        showToast(`${label[kind]} deleted`);
      },
    );

  const hasCover = isImageUrl(user.cover);
  const hasPhoto = !!user.avatar;

  return (
    <View style={{ gap: 10 }}>
      <View style={styles.cover}>
        {hasCover ? (
          <Image source={{ uri: imageUrl(user.cover, { width: 1200, height: 675 }) }} contentFit="cover" style={StyleSheet.absoluteFill} />
        ) : (
          <LinearGradient colors={['#0A55F0', '#2E8CFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        )}
        {busy === 'cover' ? (
          <>
            <View style={styles.busy} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pct }}>
              {stage?.phase === 'uploading' ? (
                <>
                  <T size={26} bold color="#fff">
                    {pct}%
                  </T>
                  <T size={12} bold color="#fff">
                    Uploading cover…{stage.total ? ` ${formatBytes(stage.total * stage.progress)} of ${formatBytes(stage.total)}` : ''}
                  </T>
                </>
              ) : (
                <>
                  <ActivityIndicator color="#fff" size="large" />
                  <T size={12} bold color="#fff">
                    {stage?.phase === 'saving' ? 'Saving…' : 'Preparing…'}
                  </T>
                </>
              )}
            </View>
            <View style={styles.coverBar}>
              <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: stage?.phase === 'saving' ? '#22C55E' : '#fff' }]} />
            </View>
            {canCancel ? (
              <View style={styles.coverActions}>
                <ChipButton icon="close" label="Cancel" onPress={cancel} danger />
              </View>
            ) : null}
          </>
        ) : (
          <View style={styles.coverActions}>
            <ChipButton icon="camera" label={hasCover ? 'Change cover' : 'Add cover'} onPress={() => change('cover')} disabled={!!busy} />
            {hasCover ? <ChipButton icon="trash" onPress={() => remove('cover')} disabled={!!busy} danger /> : null}
          </View>
        )}
      </View>

      {/* photo overlaps the cover's bottom edge; its text starts below the cover so it stays readable */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 14, marginTop: -52, paddingHorizontal: 14 }}>
        <Pressable
          onPress={() => change('avatar')}
          disabled={!!busy}
          accessibilityRole="button"
          accessibilityLabel={`Change ${photoLabel.toLowerCase()}`}
          style={styles.photoRing}>
          <Avatar name={user.name || '?'} photo={user.avatar} size={92} round={!logo} />
          {busy === 'avatar' ? (
            <View style={[styles.photoOverlay, { borderRadius: logo ? 28 : 46 }]}>
              <View style={styles.busy} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pct }}>
                {stage?.phase === 'uploading' ? (
                  <T size={18} bold color="#fff">
                    {pct}%
                  </T>
                ) : (
                  <ActivityIndicator color="#fff" />
                )}
              </View>
            </View>
          ) : null}
          <View style={styles.cameraBadge}>
            <Ionicons name="camera" size={15} color="#fff" />
          </View>
        </Pressable>
        <View style={{ flex: 1, gap: 4, paddingTop: 58 }}>
          <T size={14} bold>
            {photoLabel}
          </T>
          {busy === 'avatar' ? (
            <View style={{ gap: 6 }}>
              <T size={12} muted>
                {stage?.phase === 'uploading'
                  ? `Uploading… ${pct}%${stage.total ? ` · ${formatBytes(stage.total * stage.progress)} of ${formatBytes(stage.total)}` : ''}`
                  : stage?.phase === 'saving'
                    ? 'Saving…'
                    : 'Preparing…'}
              </T>
              <View style={styles.miniTrack}>
                <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: stage?.phase === 'saving' ? '#16A34A' : PRIMARY }]} />
              </View>
              {canCancel ? (
                <Pressable onPress={cancel} hitSlop={8} accessibilityRole="button" style={{ alignSelf: 'flex-start' }}>
                  <T size={13} bold color={RED}>
                    Cancel upload
                  </T>
                </Pressable>
              ) : null}
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 16, display: busy === 'avatar' ? 'none' : 'flex' }}>
            <Pressable onPress={() => change('avatar')} disabled={!!busy} hitSlop={8}>
              <T size={13} bold color={PRIMARY}>
                {hasPhoto ? 'Change' : 'Upload'}
              </T>
            </Pressable>
            {hasPhoto ? (
              <Pressable onPress={() => remove('avatar')} disabled={!!busy} hitSlop={8}>
                <T size={13} bold color={RED}>
                  Remove
                </T>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
      <T size={12} muted>
        {logo
          ? 'Square logos look best. Your logo and cover appear on your job posts and company page.'
          : 'A clear photo of your face helps recruiters recognise you.'}{' '}
        JPG, PNG or WebP.
      </T>
    </View>
  );
}

function ChipButton({
  icon,
  label,
  onPress,
  disabled,
  danger,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label?: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label ?? 'Remove cover'}
      style={({ pressed }) => [styles.chip, { opacity: disabled ? 0.5 : pressed ? 0.8 : 1 }]}>
      <Ionicons name={icon} size={15} color={danger ? RED : '#0B1437'} />
      {label ? (
        <T size={12} bold>
          {label}
        </T>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cover: { height: 150, borderRadius: 20, overflow: 'hidden', backgroundColor: '#DCE5FA' },
  coverActions: { position: 'absolute', top: 10, right: 10, flexDirection: 'row', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  busy: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', gap: 2 },
  photoRing: { padding: 4, borderRadius: 52, backgroundColor: '#fff' },
  photoOverlay: { position: 'absolute', top: 4, left: 4, width: 92, height: 92, overflow: 'hidden' },
  coverBar: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 5, backgroundColor: 'rgba(255,255,255,0.3)' },
  miniTrack: { height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: '#DCE5FA', maxWidth: 220 },
  barFill: { height: '100%' },
  cameraBadge: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: PRIMARY,
    borderWidth: 2,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
