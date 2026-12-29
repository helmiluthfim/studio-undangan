import type {
  AnimEffectType,
  InvitationProject,
  SectionAnimMap,
  SectionStyle,
} from '../../types';
import { escapeHtml, sanitizeColor, sanitizeMediaUrl } from '../escape';

export interface SectionRenderContext {
  project: InvitationProject;
  mode: 'preview' | 'export';
  assetUrl: (mediaId: string) => string;
}

export interface RenderedSection {
  html: string;
  css: string;
}

type RuntimeAnimName =
  | 'fade'
  | 'fade-up'
  | 'fade-down'
  | 'fade-left'
  | 'fade-right'
  | 'zoom-in'
  | 'zoom-out'
  | 'flip-x'
  | 'flip-y'
  | 'rotate-in'
  | 'blur-in'
  | 'bounce-in'
  | 'slide-reveal'
  | 'text-char'
  | 'text-word'
  | 'typewriter'
  | 'shimmer'
  | 'underline-draw';

function normalizeAnimName(type: AnimEffectType): RuntimeAnimName | null {
  switch (type) {
    case 'none':
      return null;
    case 'fade':
    case 'fade-in':
      return 'fade';
    case 'fade-up':
      return 'fade-up';
    case 'fade-down':
      return 'fade-down';
    case 'fade-left':
    case 'slide-left':
      return 'fade-left';
    case 'fade-right':
    case 'slide-right':
      return 'fade-right';
    case 'zoom-in':
      return 'zoom-in';
    case 'zoom-out':
      return 'zoom-out';
    case 'flip-x':
      return 'flip-x';
    case 'flip-y':
      return 'flip-y';
    case 'rotate-in':
      return 'rotate-in';
    case 'blur-in':
      return 'blur-in';
    case 'bounce-in':
      return 'bounce-in';
    case 'slide-reveal':
      return 'slide-reveal';
    case 'text-char':
      return 'text-char';
    case 'text-word':
      return 'text-word';
    case 'typewriter':
      return 'typewriter';
    case 'shimmer':
      return 'shimmer';
    case 'underline-draw':
      return 'underline-draw';
    default:
      return 'fade-up';
  }
}

export function buildAnimAttrs(
  animMap: SectionAnimMap,
  key: string,
  fallbackType: RuntimeAnimName = 'fade-up',
  fallbackDur = 800,
  fallbackDelay = 0,
): string {
  const cfg = animMap[key];
  const resolved = cfg ? normalizeAnimName(cfg.type) : fallbackType;
  if (!resolved) {
    return ` data-anim-key="${escapeHtml(key)}"`;
  }
  const dur = cfg && Number.isFinite(cfg.duration) ? Math.round(cfg.duration) : fallbackDur;
  const delay = cfg && Number.isFinite(cfg.delay) ? Math.round(cfg.delay) : fallbackDelay;
  const repeatAttr = cfg?.repeat ? ' data-repeat="true"' : '';
  return ` data-anim="${resolved}" data-anim-key="${escapeHtml(key)}" data-dur="${dur}" data-delay="${delay}"${repeatAttr}`;
}

export function formatObjectPosition(
  focalPoint: { x: number; y: number } | undefined,
): string {
  if (!focalPoint) {
    return '50% 50%';
  }
  const x = Math.max(0, Math.min(100, Math.round(focalPoint.x)));
  const y = Math.max(0, Math.min(100, Math.round(focalPoint.y)));
  return `${x}% ${y}%`;
}

function buildPatternDataUri(pattern: string): string {
  let svg = '';
  switch (pattern) {
    case 'dots':
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="4" cy="4" r="1.4" fill="%23808080" fill-opacity="0.22"/><circle cx="16" cy="16" r="1.4" fill="%23808080" fill-opacity="0.16"/></svg>`;
      break;
    case 'grid':
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><path d="M28 0H0v28" fill="none" stroke="%23808080" stroke-opacity="0.16" stroke-width="1"/></svg>`;
      break;
    case 'batik':
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><g fill="none" stroke="%23808080" stroke-opacity="0.2" stroke-width="1"><ellipse cx="20" cy="10" rx="6" ry="9"/><ellipse cx="20" cy="30" rx="6" ry="9"/><ellipse cx="10" cy="20" rx="9" ry="6"/><ellipse cx="30" cy="20" rx="9" ry="6"/></g></svg>`;
      break;
    case 'waves':
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="24"><path d="M0 12Q12 4 24 12T48 12" fill="none" stroke="%23808080" stroke-opacity="0.18" stroke-width="1.2"/></svg>`;
      break;
    case 'diagonal':
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><path d="M-5 5L5 -5M0 20L20 0M15 25L25 15" fill="none" stroke="%23808080" stroke-opacity="0.16" stroke-width="1"/></svg>`;
      break;
    default:
      return '';
  }
  return `url("data:image/svg+xml,${svg}")`;
}

function scrimGradient(overlay: number): string {
  const clamped = Math.max(0, Math.min(0.8, Number.isFinite(overlay) ? overlay : 0));
  if (clamped <= 0) {
    return '';
  }
  const pct = Math.round(clamped * 100);
  return `linear-gradient(color-mix(in srgb,var(--scrim) ${pct}%,transparent),color-mix(in srgb,var(--scrim) ${pct}%,transparent))`;
}

export function buildBackgroundStyle(
  style: SectionStyle,
  assetUrl: (mediaId: string) => string,
  defaultColors: { bg: string; primary: string; text: string },
): { inlineStyle: string; hasDarkBackdrop: boolean } {
  const bg = style.background;
  const paddingCss =
    typeof style.paddingY === 'number' && Number.isFinite(style.paddingY)
      ? `padding-top:${Math.round(style.paddingY)}px;padding-bottom:${Math.round(style.paddingY)}px;`
      : '';
  const alignCss = style.textAlign ? `text-align:${style.textAlign};` : '';
  const extra = `${paddingCss}${alignCss}`;

  if (!bg) {
    return { inlineStyle: extra, hasDarkBackdrop: false };
  }

  if (bg.type === 'color') {
    const safeColor = sanitizeColor(bg.color, defaultColors.bg);
    const overlay = Math.max(0, Math.min(0.8, bg.overlay ?? 0));
    const scrim = scrimGradient(overlay);
    const bgCss = scrim
      ? `background-color:${safeColor};background-image:${scrim};`
      : `background-color:${safeColor};`;
    return { inlineStyle: `${bgCss}${extra}`, hasDarkBackdrop: overlay >= 0.4 };
  }

  if (bg.type === 'gradient') {
    const from = sanitizeColor(bg.from, defaultColors.primary);
    const to = sanitizeColor(bg.to, defaultColors.text);
    const angle = Number.isFinite(bg.angle) ? Math.max(0, Math.min(360, bg.angle ?? 160)) : 160;
    const overlay = Math.max(0, Math.min(0.8, bg.overlay ?? 0));
    const scrim = scrimGradient(overlay);
    const grad = `linear-gradient(${angle}deg,${from},${to})`;
    return {
      inlineStyle: `background-image:${scrim ? `${scrim},${grad}` : grad};${extra}`,
      hasDarkBackdrop: true,
    };
  }

  if (bg.type === 'pattern') {
    const baseColor = bg.color ? sanitizeColor(bg.color, defaultColors.bg) : defaultColors.bg;
    const overlay = Math.max(0, Math.min(0.8, bg.overlay ?? 0));
    const scrim = scrimGradient(overlay);
    const patternUri = buildPatternDataUri(bg.pattern);
    const layers = [scrim, patternUri].filter(Boolean).join(',');
    return {
      inlineStyle: `background-color:${baseColor};${layers ? `background-image:${layers};` : ''}${extra}`,
      hasDarkBackdrop: overlay >= 0.4,
    };
  }

  const rawUrl = bg.mediaId ? assetUrl(bg.mediaId) : '';
  const safeUrl = sanitizeMediaUrl(rawUrl);
  const overlay = Math.max(0, Math.min(0.8, Number.isFinite(bg.overlay) ? bg.overlay : 0.35));
  const topPct = Math.round(overlay * 100);
  const bottomPct = Math.min(88, topPct + 10);
  const pos = formatObjectPosition(bg.focalPoint);
  if (safeUrl) {
    return {
      inlineStyle: `background-image:linear-gradient(color-mix(in srgb,var(--scrim) ${topPct}%,transparent),color-mix(in srgb,var(--scrim) ${bottomPct}%,transparent)),url('${safeUrl.replace(/'/g, '%27')}');background-size:cover;background-position:${pos};${extra}`,
      hasDarkBackdrop: true,
    };
  }

  return {
    inlineStyle: `background-image:linear-gradient(155deg,${defaultColors.primary},${defaultColors.text});${extra}`,
    hasDarkBackdrop: true,
  };
}

export function formatEventDateRange(
  startIso: string,
  endIso: string,
  zoneLabel: string,
): string {
  const startDate = new Date(startIso);
  if (Number.isNaN(startDate.getTime())) {
    return `${startIso}${zoneLabel ? ` ${zoneLabel}` : ''}`;
  }

  const dateFmt = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const timeFmt = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const dateStr = dateFmt.format(startDate);
  const startTime = timeFmt.format(startDate).replace(':', '.');
  const endDate = new Date(endIso);
  const endTime = Number.isNaN(endDate.getTime())
    ? ''
    : timeFmt.format(endDate).replace(':', '.');
  const zone = zoneLabel ? ` ${zoneLabel}` : '';
  const timeRange = endTime ? `${startTime} – ${endTime}${zone}` : `${startTime}${zone}`;
  return `${dateStr} · ${timeRange}`;
}

export function safeStyleAttr(inlineStyle: string): string {
  return inlineStyle ? ` style="${escapeHtml(inlineStyle)}"` : '';
}
