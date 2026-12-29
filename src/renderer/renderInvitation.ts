import { buildGoogleFontsUrl } from '../data/themes';
import type {
  InvitationProject,
  RenderOptions,
  RenderOutput,
  SectionType,
  SpacingMode,
} from '../types';
import {
  escapeHtml,
  escapeScriptTagContent,
  escapeStyleTagContent,
  sanitizeColor,
  sanitizeFontFamily,
  sanitizeMediaUrl,
  sanitizeUrl,
} from './escape';
import { ORNAMENT_CSS } from './ornaments';
import {
  BASE_ANIM_CSS,
  buildBottomNavHtml,
  buildMusicButtonHtml,
  buildRuntimeJs,
  CHROME_CSS,
  EXTRA_ANIM_CSS,
} from './runtime';
import { renderSection, type SectionRenderContext } from './sections';

const SPACING_TOKENS: Record<SpacingMode, { py: string; gap: string }> = {
  compact: { py: '2.5rem', gap: '0.75rem' },
  normal: { py: '3.5rem', gap: '1rem' },
  airy: { py: '4.75rem', gap: '1.5rem' },
};

export interface DocumentHeadMeta {
  title: string;
  description?: string;
  ogImage?: string;
  siteUrl?: string;
  faviconHref?: string;
  fonts?: ReadonlyArray<string>;
}

export function renderInvitation(
  project: InvitationProject,
  options: RenderOptions,
): RenderOutput {
  const { colors, fonts, radius, spacing } = project.theme;
  const bg = sanitizeColor(colors.bg, '#F6F1E9');
  const surface = sanitizeColor(colors.surface, '#FFFFFF');
  const text = sanitizeColor(colors.text, '#2F3B34');
  const primary = sanitizeColor(colors.primary, '#4F6B57');
  const accent = sanitizeColor(colors.accent, '#B8794A');
  const headingFont = sanitizeFontFamily(fonts.heading, 'Georgia');
  const bodyFont = sanitizeFontFamily(fonts.body, 'system-ui');
  const safeRadius = Number.isFinite(radius) ? Math.max(0, Math.min(48, radius)) : 16;
  const spaceToken = SPACING_TOKENS[spacing] ?? SPACING_TOKENS.normal;
  const animScale =
    project.animation.preset === 'tanpa'
      ? 0
      : Number.isFinite(project.animation.speed) && project.animation.speed > 0
        ? Math.max(0.4, Math.min(2.5, 1 / project.animation.speed))
        : 1;

  const ctx: SectionRenderContext = {
    project,
    mode: options.mode,
    assetUrl: options.assetUrl,
  };

  const usedSections = new Set<SectionType>();
  const uniqueCss = new Set<string>();
  const sectionHtmlParts: string[] = [];

  for (const section of project.sections) {
    const item = renderSection(section, ctx);
    if (!item) continue;
    usedSections.add(section.type);
    sectionHtmlParts.push(item.html);
    if (item.css) {
      uniqueCss.add(item.css);
    }
  }

  // Pastikan bagian cover berada di luar <main> agar transisi fixed overlay rapi
  const coverParts: string[] = [];
  const bodyParts: string[] = [];
  for (const fragment of sectionHtmlParts) {
    if (fragment.startsWith('<section class="cover')) {
      coverParts.push(fragment);
    } else {
      bodyParts.push(fragment);
    }
  }

  const musicUrl = project.music.mediaId
    ? sanitizeMediaUrl(options.assetUrl(project.music.mediaId))
    : '';
  const hasMusic = Boolean(musicUrl);
  const musicHtml = hasMusic
    ? `<audio id="music" src="${escapeHtml(musicUrl)}"${project.music.loop ? ' loop' : ''} preload="none"></audio>\n${buildMusicButtonHtml(project.music.volume)}`
    : '';
  const bottomNavHtml = buildBottomNavHtml(project.sections);
  const hasNav = Boolean(bottomNavHtml);
  const mainClass = hasNav ? 'inv-page inv-has-nav' : 'inv-page';

  const anim = project.animation;
  const idleMode = anim.idle ?? 'none';
  const parallaxAttr = anim.parallax ? 'true' : 'false';
  const scrollZoomAttr = anim.scrollZoom ? 'true' : 'false';
  const kenBurnsAttr = anim.kenBurns ? 'true' : 'false';
  const hasInteractions = anim.interactions !== false;
  const interactionsAttr = hasInteractions ? 'true' : 'false';
  const particleType = anim.particles.type || 'none';
  const particleDensity = Number.isFinite(anim.particles.density)
    ? Math.max(0, Math.min(100, Math.round(anim.particles.density)))
    : 20;
  const hasParticles = particleType !== 'none' || hasInteractions;
  const canvasHtml = hasParticles
    ? '<canvas class="inv-particles" data-particles-canvas aria-hidden="true"></canvas>'
    : '';

  const html = `${coverParts.join('\n')}
${canvasHtml}
<main class="${mainClass}" data-render-mode="${escapeHtml(options.mode)}" data-theme-id="${escapeHtml(project.theme.id)}" data-anim-preset="${escapeHtml(anim.preset)}" data-particles="${escapeHtml(particleType)}" data-particle-density="${particleDensity}" data-idle="${escapeHtml(idleMode)}" data-parallax="${parallaxAttr}" data-scroll-zoom="${scrollZoomAttr}" data-ken-burns="${kenBurnsAttr}" data-interactions="${interactionsAttr}">
${bodyParts.join('\n')}
</main>
${bottomNavHtml}
${musicHtml}`.trim();

  const themeCss = `
:root {
  --bg: ${bg};
  --surface: ${surface};
  --text: ${text};
  --primary: ${primary};
  --accent: ${accent};
  --scrim: #0B0D10;
  --on-media: #FFFFFF;
  --font-heading: "${headingFont}", Georgia, "Times New Roman", serif;
  --font-body: "${bodyFont}", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --radius: ${safeRadius}px;
  --section-py: ${spaceToken.py};
  --section-gap: ${spaceToken.gap};
  --anim-scale: ${animScale.toFixed(2)};
}

*, *::before, *::after {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  min-height: 100%;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-body);
  -webkit-font-smoothing: antialiased;
}

.inv-page {
  width: 100%;
  min-height: 100vh;
  margin: 0 auto;
  background: var(--bg);
  overflow-x: hidden;
}

button:focus-visible,
a:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

[data-anim-preset="tanpa"] [data-anim] {
  opacity: 1 !important;
  animation: none !important;
}
[data-anim-preset="ceria"] [data-anim].is-in {
  animation-timing-function: cubic-bezier(.34, 1.56, .64, 1);
}
[data-anim-preset="elegan"] [data-anim].is-in {
  animation-timing-function: cubic-bezier(.19, 1, .22, 1);
  animation-duration: calc(var(--dur, 800ms) * 1.2 * var(--anim-scale, 1));
}
[data-anim-preset="lembut"] [data-anim].is-in,
[data-anim-preset="tenang"] [data-anim].is-in {
  animation-duration: calc(var(--dur, 800ms) * var(--anim-scale, 1));
}
`.trim();

  const previewCss =
    options.mode === 'preview'
      ? `
[data-section-id] {
  cursor: pointer;
}
[data-section-id][data-selected="true"] {
  outline: 2px solid color-mix(in srgb, var(--accent) 65%, transparent);
  outline-offset: -2px;
}
`.trim()
      : '';

  const includeExtraAnim = anim.preset !== 'tanpa' || anim.opening !== 'none';
  const includeOrnaments = project.theme.ornament !== 'none';
  const includeChrome = hasNav || hasMusic;

  const css = [
    themeCss,
    BASE_ANIM_CSS,
    includeExtraAnim ? EXTRA_ANIM_CSS : '',
    includeOrnaments ? ORNAMENT_CSS : '',
    includeChrome ? CHROME_CSS : '',
    ...uniqueCss,
    previewCss,
  ]
    .filter(Boolean)
    .join('\n\n');

  const js = buildRuntimeJs(options.mode, {
    usedSections,
    hasMusic,
    hasNav,
    hasParticles,
    hasInteractions,
    hasScrollFx: Boolean(anim.parallax || anim.scrollZoom),
  });

  return { html, css, js };
}

function buildHeadTags(meta: DocumentHeadMeta): string {
  const safeTitle = escapeHtml(meta.title);
  const safeDesc = escapeHtml(meta.description || meta.title);
  const safeOgImage = meta.ogImage ? sanitizeUrl(meta.ogImage) : '';
  const safeSiteUrl = meta.siteUrl ? sanitizeUrl(meta.siteUrl) : '';
  const uniqueFonts = meta.fonts
    ? Array.from(new Set(meta.fonts.filter(Boolean))).slice(0, 2)
    : [];
  const fontUrl = uniqueFonts.length ? buildGoogleFontsUrl(uniqueFonts) : '';

  const lines: string[] = [
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    '  <meta name="robots" content="noindex" />',
    `  <title>${safeTitle}</title>`,
    `  <meta name="description" content="${safeDesc}" />`,
    '  <meta property="og:type" content="website" />',
    `  <meta property="og:title" content="${safeTitle}" />`,
    `  <meta property="og:description" content="${safeDesc}" />`,
  ];

  if (safeSiteUrl) {
    lines.push(`  <meta property="og:url" content="${escapeHtml(safeSiteUrl)}" />`);
  }
  if (safeOgImage) {
    lines.push(`  <meta property="og:image" content="${escapeHtml(safeOgImage)}" />`);
    lines.push('  <meta name="twitter:card" content="summary_large_image" />');
  }
  if (meta.faviconHref) {
    lines.push(
      `  <link rel="icon" type="image/svg+xml" href="${escapeHtml(meta.faviconHref)}" />`,
    );
  }
  if (fontUrl) {
    lines.push('  <link rel="preconnect" href="https://fonts.googleapis.com" />');
    lines.push('  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />');
    lines.push(`  <link rel="stylesheet" href="${escapeHtml(fontUrl)}" />`);
  }

  return lines.join('\n');
}

export function buildInvitationDocument(
  output: RenderOutput,
  title: string,
  fonts?: ReadonlyArray<string>,
  extraMeta?: Omit<DocumentHeadMeta, 'title' | 'fonts'>,
): string {
  const safeCss = escapeStyleTagContent(output.css);
  const safeJs = escapeScriptTagContent(output.js);
  const head = buildHeadTags({ title, fonts, ...extraMeta });

  return `<!doctype html>
<html lang="id">
<head>
${head}
  <style>
${safeCss}
  </style>
</head>
<body>
${output.html}
  <script>
${safeJs}
  </script>
</body>
</html>`;
}

export function buildExternalInvitationHtml(
  output: RenderOutput,
  meta: DocumentHeadMeta,
): string {
  const head = buildHeadTags(meta);

  return `<!doctype html>
<html lang="id">
<head>
${head}
  <link rel="stylesheet" href="./style.css" />
</head>
<body>
${output.html}
  <script src="./script.js" defer></script>
</body>
</html>`;
}
