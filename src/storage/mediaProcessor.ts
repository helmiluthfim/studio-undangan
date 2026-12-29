export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION = 1600;
export const IMAGE_WEBP_QUALITY = 0.8;
export const MAX_MUSIC_BYTES = 8 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const ALLOWED_IMAGE_EXT = /\.(jpe?g|png|webp)$/i;
const ALLOWED_AUDIO_EXT = /\.mp3$/i;

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.onerror = () => reject(reader.error ?? new Error('Gagal membaca file.'));
    reader.readAsDataURL(blob);
  });
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Gambar tidak dapat dibaca.'));
    };
    img.src = url;
  });
}

export type ProcessedImageResult =
  | { ok: true; blob: Blob; dataUrl: string; width: number; height: number }
  | { ok: false; error: string };

export async function processUploadedPhoto(file: File): Promise<ProcessedImageResult> {
  const validMime = ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase());
  const validExt = ALLOWED_IMAGE_EXT.test(file.name);
  if (!validMime && !validExt) {
    return {
      ok: false,
      error: 'Format foto harus JPG, PNG, atau WebP.',
    };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      error: 'Ukuran foto terlalu besar (maksimal 15 MB). Pilih foto yang lebih kecil.',
    };
  }

  try {
    const img = await loadImageFromFile(file);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) {
      return { ok: false, error: 'Dimensi foto tidak valid.' };
    }

    const longest = Math.max(srcW, srcH);
    const scale = longest > MAX_IMAGE_DIMENSION ? MAX_IMAGE_DIMENSION / longest : 1;
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { ok: false, error: 'Peramban tidak mendukung pengolahan gambar.' };
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), 'image/webp', IMAGE_WEBP_QUALITY);
    });

    if (!blob) {
      return { ok: false, error: 'Gagal mengubah foto ke format WebP.' };
    }

    const dataUrl = await blobToDataUrl(blob);
    return { ok: true, blob, dataUrl, width: targetW, height: targetH };
  } catch {
    return { ok: false, error: 'Foto tidak dapat diproses. Pastikan berkas tidak rusak.' };
  }
}

export type ProcessedMusicResult =
  | { ok: true; blob: Blob; dataUrl: string }
  | { ok: false; error: string };

export async function processUploadedMusic(file: File): Promise<ProcessedMusicResult> {
  const isMp3 =
    file.type.toLowerCase() === 'audio/mpeg' ||
    file.type.toLowerCase() === 'audio/mp3' ||
    ALLOWED_AUDIO_EXT.test(file.name);

  if (!isMp3) {
    return {
      ok: false,
      error: 'Format musik harus MP3.',
    };
  }

  if (file.size > MAX_MUSIC_BYTES) {
    return {
      ok: false,
      error: 'Ukuran file MP3 terlalu besar (maksimal 8 MB).',
    };
  }

  try {
    const dataUrl = await blobToDataUrl(file);
    return { ok: true, blob: file, dataUrl };
  } catch {
    return { ok: false, error: 'Gagal membaca file musik MP3.' };
  }
}
