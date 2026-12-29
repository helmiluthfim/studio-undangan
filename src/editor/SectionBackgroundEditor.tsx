import { BACKGROUND_PATTERN_OPTIONS } from '../data';
import {
  SECTION_TYPE_LABELS,
  type BackgroundPatternType,
  type InvitationSection,
  type SectionBackground,
  type ThemeColors,
} from '../types';
import { MediaUploader } from './MediaUploader';

interface SectionBackgroundEditorProps {
  section: InvitationSection;
  themeColors: ThemeColors;
  mediaUrls: Record<string, string>;
  onUpdateSection: (
    sectionId: string,
    updater: (section: InvitationSection) => InvitationSection,
    coalesceKey?: string,
  ) => void;
  onUploadMedia: (
    file: File,
  ) => Promise<{ ok: true; mediaId: string } | { ok: false; error: string }>;
}

type BgMode = 'default' | 'color' | 'gradient' | 'image' | 'pattern';

const BG_MODES: ReadonlyArray<{ value: BgMode; label: string }> = [
  { value: 'default', label: 'Bawaan' },
  { value: 'color', label: 'Warna' },
  { value: 'gradient', label: 'Gradien' },
  { value: 'image', label: 'Foto' },
  { value: 'pattern', label: 'Pola' },
];

export function SectionBackgroundEditor({
  section,
  themeColors,
  mediaUrls,
  onUpdateSection,
  onUploadMedia,
}: SectionBackgroundEditorProps) {
  const bg = section.style.background;
  const currentMode: BgMode = bg ? bg.type : 'default';

  const setBackground = (
    nextBg: SectionBackground | undefined,
    coalesceKey?: string,
  ) => {
    onUpdateSection(
      section.id,
      (prev) => ({
        ...prev,
        style: {
          ...prev.style,
          background: nextBg,
        },
      }),
      coalesceKey,
    );
  };

  const handleModeChange = (mode: BgMode) => {
    if (mode === 'default') {
      setBackground(undefined);
    } else if (mode === 'color') {
      setBackground({
        type: 'color',
        color: bg?.type === 'color' ? bg.color : themeColors.bg,
        overlay: bg?.overlay ?? 0,
      });
    } else if (mode === 'gradient') {
      setBackground({
        type: 'gradient',
        from: bg?.type === 'gradient' ? bg.from : themeColors.primary,
        to: bg?.type === 'gradient' ? bg.to : themeColors.text,
        angle: bg?.type === 'gradient' ? (bg.angle ?? 160) : 160,
        overlay: bg?.overlay ?? 0,
      });
    } else if (mode === 'image') {
      setBackground({
        type: 'image',
        mediaId: bg?.type === 'image' ? bg.mediaId : '',
        overlay: bg?.type === 'image' ? Math.min(0.8, bg.overlay) : 0.4,
        focalPoint: bg?.type === 'image' ? bg.focalPoint : { x: 50, y: 50 },
      });
    } else {
      setBackground({
        type: 'pattern',
        pattern: bg?.type === 'pattern' ? bg.pattern : 'batik',
        color: bg?.type === 'pattern' ? bg.color : themeColors.bg,
        overlay: bg?.overlay ?? 0,
      });
    }
  };

  const overlayValue = Math.max(0, Math.min(0.8, bg?.overlay ?? 0));

  return (
    <section className="border-t border-zinc-200 pt-5">
      <div className="mb-2.5 flex items-baseline justify-between gap-2">
        <h3 className="text-xs font-semibold text-zinc-700">Latar bagian</h3>
        <span className="text-[11px] text-zinc-400">
          {SECTION_TYPE_LABELS[section.type]}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1 rounded-md bg-zinc-100 p-0.5">
        {BG_MODES.map((mode) => (
          <button
            key={mode.value}
            type="button"
            onClick={() => handleModeChange(mode.value)}
            aria-pressed={currentMode === mode.value}
            className={`rounded py-1.5 text-[11px] font-medium transition-colors ${
              currentMode === mode.value
                ? 'bg-white text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {bg?.type === 'color' ? (
        <div className="mt-3 space-y-3">
          <label className="flex items-center justify-between gap-3 text-xs text-zinc-700">
            <span>Warna latar</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-zinc-500">
                {bg.color.toUpperCase()}
              </span>
              <input
                type="color"
                value={bg.color}
                onChange={(e) =>
                  setBackground(
                    { ...bg, color: e.target.value.toUpperCase() },
                    `sec-bg-color:${section.id}`,
                  )
                }
                className="h-6 w-7 cursor-pointer rounded border border-zinc-200 bg-transparent p-0"
              />
            </span>
          </label>
        </div>
      ) : null}

      {bg?.type === 'gradient' ? (
        <div className="mt-3 space-y-3">
          <label className="flex items-center justify-between gap-3 text-xs text-zinc-700">
            <span>Warna awal</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-zinc-500">
                {bg.from.toUpperCase()}
              </span>
              <input
                type="color"
                value={bg.from}
                onChange={(e) =>
                  setBackground(
                    { ...bg, from: e.target.value.toUpperCase() },
                    `sec-bg-from:${section.id}`,
                  )
                }
                className="h-6 w-7 cursor-pointer rounded border border-zinc-200 bg-transparent p-0"
              />
            </span>
          </label>
          <label className="flex items-center justify-between gap-3 text-xs text-zinc-700">
            <span>Warna akhir</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-zinc-500">
                {bg.to.toUpperCase()}
              </span>
              <input
                type="color"
                value={bg.to}
                onChange={(e) =>
                  setBackground(
                    { ...bg, to: e.target.value.toUpperCase() },
                    `sec-bg-to:${section.id}`,
                  )
                }
                className="h-6 w-7 cursor-pointer rounded border border-zinc-200 bg-transparent p-0"
              />
            </span>
          </label>
          <label className="block">
            <div className="flex items-center justify-between text-xs text-zinc-600">
              <span>Sudut gradien</span>
              <span className="tabular-nums">{bg.angle ?? 160}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={5}
              value={bg.angle ?? 160}
              onChange={(e) =>
                setBackground(
                  { ...bg, angle: Number(e.target.value) },
                  `sec-bg-angle:${section.id}`,
                )
              }
              className="mt-1 w-full accent-zinc-900"
            />
          </label>
        </div>
      ) : null}

      {bg?.type === 'image' ? (
        <div className="mt-3 space-y-3">
          <MediaUploader
            label="Foto latar"
            mediaUrl={bg.mediaId ? (mediaUrls[bg.mediaId] ?? '') : ''}
            focalPoint={bg.focalPoint}
            onUpload={async (file) => {
              const res = await onUploadMedia(file);
              if (res.ok) {
                setBackground({ ...bg, mediaId: res.mediaId });
              }
              return res;
            }}
            onRemove={() => setBackground({ ...bg, mediaId: '' })}
            onChangeFocalPoint={(focalPoint) =>
              setBackground({ ...bg, focalPoint }, `sec-bg-focal:${section.id}`)
            }
          />
        </div>
      ) : null}

      {bg?.type === 'pattern' ? (
        <div className="mt-3 space-y-3">
          <label className="block">
            <span className="text-xs text-zinc-600">Jenis pola</span>
            <select
              value={bg.pattern}
              onChange={(e) =>
                setBackground({
                  ...bg,
                  pattern: e.target.value as BackgroundPatternType,
                })
              }
              className="mt-1 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
            >
              {BACKGROUND_PATTERN_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center justify-between gap-3 text-xs text-zinc-700">
            <span>Warna dasar</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-zinc-500">
                {(bg.color ?? themeColors.bg).toUpperCase()}
              </span>
              <input
                type="color"
                value={bg.color ?? themeColors.bg}
                onChange={(e) =>
                  setBackground(
                    { ...bg, color: e.target.value.toUpperCase() },
                    `sec-bg-patcol:${section.id}`,
                  )
                }
                className="h-6 w-7 cursor-pointer rounded border border-zinc-200 bg-transparent p-0"
              />
            </span>
          </label>
        </div>
      ) : null}

      {bg ? (
        <label className="mt-3 block">
          <div className="flex items-center justify-between text-xs text-zinc-600">
            <span>Lapisan penggelap</span>
            <span className="tabular-nums">
              {overlayValue.toFixed(2).replace('.', ',')}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={0.8}
            step={0.05}
            value={overlayValue}
            onChange={(e) =>
              setBackground(
                { ...bg, overlay: Number(e.target.value) },
                `sec-bg-overlay:${section.id}`,
              )
            }
            className="mt-1 w-full accent-zinc-900"
          />
          <div className="mt-0.5 flex justify-between text-[10px] text-zinc-400">
            <span>0</span>
            <span>0,4</span>
            <span>0,8</span>
          </div>
        </label>
      ) : null}
    </section>
  );
}
