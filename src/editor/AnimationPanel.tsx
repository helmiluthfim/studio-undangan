import { Check, Play } from 'lucide-react';
import {
  ANIMATION_PRESETS,
  IDLE_MOTION_OPTIONS,
  OPENING_OPTIONS,
  PARTICLE_OPTIONS,
  SCROLL_ANIM_OPTIONS,
  SECTION_ANIM_ELEMENTS,
  TEXT_ANIM_OPTIONS,
  type AnimationPresetConfig,
} from '../data';
import {
  SECTION_TYPE_LABELS,
  type AnimEffectType,
  type IdleMotionType,
  type InvitationProject,
  type InvitationSection,
  type OpeningType,
  type ParticleType,
  type ProjectAnimation,
  type SectionAnimItem,
} from '../types';

interface AnimationPanelProps {
  project: InvitationProject;
  selectedSection: InvitationSection | null;
  onSetAnimation: (patch: Partial<ProjectAnimation>) => void;
  onApplyPreset: (preset: AnimationPresetConfig) => void;
  onUpdateSection: (
    sectionId: string,
    updater: (section: InvitationSection) => InvitationSection,
    coalesceKey?: string,
  ) => void;
  onTestElement: (sectionId: string, elementKey: string) => void;
}

export function AnimationPanel({
  project,
  selectedSection,
  onSetAnimation,
  onApplyPreset,
  onUpdateSection,
  onTestElement,
}: AnimationPanelProps) {
  const anim = project.animation;
  const clampedSpeed = Math.max(0.5, Math.min(1.5, Number.isFinite(anim.speed) ? anim.speed : 1));
  const elementList = selectedSection ? SECTION_ANIM_ELEMENTS[selectedSection.type] : [];

  const updateElementAnim = (
    section: InvitationSection,
    elementKey: string,
    patch: Partial<SectionAnimItem>,
    coalesceKey?: string,
  ) => {
    const existing: SectionAnimItem = section.anim[elementKey] ?? {
      type: 'fade-up',
      duration: 800,
      delay: 0,
      stagger: 100,
      repeat: false,
    };
    onUpdateSection(
      section.id,
      (prev) => ({
        ...prev,
        anim: {
          ...prev.anim,
          [elementKey]: {
            ...existing,
            ...patch,
          },
        },
      }),
      coalesceKey,
    );
  };

  return (
    <div className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
      {/* Paket animasi sekali klik */}
      <section>
        <h3 className="text-xs font-semibold text-zinc-700">Paket animasi (semua bagian)</h3>
        <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
          Satu klik mengatur animasi seluruh bagian, pembuka sampul, dan partikel latar.
        </p>
        <div className="mt-3 space-y-2">
          {ANIMATION_PRESETS.map((preset) => {
            const active = anim.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                aria-pressed={active}
                className={`flex w-full items-start justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900'
                    : 'border-zinc-200 bg-white hover:border-zinc-400'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-zinc-900">
                      {preset.name}
                    </span>
                    <span className="text-[10px] text-zinc-500 tabular-nums">
                      {preset.durationMs} ms
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-600">
                    {preset.characterLabel}
                  </p>
                  <p className="mt-0.5 text-[10px] text-zinc-400">
                    {preset.openingLabel} · {preset.particleLabel}
                  </p>
                </div>
                {active ? (
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      {/* Pengaturan global */}
      <section className="space-y-3 border-t border-zinc-200 pt-5">
        <h3 className="text-xs font-semibold text-zinc-700">Pengaturan keseluruhan</h3>

        <label className="block">
          <div className="flex items-center justify-between text-xs text-zinc-600">
            <span>Kecepatan keseluruhan</span>
            <span className="font-medium text-zinc-900 tabular-nums">
              {clampedSpeed.toFixed(2).replace('.', ',')}×
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={1.5}
            step={0.05}
            value={clampedSpeed}
            onChange={(e) => onSetAnimation({ speed: Number(e.target.value) })}
            className="mt-1 w-full accent-zinc-900"
          />
          <div className="mt-0.5 flex justify-between text-[10px] text-zinc-400">
            <span>0,5×</span>
            <span>1,0×</span>
            <span>1,5×</span>
          </div>
        </label>

        <label className="block">
          <span className="text-xs text-zinc-600">Pembuka sampul</span>
          <select
            value={anim.opening}
            onChange={(e) =>
              onSetAnimation({ opening: e.target.value as OpeningType })
            }
            className="mt-1 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
          >
            {OPENING_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-xs text-zinc-600">Partikel latar (Canvas)</span>
          <select
            value={anim.particles.type}
            onChange={(e) =>
              onSetAnimation({
                particles: {
                  ...anim.particles,
                  type: e.target.value as ParticleType,
                },
              })
            }
            className="mt-1 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
          >
            {PARTICLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        {anim.particles.type !== 'none' ? (
          <label className="block">
            <div className="flex items-center justify-between text-xs text-zinc-600">
              <span>Kepadatan partikel</span>
              <span className="tabular-nums">{anim.particles.density}</span>
            </div>
            <input
              type="range"
              min={4}
              max={40}
              step={2}
              value={Math.min(40, Math.max(4, anim.particles.density || 20))}
              onChange={(e) =>
                onSetAnimation({
                  particles: {
                    ...anim.particles,
                    density: Number(e.target.value),
                  },
                })
              }
              className="mt-1 w-full accent-zinc-900"
            />
            <p className="mt-0.5 text-[10px] text-zinc-400">
              Otomatis dibatasi maks. 20 di ponsel dan 40 di desktop.
            </p>
          </label>
        ) : null}

        <label className="block">
          <span className="text-xs text-zinc-600">Gerak terus-menerus</span>
          <select
            value={anim.idle ?? 'none'}
            onChange={(e) =>
              onSetAnimation({ idle: e.target.value as IdleMotionType })
            }
            className="mt-1 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
          >
            {IDLE_MOTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-2 pt-1 text-xs text-zinc-700">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(anim.parallax)}
              onChange={(e) => onSetAnimation({ parallax: e.target.checked })}
              className="h-3.5 w-3.5 rounded accent-zinc-900"
            />
            <span>Paralaks latar saat digulir</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(anim.scrollZoom)}
              onChange={(e) => onSetAnimation({ scrollZoom: e.target.checked })}
              className="h-3.5 w-3.5 rounded accent-zinc-900"
            />
            <span>Foto membesar perlahan saat digulir</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(anim.kenBurns)}
              onChange={(e) => onSetAnimation({ kenBurns: e.target.checked })}
              className="h-3.5 w-3.5 rounded accent-zinc-900"
            />
            <span>Ken Burns halus di galeri</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={anim.interactions !== false}
              onChange={(e) => onSetAnimation({ interactions: e.target.checked })}
              className="h-3.5 w-3.5 rounded accent-zinc-900"
            />
            <span>Interaksi (riak, kartu miring, flip angka, konfeti RSVP)</span>
          </label>
        </div>
      </section>

      {/* Kontrol per elemen */}
      <section className="border-t border-zinc-200 pt-5">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h3 className="text-xs font-semibold text-zinc-700">Animasi per elemen</h3>
          {selectedSection ? (
            <span className="text-[11px] text-zinc-400">
              {SECTION_TYPE_LABELS[selectedSection.type]}
            </span>
          ) : null}
        </div>

        {!selectedSection ? (
          <p className="text-xs text-zinc-500">
            Pilih bagian di panel kiri untuk mengatur animasi tiap elemennya.
          </p>
        ) : (
          <div className="space-y-4">
            {elementList.map((meta) => {
              const cfg: SectionAnimItem = selectedSection.anim[meta.key] ?? {
                type: 'fade-up',
                duration: 800,
                delay: 0,
                stagger: meta.isList ? 100 : undefined,
                repeat: false,
              };

              return (
                <div
                  key={meta.key}
                  className="space-y-2.5 rounded-lg border border-zinc-200 bg-zinc-50/70 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-800">
                      {meta.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => onTestElement(selectedSection.id, meta.key)}
                      className="inline-flex items-center gap-1 rounded border border-zinc-300 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700 transition-colors hover:border-zinc-900 hover:text-zinc-900 whitespace-nowrap"
                    >
                      <Play className="h-2.5 w-2.5 fill-current" />
                      <span>Coba</span>
                    </button>
                  </div>

                  <label className="block">
                    <span className="text-[11px] text-zinc-600">Jenis</span>
                    <select
                      value={cfg.type}
                      onChange={(e) =>
                        updateElementAnim(selectedSection, meta.key, {
                          type: e.target.value as AnimEffectType,
                        })
                      }
                      className="mt-0.5 w-full rounded border border-zinc-200 bg-white px-2 py-1 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
                    >
                      <optgroup label="Muncul saat digulir">
                        {SCROLL_ANIM_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </optgroup>
                      {meta.isText ? (
                        <optgroup label="Animasi teks">
                          {TEXT_ANIM_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </optgroup>
                      ) : null}
                    </select>
                  </label>

                  <label className="block">
                    <div className="flex justify-between text-[11px] text-zinc-600">
                      <span>Durasi</span>
                      <span className="tabular-nums">
                        {Math.max(200, Math.min(2000, Math.round(cfg.duration)))} ms
                      </span>
                    </div>
                    <input
                      type="range"
                      min={200}
                      max={2000}
                      step={50}
                      value={Math.max(200, Math.min(2000, Math.round(cfg.duration)))}
                      onChange={(e) =>
                        updateElementAnim(
                          selectedSection,
                          meta.key,
                          { duration: Number(e.target.value) },
                          `anim-dur:${selectedSection.id}:${meta.key}`,
                        )
                      }
                      className="mt-0.5 w-full accent-zinc-900"
                    />
                  </label>

                  <label className="block">
                    <div className="flex justify-between text-[11px] text-zinc-600">
                      <span>Jeda</span>
                      <span className="tabular-nums">
                        {Math.max(0, Math.min(2000, Math.round(cfg.delay)))} ms
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={2000}
                      step={50}
                      value={Math.max(0, Math.min(2000, Math.round(cfg.delay)))}
                      onChange={(e) =>
                        updateElementAnim(
                          selectedSection,
                          meta.key,
                          { delay: Number(e.target.value) },
                          `anim-delay:${selectedSection.id}:${meta.key}`,
                        )
                      }
                      className="mt-0.5 w-full accent-zinc-900"
                    />
                  </label>

                  {meta.isList ? (
                    <label className="block">
                      <div className="flex justify-between text-[11px] text-zinc-600">
                        <span>Jeda antar item</span>
                        <span className="tabular-nums">
                          {Math.max(0, Math.min(500, Math.round(cfg.stagger ?? 100)))} ms
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={500}
                        step={20}
                        value={Math.max(0, Math.min(500, Math.round(cfg.stagger ?? 100)))}
                        onChange={(e) =>
                          updateElementAnim(
                            selectedSection,
                            meta.key,
                            { stagger: Number(e.target.value) },
                            `anim-stagger:${selectedSection.id}:${meta.key}`,
                          )
                        }
                        className="mt-0.5 w-full accent-zinc-900"
                      />
                    </label>
                  ) : null}

                  <label className="flex items-center gap-2 text-[11px] text-zinc-700">
                    <input
                      type="checkbox"
                      checked={Boolean(cfg.repeat)}
                      onChange={(e) =>
                        updateElementAnim(selectedSection, meta.key, {
                          repeat: e.target.checked,
                        })
                      }
                      className="h-3.5 w-3.5 rounded accent-zinc-900"
                    />
                    <span>Ulangi setiap kali digulir masuk</span>
                  </label>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
