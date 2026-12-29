import { AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  buildGoogleFontsUrl,
  FONT_PAIRS,
  getThemePreset,
  ORNAMENT_OPTIONS,
  THEME_PRESETS,
  type AnimationPresetConfig,
  type ThemePreset,
} from '../data';
import {
  SECTION_TYPE_LABELS,
  type InvitationProject,
  type InvitationSection,
  type OrnamentType,
  type ProjectAnimation,
  type ProjectMeta,
  type ProjectMusic,
  type ProjectTheme,
  type SpacingMode,
  type ThemeColors,
} from '../types';
import { AnimationPanel } from './AnimationPanel';
import { getContrastRatio, suggestPassingColor } from './contrast';
import { MusicEditor } from './MusicEditor';
import { SectionBackgroundEditor } from './SectionBackgroundEditor';
import { SectionContentForm } from './SectionContentForm';
import { ThemeGallery } from './ThemeGallery';

interface RightPanelProps {
  project: InvitationProject;
  mediaUrls: Record<string, string>;
  selectedSection: InvitationSection | null;
  onUpdateMeta: (patch: Partial<ProjectMeta>, coalesceKey?: string) => void;
  onUpdateSection: (
    sectionId: string,
    updater: (section: InvitationSection) => InvitationSection,
    coalesceKey?: string,
  ) => void;
  onSetTheme: (patch: Partial<ProjectTheme>, coalesceKey?: string) => void;
  onApplyThemePreset: (preset: ThemePreset) => void;
  onSetAnimation: (patch: Partial<ProjectAnimation>) => void;
  onApplyAnimationPreset: (preset: AnimationPresetConfig) => void;
  onTestElement: (sectionId: string, elementKey: string) => void;
  onUploadMedia: (
    file: File,
  ) => Promise<{ ok: true; mediaId: string } | { ok: false; error: string }>;
  onUploadMusic: (
    file: File,
  ) => Promise<{ ok: true; mediaId: string } | { ok: false; error: string }>;
  onUpdateMusic: (patch: Partial<ProjectMusic>) => void;
  onRemoveMusic: () => void;
}

type RightTab = 'content' | 'style' | 'animation';

const COLOR_FIELDS: ReadonlyArray<{ key: keyof ThemeColors; label: string }> = [
  { key: 'bg', label: 'Latar' },
  { key: 'surface', label: 'Permukaan' },
  { key: 'text', label: 'Teks' },
  { key: 'primary', label: 'Utama' },
  { key: 'accent', label: 'Aksen' },
];

interface ContrastIssue {
  id: string;
  label: string;
  fgKey: keyof ThemeColors;
  bgColor: string;
  ratio: number;
  suggestion: string;
}

function formatRatio(ratio: number): string {
  return `${ratio.toFixed(1).replace('.', ',')}:1`;
}

export function RightPanel({
  project,
  mediaUrls,
  selectedSection,
  onUpdateMeta,
  onUpdateSection,
  onSetTheme,
  onApplyThemePreset,
  onSetAnimation,
  onApplyAnimationPreset,
  onTestElement,
  onUploadMedia,
  onUploadMusic,
  onUpdateMusic,
  onRemoveMusic,
}: RightPanelProps) {
  const [activeTab, setActiveTab] = useState<RightTab>('content');

  // Muat font ke-6 tema & pasangan aktif agar galeri tema tampil dengan tipografi asli
  useEffect(() => {
    const fontsToLoad = [
      ...THEME_PRESETS.flatMap((t) => [t.theme.fonts.heading, t.theme.fonts.body]),
      project.theme.fonts.heading,
      project.theme.fonts.body,
    ];
    const href = buildGoogleFontsUrl(fontsToLoad);
    if (!href) {
      return;
    }
    const linkId = 'studio-undangan-theme-fonts';
    let link = document.getElementById(linkId) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    if (link.href !== href) {
      link.href = href;
    }
  }, [project.theme.fonts.heading, project.theme.fonts.body]);

  const { colors, fonts } = project.theme;

  const contrastIssues: ContrastIssue[] = [];
  const checks: ReadonlyArray<{
    id: string;
    label: string;
    fgKey: keyof ThemeColors;
    bgKey: keyof ThemeColors;
  }> = [
    { id: 'text-bg', label: 'Teks di atas Latar', fgKey: 'text', bgKey: 'bg' },
    { id: 'text-surface', label: 'Teks di atas Permukaan', fgKey: 'text', bgKey: 'surface' },
    { id: 'btn', label: 'Teks tombol di atas Utama', fgKey: 'surface', bgKey: 'primary' },
  ];

  for (const check of checks) {
    const ratio = getContrastRatio(colors[check.fgKey], colors[check.bgKey]);
    if (ratio < 4.5) {
      contrastIssues.push({
        id: check.id,
        label: check.label,
        fgKey: check.fgKey,
        bgColor: colors[check.bgKey],
        ratio,
        suggestion: suggestPassingColor(colors[check.fgKey], colors[check.bgKey], 4.5),
      });
    }
  }

  const matchedFontPair =
    FONT_PAIRS.find(
      (pair) => pair.heading === fonts.heading && pair.body === fonts.body,
    )?.id ?? 'custom';

  const handleResetToThemeDefault = () => {
    const preset = getThemePreset(project.theme.id) ?? THEME_PRESETS[0];
    if (preset) {
      onApplyThemePreset(preset);
    }
  };

  return (
    <aside
      aria-label="Properti undangan"
      className="flex h-full w-full flex-col bg-white min-[900px]:w-[340px] min-[900px]:shrink-0 min-[900px]:border-l min-[900px]:border-zinc-200"
    >
      <div className="border-b border-zinc-200 px-4 pt-3 pb-2.5">
        <div
          role="tablist"
          aria-label="Tab panel properti"
          className="grid grid-cols-3 gap-1 rounded-md bg-zinc-100 p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'content'}
            onClick={() => setActiveTab('content')}
            className={`rounded py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'content'
                ? 'bg-white text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Isi
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'style'}
            onClick={() => setActiveTab('style')}
            className={`rounded py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'style'
                ? 'bg-white text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Gaya
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'animation'}
            onClick={() => setActiveTab('animation')}
            className={`rounded py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'animation'
                ? 'bg-white text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Animasi
          </button>
        </div>
      </div>

      {activeTab === 'content' ? (
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {selectedSection ? (
            <section>
              <div className="mb-3 flex items-baseline justify-between">
                <h3 className="text-xs font-semibold text-zinc-700">
                  {SECTION_TYPE_LABELS[selectedSection.type]}
                </h3>
                <span className="text-[11px] text-zinc-400">
                  {selectedSection.visible ? 'Tampil' : 'Tersembunyi'}
                </span>
              </div>
              <SectionContentForm
                section={selectedSection}
                mediaUrls={mediaUrls}
                onUpdateSection={onUpdateSection}
                onUploadMedia={onUploadMedia}
              />
            </section>
          ) : (
            <p className="text-xs text-zinc-500">
              Pilih bagian dari panel kiri untuk mulai menyunting isinya.
            </p>
          )}

          <section className="border-t border-zinc-200 pt-5">
            <h3 className="text-xs font-semibold text-zinc-700">Informasi proyek</h3>
            <div className="mt-3 space-y-3">
              <label className="block">
                <span className="text-xs text-zinc-600">Judul proyek</span>
                <input
                  type="text"
                  value={project.meta.title}
                  onChange={(e) =>
                    onUpdateMeta({ title: e.target.value }, 'meta:title')
                  }
                  className="mt-1 w-full rounded-md border border-zinc-200 px-2.5 py-1.5 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs text-zinc-600">Deskripsi singkat</span>
                <input
                  type="text"
                  value={project.meta.description}
                  onChange={(e) =>
                    onUpdateMeta({ description: e.target.value }, 'meta:description')
                  }
                  className="mt-1 w-full rounded-md border border-zinc-200 px-2.5 py-1.5 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
                />
              </label>
            </div>
          </section>

          <section className="border-t border-zinc-200 pt-5">
            <MusicEditor
              music={project.music}
              mediaUrls={mediaUrls}
              onUploadMusic={onUploadMusic}
              onUpdateMusic={onUpdateMusic}
              onRemoveMusic={onRemoveMusic}
            />
          </section>
        </div>
      ) : activeTab === 'animation' ? (
        <AnimationPanel
          project={project}
          selectedSection={selectedSection}
          onSetAnimation={onSetAnimation}
          onApplyPreset={onApplyAnimationPreset}
          onUpdateSection={onUpdateSection}
          onTestElement={onTestElement}
        />
      ) : (
        <div className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
          <ThemeGallery
            project={project}
            onSelectPreset={onApplyThemePreset}
            onResetToThemeDefault={handleResetToThemeDefault}
          />

          <section className="border-t border-zinc-200 pt-5">
            <h3 className="text-xs font-semibold text-zinc-700">Palet warna</h3>
            <div className="mt-3 space-y-2.5">
              {COLOR_FIELDS.map(({ key, label }) => {
                const color = colors[key];
                return (
                  <label
                    key={key}
                    className="flex items-center justify-between gap-3 text-xs text-zinc-700"
                  >
                    <span>{label}</span>
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                        {color.toUpperCase()}
                      </span>
                      <input
                        type="color"
                        value={color}
                        onChange={(e) =>
                          onSetTheme(
                            {
                              colors: {
                                ...colors,
                                [key]: e.target.value.toUpperCase(),
                              },
                            },
                            `theme:color:${key}`,
                          )
                        }
                        className="h-6 w-7 cursor-pointer rounded border border-zinc-200 bg-transparent p-0"
                      />
                    </span>
                  </label>
                );
              })}

              {contrastIssues.length > 0 ? (
                <div
                  role="alert"
                  className="mt-3 space-y-2 rounded-md border border-amber-300 bg-amber-50 p-2.5 text-[11px] text-amber-950"
                >
                  <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>Kontras teks di bawah 4,5:1</span>
                  </div>
                  {contrastIssues.map((issue) => (
                    <div
                      key={issue.id}
                      className="flex items-center justify-between gap-2 border-t border-amber-200/80 pt-2 first:border-t-0 first:pt-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{issue.label}</p>
                        <p className="text-[10px] text-amber-800">
                          Rasio {formatRatio(issue.ratio)} · Saran {issue.suggestion}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onSetTheme({
                            colors: {
                              ...colors,
                              [issue.fgKey]: issue.suggestion,
                            },
                          })
                        }
                        className="inline-flex shrink-0 items-center gap-1.5 rounded border border-amber-400 bg-white px-2 py-1 text-[10px] font-semibold text-amber-950 hover:bg-amber-100 whitespace-nowrap"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-black/15"
                          style={{ backgroundColor: issue.suggestion }}
                        />
                        Pakai
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="pt-1 text-[11px] text-emerald-700">
                  Kontras teks lolos standar keterbacaan (≥ 4,5:1).
                </p>
              )}
            </div>
          </section>

          <section className="border-t border-zinc-200 pt-5">
            <h3 className="text-xs font-semibold text-zinc-700">Tipografi & bentuk</h3>
            <div className="mt-3 space-y-3">
              <label className="block">
                <span className="text-xs text-zinc-600">Pasangan font (12 pilihan)</span>
                <select
                  value={matchedFontPair}
                  onChange={(e) => {
                    const pair = FONT_PAIRS.find((p) => p.id === e.target.value);
                    if (pair) {
                      onSetTheme({
                        fonts: { heading: pair.heading, body: pair.body },
                      });
                    }
                  }}
                  className="mt-1 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
                >
                  {matchedFontPair === 'custom' ? (
                    <option value="custom">
                      {fonts.heading} / {fonts.body}
                    </option>
                  ) : null}
                  {FONT_PAIRS.map((pair) => (
                    <option key={pair.id} value={pair.id}>
                      {pair.label} — {pair.styleTag}
                    </option>
                  ))}
                </select>
                <div className="mt-2 rounded-md border border-zinc-100 bg-zinc-50 px-3 py-2">
                  <p
                    className="truncate text-sm font-semibold text-zinc-900"
                    style={{ fontFamily: `"${fonts.heading}", Georgia, serif` }}
                  >
                    Judul: {fonts.heading}
                  </p>
                  <p
                    className="truncate text-[11px] text-zinc-600"
                    style={{ fontFamily: `"${fonts.body}", sans-serif` }}
                  >
                    Teks isi: {fonts.body}
                  </p>
                </div>
              </label>

              <label className="block">
                <span className="text-xs text-zinc-600">Ornamen SVG</span>
                <select
                  value={project.theme.ornament}
                  onChange={(e) =>
                    onSetTheme({ ornament: e.target.value as OrnamentType })
                  }
                  className="mt-1 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
                >
                  {ORNAMENT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block pt-1">
                <div className="flex items-center justify-between text-xs text-zinc-600">
                  <span>Sudut lengkung</span>
                  <span className="tabular-nums">{project.theme.radius} px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={32}
                  value={project.theme.radius}
                  onChange={(e) =>
                    onSetTheme({ radius: Number(e.target.value) }, 'theme:radius')
                  }
                  className="mt-1 w-full accent-zinc-900"
                />
              </label>

              <label className="block">
                <span className="text-xs text-zinc-600">Kerapatan ruang</span>
                <select
                  value={project.theme.spacing}
                  onChange={(e) =>
                    onSetTheme({ spacing: e.target.value as SpacingMode })
                  }
                  className="mt-1 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
                >
                  <option value="compact">Rapat</option>
                  <option value="normal">Normal</option>
                  <option value="airy">Lega</option>
                </select>
              </label>
            </div>
          </section>

          {selectedSection ? (
            <SectionBackgroundEditor
              section={selectedSection}
              themeColors={colors}
              mediaUrls={mediaUrls}
              onUpdateSection={onUpdateSection}
              onUploadMedia={onUploadMedia}
            />
          ) : null}
        </div>
      )}
    </aside>
  );
}
