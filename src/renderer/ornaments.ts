import type { OrnamentType } from '../types';

export const ORNAMENT_CSS = `
.inv-ornament-box {
  position: relative;
}
.inv-orn-corner {
  position: absolute;
  width: 2.35rem;
  height: 2.35rem;
  color: var(--accent);
  opacity: 0.72;
  pointer-events: none;
  z-index: 2;
}
.inv-orn-corner svg {
  display: block;
  width: 100%;
  height: 100%;
}
.inv-orn-corner--tl { top: 0.5rem; left: 0.5rem; }
.inv-orn-corner--tr { top: 0.5rem; right: 0.5rem; transform: scaleX(-1); }
.inv-orn-corner--bl { bottom: 0.5rem; left: 0.5rem; transform: scaleY(-1); }
.inv-orn-corner--br { bottom: 0.5rem; right: 0.5rem; transform: scale(-1, -1); }

.inv-orn-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.25rem;
  color: var(--accent);
  opacity: 0.85;
  pointer-events: none;
}
.inv-orn-divider svg {
  display: block;
  width: 7.5rem;
  height: 1.5rem;
}

.inv-photo-frame {
  position: relative;
}
.inv-orn-frame {
  position: absolute;
  inset: 0.35rem;
  width: calc(100% - 0.7rem);
  height: calc(100% - 0.7rem);
  color: var(--accent);
  pointer-events: none;
  z-index: 2;
}
.inv-orn-frame--sm {
  inset: 0;
  width: 100%;
  height: 100%;
}
`.trim();

/**
 * SVG sudut orisinil per tema (koordinat 0..48, memakai currentColor).
 */
export function getCornerSvg(ornament: OrnamentType): string {
  switch (ornament) {
    case 'leaf':
      return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 42C5 22 18 7 42 5"/>
        <path d="M12 22c-3-4-2-9 2-11 4 2 5 7 2 11z" fill="currentColor" fill-opacity="0.16"/>
        <path d="M22 13c-1-4 2-7 6-7 1 4-2 7-6 7z" fill="currentColor" fill-opacity="0.18"/>
        <path d="M11 32c4-2 8-1 10 3-4 2-8 1-10-3z" fill="currentColor" fill-opacity="0.14"/>
      </svg>`;
    case 'classic':
      return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true">
        <path d="M4 40V4h36"/>
        <path d="M9 32V9h23"/>
        <path d="M4 4l9 9"/>
        <rect x="4" y="4" width="6" height="6" fill="currentColor" fill-opacity="0.22"/>
      </svg>`;
    case 'geometric':
      return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
        <path d="M4 38V10L10 4h28"/>
        <path d="M10 10l6 0 0 6-6 0z" fill="currentColor" fill-opacity="0.18"/>
        <path d="M16 10a6 6 0 0 1 6 6h-6z" fill="currentColor" fill-opacity="0.12"/>
        <path d="M10 16a6 6 0 0 0 6 6v-6z" fill="currentColor" fill-opacity="0.12"/>
        <path d="M26 4v5M4 26h5"/>
      </svg>`;
    case 'floral':
      return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" aria-hidden="true">
        <circle cx="14" cy="14" r="3.5" fill="currentColor" fill-opacity="0.22"/>
        <path d="M14 6c2 2 2 4 0 5-2-1-2-3 0-5zM14 22c2-2 2-4 0-5-2 1-2 3 0 5zM6 14c2-2 4-2 5 0-1 2-3 2-5 0zM22 14c-2-2-4-2-5 0 1 2 3 2 5 0z"/>
        <circle cx="30" cy="8" r="2" fill="currentColor" fill-opacity="0.35"/>
        <circle cx="8" cy="30" r="2" fill="currentColor" fill-opacity="0.35"/>
        <path d="M25 18l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5z" fill="currentColor" fill-opacity="0.2"/>
      </svg>`;
    case 'cloud':
      return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 18c0-5 4-9 9-9 1.5 0 3 .4 4.2 1.1C19.6 7.1 22.8 5 26.5 5 31.2 5 35 8.6 35.4 13.2"/>
        <path d="M5 24c3-2 7-2 10 0"/>
        <path d="M14 22l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="currentColor" fill-opacity="0.26"/>
        <circle cx="28" cy="18" r="1.5" fill="currentColor" fill-opacity="0.4"/>
      </svg>`;
    case 'minimal':
      return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true">
        <path d="M5 24V5h19"/>
        <circle cx="5" cy="5" r="2" fill="currentColor"/>
      </svg>`;
    case 'none':
      return '';
  }
}

/**
 * SVG pembatas orisinil per tema (koordinat 0..140 x 0..24).
 */
export function getDividerSvg(ornament: OrnamentType): string {
  switch (ornament) {
    case 'leaf':
      return `<svg viewBox="0 0 140 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 12h48M88 12h48"/>
        <path d="M70 4c-5 4-6 10 0 16 6-6 5-12 0-16z" fill="currentColor" fill-opacity="0.18"/>
        <path d="M62 12c-5-4-9-2-10 2 5 2 8 1 10-2zM78 12c5-4 9-2 10 2-5 2-8 1-10-2z" fill="currentColor" fill-opacity="0.14"/>
      </svg>`;
    case 'classic':
      return `<svg viewBox="0 0 140 24" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true">
        <path d="M6 12h46M88 12h46"/>
        <path d="M70 3l9 9-9 9-9-9z" fill="currentColor" fill-opacity="0.16"/>
        <path d="M58 12l5-4v8zM82 12l-5-4v8z" fill="currentColor" fill-opacity="0.22"/>
        <circle cx="70" cy="12" r="2" fill="currentColor"/>
      </svg>`;
    case 'geometric':
      return `<svg viewBox="0 0 140 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">
        <path d="M4 12h44M92 12h44"/>
        <ellipse cx="64" cy="12" rx="6" ry="3.5" fill="currentColor" fill-opacity="0.14"/>
        <ellipse cx="76" cy="12" rx="6" ry="3.5" fill="currentColor" fill-opacity="0.14"/>
        <ellipse cx="70" cy="7" rx="3.5" ry="5" fill="currentColor" fill-opacity="0.16"/>
        <ellipse cx="70" cy="17" rx="3.5" ry="5" fill="currentColor" fill-opacity="0.16"/>
        <circle cx="70" cy="12" r="1.8" fill="currentColor"/>
      </svg>`;
    case 'floral':
      return `<svg viewBox="0 0 140 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" aria-hidden="true">
        <path d="M8 12q14-6 28 0t24 0M80 12q12 6 24 0t28 0"/>
        <circle cx="70" cy="12" r="3" fill="currentColor" fill-opacity="0.25"/>
        <circle cx="70" cy="5.5" r="2" fill="currentColor" fill-opacity="0.2"/>
        <circle cx="70" cy="18.5" r="2" fill="currentColor" fill-opacity="0.2"/>
        <circle cx="63.5" cy="12" r="2" fill="currentColor" fill-opacity="0.2"/>
        <circle cx="76.5" cy="12" r="2" fill="currentColor" fill-opacity="0.2"/>
      </svg>`;
    case 'cloud':
      return `<svg viewBox="0 0 140 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" aria-hidden="true">
        <path d="M8 13h44" stroke-dasharray="1 5"/>
        <path d="M88 13h44" stroke-dasharray="1 5"/>
        <path d="M56 15a5 5 0 0 1 5-5c1 0 2 .3 2.8.8a6.5 6.5 0 0 1 12.4 0c.8-.5 1.8-.8 2.8-.8a5 5 0 0 1 5 5z" fill="currentColor" fill-opacity="0.14"/>
        <circle cx="70" cy="4.5" r="1.4" fill="currentColor"/>
      </svg>`;
    case 'minimal':
      return `<svg viewBox="0 0 140 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
        <path d="M18 12h44M78 12h44"/>
        <rect x="67" y="9" width="6" height="6" fill="currentColor"/>
      </svg>`;
    case 'none':
      return '';
  }
}

/**
 * SVG bingkai foto orisinil per tema (overlay tipis tidak menghalangi foto).
 */
export function getFrameSvg(ornament: OrnamentType, compact = false): string {
  const cls = compact ? 'inv-orn-frame inv-orn-frame--sm' : 'inv-orn-frame';
  switch (ornament) {
    case 'leaf':
      return `<svg class="${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="0.9" aria-hidden="true">
        <rect x="3" y="3" width="94" height="94" rx="8" stroke-opacity="0.6"/>
        <path d="M3 20C3 10 10 3 20 3" stroke-width="1.6" stroke-opacity="0.85"/>
        <path d="M97 80C97 90 90 97 80 97" stroke-width="1.6" stroke-opacity="0.85"/>
      </svg>`;
    case 'classic':
      return `<svg class="${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="0.8" aria-hidden="true">
        <rect x="2" y="2" width="96" height="96" stroke-opacity="0.72"/>
        <rect x="5" y="5" width="90" height="90" stroke-opacity="0.45"/>
        <path d="M2 12L12 2M88 2l10 10M2 88l10 10M98 88L88 98" stroke-width="1.2"/>
      </svg>`;
    case 'geometric':
      return `<svg class="${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="0.95" aria-hidden="true">
        <path d="M12 3h76l9 9v76l-9 9H12l-9-9V12z" stroke-opacity="0.75"/>
        <path d="M15 7h70l8 8v70l-8 8H15l-8-8V15z" stroke-opacity="0.4"/>
      </svg>`;
    case 'floral':
      return `<svg class="${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3" aria-hidden="true">
        <rect x="3" y="3" width="94" height="94" rx="12" stroke-opacity="0.72"/>
      </svg>`;
    case 'cloud':
      return `<svg class="${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="0.9" aria-hidden="true">
        <rect x="4" y="4" width="92" height="92" rx="16" stroke-opacity="0.6"/>
        <rect x="7" y="7" width="86" height="86" rx="13" stroke-opacity="0.32" stroke-dasharray="2 3"/>
      </svg>`;
    case 'minimal':
      return `<svg class="${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true">
        <path d="M2 16V2h14M84 2h14v14M98 84v14H84M16 98H2V84"/>
      </svg>`;
    case 'none':
      return '';
  }
}

export function renderCornerOrnaments(ornament: OrnamentType): string {
  const svg = getCornerSvg(ornament);
  if (!svg) {
    return '';
  }
  return `<span class="inv-orn-corner inv-orn-corner--tl" aria-hidden="true">${svg}</span>
<span class="inv-orn-corner inv-orn-corner--tr" aria-hidden="true">${svg}</span>
<span class="inv-orn-corner inv-orn-corner--bl" aria-hidden="true">${svg}</span>
<span class="inv-orn-corner inv-orn-corner--br" aria-hidden="true">${svg}</span>`;
}

export function renderDividerOrnament(ornament: OrnamentType): string {
  const svg = getDividerSvg(ornament);
  if (!svg) {
    return '';
  }
  return `<div class="inv-orn-divider" aria-hidden="true">${svg}</div>`;
}

export function renderFrameOrnaments(ornament: OrnamentType, compact = false): string {
  return getFrameSvg(ornament, compact);
}
