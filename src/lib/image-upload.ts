import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, isFirebaseConfigured, storage } from './firebase';
import { compressImageToLimit, compressImageToWebP } from './image-compress';

export type UploadPreset = 'logo' | 'principal' | 'teacher' | 'gallery' | 'slider';

export interface ImageUploadResult {
  url: string;
  mode: 'storage' | 'inline';
  sizeKB: number;
  width: number;
  height: number;
}

const MAX_INPUT_FILE_BYTES = 12 * 1024 * 1024; // 12 MB raw input limit

const PRESET_CONFIG: Record<
  UploadPreset,
  { folder: string; maxWidth: number; quality: number; maxInlineChars: number }
> = {
  logo: {
    folder: 'branding',
    maxWidth: 480,
    quality: 0.82,
    maxInlineChars: 120_000
  },
  principal: {
    folder: 'principal',
    maxWidth: 600,
    quality: 0.82,
    maxInlineChars: 150_000
  },
  teacher: {
    folder: 'teachers',
    maxWidth: 600,
    quality: 0.8,
    maxInlineChars: 150_000
  },
  gallery: {
    folder: 'gallery',
    maxWidth: 1200,
    quality: 0.78,
    maxInlineChars: 380_000
  },
  slider: {
    folder: 'sliders',
    maxWidth: 1400,
    quality: 0.78,
    maxInlineChars: 480_000
  }
};

function sanitizeFileSlug(name: string): string {
  return name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 32) || 'image';
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error('Storage upload timed out'));
    }, timeoutMs);

    promise
      .then((value) => {
        window.clearTimeout(timer);
        resolve(value);
      })
      .catch((err) => {
        window.clearTimeout(timer);
        reject(err);
      });
  });
}

/**
 * Compresses and uploads an institution image.
 * - First attempts Firebase Storage upload (when configured and signed in).
 * - Automatically falls back to a tightly compressed inline WebP/JPEG data URL
 *   if Firebase Storage bucket is not activated, CORS-blocked, or times out.
 */
export async function uploadInstitutionImage(
  institutionId: string,
  file: File,
  preset: UploadPreset
): Promise<ImageUploadResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('শুধুমাত্র ছবির ফাইল (JPG, PNG, WebP) নির্বাচন করুন।');
  }

  if (file.size > MAX_INPUT_FILE_BYTES) {
    throw new Error('ছবির আকার ১২ MB এর কম হতে হবে।');
  }

  const cfg = PRESET_CONFIG[preset];

  // Compress once for potential Storage upload
  const compressed = await compressImageToWebP(file, cfg.maxWidth, cfg.quality);

  if (isFirebaseConfigured && storage && auth?.currentUser) {
    try {
      // Keep SDK retry short so unprovisioned buckets fail fast instead of hanging
      storage.maxUploadRetryTime = 5000;
      const safeName = sanitizeFileSlug(file.name);
      const storagePath = `institutions/${institutionId}/${cfg.folder}/${Date.now()}-${safeName}.${compressed.extension}`;
      const storageRef = ref(storage, storagePath);

      const url = await withTimeout(
        uploadBytes(storageRef, compressed.blob, {
          contentType: compressed.mimeType,
          cacheControl: 'public,max-age=31536000'
        }).then(() => getDownloadURL(storageRef)),
        7000
      );

      return {
        url,
        mode: 'storage',
        sizeKB: Math.max(1, Math.round(compressed.bytes / 1024)),
        width: compressed.width,
        height: compressed.height
      };
    } catch (storageErr) {
      console.warn(
        'Firebase Storage upload unavailable, falling back to compressed inline WebP:',
        storageErr
      );
    }
  }

  // Fallback: ensure data URL stays well below Firestore's 1 MB document limit
  const inline =
    compressed.dataUrl.length <= cfg.maxInlineChars
      ? compressed
      : await compressImageToLimit(file, cfg.maxWidth, cfg.quality, cfg.maxInlineChars);

  return {
    url: inline.dataUrl,
    mode: 'inline',
    sizeKB: Math.max(1, Math.round(inline.dataUrl.length * 0.75 / 1024)),
    width: inline.width,
    height: inline.height
  };
}
