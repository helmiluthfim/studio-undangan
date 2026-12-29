import { X } from 'lucide-react';
import { SECTION_TYPE_LABELS, type SectionType } from '../types';
import { SectionThumbnail } from './SectionThumbnail';

interface AddSectionModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (type: SectionType) => void;
}

const SECTION_DESCRIPTIONS: Record<SectionType, string> = {
  cover: 'Layar pembuka layar penuh',
  hero: 'Judul utama & foto pembuka',
  profile: 'Profil mempelai atau tuan rumah',
  events: 'Daftar waktu & tempat acara',
  countdown: 'Penghitung waktu menuju acara',
  location: 'Alamat lengkap & tautan peta',
  story: 'Lini masa perjalanan',
  gallery: 'Kumpulan foto acara',
  gift: 'Rekening & alamat kirim kado',
  rsvp: 'Formulir konfirmasi kehadiran',
  closing: 'Ucapan terima kasih & penutup',
};

const ALL_TYPES: ReadonlyArray<SectionType> = [
  'hero',
  'profile',
  'events',
  'countdown',
  'location',
  'story',
  'gallery',
  'gift',
  'rsvp',
  'closing',
  'cover',
];

export function AddSectionModal({ open, onClose, onSelect }: AddSectionModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-section-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4"
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div>
            <h2 id="add-section-title" className="text-sm font-semibold text-zinc-900">
              Tambah bagian
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Pilih tata letak bagian yang ingin ditambahkan ke undangan.
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup pilihan bagian"
            onClick={onClose}
            className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-3">
          {ALL_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                onSelect(type);
                onClose();
              }}
              className="group flex flex-col gap-2 rounded-lg border border-zinc-200 bg-white p-2.5 text-left transition-colors hover:border-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              <SectionThumbnail type={type} />
              <div>
                <p className="text-xs font-semibold text-zinc-900">
                  {SECTION_TYPE_LABELS[type]}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-zinc-500">
                  {SECTION_DESCRIPTIONS[type]}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
