import type { InvitationProject } from '../types';

export interface GradientSpec {
  id: string;
  name: string;
  from: string;
  mid: string;
  to: string;
  accent: string;
  variant?: 'cover' | 'portrait' | 'landscape';
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export async function generateGradientBlob(spec: GradientSpec): Promise<Blob> {
  const variant = spec.variant ?? 'cover';
  const width = variant === 'landscape' ? 960 : 720;
  const height = variant === 'landscape' ? 600 : variant === 'portrait' ? 900 : 1280;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return new Blob([], { type: 'image/png' });
  }

  const seed = hashSeed(spec.id);
  const base = ctx.createLinearGradient(0, 0, width, height);
  base.addColorStop(0, spec.from);
  base.addColorStop(0.55, spec.mid);
  base.addColorStop(1, spec.to);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  // Cahaya radial lembut agar gradien terasa memiliki kedalaman alami
  const glow1X = ((seed % 60) + 20) * (width / 100);
  const glow1Y = (((seed >> 4) % 50) + 15) * (height / 100);
  const glow1 = ctx.createRadialGradient(
    glow1X,
    glow1Y,
    width * 0.05,
    glow1X,
    glow1Y,
    width * 0.85,
  );
  glow1.addColorStop(0, `${spec.accent}44`);
  glow1.addColorStop(1, `${spec.accent}00`);
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, width, height);

  const glow2X = width - glow1X * 0.65;
  const glow2Y = height - glow1Y * 0.55;
  const glow2 = ctx.createRadialGradient(
    glow2X,
    glow2Y,
    width * 0.04,
    glow2X,
    glow2Y,
    width * 0.72,
  );
  glow2.addColorStop(0, 'rgba(255,255,255,0.28)');
  glow2.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, width, height);

  // Lengkungan geometris halus sebagai motif organik
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = Math.max(1.5, width * 0.003);
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    const radius = width * (0.28 + i * 0.16);
    const cx = width * (0.25 + ((seed >> (i * 3)) % 50) / 100);
    const cy = height * (0.3 + ((seed >> (i * 2 + 1)) % 45) / 100);
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  return await new Promise<Blob>((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
          return;
        }
        resolve(new Blob([], { type: 'image/png' }));
      },
      'image/png',
      0.92,
    );
  });
}

export function collectProjectMediaSpecs(project: InvitationProject): GradientSpec[] {
  const { colors } = project.theme;
  const seen = new Set<string>();
  const specs: GradientSpec[] = [];

  const addSpec = (
    mediaId: string | undefined,
    name: string,
    variant: GradientSpec['variant'],
    from: string,
    mid: string,
    to: string,
    accent: string,
  ) => {
    if (!mediaId || mediaId === 'media_song' || seen.has(mediaId)) {
      return;
    }
    seen.add(mediaId);
    specs.push({ id: mediaId, name, variant, from, mid, to, accent });
  };

  addSpec(
    project.meta.shareImage,
    `${project.meta.title} — Sampul`,
    'cover',
    colors.primary,
    colors.accent,
    colors.text,
    colors.bg,
  );

  project.sections.forEach((section) => {
    if (section.style.background?.type === 'image') {
      addSpec(
        section.style.background.mediaId,
        `${section.type} — Latar`,
        'cover',
        colors.primary,
        colors.text,
        colors.accent,
        colors.bg,
      );
    }

    switch (section.type) {
      case 'hero':
        addSpec(
          section.content.mediaId,
          'Gambar Pembuka',
          'landscape',
          colors.bg,
          colors.primary,
          colors.accent,
          colors.surface,
        );
        break;
      case 'profile':
        section.content.items.forEach((item, idx) => {
          addSpec(
            item.photoMediaId,
            `Profil ${idx + 1}`,
            'portrait',
            idx % 2 === 0 ? colors.primary : colors.accent,
            colors.bg,
            colors.text,
            colors.surface,
          );
        });
        break;
      case 'story':
        section.content.items.forEach((item, idx) => {
          addSpec(
            item.mediaId,
            `Cerita ${idx + 1}`,
            'landscape',
            colors.accent,
            colors.bg,
            colors.primary,
            colors.surface,
          );
        });
        break;
      case 'gallery':
        section.content.items.forEach((item, idx) => {
          const palettes: Array<[string, string, string]> = [
            [colors.primary, colors.accent, colors.text],
            [colors.accent, colors.bg, colors.primary],
            [colors.text, colors.primary, colors.accent],
          ];
          const [from, mid, to] = palettes[idx % palettes.length] ?? [
            colors.primary,
            colors.accent,
            colors.text,
          ];
          addSpec(item.mediaId, item.caption || `Galeri ${idx + 1}`, 'portrait', from, mid, to, colors.bg);
        });
        break;
      case 'closing':
        addSpec(
          section.content.mediaId,
          'Gambar Penutup',
          'landscape',
          colors.text,
          colors.primary,
          colors.accent,
          colors.bg,
        );
        break;
      default:
        break;
    }
  });

  return specs;
}
