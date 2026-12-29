import type { InvitationSection, SectionType } from '../types';

export function createSectionId(type: SectionType): string {
  const random = Math.random().toString(36).slice(2, 7);
  return `sec_${type}_${random}`;
}

export function createDefaultSection(type: SectionType, id?: string): InvitationSection {
  const sectionId = id ?? createSectionId(type);

  switch (type) {
    case 'cover':
      return {
        id: sectionId,
        type: 'cover',
        visible: true,
        variant: 'center',
        content: {
          label: 'Undangan',
          heading: 'Judul Acara',
          guestPrefix: 'Kepada Yth.',
          buttonText: 'Buka Undangan',
        },
        style: {
          background: { type: 'gradient', from: '#4F6B57', to: '#2F3B34', angle: 160 },
        },
        anim: {
          heading: { type: 'fade-up', duration: 900, delay: 150, repeat: false },
        },
      };
    case 'hero':
      return {
        id: sectionId,
        type: 'hero',
        visible: true,
        variant: 'editorial',
        content: {
          eyebrow: 'Dengan penuh rasa syukur',
          heading: 'Kami Mengundang Anda',
          subheading: 'Merupakan kehormatan bagi kami apabila Anda berkenan hadir.',
          dateLabel: 'Sabtu, 12 Juni 2027',
        },
        style: {},
        anim: {
          heading: { type: 'fade-up', duration: 800, delay: 0, repeat: false },
        },
      };
    case 'profile':
      return {
        id: sectionId,
        type: 'profile',
        visible: true,
        variant: 'stacked',
        content: {
          heading: 'Profil',
          intro: 'Informasi singkat tuan rumah acara.',
          items: [
            {
              id: `prof_${Math.random().toString(36).slice(2, 6)}`,
              role: 'Tuan Rumah',
              name: 'Nama Lengkap',
              description: 'Keterangan singkat mengenai tokoh acara.',
            },
          ],
        },
        style: {},
        anim: {
          items: { type: 'fade-up', duration: 750, delay: 100, stagger: 120 },
        },
      };
    case 'events':
      return {
        id: sectionId,
        type: 'events',
        visible: true,
        variant: 'cards',
        content: {
          heading: 'Rangkaian Acara',
          items: [
            {
              name: 'Acara Utama',
              start: '2027-06-12T09:00:00+07:00',
              end: '2027-06-12T12:00:00+07:00',
              zoneLabel: 'WIB',
              venue: 'Nama Tempat',
              address: 'Alamat lengkap lokasi acara',
              mapsUrl: 'https://maps.google.com/?q=-6.2,106.8',
            },
          ],
        },
        style: {},
        anim: {
          items: { type: 'zoom-in', duration: 800, delay: 0, stagger: 120 },
        },
      };
    case 'countdown':
      return {
        id: sectionId,
        type: 'countdown',
        visible: true,
        variant: 'cards',
        content: {
          heading: 'Menghitung Hari',
          target: '2027-06-12T08:00:00+07:00',
          note: 'Kami menantikan kehadiran Anda.',
        },
        style: {},
        anim: {
          heading: { type: 'fade-in', duration: 700, delay: 0 },
        },
      };
    case 'location':
      return {
        id: sectionId,
        type: 'location',
        visible: true,
        variant: 'card',
        content: {
          heading: 'Lokasi Acara',
          venue: 'Nama Gedung',
          address: 'Jl. Contoh Alamat No. 10, Jakarta',
          mapsUrl: 'https://maps.google.com/?q=-6.2,106.8',
          notes: 'Area parkir tersedia di halaman utama.',
        },
        style: {},
        anim: {
          heading: { type: 'fade-up', duration: 700, delay: 0 },
        },
      };
    case 'story':
      return {
        id: sectionId,
        type: 'story',
        visible: true,
        variant: 'timeline',
        content: {
          heading: 'Perjalanan Kami',
          items: [
            {
              date: '2024',
              title: 'Pertemuan Pertama',
              body: 'Awal cerita sederhana yang membawa kami hingga hari ini.',
            },
          ],
        },
        style: {},
        anim: {
          items: { type: 'fade-up', duration: 750, delay: 0, stagger: 100 },
        },
      };
    case 'gallery':
      return {
        id: sectionId,
        type: 'gallery',
        visible: true,
        variant: 'grid',
        content: {
          heading: 'Galeri',
          items: [],
        },
        style: {},
        anim: {
          items: { type: 'zoom-in', duration: 700, delay: 0, stagger: 80 },
        },
      };
    case 'gift':
      return {
        id: sectionId,
        type: 'gift',
        visible: true,
        variant: 'cards',
        content: {
          heading: 'Tanda Kasih',
          description: 'Doa restu Anda merupakan karunia terindah bagi kami.',
          accounts: [
            {
              bank: 'BCA',
              accountName: 'Nama Penerima',
              accountNumber: '1234567890',
            },
          ],
        },
        style: {},
        anim: {
          heading: { type: 'fade-up', duration: 700, delay: 0 },
        },
      };
    case 'rsvp':
      return {
        id: sectionId,
        type: 'rsvp',
        visible: true,
        variant: 'form',
        content: {
          heading: 'Konfirmasi Kehadiran',
          description: 'Mohon beri tahu kami rencana kehadiran Anda.',
          buttonText: 'Kirim Konfirmasi',
          showMessageField: true,
        },
        style: {},
        anim: {
          heading: { type: 'fade-up', duration: 700, delay: 0 },
        },
      };
    case 'closing':
      return {
        id: sectionId,
        type: 'closing',
        visible: true,
        variant: 'center',
        content: {
          heading: 'Terima Kasih',
          message: 'Merupakan kebahagiaan bagi kami atas kehadiran dan doa restu Anda.',
          signature: 'Salam Hangat',
        },
        style: {},
        anim: {
          heading: { type: 'fade-up', duration: 800, delay: 0 },
        },
      };
  }
}
