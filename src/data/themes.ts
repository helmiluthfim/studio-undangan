import type {
  BackgroundPatternType,
  OrnamentType,
  ProjectAnimation,
  ProjectTheme,
} from '../types';

export interface ThemePreset {
  id: string;
  name: string;
  eventLabel: string;
  animationLabel: string;
  theme: ProjectTheme;
  animation: ProjectAnimation;
}

export interface FontPair {
  id: string;
  label: string;
  heading: string;
  body: string;
  styleTag: string;
}

export const THEME_PRESETS: ReadonlyArray<ThemePreset> = [
  {
    id: 'daun-senja',
    name: 'Daun Senja',
    eventLabel: 'Pernikahan',
    animationLabel: 'Lembut',
    theme: {
      id: 'daun-senja',
      colors: {
        bg: '#F6F1E9',
        surface: '#FFFFFF',
        text: '#2F3B34',
        primary: '#4F6B57',
        accent: '#B8794A',
      },
      fonts: {
        heading: 'Cormorant Garamond',
        body: 'Nunito Sans',
      },
      radius: 16,
      spacing: 'normal',
      ornament: 'leaf',
    },
    animation: {
      preset: 'lembut',
      opening: 'curtain',
      particles: { type: 'petals', density: 20 },
      speed: 1,
    },
  },
  {
    id: 'malam-emas',
    name: 'Malam Emas',
    eventLabel: 'Pernikahan',
    animationLabel: 'Mewah',
    theme: {
      id: 'malam-emas',
      colors: {
        bg: '#14181F',
        surface: '#1E242E',
        text: '#F3EEE2',
        primary: '#C9A45C',
        accent: '#EFE3C8',
      },
      fonts: {
        heading: 'Cinzel',
        body: 'Lato',
      },
      radius: 8,
      spacing: 'airy',
      ornament: 'classic',
    },
    animation: {
      preset: 'elegan',
      opening: 'gate',
      particles: { type: 'fireflies', density: 18 },
      speed: 0.9,
      idle: 'pulse',
      parallax: true,
      scrollZoom: true,
      kenBurns: true,
      interactions: true,
    },
  },
  {
    id: 'batik-sogan',
    name: 'Batik Sogan',
    eventLabel: 'Pernikahan adat',
    animationLabel: 'Mewah',
    theme: {
      id: 'batik-sogan',
      colors: {
        bg: '#F3E7D3',
        surface: '#FCF6EC',
        text: '#382515',
        primary: '#5B3A21',
        accent: '#A8672A',
      },
      fonts: {
        heading: 'Marcellus',
        body: 'Mulish',
      },
      radius: 12,
      spacing: 'normal',
      ornament: 'geometric',
    },
    animation: {
      preset: 'elegan',
      opening: 'gate',
      particles: { type: 'leaves', density: 14 },
      speed: 0.9,
      idle: 'sway',
      parallax: true,
      scrollZoom: true,
      kenBurns: true,
      interactions: true,
    },
  },
  {
    id: 'pesta-permen',
    name: 'Pesta Permen',
    eventLabel: 'Ulang tahun',
    animationLabel: 'Ceria',
    theme: {
      id: 'pesta-permen',
      colors: {
        bg: '#FFF4F7',
        surface: '#FFFFFF',
        text: '#3B2430',
        primary: '#C2255C',
        accent: '#2B8A9E',
      },
      fonts: {
        heading: 'Baloo 2',
        body: 'Nunito',
      },
      radius: 24,
      spacing: 'compact',
      ornament: 'floral',
    },
    animation: {
      preset: 'ceria',
      opening: 'circle',
      particles: { type: 'confetti', density: 26 },
      speed: 1.15,
      idle: 'sway',
      parallax: false,
      scrollZoom: false,
      kenBurns: false,
      interactions: true,
    },
  },
  {
    id: 'langit-pagi',
    name: 'Langit Pagi',
    eventLabel: 'Aqiqah, khitanan',
    animationLabel: 'Lembut',
    theme: {
      id: 'langit-pagi',
      colors: {
        bg: '#F2F8FB',
        surface: '#FFFFFF',
        text: '#1E3440',
        primary: '#2F6F8F',
        accent: '#E0A458',
      },
      fonts: {
        heading: 'Quicksand',
        body: 'Nunito Sans',
      },
      radius: 20,
      spacing: 'airy',
      ornament: 'cloud',
    },
    animation: {
      preset: 'lembut',
      opening: 'fade',
      particles: { type: 'bubbles', density: 16 },
      speed: 0.95,
    },
  },
  {
    id: 'garis-tegas',
    name: 'Garis Tegas',
    eventLabel: 'Wisuda, kantor',
    animationLabel: 'Minimalis',
    theme: {
      id: 'garis-tegas',
      colors: {
        bg: '#FFFFFF',
        surface: '#F4F6F9',
        text: '#162033',
        primary: '#1D2A44',
        accent: '#D1495B',
      },
      fonts: {
        heading: 'Archivo',
        body: 'Inter',
      },
      radius: 4,
      spacing: 'compact',
      ornament: 'minimal',
    },
    animation: {
      preset: 'tenang',
      opening: 'fade',
      particles: { type: 'none', density: 0 },
      speed: 1,
      idle: 'none',
      parallax: false,
      scrollZoom: false,
      kenBurns: false,
      interactions: false,
    },
  },
];

export const FONT_PAIRS: ReadonlyArray<FontPair> = [
  {
    id: 'cormorant-nunito-sans',
    label: 'Cormorant Garamond / Nunito Sans',
    heading: 'Cormorant Garamond',
    body: 'Nunito Sans',
    styleTag: 'Klasik lembut',
  },
  {
    id: 'cinzel-lato',
    label: 'Cinzel / Lato',
    heading: 'Cinzel',
    body: 'Lato',
    styleTag: 'Mewah tegas',
  },
  {
    id: 'marcellus-mulish',
    label: 'Marcellus / Mulish',
    heading: 'Marcellus',
    body: 'Mulish',
    styleTag: 'Adat anggun',
  },
  {
    id: 'baloo2-nunito',
    label: 'Baloo 2 / Nunito',
    heading: 'Baloo 2',
    body: 'Nunito',
    styleTag: 'Ceria bulat',
  },
  {
    id: 'quicksand-nunito-sans',
    label: 'Quicksand / Nunito Sans',
    heading: 'Quicksand',
    body: 'Nunito Sans',
    styleTag: 'Ramah sejuk',
  },
  {
    id: 'archivo-inter',
    label: 'Archivo / Inter',
    heading: 'Archivo',
    body: 'Inter',
    styleTag: 'Modern rapi',
  },
  {
    id: 'playfair-source-sans',
    label: 'Playfair Display / Source Sans 3',
    heading: 'Playfair Display',
    body: 'Source Sans 3',
    styleTag: 'Editorial elegan',
  },
  {
    id: 'lora-open-sans',
    label: 'Lora / Open Sans',
    heading: 'Lora',
    body: 'Open Sans',
    styleTag: 'Hangat natural',
  },
  {
    id: 'dm-serif-dm-sans',
    label: 'DM Serif Display / DM Sans',
    heading: 'DM Serif Display',
    body: 'DM Sans',
    styleTag: 'Kontemporer',
  },
  {
    id: 'fraunces-jakarta',
    label: 'Fraunces / Plus Jakarta Sans',
    heading: 'Fraunces',
    body: 'Plus Jakarta Sans',
    styleTag: 'Artistis halus',
  },
  {
    id: 'josefin-work-sans',
    label: 'Josefin Sans / Work Sans',
    heading: 'Josefin Sans',
    body: 'Work Sans',
    styleTag: 'Geometris ringan',
  },
  {
    id: 'merriweather-karla',
    label: 'Merriweather / Karla',
    heading: 'Merriweather',
    body: 'Karla',
    styleTag: 'Formal jelas',
  },
];

export const ORNAMENT_OPTIONS: ReadonlyArray<{ value: OrnamentType; label: string }> = [
  { value: 'leaf', label: 'Daun (botani)' },
  { value: 'classic', label: 'Klasik (emas)' },
  { value: 'geometric', label: 'Geometris (batik)' },
  { value: 'floral', label: 'Bunga & konfeti' },
  { value: 'cloud', label: 'Awan & bintang' },
  { value: 'minimal', label: 'Garis minimal' },
  { value: 'none', label: 'Tanpa ornamen' },
];

export const BACKGROUND_PATTERN_OPTIONS: ReadonlyArray<{
  value: BackgroundPatternType;
  label: string;
}> = [
  { value: 'dots', label: 'Titik halus' },
  { value: 'grid', label: 'Kisi tipis' },
  { value: 'batik', label: 'Motif kawung' },
  { value: 'waves', label: 'Ombak tenang' },
  { value: 'diagonal', label: 'Garis diagonal' },
  { value: 'none', label: 'Polos' },
];

export function getThemePreset(themeId: string): ThemePreset | undefined {
  return THEME_PRESETS.find((preset) => preset.id === themeId);
}

const GOOGLE_FONT_WEIGHTS: Record<string, string> = {
  'Cormorant Garamond': 'wght@400;500;600;700',
  'Nunito Sans': 'wght@400;500;600;700',
  Cinzel: 'wght@400;500;600;700',
  Lato: 'wght@400;700',
  Marcellus: 'wght@400',
  Mulish: 'wght@400;500;600;700',
  'Baloo 2': 'wght@500;600;700',
  Nunito: 'wght@400;600;700',
  Quicksand: 'wght@500;600;700',
  Archivo: 'wght@500;600;700',
  Inter: 'wght@400;500;600;700',
  'Playfair Display': 'wght@400;500;600;700',
  'Source Sans 3': 'wght@400;600;700',
  Lora: 'wght@400;500;600;700',
  'Open Sans': 'wght@400;600;700',
  'DM Serif Display': 'wght@400',
  'DM Sans': 'wght@400;500;600;700',
  Fraunces: 'wght@400;500;600;700',
  'Plus Jakarta Sans': 'wght@400;500;600;700',
  'Josefin Sans': 'wght@400;500;600;700',
  'Work Sans': 'wght@400;500;600;700',
  Merriweather: 'wght@400;700',
  Karla: 'wght@400;500;600;700',
};

export function buildGoogleFontsUrl(fonts: ReadonlyArray<string>): string {
  const unique = Array.from(
    new Set(
      fonts
        .map((name) => name.trim())
        .filter((name) => Object.prototype.hasOwnProperty.call(GOOGLE_FONT_WEIGHTS, name)),
    ),
  );
  if (unique.length === 0) {
    return '';
  }
  const params = unique
    .map((name) => {
      const encoded = encodeURIComponent(name).replace(/%20/g, '+');
      return `family=${encoded}:${GOOGLE_FONT_WEIGHTS[name]}`;
    })
    .join('&');
  return `https://fonts.googleapis.com/css2?${params}&display=swap`;
}
