import { escapeHtml, sanitizeColor } from '../renderer/escape';
import { IMAGE_WEBP_QUALITY, MAX_IMAGE_DIMENSION } from '../storage/mediaProcessor';
import type { InvitationProject } from '../types';

export function buildFaviconSvg(project: InvitationProject): string {
  const bg = sanitizeColor(project.theme.colors.primary, '#4F6B57');
  const fg = sanitizeColor(project.theme.colors.surface, '#FFFFFF');
  const accent = sanitizeColor(project.theme.colors.accent, '#B8794A');
  const initial = escapeHtml(
    (project.meta.title.trim().match(/[A-Za-z0-9]/)?.[0] || 'U').toUpperCase(),
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="${bg}" />
  <rect x="6" y="6" width="52" height="52" rx="10" fill="none" stroke="${accent}" stroke-width="1.5" stroke-opacity="0.7" />
  <text x="32" y="42" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="600" fill="${fg}">${initial}</text>
</svg>`;
}

function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Gagal memuat gambar'));
    };
    img.src = url;
  });
}

/**
 * Perkecil foto ke sisi terpanjang 1600 px dengan format WebP mutu 0,8.
 */
export async function ensureExportWebp(
  blob: Blob,
  maxDimension = MAX_IMAGE_DIMENSION,
  quality = IMAGE_WEBP_QUALITY,
): Promise<Blob> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return blob;
  }
  try {
    const img = await loadImageFromBlob(blob);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) return blob;

    // Jika sudah WebP dan dimensinya tidak melebihi batas, tetap gunakan blob asli
    if (blob.type === 'image/webp' && Math.max(srcW, srcH) <= maxDimension) {
      return blob;
    }

    const scale = Math.max(srcW, srcH) > maxDimension ? maxDimension / Math.max(srcW, srcH) : 1;
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return blob;

    ctx.drawImage(img, 0, 0, targetW, targetH);
    const out = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((res) => resolve(res), 'image/webp', quality);
    });
    return out ?? blob;
  } catch {
    return blob;
  }
}

/**
 * Buat gambar pratinjau media sosial share.jpg berukuran 1200 x 630 px.
 */
export async function generateShareJpg(
  project: InvitationProject,
  primaryImageBlob?: Blob | null,
): Promise<Blob | null> {
  if (typeof document === 'undefined') {
    return null;
  }

  const width = 1200;
  const height = 630;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const bg = sanitizeColor(project.theme.colors.bg, '#F6F1E9');
  const primary = sanitizeColor(project.theme.colors.primary, '#4F6B57');
  const accent = sanitizeColor(project.theme.colors.accent, '#B8794A');
  const text = sanitizeColor(project.theme.colors.text, '#2F3B34');

  let drawnPhoto = false;
  if (primaryImageBlob) {
    try {
      const img = await loadImageFromBlob(primaryImageBlob);
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      if (iw && ih) {
        const scale = Math.max(width / iw, height / ih);
        const sw = iw * scale;
        const sh = ih * scale;
        const dx = (width - sw) / 2;
        const dy = (height - sh) / 2;
        ctx.drawImage(img, dx, dy, sw, sh);
        ctx.fillStyle = 'rgba(11, 13, 16, 0.56)';
        ctx.fillRect(0, 0, width, height);
        drawnPhoto = true;
      }
    } catch {
      drawnPhoto = false;
    }
  }

  if (!drawnPhoto) {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, bg);
    grad.addColorStop(1, primary);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(11, 13, 16, 0.12)';
    ctx.fillRect(0, 0, width, height);
  }

  // Bingkai tipis aksen
  ctx.strokeStyle = drawnPhoto ? 'rgba(255,255,255,0.45)' : accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  const ink = drawnPhoto ? '#FFFFFF' : text;
  const subInk = drawnPhoto ? 'rgba(255,255,255,0.86)' : primary;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = drawnPhoto ? accent : primary;
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('UNDANGAN DIGITAL', width / 2, 220);

  ctx.fillStyle = ink;
  ctx.font = '600 64px Georgia, "Times New Roman", serif';
  const title = (project.meta.title || 'Undangan').trim().slice(0, 44);
  ctx.fillText(title, width / 2, 315, width - 160);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 70, 382);
  ctx.lineTo(width / 2 + 70, 382);
  ctx.stroke();

  const desc = (project.meta.description || '').trim().slice(0, 90);
  if (desc) {
    ctx.fillStyle = subInk;
    ctx.font = '400 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(desc, width / 2, 434, width - 180);
  }

  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((res) => resolve(res), 'image/jpeg', 0.85);
  });
}
