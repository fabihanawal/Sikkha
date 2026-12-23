/**
 * Client-side image compression to WebP (with JPEG fallback for browsers that lack WebP canvas encoding).
 */
export interface CompressedImageResult {
  blob: Blob;
  dataUrl: string;
  mimeType: string;
  extension: 'webp' | 'jpg';
  width: number;
  height: number;
  bytes: number;
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('ছবিটি লোড করা যায়নি। সঠিক ছবি ফাইল নির্বাচন করুন।'));
    img.src = dataUrl;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('ফাইল পড়া যায়নি।'));
    reader.readAsDataURL(file);
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  const b64Len = commaIdx >= 0 ? dataUrl.length - commaIdx - 1 : dataUrl.length;
  return Math.ceil((b64Len * 3) / 4);
}

export async function compressImageToWebP(
  file: File,
  maxWidth = 1600,
  quality = 0.82
): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('শুধুমাত্র ছবির ফাইল (JPG, PNG, WebP) নির্বাচন করুন।');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  if (width > maxWidth) {
    height = Math.max(1, Math.round((height * maxWidth) / width));
    width = maxWidth;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('ব্রাউজারে ছবি প্রসেসিং সম্ভব হয়নি।');
  }

  // Clear canvas (preserve transparency if WebP supports it)
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  let mimeType = 'image/webp';
  let extension: 'webp' | 'jpg' = 'webp';
  let blob = await canvasToBlob(canvas, 'image/webp', quality);

  // Safari/older browsers may return image/png instead of image/webp
  if (!blob || blob.type !== 'image/webp') {
    mimeType = 'image/jpeg';
    extension = 'jpg';
    // Paint white backdrop for JPEG so transparent PNGs don't turn black
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    blob = await canvasToBlob(canvas, 'image/jpeg', quality);
  }

  if (!blob) {
    throw new Error('ছবি কম্প্রেস করা যায়নি।');
  }

  const dataUrl = canvas.toDataURL(mimeType, quality);
  return {
    blob,
    dataUrl,
    mimeType,
    extension,
    width,
    height,
    bytes: blob.size || estimateBase64Bytes(dataUrl)
  };
}

/**
 * Compresses an image iteratively until its data URL fits comfortably within `maxBytes`
 * (used as a safe Firestore inline fallback when Firebase Storage is unavailable).
 */
export async function compressImageToLimit(
  file: File,
  initialMaxWidth: number,
  initialQuality: number,
  maxDataUrlBytes: number
): Promise<CompressedImageResult> {
  let maxWidth = initialMaxWidth;
  let quality = initialQuality;

  let result = await compressImageToWebP(file, maxWidth, quality);
  let attempts = 0;

  while (result.dataUrl.length > maxDataUrlBytes && attempts < 6) {
    attempts += 1;
    if (quality > 0.56) {
      quality = Math.max(0.52, Number((quality - 0.1).toFixed(2)));
    } else {
      maxWidth = Math.max(320, Math.round(maxWidth * 0.78));
    }
    result = await compressImageToWebP(file, maxWidth, quality);
  }

  return result;
}
