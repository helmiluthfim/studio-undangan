import type { InvitationSection, SectionType } from '../../types';
import { escapeHtml } from '../escape';

export const CHROME_CSS = `
.inv-music-btn {
  position: fixed;
  right: 1rem;
  bottom: 4.9rem;
  z-index: 40;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--text) 16%, transparent);
  background: var(--surface);
  color: var(--primary);
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 4px 16px color-mix(in srgb, var(--text) 14%, transparent);
  opacity: 0;
  pointer-events: none;
  transform: translateY(8px);
  transition: opacity 260ms ease, transform 260ms ease;
}
.is-open .inv-music-btn {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
}
.inv-music-btn__icon {
  width: 1.15rem;
  height: 1.15rem;
}
.inv-music-btn[aria-pressed="true"] {
  background: var(--primary);
  color: var(--surface);
  border-color: var(--primary);
}
.inv-bottom-nav {
  position: fixed;
  left: 50%;
  bottom: 0;
  z-index: 39;
  transform: translate(-50%, 100%);
  width: min(100%, 480px);
  background: color-mix(in srgb, var(--surface) 94%, transparent);
  border-top: 1px solid color-mix(in srgb, var(--text) 12%, transparent);
  backdrop-filter: blur(10px);
  padding: 0.35rem 0.25rem calc(0.35rem + env(safe-area-inset-bottom, 0px));
  transition: transform 320ms cubic-bezier(.22,1,.36,1);
}
.is-open .inv-bottom-nav {
  transform: translate(-50%, 0);
}
.inv-bottom-nav__list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  overflow-x: auto;
  scrollbar-width: none;
}
.inv-bottom-nav__list::-webkit-scrollbar {
  display: none;
}
.inv-bottom-nav__item {
  flex: 1 0 auto;
  min-width: 3.6rem;
}
.inv-bottom-nav__link {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.18rem;
  min-height: 2.75rem;
  padding: 0.25rem 0.35rem;
  color: color-mix(in srgb, var(--text) 62%, transparent);
  text-decoration: none;
  font-family: var(--font-body);
  font-size: 0.64rem;
  font-weight: 500;
  white-space: nowrap;
}
.inv-bottom-nav__link.is-active {
  color: var(--primary);
  font-weight: 600;
}
.inv-bottom-nav__icon {
  width: 1.05rem;
  height: 1.05rem;
  flex-shrink: 0;
}
.inv-has-nav {
  padding-bottom: 4.5rem;
}
@media (min-width: 768px) {
  .inv-bottom-nav {
    bottom: 0.9rem;
    border: 1px solid color-mix(in srgb, var(--text) 12%, transparent);
    border-radius: 999px;
    padding: 0.35rem 0.65rem;
    box-shadow: 0 8px 24px color-mix(in srgb, var(--text) 10%, transparent);
    width: auto;
    max-width: calc(100% - 2rem);
  }
  .inv-bottom-nav__item {
    min-width: 4.25rem;
  }
  .inv-music-btn {
    bottom: 1rem;
    right: 1.25rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .inv-music-btn,
  .inv-bottom-nav {
    transition: none;
  }
}
`.trim();

const NAV_SHORT_LABELS: Record<SectionType, string> = {
  cover: 'Sampul',
  hero: 'Beranda',
  profile: 'Profil',
  events: 'Acara',
  countdown: 'Waktu',
  location: 'Lokasi',
  story: 'Cerita',
  gallery: 'Galeri',
  gift: 'Hadiah',
  rsvp: 'RSVP',
  closing: 'Tutup',
};

const NAV_ICONS: Record<SectionType, string> = {
  cover: '<path d="M4 7h16v10H4z"/><path d="m4 7 8 6 8-6"/>',
  hero: '<path d="m3 10 9-7 9 7"/><path d="M5 10v10h14V10"/>',
  profile: '<circle cx="12" cy="8" r="3.5"/><path d="M5 19c1.5-3.5 4-5 7-5s5.5 1.5 7 5"/>',
  events: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  countdown: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  location: '<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  story: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  gallery: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m21 15-5-5-9 9"/>',
  gift: '<rect x="3" y="8" width="18" height="13" rx="1.5"/><path d="M12 8v13M3 12h18"/><path d="M12 8H8.5a2 2 0 1 1 0-4C11 4 12 8 12 8zm0 0h3.5a2 2 0 1 0 0-4C13 4 12 8 12 8z"/>',
  rsvp: '<path d="M4 5h16v11H8l-4 4V5z"/>',
  closing: '<path d="m5 13 4 4L19 7"/>',
};

export function buildBottomNavHtml(sections: ReadonlyArray<InvitationSection>): string {
  const visible = sections.filter((s) => s.visible && s.type !== 'cover');
  if (visible.length === 0) {
    return '';
  }

  const items = visible
    .map(
      (section) => `<li class="inv-bottom-nav__item">
        <a class="inv-bottom-nav__link" href="#${escapeHtml(section.id)}" data-nav-link="${escapeHtml(section.id)}">
          <svg class="inv-bottom-nav__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAV_ICONS[section.type]}</svg>
          <span>${NAV_SHORT_LABELS[section.type]}</span>
        </a>
      </li>`,
    )
    .join('');

  return `<nav class="inv-bottom-nav" aria-label="Navigasi bagian">
  <ul class="inv-bottom-nav__list">${items}</ul>
</nav>`;
}

export function buildMusicButtonHtml(volume: number): string {
  const safeVol = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 0.6;
  return `<button type="button" class="inv-music-btn" data-music-toggle data-volume="${safeVol}" aria-pressed="false" aria-label="Putar atau jeda musik latar">
  <svg class="inv-music-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M9 18V5l12-2v13"/>
    <circle cx="6" cy="18" r="3"/>
    <circle cx="18" cy="16" r="3"/>
  </svg>
</button>`;
}
