import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
} from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { StatusBar } from 'expo-status-bar';

import { CROP_SPECS, MAX_ZOOM, baseScale, cropRect, isLowResolution, safeArea, type CropSpec, type Rect, type Size } from '@/lib/crop';
import { finishCrop, useCropRequest, type CropRequest } from '@/lib/crop-request';

const PRIMARY = '#0B63F6';
const AMBER = '#F59E0B';

/** Full-screen cropper opened by requestCrop(). Mount once in the root layout. */
export function CropHost() {
  const req = useCropRequest();
  if (!req) return null;
  // key: fresh state (zoom/position) for every photo.
  return <Cropper key={req.id} req={req} />;
}

function Cropper({ req }: { req: CropRequest }) {
  const spec: CropSpec = CROP_SPECS[req.kind];
  const win = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const img: Size = { width: req.width, height: req.height };

  // Frame: as wide as the screen allows, in the shape/aspect the image is shown in.
  const frameW = Math.min(win.width - 48, 420);
  const frame: Size = { width: frameW, height: frameW / spec.aspect };
  const stage: Size = { width: win.width, height: frame.height + 64 };
  const base = baseScale(img, frame);
  const shown = { width: img.width * base, height: img.height * base }; // at zoom 1
  const radius = spec.shape === 'circle' ? frame.width / 2 : spec.shape === 'rounded' ? frame.width * 0.22 : 12;

  const zoom = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const [crop, setCrop] = useState<Rect>(() => cropRect(img, frame, 1, 0, 0));
  const [zoomShown, setZoomShown] = useState(1);
  const sync = (z: number, x: number, y: number) => {
    setCrop(cropRect(img, frame, z, x, y));
    setZoomShown(z);
  };

  // Keeps the image covering the frame (runs on the UI thread).
  const clampOffsets = () => {
    'worklet';
    const maxX = Math.max(0, (shown.width * zoom.value - frame.width) / 2);
    const maxY = Math.max(0, (shown.height * zoom.value - frame.height) / 2);
    tx.value = Math.min(maxX, Math.max(-maxX, tx.value));
    ty.value = Math.min(maxY, Math.max(-maxY, ty.value));
  };

  const pan = usePanGesture({
    onUpdate: (e) => {
      'worklet';
      tx.value += e.changeX;
      ty.value += e.changeY;
      clampOffsets();
    },
    onDeactivate: () => {
      'worklet';
      scheduleOnRN(sync, zoom.value, tx.value, ty.value);
    },
  });
  const pinch = usePinchGesture({
    onUpdate: (e) => {
      'worklet';
      zoom.value = Math.min(MAX_ZOOM, Math.max(1, zoom.value * e.scaleChange));
      clampOffsets();
    },
    onDeactivate: () => {
      'worklet';
      scheduleOnRN(sync, zoom.value, tx.value, ty.value);
    },
  });
  const gesture = useSimultaneousGestures(pan, pinch);

  const imageStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: zoom.value }],
  }));

  /** Zoom buttons (pinch is not available with a mouse). */
  const setZoom = (z: number) => {
    const next = Math.min(MAX_ZOOM, Math.max(1, z));
    // get()/set() instead of .value: required for shared values touched from component code (React Compiler).
    zoom.set(next);
    const maxX = Math.max(0, (shown.width * next - frame.width) / 2);
    const maxY = Math.max(0, (shown.height * next - frame.height) / 2);
    const x = Math.min(maxX, Math.max(-maxX, tx.get()));
    const y = Math.min(maxY, Math.max(-maxY, ty.get()));
    tx.set(x);
    ty.set(y);
    sync(next, x, y);
  };
  const reset = () => {
    zoom.set(1);
    tx.set(0);
    ty.set(0);
    sync(1, 0, 0);
  };

  const lowRes = isLowResolution(crop, spec);
  const safe = safeArea(spec.aspect, spec.displayRatios);
  const showSafe = safe.width < 1 || safe.height < 1;
  const frameLeft = (stage.width - frame.width) / 2;
  const frameTop = (stage.height - frame.height) / 2;
  const B = Math.max(stage.width, stage.height); // mask border thickness

  return (
    <Modal visible animationType="slide" onRequestClose={() => finishCrop(null)} statusBarTranslucent>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#0B1020' }}>
        {/* dark cropper background: light status bar icons while it's open */}
        <StatusBar style="light" />
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <Pressable onPress={() => finishCrop(null)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Cancel">
            <Text style={styles.headerBtn}>Cancel</Text>
          </Pressable>
          <Text style={styles.title}>{spec.title}</Text>
          <Pressable onPress={reset} hitSlop={10} accessibilityRole="button" accessibilityLabel="Reset position">
            <Ionicons name="refresh" size={22} color="#fff" />
          </Pressable>
        </View>

        {/* Crop stage: image behind, dark mask with a hole in the frame's shape on top. */}
          <GestureDetector gesture={gesture}>
            <View style={{ width: stage.width, height: stage.height, overflow: 'hidden' }} accessibilityLabel="Drag to move, pinch to zoom">
              <Animated.View
                style={[
                  {
                    position: 'absolute',
                    width: shown.width,
                    height: shown.height,
                    left: (stage.width - shown.width) / 2,
                    top: (stage.height - shown.height) / 2,
                  },
                  imageStyle,
                ]}>
                <Image source={{ uri: req.uri }} style={{ width: '100%', height: '100%' }} contentFit="fill" />
              </Animated.View>

              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: frameLeft - B,
                  top: frameTop - B,
                  width: frame.width + 2 * B,
                  height: frame.height + 2 * B,
                  borderWidth: B,
                  borderRadius: radius + B,
                  borderColor: 'rgba(11,16,32,0.72)',
                }}
              />
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: frameLeft,
                  top: frameTop,
                  width: frame.width,
                  height: frame.height,
                  borderRadius: radius,
                  borderWidth: 2,
                  borderColor: '#fff',
                }}>
                {showSafe ? (
                  <View
                    style={{
                      position: 'absolute',
                      left: (frame.width * (1 - safe.width)) / 2,
                      top: (frame.height * (1 - safe.height)) / 2,
                      width: frame.width * safe.width,
                      height: frame.height * safe.height,
                      borderWidth: 1.5,
                      borderStyle: 'dashed',
                      borderColor: 'rgba(255,255,255,0.85)',
                      borderRadius: 6,
                    }}>
                    <Text style={styles.safeLabel}>Always visible</Text>
                  </View>
                ) : null}
              </View>
            </View>
          </GestureDetector>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}>

          {/* Zoom controls */}
          <View style={styles.zoomRow}>
            <ZoomButton icon="remove" label="Zoom out" onPress={() => setZoom(zoomShown - 0.25)} disabled={zoomShown <= 1} />
            <Text style={styles.zoomText}>{Math.round(zoomShown * 100)}%</Text>
            <ZoomButton icon="add" label="Zoom in" onPress={() => setZoom(zoomShown + 0.25)} disabled={zoomShown >= MAX_ZOOM} />
          </View>
          <Text style={styles.help}>Drag to move · Pinch or use − / + to zoom</Text>

          {/* Size guidance */}
          <View style={styles.card}>
            <View style={styles.infoRow}>
              <Ionicons name="resize-outline" size={18} color="#A8B3D1" />
              <Text style={styles.infoText}>
                Recommended size: <Text style={styles.bold}>{spec.recommended.width} × {spec.recommended.height} px</Text>
                {spec.aspect !== 1 ? ' (16:9)' : ' (square)'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons
                name={lowRes ? 'warning-outline' : 'checkmark-circle-outline'}
                size={18}
                color={lowRes ? AMBER : '#22C55E'}
              />
              <Text style={[styles.infoText, lowRes && { color: AMBER }]}>
                Your crop: <Text style={styles.bold}>{crop.width} × {crop.height} px</Text>
                {lowRes ? ' — may look blurry on large screens. Zoom out or use a bigger photo.' : ' — looks sharp on all screens.'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="information-circle-outline" size={18} color="#A8B3D1" />
              <Text style={styles.infoText}>{spec.hint}</Text>
            </View>
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <Pressable onPress={() => finishCrop(null)} style={[styles.btn, styles.btnGhost]} accessibilityRole="button">
            <Text style={[styles.btnText, { color: '#fff' }]}>Cancel</Text>
          </Pressable>
          <Pressable onPress={() => finishCrop(crop)} style={[styles.btn, { backgroundColor: PRIMARY }]} accessibilityRole="button">
            <Ionicons name="checkmark" size={18} color="#fff" />
            <Text style={[styles.btnText, { color: '#fff' }]}>Use photo</Text>
          </Pressable>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

function ZoomButton({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.zoomBtn, disabled && { opacity: 0.35 }]}>
      <Ionicons name={icon} size={20} color="#fff" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 12 },
  headerBtn: { color: '#fff', fontSize: 15, fontWeight: '600' },
  title: { color: '#fff', fontSize: 17, fontWeight: '700' },
  safeLabel: {
    position: 'absolute',
    top: 4,
    left: 6,
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 5,
    borderRadius: 4,
    overflow: 'hidden',
  },
  zoomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18, marginTop: 14 },
  zoomBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#252E57', alignItems: 'center', justifyContent: 'center' },
  zoomText: { color: '#fff', fontWeight: '700', minWidth: 52, textAlign: 'center' },
  help: { color: '#A8B3D1', textAlign: 'center', fontSize: 12, marginTop: 6 },
  card: { marginHorizontal: 16, marginTop: 16, padding: 14, borderRadius: 16, backgroundColor: '#141B34', gap: 10 },
  infoRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  infoText: { color: '#D6DCEE', fontSize: 13, lineHeight: 19, flex: 1 },
  bold: { fontWeight: '700', color: '#fff' },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: '#0B1020',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#252E57',
  },
  btn: { flex: 1, minHeight: 50, borderRadius: 25, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  btnGhost: { borderWidth: 1.5, borderColor: '#3A4675' },
  btnText: { fontSize: 15, fontWeight: '700' },
});
