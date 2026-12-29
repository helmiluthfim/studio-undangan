import type {
  AnimationPreset,
  AnimEffectType,
  IdleMotionType,
  OpeningType,
  ParticleType,
  ProjectAnimation,
  SectionAnimItem,
  SectionType,
} from '../types';

export interface AnimationPresetConfig {
  id: AnimationPreset;
  name: string;
  durationMs: number;
  characterLabel: string;
  openingLabel: string;
  particleLabel: string;
  animation: ProjectAnimation;
  elements: {
    heading: SectionAnimItem;
    body: SectionAnimItem;
    items: SectionAnimItem;
    media: SectionAnimItem;
  };
}

export const ANIMATION_PRESETS: ReadonlyArray<AnimationPresetConfig> = [
  {
    id: 'lembut',
    name: 'Lembut',
    durationMs: 900,
    characterLabel: 'fade-up dan blur-in',
    openingLabel: 'Tirai',
    particleLabel: 'Kelopak bunga',
    animation: {
      preset: 'lembut',
      opening: 'curtain',
      particles: { type: 'petals', density: 20 },
      speed: 1,
      idle: 'float',
      parallax: false,
      scrollZoom: true,
      kenBurns: false,
      interactions: true,
    },
    elements: {
      heading: { type: 'fade-up', duration: 900, delay: 0, repeat: false },
      body: { type: 'blur-in', duration: 900, delay: 120, repeat: false },
      items: { type: 'fade-up', duration: 850, delay: 80, stagger: 120, repeat: false },
      media: { type: 'zoom-in', duration: 950, delay: 150, repeat: false },
    },
  },
  {
    id: 'elegan',
    name: 'Mewah',
    durationMs: 1200,
    characterLabel: 'Kilau teks, garis tergambar',
    openingLabel: 'Gerbang',
    particleLabel: 'Kunang-kunang',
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
    elements: {
      heading: { type: 'shimmer', duration: 1200, delay: 0, repeat: false },
      body: { type: 'underline-draw', duration: 1200, delay: 140, repeat: false },
      items: { type: 'fade-up', duration: 1100, delay: 100, stagger: 140, repeat: false },
      media: { type: 'slide-reveal', duration: 1200, delay: 160, repeat: false },
    },
  },
  {
    id: 'ceria',
    name: 'Ceria',
    durationMs: 600,
    characterLabel: 'bounce-in, rotate-in',
    openingLabel: 'Lingkaran membesar',
    particleLabel: 'Konfeti',
    animation: {
      preset: 'ceria',
      opening: 'circle',
      particles: { type: 'confetti', density: 28 },
      speed: 1.15,
      idle: 'sway',
      parallax: false,
      scrollZoom: false,
      kenBurns: false,
      interactions: true,
    },
    elements: {
      heading: { type: 'bounce-in', duration: 600, delay: 0, repeat: false },
      body: { type: 'text-word', duration: 600, delay: 80, repeat: false },
      items: { type: 'rotate-in', duration: 600, delay: 60, stagger: 90, repeat: false },
      media: { type: 'zoom-in', duration: 650, delay: 100, repeat: false },
    },
  },
  {
    id: 'tenang',
    name: 'Minimalis',
    durationMs: 500,
    characterLabel: 'fade saja',
    openingLabel: 'Pudar',
    particleLabel: 'Tidak ada',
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
    elements: {
      heading: { type: 'fade', duration: 500, delay: 0, repeat: false },
      body: { type: 'fade', duration: 500, delay: 60, repeat: false },
      items: { type: 'fade', duration: 500, delay: 40, stagger: 60, repeat: false },
      media: { type: 'fade', duration: 550, delay: 80, repeat: false },
    },
  },
  {
    id: 'sinematik',
    name: 'Sinematik',
    durationMs: 1400,
    characterLabel: 'zoom-out, paralaks',
    openingLabel: 'Geser ke atas',
    particleLabel: 'Bintang',
    animation: {
      preset: 'sinematik',
      opening: 'slide-up',
      particles: { type: 'stars', density: 22 },
      speed: 0.85,
      idle: 'drift',
      parallax: true,
      scrollZoom: true,
      kenBurns: true,
      interactions: true,
    },
    elements: {
      heading: { type: 'text-char', duration: 1400, delay: 0, repeat: false },
      body: { type: 'blur-in', duration: 1200, delay: 200, repeat: false },
      items: { type: 'zoom-out', duration: 1300, delay: 120, stagger: 160, repeat: false },
      media: { type: 'zoom-out', duration: 1400, delay: 150, repeat: false },
    },
  },
];

export const OPENING_OPTIONS: ReadonlyArray<{ value: OpeningType; label: string }> = [
  { value: 'slide-up', label: 'Geser ke atas' },
  { value: 'curtain', label: 'Tirai' },
  { value: 'envelope', label: 'Amplop terbuka' },
  { value: 'gate', label: 'Gerbang' },
  { value: 'book', label: 'Buku' },
  { value: 'circle', label: 'Lingkaran membesar' },
  { value: 'fade', label: 'Pudar' },
  { value: 'none', label: 'Langsung tampil' },
];

export const PARTICLE_OPTIONS: ReadonlyArray<{ value: ParticleType; label: string }> = [
  { value: 'none', label: 'Tidak ada' },
  { value: 'petals', label: 'Kelopak bunga' },
  { value: 'leaves', label: 'Daun' },
  { value: 'snow', label: 'Salju' },
  { value: 'fireflies', label: 'Kunang-kunang' },
  { value: 'stars', label: 'Bintang' },
  { value: 'confetti', label: 'Konfeti' },
  { value: 'balloons', label: 'Balon' },
  { value: 'hearts', label: 'Hati' },
];

export const IDLE_MOTION_OPTIONS: ReadonlyArray<{
  value: IdleMotionType;
  label: string;
}> = [
  { value: 'none', label: 'Tidak ada' },
  { value: 'float', label: 'Melayang' },
  { value: 'sway', label: 'Berayun' },
  { value: 'pulse', label: 'Berdenyut' },
  { value: 'spin-slow', label: 'Berputar pelan' },
  { value: 'drift', label: 'Awan bergeser' },
];

export const SCROLL_ANIM_OPTIONS: ReadonlyArray<{
  value: AnimEffectType;
  label: string;
}> = [
  { value: 'none', label: 'Tanpa animasi' },
  { value: 'fade', label: 'Fade (muncul)' },
  { value: 'fade-up', label: 'Fade naik' },
  { value: 'fade-down', label: 'Fade turun' },
  { value: 'fade-left', label: 'Fade dari kanan' },
  { value: 'fade-right', label: 'Fade dari kiri' },
  { value: 'zoom-in', label: 'Zoom in (membesar)' },
  { value: 'zoom-out', label: 'Zoom out (mengecil)' },
  { value: 'flip-x', label: 'Flip X (balik mendatar)' },
  { value: 'flip-y', label: 'Flip Y (balik tegak)' },
  { value: 'rotate-in', label: 'Rotate in (putar masuk)' },
  { value: 'blur-in', label: 'Blur in (fokus halus)' },
  { value: 'bounce-in', label: 'Bounce in (memantul)' },
  { value: 'slide-reveal', label: 'Slide reveal (tersingkap)' },
];

export const TEXT_ANIM_OPTIONS: ReadonlyArray<{
  value: AnimEffectType;
  label: string;
}> = [
  { value: 'text-char', label: 'Per huruf' },
  { value: 'text-word', label: 'Per kata' },
  { value: 'typewriter', label: 'Mesin ketik' },
  { value: 'shimmer', label: 'Sapuan kilau emas' },
  { value: 'underline-draw', label: 'Garis bawah tergambar' },
];

export interface SectionElementMeta {
  key: string;
  label: string;
  isList?: boolean;
  isText?: boolean;
  presetSlot: 'heading' | 'body' | 'items' | 'media';
}

export const SECTION_ANIM_ELEMENTS: Record<SectionType, ReadonlyArray<SectionElementMeta>> = {
  cover: [
    { key: 'heading', label: 'Judul sampul', isText: true, presetSlot: 'heading' },
  ],
  hero: [
    { key: 'heading', label: 'Judul utama', isText: true, presetSlot: 'heading' },
    { key: 'subheading', label: 'Subjudul & label', isText: true, presetSlot: 'body' },
    { key: 'media', label: 'Foto pembuka', presetSlot: 'media' },
  ],
  profile: [
    { key: 'heading', label: 'Judul & pengantar', isText: true, presetSlot: 'heading' },
    { key: 'items', label: 'Kartu profil', isList: true, presetSlot: 'items' },
  ],
  events: [
    { key: 'heading', label: 'Judul acara', isText: true, presetSlot: 'heading' },
    { key: 'items', label: 'Kartu jadwal', isList: true, presetSlot: 'items' },
  ],
  countdown: [
    { key: 'heading', label: 'Judul & kotak angka', isText: true, presetSlot: 'heading' },
  ],
  location: [
    { key: 'heading', label: 'Kartu lokasi', isText: true, presetSlot: 'heading' },
  ],
  story: [
    { key: 'heading', label: 'Judul cerita', isText: true, presetSlot: 'heading' },
    { key: 'items', label: 'Kartu garis waktu', isList: true, presetSlot: 'items' },
  ],
  gallery: [
    { key: 'heading', label: 'Judul galeri', isText: true, presetSlot: 'heading' },
    { key: 'items', label: 'Foto galeri', isList: true, presetSlot: 'items' },
  ],
  gift: [
    { key: 'heading', label: 'Judul & kartu kado', isText: true, presetSlot: 'heading' },
  ],
  rsvp: [
    { key: 'heading', label: 'Formulir & ucapan', isText: true, presetSlot: 'heading' },
  ],
  closing: [
    { key: 'heading', label: 'Judul & tanda tangan', isText: true, presetSlot: 'heading' },
    { key: 'message', label: 'Pesan penutup', isText: true, presetSlot: 'body' },
  ],
};
