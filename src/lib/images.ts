import type { ImageSource } from 'expo-image';

export const IMG = {
  logo: require('@/assets/images/logo.png'),
  hero: require('@/assets/showcase/hero.png'),
  building: require('@/assets/showcase/building.png'),
  catIt: require('@/assets/showcase/cat-it.png'),
  catMarketing: require('@/assets/showcase/cat-marketing.png'),
  catDesign: require('@/assets/showcase/cat-design.png'),
  catFinance: require('@/assets/showcase/cat-finance.png'),
} as const;

/** Brand logos keyed by lower-case company name. */
export const COMPANY_LOGOS: Record<string, ImageSource> = {
  google: require('@/assets/showcase/google.png'),
  meta: require('@/assets/showcase/meta.png'),
  amazon: require('@/assets/showcase/amazon.png'),
  microsoft: require('@/assets/showcase/microsoft.png'),
};

/** Profile photos keyed by User.avatar. */
export const AVATARS: Record<string, ImageSource> = {
  priya: require('@/assets/showcase/priya.png'),
  amit: require('@/assets/showcase/amit.png'),
  sneha: require('@/assets/showcase/sneha.png'),
  recruiter: require('@/assets/showcase/recruiter.png'),
};

/** True for an uploaded (http/https) image, false for a bundled demo key. */
export const isImageUrl = (s: string) => /^https?:\/\//.test(s);

/**
 * A Cloudinary URL resized on the fly for where it is shown, in the best format for the device
 * (WebP/AVIF) and auto quality — far smaller than the original. Other URLs are returned unchanged.
 */
export function imageUrl(url: string, { width, height }: { width: number; height?: number }) {
  const marker = '/image/upload/';
  const i = url.indexOf(marker);
  if (!url.includes('res.cloudinary.com') || i < 0) return url;
  const w = Math.round(width);
  // g_center matches the cropper's "Always visible" guide (edges trimmed evenly).
  const size = height ? `c_fill,g_center,w_${w},h_${Math.round(height)}` : `c_limit,w_${w}`;
  return url.slice(0, i + marker.length) + `${size},f_auto,q_auto/` + url.slice(i + marker.length);
}
