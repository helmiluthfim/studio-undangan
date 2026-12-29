import type { InvitationProject } from '../types';

export interface UsedMediaEntry {
  mediaId: string;
  kind: 'image' | 'audio';
  exportPath: string;
  zipPath: string;
  role: string;
}

export interface CollectedMediaResult {
  entries: UsedMediaEntry[];
  pathById: Record<string, string>;
  primaryImageId: string | null;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Mengumpulkan hanya mediaId yang benar-benar dipakai oleh bagian yang tampil dan musik aktif.
 */
export function collectUsedMedia(project: InvitationProject): CollectedMediaResult {
  const entries: UsedMediaEntry[] = [];
  const pathById: Record<string, string> = {};
  let primaryImageId: string | null = null;

  let profileCount = 0;
  let storyCount = 0;
  let galleryCount = 0;
  let bgCount = 0;
  let hasCoverImg = false;
  let hasQrisImg = false;
  let hasClosingImg = false;

  const registerImage = (mediaId: string | undefined, preferredName: string, role: string) => {
    const id = (mediaId ?? '').trim();
    if (!id) return;
    if (!primaryImageId) {
      primaryImageId = id;
    }
    if (pathById[id]) return;

    const zipPath = `assets/img/${preferredName}`;
    const exportPath = `./${zipPath}`;
    pathById[id] = exportPath;
    entries.push({
      mediaId: id,
      kind: 'image',
      exportPath,
      zipPath,
      role,
    });
  };

  for (const section of project.sections) {
    if (!section.visible) continue;

    if (section.style.background?.type === 'image' && section.style.background.mediaId) {
      bgCount += 1;
      registerImage(
        section.style.background.mediaId,
        `latar-${pad2(bgCount)}.webp`,
        `Latar ${section.type}`,
      );
    }

    switch (section.type) {
      case 'hero':
        if (section.content.mediaId) {
          const name = hasCoverImg ? `pembuka-${pad2(bgCount + 1)}.webp` : 'cover.webp';
          hasCoverImg = true;
          registerImage(section.content.mediaId, name, 'Foto pembuka');
        }
        break;
      case 'profile':
        for (const item of section.content.items) {
          if (item.photoMediaId) {
            profileCount += 1;
            registerImage(item.photoMediaId, `profil-${pad2(profileCount)}.webp`, `Foto profil ${item.name}`);
          }
        }
        break;
      case 'story':
        for (const item of section.content.items) {
          if (item.mediaId) {
            storyCount += 1;
            registerImage(item.mediaId, `cerita-${pad2(storyCount)}.webp`, `Foto cerita ${item.title}`);
          }
        }
        break;
      case 'gallery':
        for (const item of section.content.items) {
          if (item.mediaId) {
            galleryCount += 1;
            registerImage(item.mediaId, `galeri-${pad2(galleryCount)}.webp`, 'Foto galeri');
          }
        }
        break;
      case 'gift':
        if (section.content.qrisMediaId) {
          const name = hasQrisImg ? `qris-${Date.now().toString(36)}.webp` : 'qris.webp';
          hasQrisImg = true;
          registerImage(section.content.qrisMediaId, name, 'Kode QRIS');
        }
        break;
      case 'closing':
        if (section.content.mediaId) {
          const name = hasClosingImg ? `penutup-${Date.now().toString(36)}.webp` : 'penutup.webp';
          hasClosingImg = true;
          registerImage(section.content.mediaId, name, 'Foto penutup');
        }
        break;
      default:
        break;
    }
  }

  const musicId = project.music.mediaId?.trim();
  if (musicId && !pathById[musicId]) {
    const zipPath = 'assets/audio/musik.mp3';
    const exportPath = `./${zipPath}`;
    pathById[musicId] = exportPath;
    entries.push({
      mediaId: musicId,
      kind: 'audio',
      exportPath,
      zipPath,
      role: 'Musik latar',
    });
  }

  return { entries, pathById, primaryImageId };
}
