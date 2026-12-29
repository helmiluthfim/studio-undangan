import { z } from 'zod';
import type { InvitationProject } from './project';

const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

function isSafeUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return true;
  }

  const cleaned = trimmed.replace(/[\u0000-\u001f\u007f]+/g, '');
  const lower = cleaned.toLowerCase();

  if (
    lower.startsWith('#') ||
    lower.startsWith('/') ||
    lower.startsWith('./') ||
    lower.startsWith('../')
  ) {
    return true;
  }

  try {
    const parsed = new URL(cleaned);
    return SAFE_URL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

const safeUrlSchema = z.string().refine(isSafeUrl, {
  message: 'Tautan tidak aman atau formatnya tidak valid.',
});

const colorStringSchema = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, {
    message: 'Warna harus berformat hex (contoh: #4F6B57).',
  });

const eventTypeSchema = z.enum([
  'wedding',
  'birthday',
  'aqiqah',
  'khitanan',
  'graduation',
  'corporate',
]);

const spacingModeSchema = z.enum(['compact', 'normal', 'airy']);

const ornamentTypeSchema = z.enum([
  'none',
  'leaf',
  'floral',
  'geometric',
  'classic',
  'cloud',
  'minimal',
]);

const backgroundPatternTypeSchema = z.enum([
  'none',
  'dots',
  'grid',
  'batik',
  'waves',
  'diagonal',
]);

const animationPresetSchema = z.enum([
  'tanpa',
  'tenang',
  'lembut',
  'ceria',
  'elegan',
  'sinematik',
]);

const openingTypeSchema = z.enum([
  'none',
  'slide-up',
  'curtain',
  'envelope',
  'gate',
  'book',
  'circle',
  'fade',
  'zoom',
]);

const particleTypeSchema = z.enum([
  'none',
  'petals',
  'leaves',
  'snow',
  'fireflies',
  'stars',
  'confetti',
  'balloons',
  'hearts',
  'sparkles',
  'bubbles',
]);

const idleMotionTypeSchema = z.enum([
  'none',
  'float',
  'sway',
  'pulse',
  'spin-slow',
  'drift',
]);

const animEffectTypeSchema = z.enum([
  'none',
  'fade',
  'fade-in',
  'fade-up',
  'fade-down',
  'fade-left',
  'fade-right',
  'zoom-in',
  'zoom-out',
  'flip-x',
  'flip-y',
  'rotate-in',
  'blur-in',
  'bounce-in',
  'slide-reveal',
  'slide-left',
  'slide-right',
  'text-char',
  'text-word',
  'typewriter',
  'shimmer',
  'underline-draw',
]);

const focalPointSchema = z.object({
  x: z.number().finite().min(0).max(100),
  y: z.number().finite().min(0).max(100),
});

const sectionBackgroundSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('color'),
    color: colorStringSchema,
    overlay: z.number().finite().min(0).max(0.8).optional(),
  }),
  z.object({
    type: z.literal('gradient'),
    from: colorStringSchema,
    to: colorStringSchema,
    angle: z.number().finite().min(0).max(360).optional(),
    overlay: z.number().finite().min(0).max(0.8).optional(),
  }),
  z.object({
    type: z.literal('image'),
    mediaId: z.string(),
    overlay: z.number().finite().min(0).max(1),
    focalPoint: focalPointSchema.optional(),
  }),
  z.object({
    type: z.literal('pattern'),
    pattern: backgroundPatternTypeSchema,
    color: colorStringSchema.optional(),
    overlay: z.number().finite().min(0).max(0.8).optional(),
  }),
]);

const sectionStyleSchema = z.object({
  background: sectionBackgroundSchema.optional(),
  paddingY: z.number().finite().min(0).max(240).optional(),
  textAlign: z.enum(['left', 'center', 'right']).optional(),
});

const sectionAnimItemSchema = z.object({
  type: animEffectTypeSchema,
  duration: z.number().finite().min(0).max(5000),
  delay: z.number().finite().min(0).max(5000),
  stagger: z.number().finite().min(0).max(2000).optional(),
  repeat: z.boolean().optional(),
});

const sectionAnimMapSchema = z.record(z.string(), sectionAnimItemSchema);

const sectionBaseFields = {
  id: z.string().min(1),
  visible: z.boolean(),
  variant: z.string(),
  style: sectionStyleSchema,
  anim: sectionAnimMapSchema,
};

const coverSectionSchema = z.object({
  ...sectionBaseFields,
  type: z.literal('cover'),
  content: z.object({
    label: z.string(),
    heading: z.string(),
    guestPrefix: z.string(),
    buttonText: z.string(),
  }),
});

const heroSectionSchema = z.object({
  ...sectionBaseFields,
  type: z.literal('hero'),
  content: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    subheading: z.string(),
    dateLabel: z.string(),
    mediaId: z.string().optional(),
    focalPoint: focalPointSchema.optional(),
  }),
});

const profileSectionSchema = z.object({
  ...sectionBaseFields,
  type: z.literal('profile'),
  content: z.object({
    heading: z.string(),
    intro: z.string(),
    items: z.array(
      z.object({
        id: z.string().min(1),
        role: z.string(),
        name: z.string(),
        description: z.string(),
        parents: z.string().optional(),
        photoMediaId: z.string().optional(),
        focalPoint: focalPointSchema.optional(),
      }),
    ),
  }),
});

const eventsSectionSchema = z.object({
  ...sectionBaseFields,
  type: z.literal('events'),
  content: z.object({
    heading: z.string().optional(),
    items: z.array(
      z.object({
        name: z.string(),
        start: z.string(),
        end: z.string(),
        zoneLabel: z.string(),
        venue: z.string(),
        address: z.string(),
        mapsUrl: safeUrlSchema,
      }),
    ),
  }),
});

const countdownSectionSchema = z.object({
  ...sectionBaseFields,
  type: z.literal('countdown'),
  content: z.object({
    heading: z.string(),
    target: z.string(),
    note: z.string().optional(),
  }),
});

const locationSectionSchema = z.object({
  ...sectionBaseFields,
  type: z.literal('location'),
  content: z.object({
    heading: z.string(),
    venue: z.string(),
    address: z.string(),
    mapsUrl: safeUrlSchema,
    embedUrl: safeUrlSchema.optional(),
    notes: z.string().optional(),
  }),
});

const storySectionSchema = z.object({
  ...sectionBaseFields,
  type: z.literal('story'),
  content: z.object({
    heading: z.string(),
    items: z.array(
      z.object({
        date: z.string(),
        title: z.string(),
        body: z.string(),
        mediaId: z.string().optional(),
        focalPoint: focalPointSchema.optional(),
      }),
    ),
  }),
});

const gallerySectionSchema = z.object({
  ...sectionBaseFields,
  type: z.literal('gallery'),
  content: z.object({
    heading: z.string(),
    items: z.array(
      z.object({
        id: z.string().min(1),
        mediaId: z.string(),
        caption: z.string(),
        focalPoint: focalPointSchema.optional(),
      }),
    ),
  }),
});

const giftSectionSchema = z.object({
  ...sectionBaseFields,
  type: z.literal('gift'),
  content: z.object({
    heading: z.string(),
    description: z.string(),
    accounts: z.array(
      z.object({
        bank: z.string(),
        accountName: z.string(),
        accountNumber: z.string(),
      }),
    ),
    qrisMediaId: z.string().optional(),
    address: z.string().optional(),
  }),
});

const rsvpSectionSchema = z.object({
  ...sectionBaseFields,
  type: z.literal('rsvp'),
  content: z.object({
    heading: z.string(),
    description: z.string(),
    buttonText: z.string(),
    showMessageField: z.boolean().optional(),
    wishes: z
      .array(
        z.object({
          id: z.string().min(1),
          name: z.string(),
          status: z.string(),
          message: z.string(),
        }),
      )
      .optional(),
  }),
});

const closingSectionSchema = z.object({
  ...sectionBaseFields,
  type: z.literal('closing'),
  content: z.object({
    heading: z.string(),
    message: z.string(),
    signature: z.string(),
    mediaId: z.string().optional(),
    focalPoint: focalPointSchema.optional(),
  }),
});

export const invitationSectionSchema = z.discriminatedUnion('type', [
  coverSectionSchema,
  heroSectionSchema,
  profileSectionSchema,
  eventsSectionSchema,
  countdownSectionSchema,
  locationSectionSchema,
  storySectionSchema,
  gallerySectionSchema,
  giftSectionSchema,
  rsvpSectionSchema,
  closingSectionSchema,
]);

export const invitationProjectSchema = z.object({
  version: z.literal(1),
  id: z.string().min(1),
  eventType: eventTypeSchema,
  meta: z.object({
    title: z.string().min(1),
    description: z.string(),
    siteUrl: safeUrlSchema,
    shareImage: z.string(),
    language: z.string().min(2),
  }),
  theme: z.object({
    id: z.string().min(1),
    colors: z.object({
      bg: colorStringSchema,
      surface: colorStringSchema,
      text: colorStringSchema,
      primary: colorStringSchema,
      accent: colorStringSchema,
    }),
    fonts: z.object({
      heading: z.string().min(1),
      body: z.string().min(1),
    }),
    radius: z.number().finite().min(0).max(48),
    spacing: spacingModeSchema,
    ornament: ornamentTypeSchema,
  }),
  animation: z.object({
    preset: animationPresetSchema,
    opening: openingTypeSchema,
    particles: z.object({
      type: particleTypeSchema,
      density: z.number().finite().min(0).max(100),
    }),
    speed: z.number().finite().min(0.25).max(3),
    idle: idleMotionTypeSchema.optional(),
    parallax: z.boolean().optional(),
    scrollZoom: z.boolean().optional(),
    kenBurns: z.boolean().optional(),
    interactions: z.boolean().optional(),
  }),
  music: z.object({
    mediaId: z.string(),
    loop: z.boolean(),
    volume: z.number().finite().min(0).max(1),
  }),
  sections: z.array(invitationSectionSchema),
  rsvp: z.object({
    enabled: z.boolean(),
    endpoint: safeUrlSchema,
    maxGuests: z.number().int().min(1).max(50),
  }),
  guests: z.array(
    z.object({
      id: z.string().min(1),
      name: z.string(),
      phone: z.string(),
      group: z.string(),
    }),
  ),
});

export type ImportParseResult =
  | { ok: true; project: InvitationProject }
  | { ok: false; error: string };

export function parseProjectJson(rawJson: string): ImportParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      error: 'Berkas bukan JSON yang valid. Periksa kembali isi berkasnya.',
    };
  }

  const result = invitationProjectSchema.safeParse(parsed);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const pathText = firstIssue?.path.join('.') || 'root';
    return {
      ok: false,
      error: `Format proyek tidak sesuai pada "${pathText}": ${firstIssue?.message ?? 'data tidak valid'}.`,
    };
  }

  return { ok: true, project: result.data };
}
