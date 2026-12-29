export type EventType =
  | 'wedding'
  | 'birthday'
  | 'aqiqah'
  | 'khitanan'
  | 'graduation'
  | 'corporate';

export type SectionType =
  | 'cover'
  | 'hero'
  | 'profile'
  | 'events'
  | 'countdown'
  | 'location'
  | 'story'
  | 'gallery'
  | 'gift'
  | 'rsvp'
  | 'closing';

export type SpacingMode = 'compact' | 'normal' | 'airy';

export type OrnamentType =
  | 'none'
  | 'leaf'
  | 'floral'
  | 'geometric'
  | 'classic'
  | 'cloud'
  | 'minimal';

export type BackgroundPatternType =
  | 'none'
  | 'dots'
  | 'grid'
  | 'batik'
  | 'waves'
  | 'diagonal';

export type AnimationPreset =
  | 'tanpa'
  | 'tenang'
  | 'lembut'
  | 'ceria'
  | 'elegan'
  | 'sinematik';

export type OpeningType =
  | 'none'
  | 'slide-up'
  | 'curtain'
  | 'envelope'
  | 'gate'
  | 'book'
  | 'circle'
  | 'fade'
  | 'zoom';

export type ParticleType =
  | 'none'
  | 'petals'
  | 'leaves'
  | 'snow'
  | 'fireflies'
  | 'stars'
  | 'confetti'
  | 'balloons'
  | 'hearts'
  | 'sparkles'
  | 'bubbles';

export type IdleMotionType =
  | 'none'
  | 'float'
  | 'sway'
  | 'pulse'
  | 'spin-slow'
  | 'drift';

export type AnimEffectType =
  | 'none'
  | 'fade'
  | 'fade-in'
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
  | 'slide-left'
  | 'slide-right'
  | 'text-char'
  | 'text-word'
  | 'typewriter'
  | 'shimmer'
  | 'underline-draw';

export interface ProjectMeta {
  title: string;
  description: string;
  siteUrl: string;
  shareImage: string;
  language: string;
}

export interface ThemeColors {
  bg: string;
  surface: string;
  text: string;
  primary: string;
  accent: string;
}

export interface ThemeFonts {
  heading: string;
  body: string;
}

export interface ProjectTheme {
  id: string;
  colors: ThemeColors;
  fonts: ThemeFonts;
  radius: number;
  spacing: SpacingMode;
  ornament: OrnamentType;
}

export interface ParticleConfig {
  type: ParticleType;
  density: number;
}

export interface ProjectAnimation {
  preset: AnimationPreset;
  opening: OpeningType;
  particles: ParticleConfig;
  speed: number;
  idle?: IdleMotionType;
  parallax?: boolean;
  scrollZoom?: boolean;
  kenBurns?: boolean;
  interactions?: boolean;
}

export interface ProjectMusic {
  mediaId: string;
  loop: boolean;
  volume: number;
}

export interface FocalPoint {
  x: number;
  y: number;
}

export type SectionBackground =
  | {
      type: 'color';
      color: string;
      overlay?: number;
    }
  | {
      type: 'gradient';
      from: string;
      to: string;
      angle?: number;
      overlay?: number;
    }
  | {
      type: 'image';
      mediaId: string;
      overlay: number;
      focalPoint?: FocalPoint;
    }
  | {
      type: 'pattern';
      pattern: BackgroundPatternType;
      color?: string;
      overlay?: number;
    };

export interface SectionStyle {
  background?: SectionBackground;
  paddingY?: number;
  textAlign?: 'left' | 'center' | 'right';
}

export interface SectionAnimItem {
  type: AnimEffectType;
  duration: number;
  delay: number;
  stagger?: number;
  repeat?: boolean;
}

export type SectionAnimMap = Record<string, SectionAnimItem>;

export interface CoverContent {
  label: string;
  heading: string;
  guestPrefix: string;
  buttonText: string;
}

export interface HeroContent {
  eyebrow: string;
  heading: string;
  subheading: string;
  dateLabel: string;
  mediaId?: string;
  focalPoint?: FocalPoint;
}

export interface ProfileItem {
  id: string;
  role: string;
  name: string;
  description: string;
  parents?: string;
  photoMediaId?: string;
  focalPoint?: FocalPoint;
}

export interface ProfileContent {
  heading: string;
  intro: string;
  items: ProfileItem[];
}

export interface EventItem {
  name: string;
  start: string;
  end: string;
  zoneLabel: string;
  venue: string;
  address: string;
  mapsUrl: string;
}

export interface EventsContent {
  heading?: string;
  items: EventItem[];
}

export interface CountdownContent {
  heading: string;
  target: string;
  note?: string;
}

export interface LocationContent {
  heading: string;
  venue: string;
  address: string;
  mapsUrl: string;
  embedUrl?: string;
  notes?: string;
}

export interface StoryItem {
  date: string;
  title: string;
  body: string;
  mediaId?: string;
  focalPoint?: FocalPoint;
}

export interface StoryContent {
  heading: string;
  items: StoryItem[];
}

export interface GalleryItem {
  id: string;
  mediaId: string;
  caption: string;
  focalPoint?: FocalPoint;
}

export interface GalleryContent {
  heading: string;
  items: GalleryItem[];
}

export interface GiftAccount {
  bank: string;
  accountName: string;
  accountNumber: string;
}

export interface GiftContent {
  heading: string;
  description: string;
  accounts: GiftAccount[];
  qrisMediaId?: string;
  address?: string;
}

export interface RsvpWishItem {
  id: string;
  name: string;
  status: string;
  message: string;
}

export interface RsvpSectionContent {
  heading: string;
  description: string;
  buttonText: string;
  showMessageField?: boolean;
  wishes?: RsvpWishItem[];
}

export interface ClosingContent {
  heading: string;
  message: string;
  signature: string;
  mediaId?: string;
  focalPoint?: FocalPoint;
}

interface SectionBase<TType extends SectionType, TContent> {
  id: string;
  type: TType;
  visible: boolean;
  variant: string;
  content: TContent;
  style: SectionStyle;
  anim: SectionAnimMap;
}

export type CoverSection = SectionBase<'cover', CoverContent>;
export type HeroSection = SectionBase<'hero', HeroContent>;
export type ProfileSection = SectionBase<'profile', ProfileContent>;
export type EventsSection = SectionBase<'events', EventsContent>;
export type CountdownSection = SectionBase<'countdown', CountdownContent>;
export type LocationSection = SectionBase<'location', LocationContent>;
export type StorySection = SectionBase<'story', StoryContent>;
export type GallerySection = SectionBase<'gallery', GalleryContent>;
export type GiftSection = SectionBase<'gift', GiftContent>;
export type RsvpSection = SectionBase<'rsvp', RsvpSectionContent>;
export type ClosingSection = SectionBase<'closing', ClosingContent>;

export type InvitationSection =
  | CoverSection
  | HeroSection
  | ProfileSection
  | EventsSection
  | CountdownSection
  | LocationSection
  | StorySection
  | GallerySection
  | GiftSection
  | RsvpSection
  | ClosingSection;

export interface RsvpConfig {
  enabled: boolean;
  endpoint: string;
  maxGuests: number;
}

export interface GuestItem {
  id: string;
  name: string;
  phone: string;
  group: string;
}

export interface InvitationProject {
  version: 1;
  id: string;
  eventType: EventType;
  meta: ProjectMeta;
  theme: ProjectTheme;
  animation: ProjectAnimation;
  music: ProjectMusic;
  sections: InvitationSection[];
  rsvp: RsvpConfig;
  guests: GuestItem[];
}

export interface MediaRecord {
  id: string;
  projectId: string;
  mimeType: string;
  name: string;
  blob: Blob;
  createdAt: string;
}

export interface RenderOptions {
  mode: 'preview' | 'export';
  assetUrl: (mediaId: string) => string;
}

export interface RenderOutput {
  html: string;
  css: string;
  js: string;
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export type MobilePanelTab = 'sections' | 'preview' | 'properties';

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  wedding: 'Pernikahan',
  birthday: 'Ulang Tahun',
  aqiqah: 'Aqiqah',
  khitanan: 'Khitanan',
  graduation: 'Wisuda',
  corporate: 'Acara Kantor',
};

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  cover: 'Sampul',
  hero: 'Pembuka',
  profile: 'Profil',
  events: 'Rangkaian Acara',
  countdown: 'Hitung Mundur',
  location: 'Lokasi',
  story: 'Cerita',
  gallery: 'Galeri',
  gift: 'Hadiah',
  rsvp: 'Konfirmasi Kehadiran',
  closing: 'Penutup',
};
