import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { InvitationSection } from '../types';
import { DateTimeZoneInput } from './DateTimeZoneInput';
import { MediaUploader } from './MediaUploader';

interface SectionContentFormProps {
  section: InvitationSection;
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

const INPUT_CLASS =
  'mt-1 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none';

function moveItem<T>(list: ReadonlyArray<T>, from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) {
    return [...list];
  }
  const next = [...list];
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) {
    next.splice(to, 0, moved);
  }
  return next;
}

interface ItemToolbarProps {
  index: number;
  length: number;
  label: string;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}

function ItemToolbar({
  index,
  length,
  label,
  onMoveUp,
  onMoveDown,
  onRemove,
}: ItemToolbarProps) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2 border-b border-zinc-100 pb-1.5">
      <span className="text-[11px] font-semibold text-zinc-600 tabular-nums">
        {label} {index + 1}
      </span>
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          disabled={index === 0}
          onClick={onMoveUp}
          title="Geser ke atas"
          aria-label="Geser item ke atas"
          className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 disabled:opacity-30"
        >
          <ArrowUp className="h-3 w-3" />
        </button>
        <button
          type="button"
          disabled={index === length - 1}
          onClick={onMoveDown}
          title="Geser ke bawah"
          aria-label="Geser item ke bawah"
          className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 disabled:opacity-30"
        >
          <ArrowDown className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          title="Hapus item"
          aria-label="Hapus item"
          className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

export function SectionContentForm({
  section,
  mediaUrls,
  onUpdateSection,
  onUploadMedia,
}: SectionContentFormProps) {
  switch (section.type) {
    case 'cover': {
      const bgMediaId =
        section.style.background?.type === 'image'
          ? section.style.background.mediaId
          : '';
      const bgFocal =
        section.style.background?.type === 'image'
          ? section.style.background.focalPoint
          : undefined;
      const overlay =
        section.style.background?.type === 'image'
          ? section.style.background.overlay
          : 0.35;

      return (
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs text-zinc-600">Label</span>
            <input
              type="text"
              value={section.content.label}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'cover'
                      ? { ...s, content: { ...s.content, label: e.target.value } }
                      : s,
                  `${section.id}:label`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Judul utama</span>
            <input
              type="text"
              value={section.content.heading}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'cover'
                      ? { ...s, content: { ...s.content, heading: e.target.value } }
                      : s,
                  `${section.id}:heading`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Sapaan tamu</span>
            <input
              type="text"
              value={section.content.guestPrefix}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'cover'
                      ? { ...s, content: { ...s.content, guestPrefix: e.target.value } }
                      : s,
                  `${section.id}:guestPrefix`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Teks tombol</span>
            <input
              type="text"
              value={section.content.buttonText}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'cover'
                      ? { ...s, content: { ...s.content, buttonText: e.target.value } }
                      : s,
                  `${section.id}:buttonText`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>

          <div className="border-t border-zinc-100 pt-3">
            <MediaUploader
              label="Foto latar sampul"
              mediaUrl={bgMediaId ? mediaUrls[bgMediaId] ?? '' : ''}
              focalPoint={bgFocal}
              onUpload={async (file) => {
                const res = await onUploadMedia(file);
                if (res.ok) {
                  onUpdateSection(section.id, (s) =>
                    s.type === 'cover'
                      ? {
                          ...s,
                          style: {
                            ...s.style,
                            background: {
                              type: 'image',
                              mediaId: res.mediaId,
                              overlay,
                              focalPoint: bgFocal,
                            },
                          },
                        }
                      : s,
                  );
                }
                return res;
              }}
              onChangeFocalPoint={(point) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'cover' && s.style.background?.type === 'image'
                      ? {
                          ...s,
                          style: {
                            ...s.style,
                            background: {
                              ...s.style.background,
                              focalPoint: point,
                            },
                          },
                        }
                      : s,
                  `${section.id}:focal`,
                )
              }
              onRemove={() =>
                onUpdateSection(section.id, (s) =>
                  s.type === 'cover'
                    ? { ...s, style: { ...s.style, background: undefined } }
                    : s,
                )
              }
            />
          </div>
        </div>
      );
    }

    case 'hero':
      return (
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs text-zinc-600">Subjudul kecil</span>
            <input
              type="text"
              value={section.content.eyebrow}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'hero'
                      ? { ...s, content: { ...s.content, eyebrow: e.target.value } }
                      : s,
                  `${section.id}:eyebrow`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Judul</span>
            <input
              type="text"
              value={section.content.heading}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'hero'
                      ? { ...s, content: { ...s.content, heading: e.target.value } }
                      : s,
                  `${section.id}:heading`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Teks pengantar</span>
            <textarea
              rows={3}
              value={section.content.subheading}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'hero'
                      ? { ...s, content: { ...s.content, subheading: e.target.value } }
                      : s,
                  `${section.id}:subheading`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Keterangan tanggal & kota</span>
            <input
              type="text"
              value={section.content.dateLabel}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'hero'
                      ? { ...s, content: { ...s.content, dateLabel: e.target.value } }
                      : s,
                  `${section.id}:dateLabel`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <div className="border-t border-zinc-100 pt-3">
            <MediaUploader
              label="Foto pembuka"
              mediaUrl={section.content.mediaId ? mediaUrls[section.content.mediaId] ?? '' : ''}
              focalPoint={section.content.focalPoint}
              onUpload={async (file) => {
                const res = await onUploadMedia(file);
                if (res.ok) {
                  onUpdateSection(section.id, (s) =>
                    s.type === 'hero'
                      ? { ...s, content: { ...s.content, mediaId: res.mediaId } }
                      : s,
                  );
                }
                return res;
              }}
              onChangeFocalPoint={(point) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'hero'
                      ? { ...s, content: { ...s.content, focalPoint: point } }
                      : s,
                  `${section.id}:focal`,
                )
              }
              onRemove={() =>
                onUpdateSection(section.id, (s) =>
                  s.type === 'hero'
                    ? { ...s, content: { ...s.content, mediaId: undefined } }
                    : s,
                )
              }
            />
          </div>
        </div>
      );

    case 'profile':
      return (
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs text-zinc-600">Judul bagian</span>
            <input
              type="text"
              value={section.content.heading}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'profile'
                      ? { ...s, content: { ...s.content, heading: e.target.value } }
                      : s,
                  `${section.id}:heading`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Pengantar</span>
            <textarea
              rows={2}
              value={section.content.intro}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'profile'
                      ? { ...s, content: { ...s.content, intro: e.target.value } }
                      : s,
                  `${section.id}:intro`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>

          <div className="space-y-3 pt-1">
            {section.content.items.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-md border border-zinc-200 bg-zinc-50/50 p-3"
              >
                <ItemToolbar
                  index={idx}
                  length={section.content.items.length}
                  label="Profil"
                  onMoveUp={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'profile'
                        ? { ...s, content: { ...s.content, items: moveItem(s.content.items, idx, idx - 1) } }
                        : s,
                    )
                  }
                  onMoveDown={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'profile'
                        ? { ...s, content: { ...s.content, items: moveItem(s.content.items, idx, idx + 1) } }
                        : s,
                    )
                  }
                  onRemove={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'profile'
                        ? {
                            ...s,
                            content: {
                              ...s.content,
                              items: s.content.items.filter((_, i) => i !== idx),
                            },
                          }
                        : s,
                    )
                  }
                />
                <div className="space-y-2.5">
                  <input
                    type="text"
                    placeholder="Peran (contoh: Mempelai Wanita)"
                    value={item.role}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'profile'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, role: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:profile:${item.id}:role`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    placeholder="Nama lengkap"
                    value={item.name}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'profile'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, name: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:profile:${item.id}:name`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    placeholder="Keterangan singkat"
                    value={item.description}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'profile'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, description: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:profile:${item.id}:desc`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    placeholder="Nama orang tua (opsional)"
                    value={item.parents ?? ''}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'profile'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, parents: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:profile:${item.id}:parents`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  <MediaUploader
                    label="Foto profil"
                    mediaUrl={item.photoMediaId ? mediaUrls[item.photoMediaId] ?? '' : ''}
                    focalPoint={item.focalPoint}
                    onUpload={async (file) => {
                      const res = await onUploadMedia(file);
                      if (res.ok) {
                        onUpdateSection(section.id, (s) =>
                          s.type === 'profile'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, photoMediaId: res.mediaId } : it,
                                  ),
                                },
                              }
                            : s,
                        );
                      }
                      return res;
                    }}
                    onChangeFocalPoint={(point) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'profile'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, focalPoint: point } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:profile:${item.id}:focal`,
                      )
                    }
                    onRemove={() =>
                      onUpdateSection(section.id, (s) =>
                        s.type === 'profile'
                          ? {
                              ...s,
                              content: {
                                ...s.content,
                                items: s.content.items.map((it, i) =>
                                  i === idx ? { ...it, photoMediaId: undefined } : it,
                                ),
                              },
                            }
                          : s,
                      )
                    }
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                onUpdateSection(section.id, (s) =>
                  s.type === 'profile'
                    ? {
                        ...s,
                        content: {
                          ...s.content,
                          items: [
                            ...s.content.items,
                            {
                              id: `prof_${Date.now().toString(36)}`,
                              role: 'Peran',
                              name: 'Nama Lengkap',
                              description: 'Keterangan singkat',
                            },
                          ],
                        },
                      }
                    : s,
                )
              }
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-zinc-300 px-3 py-2 text-xs font-medium text-zinc-700 hover:border-zinc-500 hover:text-zinc-900"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah profil</span>
            </button>
          </div>
        </div>
      );

    case 'events':
      return (
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs text-zinc-600">Judul bagian</span>
            <input
              type="text"
              value={section.content.heading ?? ''}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'events'
                      ? { ...s, content: { ...s.content, heading: e.target.value } }
                      : s,
                  `${section.id}:heading`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>

          <div className="space-y-3 pt-1">
            {section.content.items.map((item, idx) => (
              <div
                key={`${section.id}_ev_${idx}`}
                className="rounded-md border border-zinc-200 bg-zinc-50/50 p-3"
              >
                <ItemToolbar
                  index={idx}
                  length={section.content.items.length}
                  label="Acara"
                  onMoveUp={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'events'
                        ? { ...s, content: { ...s.content, items: moveItem(s.content.items, idx, idx - 1) } }
                        : s,
                    )
                  }
                  onMoveDown={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'events'
                        ? { ...s, content: { ...s.content, items: moveItem(s.content.items, idx, idx + 1) } }
                        : s,
                    )
                  }
                  onRemove={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'events'
                        ? {
                            ...s,
                            content: {
                              ...s.content,
                              items: s.content.items.filter((_, i) => i !== idx),
                            },
                          }
                        : s,
                    )
                  }
                />
                <div className="space-y-2.5">
                  <input
                    type="text"
                    placeholder="Nama acara"
                    value={item.name}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'events'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, name: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:ev:${idx}:name`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  <DateTimeZoneInput
                    label="Mulai"
                    value={item.start}
                    zoneLabel={item.zoneLabel}
                    onChange={(nextIso, nextZone) =>
                      onUpdateSection(section.id, (s) =>
                        s.type === 'events'
                          ? {
                              ...s,
                              content: {
                                ...s.content,
                                items: s.content.items.map((it, i) =>
                                  i === idx ? { ...it, start: nextIso, zoneLabel: nextZone } : it,
                                ),
                              },
                            }
                          : s,
                      )
                    }
                  />
                  <DateTimeZoneInput
                    label="Selesai"
                    value={item.end}
                    zoneLabel={item.zoneLabel}
                    showZonePicker={false}
                    onChange={(nextIso) =>
                      onUpdateSection(section.id, (s) =>
                        s.type === 'events'
                          ? {
                              ...s,
                              content: {
                                ...s.content,
                                items: s.content.items.map((it, i) =>
                                  i === idx ? { ...it, end: nextIso } : it,
                                ),
                              },
                            }
                          : s,
                      )
                    }
                  />
                  <input
                    type="text"
                    placeholder="Nama tempat / gedung"
                    value={item.venue}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'events'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, venue: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:ev:${idx}:venue`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  <textarea
                    rows={2}
                    placeholder="Alamat lengkap"
                    value={item.address}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'events'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, address: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:ev:${idx}:address`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="url"
                    placeholder="Tautan Google Maps (https://...)"
                    value={item.mapsUrl}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'events'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, mapsUrl: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:ev:${idx}:maps`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                onUpdateSection(section.id, (s) =>
                  s.type === 'events'
                    ? {
                        ...s,
                        content: {
                          ...s.content,
                          items: [
                            ...s.content.items,
                            {
                              name: 'Acara Baru',
                              start: '2027-06-12T09:00:00+07:00',
                              end: '2027-06-12T12:00:00+07:00',
                              zoneLabel: 'WIB',
                              venue: 'Nama Gedung',
                              address: 'Alamat lengkap lokasi',
                              mapsUrl: 'https://maps.google.com/?q=-6.2,106.8',
                            },
                          ],
                        },
                      }
                    : s,
                )
              }
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-zinc-300 px-3 py-2 text-xs font-medium text-zinc-700 hover:border-zinc-500 hover:text-zinc-900"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah acara</span>
            </button>
          </div>
        </div>
      );

    case 'countdown':
      return (
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs text-zinc-600">Tata letak</span>
            <select
              value={section.variant}
              onChange={(e) =>
                onUpdateSection(section.id, (s) => ({ ...s, variant: e.target.value }))
              }
              className={INPUT_CLASS}
            >
              <option value="cards">Kotak terpisah</option>
              <option value="minimal">Garis tipis minimal</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Judul</span>
            <input
              type="text"
              value={section.content.heading}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'countdown'
                      ? { ...s, content: { ...s.content, heading: e.target.value } }
                      : s,
                  `${section.id}:heading`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <DateTimeZoneInput
            label="Tanggal & jam target"
            value={section.content.target}
            onChange={(nextIso) =>
              onUpdateSection(section.id, (s) =>
                s.type === 'countdown'
                  ? { ...s, content: { ...s.content, target: nextIso } }
                  : s,
              )
            }
          />
          <label className="block">
            <span className="text-xs text-zinc-600">Catatan (opsional)</span>
            <input
              type="text"
              value={section.content.note ?? ''}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'countdown'
                      ? { ...s, content: { ...s.content, note: e.target.value } }
                      : s,
                  `${section.id}:note`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
        </div>
      );

    case 'location':
      return (
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs text-zinc-600">Tata letak</span>
            <select
              value={section.variant}
              onChange={(e) =>
                onUpdateSection(section.id, (s) => ({ ...s, variant: e.target.value }))
              }
              className={INPUT_CLASS}
            >
              <option value="card">Kartu terpusat</option>
              <option value="split">Berdampingan (layar lebar)</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Judul bagian</span>
            <input
              type="text"
              value={section.content.heading}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'location'
                      ? { ...s, content: { ...s.content, heading: e.target.value } }
                      : s,
                  `${section.id}:heading`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Nama tempat</span>
            <input
              type="text"
              value={section.content.venue}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'location'
                      ? { ...s, content: { ...s.content, venue: e.target.value } }
                      : s,
                  `${section.id}:venue`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Alamat</span>
            <textarea
              rows={2}
              value={section.content.address}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'location'
                      ? { ...s, content: { ...s.content, address: e.target.value } }
                      : s,
                  `${section.id}:address`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Tautan Google Maps</span>
            <input
              type="url"
              value={section.content.mapsUrl}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'location'
                      ? { ...s, content: { ...s.content, mapsUrl: e.target.value } }
                      : s,
                  `${section.id}:mapsUrl`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Tautan semat peta (opsional)</span>
            <input
              type="url"
              placeholder="https://www.google.com/maps/embed?..."
              value={section.content.embedUrl ?? ''}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'location'
                      ? { ...s, content: { ...s.content, embedUrl: e.target.value } }
                      : s,
                  `${section.id}:embedUrl`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Catatan parkir / arah</span>
            <input
              type="text"
              value={section.content.notes ?? ''}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'location'
                      ? { ...s, content: { ...s.content, notes: e.target.value } }
                      : s,
                  `${section.id}:notes`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
        </div>
      );

    case 'story':
      return (
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs text-zinc-600">Tata letak</span>
            <select
              value={section.variant}
              onChange={(e) =>
                onUpdateSection(section.id, (s) => ({ ...s, variant: e.target.value }))
              }
              className={INPUT_CLASS}
            >
              <option value="timeline">Garis waktu kiri</option>
              <option value="alternating">Selang-seling (layar lebar)</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Judul bagian</span>
            <input
              type="text"
              value={section.content.heading}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'story'
                      ? { ...s, content: { ...s.content, heading: e.target.value } }
                      : s,
                  `${section.id}:heading`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>

          <div className="space-y-3 pt-1">
            {section.content.items.map((item, idx) => (
              <div
                key={`${section.id}_st_${idx}`}
                className="rounded-md border border-zinc-200 bg-zinc-50/50 p-3"
              >
                <ItemToolbar
                  index={idx}
                  length={section.content.items.length}
                  label="Cerita"
                  onMoveUp={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'story'
                        ? { ...s, content: { ...s.content, items: moveItem(s.content.items, idx, idx - 1) } }
                        : s,
                    )
                  }
                  onMoveDown={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'story'
                        ? { ...s, content: { ...s.content, items: moveItem(s.content.items, idx, idx + 1) } }
                        : s,
                    )
                  }
                  onRemove={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'story'
                        ? {
                            ...s,
                            content: {
                              ...s.content,
                              items: s.content.items.filter((_, i) => i !== idx),
                            },
                          }
                        : s,
                    )
                  }
                />
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Waktu (contoh: Maret 2024)"
                    value={item.date}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'story'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, date: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:st:${idx}:date`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    placeholder="Judul cerita"
                    value={item.title}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'story'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, title: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:st:${idx}:title`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  <textarea
                    rows={2}
                    placeholder="Isi cerita singkat"
                    value={item.body}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'story'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, body: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:st:${idx}:body`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  <MediaUploader
                    label="Foto cerita"
                    mediaUrl={item.mediaId ? mediaUrls[item.mediaId] ?? '' : ''}
                    focalPoint={item.focalPoint}
                    onUpload={async (file) => {
                      const res = await onUploadMedia(file);
                      if (res.ok) {
                        onUpdateSection(section.id, (s) =>
                          s.type === 'story'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, mediaId: res.mediaId } : it,
                                  ),
                                },
                              }
                            : s,
                        );
                      }
                      return res;
                    }}
                    onChangeFocalPoint={(point) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'story'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, focalPoint: point } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:st:${idx}:focal`,
                      )
                    }
                    onRemove={() =>
                      onUpdateSection(section.id, (s) =>
                        s.type === 'story'
                          ? {
                              ...s,
                              content: {
                                ...s.content,
                                items: s.content.items.map((it, i) =>
                                  i === idx ? { ...it, mediaId: undefined } : it,
                                ),
                              },
                            }
                          : s,
                      )
                    }
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                onUpdateSection(section.id, (s) =>
                  s.type === 'story'
                    ? {
                        ...s,
                        content: {
                          ...s.content,
                          items: [
                            ...s.content.items,
                            {
                              date: '2026',
                              title: 'Momen Baru',
                              body: 'Tulis cerita singkat di sini.',
                            },
                          ],
                        },
                      }
                    : s,
                )
              }
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-zinc-300 px-3 py-2 text-xs font-medium text-zinc-700 hover:border-zinc-500 hover:text-zinc-900"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah cerita</span>
            </button>
          </div>
        </div>
      );

    case 'gallery':
      return (
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs text-zinc-600">Tata letak</span>
            <select
              value={section.variant}
              onChange={(e) =>
                onUpdateSection(section.id, (s) => ({ ...s, variant: e.target.value }))
              }
              className={INPUT_CLASS}
            >
              <option value="grid">Kisi</option>
              <option value="masonry">Susun bata</option>
              <option value="carousel">Geser</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Judul galeri</span>
            <input
              type="text"
              value={section.content.heading}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'gallery'
                      ? { ...s, content: { ...s.content, heading: e.target.value } }
                      : s,
                  `${section.id}:heading`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>

          <div className="space-y-3 pt-1">
            {section.content.items.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-md border border-zinc-200 bg-zinc-50/50 p-3"
              >
                <ItemToolbar
                  index={idx}
                  length={section.content.items.length}
                  label="Foto"
                  onMoveUp={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'gallery'
                        ? { ...s, content: { ...s.content, items: moveItem(s.content.items, idx, idx - 1) } }
                        : s,
                    )
                  }
                  onMoveDown={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'gallery'
                        ? { ...s, content: { ...s.content, items: moveItem(s.content.items, idx, idx + 1) } }
                        : s,
                    )
                  }
                  onRemove={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'gallery'
                        ? {
                            ...s,
                            content: {
                              ...s.content,
                              items: s.content.items.filter((_, i) => i !== idx),
                            },
                          }
                        : s,
                    )
                  }
                />
                <div className="space-y-2">
                  <MediaUploader
                    label="Foto"
                    mediaUrl={item.mediaId ? mediaUrls[item.mediaId] ?? '' : ''}
                    focalPoint={item.focalPoint}
                    onUpload={async (file) => {
                      const res = await onUploadMedia(file);
                      if (res.ok) {
                        onUpdateSection(section.id, (s) =>
                          s.type === 'gallery'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, mediaId: res.mediaId } : it,
                                  ),
                                },
                              }
                            : s,
                        );
                      }
                      return res;
                    }}
                    onChangeFocalPoint={(point) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'gallery'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, focalPoint: point } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:gal:${item.id}:focal`,
                      )
                    }
                  />
                  <input
                    type="text"
                    placeholder="Keterangan foto"
                    value={item.caption}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'gallery'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  items: s.content.items.map((it, i) =>
                                    i === idx ? { ...it, caption: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:gal:${item.id}:caption`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                onUpdateSection(section.id, (s) =>
                  s.type === 'gallery'
                    ? {
                        ...s,
                        content: {
                          ...s.content,
                          items: [
                            ...s.content.items,
                            {
                              id: `gal_${Date.now().toString(36)}`,
                              mediaId: '',
                              caption: 'Foto baru',
                            },
                          ],
                        },
                      }
                    : s,
                )
              }
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-zinc-300 px-3 py-2 text-xs font-medium text-zinc-700 hover:border-zinc-500 hover:text-zinc-900"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah foto</span>
            </button>
          </div>
        </div>
      );

    case 'gift':
      return (
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs text-zinc-600">Tata letak</span>
            <select
              value={section.variant}
              onChange={(e) =>
                onUpdateSection(section.id, (s) => ({ ...s, variant: e.target.value }))
              }
              className={INPUT_CLASS}
            >
              <option value="cards">Kartu</option>
              <option value="compact">Daftar ringkas</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Judul bagian</span>
            <input
              type="text"
              value={section.content.heading}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'gift'
                      ? { ...s, content: { ...s.content, heading: e.target.value } }
                      : s,
                  `${section.id}:heading`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Keterangan</span>
            <textarea
              rows={2}
              value={section.content.description}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'gift'
                      ? { ...s, content: { ...s.content, description: e.target.value } }
                      : s,
                  `${section.id}:desc`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>

          <div className="space-y-3 pt-1">
            {section.content.accounts.map((acc, idx) => (
              <div
                key={`${section.id}_acc_${idx}`}
                className="rounded-md border border-zinc-200 bg-zinc-50/50 p-3"
              >
                <ItemToolbar
                  index={idx}
                  length={section.content.accounts.length}
                  label="Rekening"
                  onMoveUp={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'gift'
                        ? {
                            ...s,
                            content: {
                              ...s.content,
                              accounts: moveItem(s.content.accounts, idx, idx - 1),
                            },
                          }
                        : s,
                    )
                  }
                  onMoveDown={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'gift'
                        ? {
                            ...s,
                            content: {
                              ...s.content,
                              accounts: moveItem(s.content.accounts, idx, idx + 1),
                            },
                          }
                        : s,
                    )
                  }
                  onRemove={() =>
                    onUpdateSection(section.id, (s) =>
                      s.type === 'gift'
                        ? {
                            ...s,
                            content: {
                              ...s.content,
                              accounts: s.content.accounts.filter((_, i) => i !== idx),
                            },
                          }
                        : s,
                    )
                  }
                />
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Bank / e-wallet"
                    value={acc.bank}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'gift'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  accounts: s.content.accounts.map((it, i) =>
                                    i === idx ? { ...it, bank: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:acc:${idx}:bank`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    placeholder="Nomor rekening"
                    value={acc.accountNumber}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'gift'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  accounts: s.content.accounts.map((it, i) =>
                                    i === idx ? { ...it, accountNumber: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:acc:${idx}:num`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    placeholder="Atas nama"
                    value={acc.accountName}
                    onChange={(e) =>
                      onUpdateSection(
                        section.id,
                        (s) =>
                          s.type === 'gift'
                            ? {
                                ...s,
                                content: {
                                  ...s.content,
                                  accounts: s.content.accounts.map((it, i) =>
                                    i === idx ? { ...it, accountName: e.target.value } : it,
                                  ),
                                },
                              }
                            : s,
                        `${section.id}:acc:${idx}:name`,
                      )
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                onUpdateSection(section.id, (s) =>
                  s.type === 'gift'
                    ? {
                        ...s,
                        content: {
                          ...s.content,
                          accounts: [
                            ...s.content.accounts,
                            {
                              bank: 'BCA',
                              accountName: 'Nama Penerima',
                              accountNumber: '0000000000',
                            },
                          ],
                        },
                      }
                    : s,
                )
              }
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-zinc-300 px-3 py-2 text-xs font-medium text-zinc-700 hover:border-zinc-500 hover:text-zinc-900"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah rekening</span>
            </button>
          </div>

          <div className="border-t border-zinc-100 pt-3">
            <MediaUploader
              label="Gambar QRIS (opsional)"
              mediaUrl={
                section.content.qrisMediaId
                  ? mediaUrls[section.content.qrisMediaId] ?? ''
                  : ''
              }
              onUpload={async (file) => {
                const res = await onUploadMedia(file);
                if (res.ok) {
                  onUpdateSection(section.id, (s) =>
                    s.type === 'gift'
                      ? { ...s, content: { ...s.content, qrisMediaId: res.mediaId } }
                      : s,
                  );
                }
                return res;
              }}
              onRemove={() =>
                onUpdateSection(section.id, (s) =>
                  s.type === 'gift'
                    ? { ...s, content: { ...s.content, qrisMediaId: undefined } }
                    : s,
                )
              }
            />
          </div>

          <label className="block pt-1">
            <span className="text-xs text-zinc-600">Alamat kirim kado (opsional)</span>
            <textarea
              rows={2}
              value={section.content.address ?? ''}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'gift'
                      ? { ...s, content: { ...s.content, address: e.target.value } }
                      : s,
                  `${section.id}:address`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
        </div>
      );

    case 'rsvp':
      return (
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs text-zinc-600">Tata letak</span>
            <select
              value={section.variant}
              onChange={(e) =>
                onUpdateSection(section.id, (s) => ({ ...s, variant: e.target.value }))
              }
              className={INPUT_CLASS}
            >
              <option value="form">Bertumpuk</option>
              <option value="split">Berdampingan (layar lebar)</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Judul</span>
            <input
              type="text"
              value={section.content.heading}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'rsvp'
                      ? { ...s, content: { ...s.content, heading: e.target.value } }
                      : s,
                  `${section.id}:heading`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Keterangan</span>
            <textarea
              rows={2}
              value={section.content.description}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'rsvp'
                      ? { ...s, content: { ...s.content, description: e.target.value } }
                      : s,
                  `${section.id}:desc`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Teks tombol</span>
            <input
              type="text"
              value={section.content.buttonText}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'rsvp'
                      ? { ...s, content: { ...s.content, buttonText: e.target.value } }
                      : s,
                  `${section.id}:buttonText`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex items-center justify-between text-xs text-zinc-700 pt-1">
            <span>Tampilkan kolom ucapan</span>
            <input
              type="checkbox"
              checked={Boolean(section.content.showMessageField)}
              onChange={(e) =>
                onUpdateSection(section.id, (s) =>
                  s.type === 'rsvp'
                    ? {
                        ...s,
                        content: { ...s.content, showMessageField: e.target.checked },
                      }
                    : s,
                )
              }
              className="h-4 w-4 rounded border-zinc-300 accent-zinc-900"
            />
          </label>
        </div>
      );

    case 'closing':
      return (
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs text-zinc-600">Judul penutup</span>
            <input
              type="text"
              value={section.content.heading}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'closing'
                      ? { ...s, content: { ...s.content, heading: e.target.value } }
                      : s,
                  `${section.id}:heading`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Pesan</span>
            <textarea
              rows={3}
              value={section.content.message}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'closing'
                      ? { ...s, content: { ...s.content, message: e.target.value } }
                      : s,
                  `${section.id}:message`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="block">
            <span className="text-xs text-zinc-600">Tanda tangan</span>
            <input
              type="text"
              value={section.content.signature}
              onChange={(e) =>
                onUpdateSection(
                  section.id,
                  (s) =>
                    s.type === 'closing'
                      ? { ...s, content: { ...s.content, signature: e.target.value } }
                      : s,
                  `${section.id}:signature`,
                )
              }
              className={INPUT_CLASS}
            />
          </label>
        </div>
      );
  }
}
