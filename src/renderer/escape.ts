const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

const ALLOWED_PROTOCOLS = new Set(['https:', 'mailto:', 'tel:']);
const HEX_COLOR_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export function sanitizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return '';
  }

  // Tolak karakter kontrol yang bisa menyamarkan skema berbahaya seperti java\tscript:
  const cleaned = trimmed.replace(/[\u0000-\u001f\u007f]+/g, '');
  const lower = cleaned.toLowerCase();

  if (
    lower.startsWith('#') ||
    lower.startsWith('/') ||
    lower.startsWith('./') ||
    lower.startsWith('../')
  ) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

export function sanitizeMediaUrl(rawUrl: string | undefined): string {
  if (!rawUrl) {
    return '';
  }
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return '';
  }
  const cleaned = trimmed.replace(/[\u0000-\u001f\u007f]+/g, '');
  const lower = cleaned.toLowerCase();

  if (
    lower.startsWith('data:image/png;base64,') ||
    lower.startsWith('data:image/jpeg;base64,') ||
    lower.startsWith('data:image/webp;base64,') ||
    lower.startsWith('data:audio/mpeg;base64,') ||
    lower.startsWith('data:audio/mp3;base64,') ||
    lower.startsWith('blob:') ||
    lower.startsWith('./') ||
    lower.startsWith('../') ||
    lower.startsWith('/')
  ) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

export function sanitizeColor(value: string, fallback: string): string {
  const trimmed = value.trim();
  return HEX_COLOR_PATTERN.test(trimmed) ? trimmed : fallback;
}

export function sanitizeFontFamily(value: string, fallback: string): string {
  const cleaned = value.replace(/[^a-zA-Z0-9\s\-]/g, '').trim();
  return cleaned || fallback;
}

export function escapeStyleTagContent(css: string): string {
  return css.replace(/<\/style/gi, '<\\/style');
}

export function escapeScriptTagContent(js: string): string {
  return js.replace(/<\/script/gi, '<\\/script');
}
