import { Check, RotateCcw } from 'lucide-react';
import { THEME_PRESETS, type ThemePreset } from '../data';
import { EVENT_TYPE_LABELS, type InvitationProject } from '../types';
import { MiniCornerOrnament, MiniDividerOrnament } from './OrnamentPreview';

interface ThemeGalleryProps {
  project: InvitationProject;
  onSelectPreset: (preset: ThemePreset) => void;
  onResetToThemeDefault: () => void;
}

export function ThemeGallery({
  project,
  onSelectPreset,
  onResetToThemeDefault,
}: ThemeGalleryProps) {
  const coverSection = project.sections.find((s) => s.type === 'cover');
  const heroSection = project.sections.find((s) => s.type === 'hero');

  const sampleTitle =
    (coverSection?.type === 'cover' && coverSection.content.heading.trim()) ||
    (heroSection?.type === 'hero' && heroSection.content.heading.trim()) ||
    project.meta.title;

  const sampleEyebrow =
    (coverSection?.type === 'cover' && coverSection.content.label.trim()) ||
    EVENT_TYPE_LABELS[project.eventType];

  const sampleButton =
    (coverSection?.type === 'cover' && coverSection.content.buttonText.trim()) ||
    'Buka Undangan';

  return (
    <section>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-zinc-700">Galeri tema</h3>
        <button
          type="button"
          onClick={onResetToThemeDefault}
          className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 whitespace-nowrap"
          title="Kembalikan warna, font, sudut, jarak, ornamen, dan animasi ke bawaan tema aktif"
        >
          <RotateCcw className="h-3 w-3 shrink-0" />
          <span>Kembalikan ke bawaan tema</span>
        </button>
      </div>

      <p className="mb-3 text-[11px] leading-relaxed text-zinc-500">
        Pratinjau mini memakai isi undangan Anda. Mengganti tema tidak mengubah teks atau foto.
      </p>

      <div className="grid grid-cols-2 gap-2.5">
        {THEME_PRESETS.map((preset) => {
          const isActive = project.theme.id === preset.id;
          const { colors, fonts, radius, ornament } = preset.theme;

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              aria-pressed={isActive}
              className={`group flex flex-col overflow-hidden rounded-lg border text-left transition-all ${
                isActive
                  ? 'border-zinc-900 ring-1 ring-zinc-900'
                  : 'border-zinc-200 hover:border-zinc-400'
              }`}
            >
              {/* Pratinjau mini memakai data milik pengguna */}
              <div
                className="relative flex h-[112px] w-full flex-col items-center justify-center overflow-hidden p-2"
                style={{
                  backgroundColor: colors.bg,
                  color: colors.text,
                  fontFamily: `"${fonts.body}", sans-serif`,
                }}
              >
                <div
                  className="relative flex h-full w-full flex-col items-center justify-center px-2 py-1.5 text-center"
                  style={{
                    backgroundColor: colors.surface,
                    borderRadius: `${Math.min(radius, 12)}px`,
                    border: `1px solid color-mix(in srgb, ${colors.text} 14%, transparent)`,
                  }}
                >
                  <MiniCornerOrnament
                    ornament={ornament}
                    className="pointer-events-none absolute top-1 left-1 h-4 w-4 opacity-75"
                  />
                  <span
                    className="pointer-events-none absolute top-1 right-1 h-4 w-4 opacity-75"
                    style={{ color: colors.accent, transform: 'scaleX(-1)' }}
                  >
                    <MiniCornerOrnament ornament={ornament} className="h-4 w-4" />
                  </span>

                  <span
                    className="mb-0.5 h-2.5 w-12"
                    style={{ color: colors.accent }}
                  >
                    <MiniDividerOrnament ornament={ornament} className="h-2.5 w-12" />
                  </span>

                  <span
                    className="line-clamp-1 text-[7px] font-semibold tracking-[0.12em] uppercase"
                    style={{ color: colors.accent }}
                  >
                    {sampleEyebrow}
                  </span>

                  <span
                    className="mt-0.5 line-clamp-2 text-[11px] leading-tight font-semibold"
                    style={{
                      fontFamily: `"${fonts.heading}", Georgia, serif`,
                      color: colors.text,
                    }}
                  >
                    {sampleTitle}
                  </span>

                  <span
                    className="mt-1.5 line-clamp-1 px-2 py-0.5 text-[7px] font-semibold"
                    style={{
                      backgroundColor: colors.primary,
                      color: colors.surface,
                      borderRadius: `${Math.max(2, Math.min(radius * 0.5, 8))}px`,
                    }}
                  >
                    {sampleButton}
                  </span>
                </div>

                {isActive ? (
                  <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-zinc-900 text-white shadow">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                ) : null}
              </div>

              <div className="border-t border-zinc-100 bg-white px-2.5 py-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate text-xs font-semibold text-zinc-900">
                    {preset.name}
                  </span>
                  <span className="flex shrink-0 items-center gap-0.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/10"
                      style={{ backgroundColor: colors.bg }}
                    />
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/10"
                      style={{ backgroundColor: colors.primary }}
                    />
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/10"
                      style={{ backgroundColor: colors.accent }}
                    />
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                  {preset.eventLabel} · {preset.animationLabel}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
