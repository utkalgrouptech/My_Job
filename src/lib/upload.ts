import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

import { api } from './api';
import { CROP_SPECS, type CropKind } from './crop';
import { requestCrop } from './crop-request';
import { uploadWithProgress } from './upload-progress';

export type ImageKind = 'avatar' | 'cover';

/**
 * Where an image upload is, for the progress UI.
 * `progress` is 0–1; `total` is the file size in bytes when known.
 */
export type ImageUploadStage =
  | { phase: 'preparing' }
  | { phase: 'uploading'; progress: number; total?: number };

/**
 * Lets the user pick a photo and position it in our cropper (circle for photos, rounded square
 * for logos, 16:9 for covers — with size guidance), then crops, shrinks and
 * compresses it on the device and uploads it straight to Cloudinary using a signature from our
 * server (the Cloudinary secret never reaches the app), reporting progress. Pass an AbortSignal
 * to allow cancelling (throws UploadCancelled).
 *
 * Returns the hosted image URL, or null if the user cancelled the picker or cropper.
 * Throws with a readable message.
 */
export async function pickAndUploadImage(
  kind: ImageKind,
  cropKind: CropKind,
  onStage?: (s: ImageUploadStage) => void,
  signal?: AbortSignal,
): Promise<string | null> {
  const spec = CROP_SPECS[cropKind];

  if (Platform.OS !== 'web') {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) throw new Error('Please allow photo access in Settings to choose a picture.');
  }
  // No system editor: its crop box is square-only on iOS, so covers would come out wrong.
  const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 1 });
  if (picked.canceled || !picked.assets?.length) return null;
  const asset = picked.assets[0];

  const rect = await requestCrop({ uri: asset.uri, width: asset.width, height: asset.height, kind: cropKind });
  if (!rect) return null;
  onStage?.({ phase: 'preparing' });

  // Crop, then resize + compress before uploading: faster on mobile data and lighter on storage.
  const ctx = ImageManipulator.manipulate(asset.uri).crop(rect);
  if (rect.width > spec.recommended.width) ctx.resize({ width: spec.recommended.width });
  const ref = await ctx.renderAsync();
  const image = await ref.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });

  const { uploadUrl, fields } = await api<{ uploadUrl: string; fields: Record<string, string | number | boolean> }>(
    '/uploads/sign',
    { method: 'POST', body: { kind } },
  );

  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, String(v));
  let total: number | undefined;
  if (Platform.OS === 'web') {
    const blob = await (await fetch(image.uri)).blob();
    total = blob.size;
    form.append('file', blob, `${kind}.jpg`);
  } else {
    // React Native's FormData streams the file from disk given { uri, name, type }.
    form.append('file', { uri: image.uri, name: `${kind}.jpg`, type: 'image/jpeg' } as unknown as Blob);
  }

  const report = (progress: number) => onStage?.({ phase: 'uploading', progress, total });
  report(0);
  const data = await uploadWithProgress(uploadUrl, form, { signal, onProgress: report });
  if (!data?.secure_url) throw new Error('Upload failed. Please try again.');
  return data.secure_url as string;
}
