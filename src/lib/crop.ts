/**
 * Crop maths for the photo cropper (pure functions, no React).
 *
 * The image is shown "cover"-fitted inside a frame of the target aspect ratio, then scaled by the
 * user's zoom (>= 1) and moved by (tx, ty) from the centre. These helpers keep it covering the
 * frame and turn the on-screen position into a pixel crop rectangle of the original image.
 */

export type CropShape = 'circle' | 'rounded' | 'rect';

export interface CropSpec {
  aspect: number; // width / height
  shape: CropShape;
  /** Pixel size that looks sharp everywhere. */
  recommended: { width: number; height: number };
  /** Below this the image will look blurry on large screens. */
  minWidth: number;
  /** Width/height ratios of every place the image is shown (for the "always visible" guide). */
  displayRatios: number[];
  title: string;
  hint: string;
}

export const CROP_SPECS = {
  photo: {
    aspect: 1,
    shape: 'circle',
    recommended: { width: 800, height: 800 },
    minWidth: 400,
    displayRatios: [1],
    title: 'Adjust profile photo',
    hint: 'Keep your face in the middle of the circle.',
  },
  logo: {
    aspect: 1,
    shape: 'rounded',
    recommended: { width: 800, height: 800 },
    minWidth: 300,
    displayRatios: [1],
    title: 'Adjust company logo',
    hint: 'Leave a little space around your logo so nothing touches the edges.',
  },
  cover: {
    aspect: 16 / 9,
    shape: 'rect',
    recommended: { width: 1600, height: 900 },
    minWidth: 1000,
    // Profile banner (~2:1), job page header (~1.6:1), edit screen (~2.4:1).
    displayRatios: [2, 1.6, 2.4],
    title: 'Adjust cover photo',
    hint: 'Some screens trim the edges. Keep important parts inside the dashed box.',
  },
} satisfies Record<string, CropSpec>;

export type CropKind = keyof typeof CROP_SPECS;

export interface Size {
  width: number;
  height: number;
}
export interface Rect {
  originX: number;
  originY: number;
  width: number;
  height: number;
}

export const MAX_ZOOM = 4;

/** Scale at zoom 1: the smallest that makes the image cover the frame. */
export const baseScale = (img: Size, frame: Size) => Math.max(frame.width / img.width, frame.height / img.height);

/** Largest allowed offset from centre for a given zoom, so the image always covers the frame. */
export function maxOffset(img: Size, frame: Size, zoom: number) {
  const s = baseScale(img, frame) * zoom;
  return { x: Math.max(0, (img.width * s - frame.width) / 2), y: Math.max(0, (img.height * s - frame.height) / 2) };
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Pixel rectangle of the original image that is inside the frame. */
export function cropRect(img: Size, frame: Size, zoom: number, tx: number, ty: number): Rect {
  const s = baseScale(img, frame) * zoom;
  const width = Math.min(img.width, frame.width / s);
  const height = Math.min(img.height, frame.height / s);
  const originX = clamp(img.width / 2 - tx / s - width / 2, 0, img.width - width);
  const originY = clamp(img.height / 2 - ty / s - height / 2, 0, img.height - height);
  return { originX: Math.round(originX), originY: Math.round(originY), width: Math.round(width), height: Math.round(height) };
}

/**
 * Part of the frame (as fractions of its width/height, centred) that stays visible on every screen
 * that shows the image with "cover" fitting. E.g. a 16:9 cover shown at 2.4:1 loses top/bottom.
 */
export function safeArea(aspect: number, displayRatios: number[]) {
  let w = 1;
  let h = 1;
  for (const r of displayRatios) {
    if (r > aspect) h = Math.min(h, aspect / r); // wider screen: top and bottom are trimmed
    if (r < aspect) w = Math.min(w, r / aspect); // taller screen: sides are trimmed
  }
  return { width: w, height: h };
}

/** True when the crop is smaller than looks sharp on large screens. */
export const isLowResolution = (crop: Rect, spec: CropSpec) => crop.width < spec.minWidth;
