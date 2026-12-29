import type { EventType, InvitationProject } from '../types';

export const WEDDING_SAMPLE: InvitationProject = {
  version: 1,
  id: 'prj_001',
  eventType: 'wedding',
  meta: {
    title: 'Pernikahan Rani & Dimas',
    description: 'Sabtu, 12 Juni 2027',
    siteUrl: 'https://situsanda.com/rani-dimas/',
    shareImage: 'media_cover',
    language: 'id',
  },
  theme: {
    id: 'daun-senja',
    colors: {
      bg: '#F6F1E9',
      surface: '#FFFFFF',
      text: '#2F3B34',
      primary: '#4F6B57',
      accent: '#B8794A',
    },
    fonts: { heading: 'Cormorant Garamond', body: 'Nunito Sans' },
    radius: 16,
    spacing: 'normal',
    ornament: 'leaf',
  },
  animation: {
    preset: 'lembut',
    opening: 'curtain',
    particles: { type: 'petals', density: 20 },
    speed: 1,
  },
  music: { mediaId: 'media_song', loop: true, volume: 0.6 },
  sections: [
    {
      id: 'sec_cover',
      type: 'cover',
      visible: true,
      variant: 'center',
      content: {
        label: 'Undangan Pernikahan',
        heading: 'Rani & Dimas',
        guestPrefix: 'Kepada Yth.',
        buttonText: 'Buka Undangan',
      },
      style: {
        background: { type: 'image', mediaId: 'media_cover', overlay: 0.35 },
      },
      anim: {
        heading: { type: 'fade-up', duration: 900, delay: 200, repeat: false },
      },
    },
    {
      id: 'sec_hero',
      type: 'hero',
      visible: true,
      variant: 'editorial',
      content: {
        eyebrow: 'Walimatul Ursy',
        heading: 'Rani Kartika & Dimas Prakoso',
        subheading:
          'Dengan memohon rahmat Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri pernikahan kami.',
        dateLabel: 'Sabtu, 12 Juni 2027 · Jakarta Selatan',
        mediaId: 'media_wedding_hero',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 850, delay: 100, repeat: false },
      },
    },
    {
      id: 'sec_profile',
      type: 'profile',
      visible: true,
      variant: 'stacked',
      content: {
        heading: 'Mempelai',
        intro: 'Dua hati yang bersatu dalam doa dan restu keluarga tercinta.',
        items: [
          {
            id: 'mempelai_1',
            role: 'Mempelai Wanita',
            name: 'Rani Kartika, S.Ds.',
            description: 'Putri kedua dari keluarga besar di Bandung',
            parents: 'Bapak Hendra Kartika & Ibu Maya Lestari',
            photoMediaId: 'media_wedding_p1',
          },
          {
            id: 'mempelai_2',
            role: 'Mempelai Pria',
            name: 'Dimas Prakoso, S.T.',
            description: 'Putra pertama dari keluarga besar di Yogyakarta',
            parents: 'Bapak Agus Prakoso & Ibu Ratna Dewi',
            photoMediaId: 'media_wedding_p2',
          },
        ],
      },
      style: {},
      anim: {
        items: { type: 'fade-up', duration: 800, delay: 0, stagger: 140 },
      },
    },
    {
      id: 'sec_event',
      type: 'events',
      visible: true,
      variant: 'cards',
      content: {
        heading: 'Rangkaian Acara',
        items: [
          {
            name: 'Akad Nikah',
            start: '2027-06-12T08:00:00+07:00',
            end: '2027-06-12T10:00:00+07:00',
            zoneLabel: 'WIB',
            venue: 'Pendopo Sasana Kirana',
            address: 'Jl. Kemang Selatan Raya No. 18, Jakarta Selatan',
            mapsUrl: 'https://maps.google.com/?q=-6.273,106.814',
          },
          {
            name: 'Resepsi Pernikahan',
            start: '2027-06-12T11:30:00+07:00',
            end: '2027-06-12T14:30:00+07:00',
            zoneLabel: 'WIB',
            venue: 'Taman Utama Sasana Kirana',
            address: 'Jl. Kemang Selatan Raya No. 18, Jakarta Selatan',
            mapsUrl: 'https://maps.google.com/?q=-6.273,106.814',
          },
        ],
      },
      style: {},
      anim: {
        items: { type: 'zoom-in', duration: 800, delay: 0, stagger: 120 },
      },
    },
    {
      id: 'sec_countdown',
      type: 'countdown',
      visible: true,
      variant: 'cards',
      content: {
        heading: 'Menuju Hari Bahagia',
        target: '2027-06-12T08:00:00+07:00',
        note: 'Catat tanggalnya dan jadilah bagian dari momen terbaik kami.',
      },
      style: {},
      anim: {
        heading: { type: 'fade-in', duration: 750, delay: 0 },
      },
    },
    {
      id: 'sec_location',
      type: 'location',
      visible: true,
      variant: 'card',
      content: {
        heading: 'Petunjuk Lokasi',
        venue: 'Pendopo Sasana Kirana',
        address: 'Jl. Kemang Selatan Raya No. 18, Jakarta Selatan 12560',
        mapsUrl: 'https://maps.google.com/?q=-6.273,106.814',
        notes: 'Tersedia layanan parkir valet di pintu timur.',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 750, delay: 0 },
      },
    },
    {
      id: 'sec_story',
      type: 'story',
      visible: true,
      variant: 'timeline',
      content: {
        heading: 'Kisah Kami',
        items: [
          {
            date: 'Maret 2023',
            title: 'Pertama Berjumpa',
            body: 'Berawal dari diskusi pameran buku di Bandung, percakapan ringan berubah menjadi persahabatan hangat.',
            mediaId: 'media_wedding_st1',
          },
          {
            date: 'Oktober 2025',
            title: 'Lamaran Keluarga',
            body: 'Dua keluarga berkumpul dalam suasana akrab untuk merestui langkah baru kami.',
            mediaId: 'media_wedding_st2',
          },
          {
            date: 'Juni 2027',
            title: 'Menuju Pelaminan',
            body: 'Dengan doa yang tulus, kami siap mengikat janji suci pernikahan.',
          },
        ],
      },
      style: {},
      anim: {
        items: { type: 'fade-up', duration: 750, delay: 0, stagger: 120 },
      },
    },
    {
      id: 'sec_gallery',
      type: 'gallery',
      visible: true,
      variant: 'grid',
      content: {
        heading: 'Galeri Kenangan',
        items: [
          { id: 'gal_1', mediaId: 'media_wedding_g1', caption: 'Senja di Braga' },
          { id: 'gal_2', mediaId: 'media_wedding_g2', caption: 'Pagi di Yogyakarta' },
          { id: 'gal_3', mediaId: 'media_wedding_g3', caption: 'Hari Pertunangan' },
        ],
      },
      style: {},
      anim: {
        items: { type: 'zoom-in', duration: 700, delay: 0, stagger: 90 },
      },
    },
    {
      id: 'sec_gift',
      type: 'gift',
      visible: true,
      variant: 'cards',
      content: {
        heading: 'Tanda Kasih',
        description:
          'Doa restu Anda sangat berarti bagi kami. Jika ingin mengirimkan tanda kasih, dapat melalui rekening berikut.',
        accounts: [
          {
            bank: 'BCA',
            accountName: 'Rani Kartika',
            accountNumber: '7410283910',
          },
          {
            bank: 'Mandiri',
            accountName: 'Dimas Prakoso',
            accountNumber: '1320098412201',
          },
        ],
        address: 'Jl. Dago Asri No. 12, Coblong, Bandung',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 750, delay: 0 },
      },
    },
    {
      id: 'sec_rsvp',
      type: 'rsvp',
      visible: true,
      variant: 'form',
      content: {
        heading: 'Konfirmasi Kehadiran',
        description: 'Mohon konfirmasi kehadiran Anda sebelum 1 Juni 2027.',
        buttonText: 'Kirim Konfirmasi',
        showMessageField: true,
        wishes: [
          {
            id: 'w1',
            name: 'Budi Santoso',
            status: 'Hadir',
            message: 'Selamat menempuh hidup baru untuk Rani & Dimas. Semoga selalu penuh kebahagiaan.',
          },
          {
            id: 'w2',
            name: 'Siti Rahma',
            status: 'Hadir',
            message: 'Doa terbaik untuk hari bahagia kalian berdua.',
          },
        ],
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 750, delay: 0 },
      },
    },
    {
      id: 'sec_closing',
      type: 'closing',
      visible: true,
      variant: 'center',
      content: {
        heading: 'Terima Kasih',
        message:
          'Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami ucapkan terima kasih yang sebesar-besarnya.',
        signature: 'Rani & Dimas',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 800, delay: 0 },
      },
    },
  ],
  rsvp: { enabled: true, endpoint: '', maxGuests: 5 },
  guests: [
    { id: 'g1', name: 'Budi Santoso', phone: '6281234567890', group: 'Kantor' },
    { id: 'g2', name: 'Siti Rahma', phone: '6281298765432', group: 'Keluarga' },
  ],
};

export const BIRTHDAY_SAMPLE: InvitationProject = {
  version: 1,
  id: 'prj_birthday_001',
  eventType: 'birthday',
  meta: {
    title: 'Ulang Tahun Nadia ke-25',
    description: 'Minggu, 18 April 2027',
    siteUrl: 'https://situsanda.com/nadia-25/',
    shareImage: 'media_bday_cover',
    language: 'id',
  },
  theme: {
    id: 'koral-hangat',
    colors: {
      bg: '#FFF6F1',
      surface: '#FFFFFF',
      text: '#3A2A27',
      primary: '#C45B4D',
      accent: '#E0A458',
    },
    fonts: { heading: 'Playfair Display', body: 'Plus Jakarta Sans' },
    radius: 20,
    spacing: 'normal',
    ornament: 'minimal',
  },
  animation: {
    preset: 'ceria',
    opening: 'zoom',
    particles: { type: 'confetti', density: 28 },
    speed: 1.1,
  },
  music: { mediaId: '', loop: true, volume: 0.5 },
  sections: [
    {
      id: 'bday_cover',
      type: 'cover',
      visible: true,
      variant: 'center',
      content: {
        label: 'Pesta Ulang Tahun',
        heading: 'Nadia ke-25',
        guestPrefix: 'Untuk Sahabatku,',
        buttonText: 'Lihat Undangan',
      },
      style: {
        background: { type: 'image', mediaId: 'media_bday_cover', overlay: 0.3 },
      },
      anim: {
        heading: { type: 'zoom-in', duration: 800, delay: 120, repeat: false },
      },
    },
    {
      id: 'bday_hero',
      type: 'hero',
      visible: true,
      variant: 'editorial',
      content: {
        eyebrow: 'Malam Syukuran & Tawa',
        heading: 'Quarter Century Dinner',
        subheading:
          'Mari rayakan langkah baru di usia 25 tahun bersama cerita, makan malam hangat, dan alunan musik santai.',
        dateLabel: 'Minggu, 18 April 2027 · 18.30 WIB',
        mediaId: 'media_bday_hero',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 750, delay: 0 },
      },
    },
    {
      id: 'bday_events',
      type: 'events',
      visible: true,
      variant: 'cards',
      content: {
        heading: 'Jadwal Acara',
        items: [
          {
            name: 'Makan Malam Bersama',
            start: '2027-04-18T18:30:00+07:00',
            end: '2027-04-18T21:30:00+07:00',
            zoneLabel: 'WIB',
            venue: 'Kopi Kebun Senopati',
            address: 'Jl. Senopati No. 45, Kebayoran Baru, Jakarta Selatan',
            mapsUrl: 'https://maps.google.com/?q=-6.229,106.809',
          },
        ],
      },
      style: {},
      anim: {
        items: { type: 'fade-up', duration: 750, delay: 0, stagger: 100 },
      },
    },
    {
      id: 'bday_countdown',
      type: 'countdown',
      visible: true,
      variant: 'cards',
      content: {
        heading: 'Hitung Mundur Pesta',
        target: '2027-04-18T18:30:00+07:00',
        note: 'Dress code: nuansa putih, krem, atau terakota.',
      },
      style: {},
      anim: {
        heading: { type: 'fade-in', duration: 700, delay: 0 },
      },
    },
    {
      id: 'bday_gallery',
      type: 'gallery',
      visible: true,
      variant: 'grid',
      content: {
        heading: 'Kilas Balik',
        items: [
          { id: 'bg_1', mediaId: 'media_bday_g1', caption: 'Perjalanan 2025' },
          { id: 'bg_2', mediaId: 'media_bday_g2', caption: 'Kopi Sore Tim' },
        ],
      },
      style: {},
      anim: {
        items: { type: 'zoom-in', duration: 700, delay: 0, stagger: 90 },
      },
    },
    {
      id: 'bday_rsvp',
      type: 'rsvp',
      visible: true,
      variant: 'form',
      content: {
        heading: 'Konfirmasi Kursi',
        description: 'Beri tahu kami agar tempat dudukmu sudah siap saat datang.',
        buttonText: 'Saya Hadir',
        showMessageField: true,
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 700, delay: 0 },
      },
    },
    {
      id: 'bday_closing',
      type: 'closing',
      visible: true,
      variant: 'center',
      content: {
        heading: 'Sampai Jumpa!',
        message: 'Tidak sabar merayakan malam spesial ini bersama kalian semua.',
        signature: 'Nadia Putri',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 700, delay: 0 },
      },
    },
  ],
  rsvp: { enabled: true, endpoint: '', maxGuests: 2 },
  guests: [
    { id: 'gb1', name: 'Dinda Permata', phone: '6281311223344', group: 'Teman Kuliah' },
  ],
};

export const AQIQAH_SAMPLE: InvitationProject = {
  version: 1,
  id: 'prj_aqiqah_001',
  eventType: 'aqiqah',
  meta: {
    title: 'Aqiqah Zayn Malik Al-Farizi',
    description: 'Sabtu, 22 Mei 2027',
    siteUrl: 'https://situsanda.com/aqiqah-zayn/',
    shareImage: 'media_aqiqah_cover',
    language: 'id',
  },
  theme: {
    id: 'embun-pagi',
    colors: {
      bg: '#F3F7F4',
      surface: '#FFFFFF',
      text: '#24352E',
      primary: '#4E7A66',
      accent: '#C49A5A',
    },
    fonts: { heading: 'Lora', body: 'Nunito Sans' },
    radius: 16,
    spacing: 'airy',
    ornament: 'leaf',
  },
  animation: {
    preset: 'tenang',
    opening: 'fade',
    particles: { type: 'leaves', density: 14 },
    speed: 0.9,
  },
  music: { mediaId: '', loop: true, volume: 0.45 },
  sections: [
    {
      id: 'aqiqah_cover',
      type: 'cover',
      visible: true,
      variant: 'center',
      content: {
        label: 'Walimatul Aqiqah',
        heading: 'Zayn Malik Al-Farizi',
        guestPrefix: 'Kepada Yth.',
        buttonText: 'Buka Undangan',
      },
      style: {
        background: { type: 'image', mediaId: 'media_aqiqah_cover', overlay: 0.3 },
      },
      anim: {
        heading: { type: 'fade-up', duration: 900, delay: 150, repeat: false },
      },
    },
    {
      id: 'aqiqah_profile',
      type: 'profile',
      visible: true,
      variant: 'stacked',
      content: {
        heading: 'Putra Kami',
        intro: 'Alhamdulillah telah lahir dengan sehat dan selamat buah hati kami tercinta.',
        items: [
          {
            id: 'baby_1',
            role: 'Lahir Kamis, 1 April 2027',
            name: 'Zayn Malik Al-Farizi',
            description: 'Semoga tumbuh menjadi anak yang saleh, sehat, cerdas, dan berbakti.',
            parents: 'Bapak Fajar Ramadhan & Ibu Aulia Hasanah',
            photoMediaId: 'media_aqiqah_p1',
          },
        ],
      },
      style: {},
      anim: {
        items: { type: 'fade-up', duration: 800, delay: 0 },
      },
    },
    {
      id: 'aqiqah_events',
      type: 'events',
      visible: true,
      variant: 'cards',
      content: {
        heading: 'Pelaksanaan Syukuran',
        items: [
          {
            name: 'Tasyakuran & Doa Bersama',
            start: '2027-05-22T09:00:00+07:00',
            end: '2027-05-22T12:00:00+07:00',
            zoneLabel: 'WIB',
            venue: 'Kediaman Keluarga Fajar',
            address: 'Perumahan Taman Melati Blok C2 No. 7, Depok',
            mapsUrl: 'https://maps.google.com/?q=-6.394,106.822',
          },
        ],
      },
      style: {},
      anim: {
        items: { type: 'fade-up', duration: 750, delay: 0 },
      },
    },
    {
      id: 'aqiqah_location',
      type: 'location',
      visible: true,
      variant: 'card',
      content: {
        heading: 'Alamat Acara',
        venue: 'Kediaman Keluarga Fajar',
        address: 'Perumahan Taman Melati Blok C2 No. 7, Beji, Depok',
        mapsUrl: 'https://maps.google.com/?q=-6.394,106.822',
        notes: 'Masuk melalui gerbang utara dekat taman lingkungan.',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 700, delay: 0 },
      },
    },
    {
      id: 'aqiqah_rsvp',
      type: 'rsvp',
      visible: true,
      variant: 'form',
      content: {
        heading: 'Doa & Kehadiran',
        description: 'Kehadiran dan doa terbaik Bapak/Ibu sangat berarti bagi putra kami.',
        buttonText: 'Kirim Doa',
        showMessageField: true,
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 700, delay: 0 },
      },
    },
    {
      id: 'aqiqah_closing',
      type: 'closing',
      visible: true,
      variant: 'center',
      content: {
        heading: 'Jazakumullahu Khairan',
        message: 'Terima kasih atas doa dan perhatian untuk keluarga kecil kami.',
        signature: 'Fajar & Aulia',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 750, delay: 0 },
      },
    },
  ],
  rsvp: { enabled: true, endpoint: '', maxGuests: 4 },
  guests: [
    { id: 'ga1', name: 'H. Ahmad Fauzi', phone: '6281188776655', group: 'Tetangga' },
  ],
};

export const KHITANAN_SAMPLE: InvitationProject = {
  version: 1,
  id: 'prj_khitanan_001',
  eventType: 'khitanan',
  meta: {
    title: 'Khitanan Raffi Pratama',
    description: 'Minggu, 25 Juli 2027',
    siteUrl: 'https://situsanda.com/khitanan-raffi/',
    shareImage: 'media_khitan_cover',
    language: 'id',
  },
  theme: {
    id: 'nila-emas',
    colors: {
      bg: '#F4F5F8',
      surface: '#FFFFFF',
      text: '#1F2A3A',
      primary: '#2C4261',
      accent: '#B98E44',
    },
    fonts: { heading: 'Cormorant Garamond', body: 'Plus Jakarta Sans' },
    radius: 14,
    spacing: 'normal',
    ornament: 'geometric',
  },
  animation: {
    preset: 'elegan',
    opening: 'curtain',
    particles: { type: 'sparkles', density: 18 },
    speed: 1,
  },
  music: { mediaId: '', loop: true, volume: 0.5 },
  sections: [
    {
      id: 'khitan_cover',
      type: 'cover',
      visible: true,
      variant: 'center',
      content: {
        label: 'Walimatul Khitan',
        heading: 'Raffi Pratama',
        guestPrefix: 'Kepada Yth.',
        buttonText: 'Buka Undangan',
      },
      style: {
        background: { type: 'image', mediaId: 'media_khitan_cover', overlay: 0.38 },
      },
      anim: {
        heading: { type: 'fade-up', duration: 900, delay: 180 },
      },
    },
    {
      id: 'khitan_profile',
      type: 'profile',
      visible: true,
      variant: 'stacked',
      content: {
        heading: 'Putra Kami',
        intro: 'Dengan penuh rasa syukur kami menyelenggarakan syukuran khitan putra kami.',
        items: [
          {
            id: 'raffi_1',
            role: 'Putra Sulung',
            name: 'Raffi Pratama Wijaya',
            description: 'Siswa kelas 4 SD Harapan Bangsa',
            parents: 'Bapak Eko Wijaya & Ibu Nurul Hidayah',
            photoMediaId: 'media_khitan_p1',
          },
        ],
      },
      style: {},
      anim: {
        items: { type: 'fade-up', duration: 750, delay: 0 },
      },
    },
    {
      id: 'khitan_events',
      type: 'events',
      visible: true,
      variant: 'cards',
      content: {
        heading: 'Rangkaian Acara',
        items: [
          {
            name: 'Syukuran Khitanan',
            start: '2027-07-25T10:00:00+07:00',
            end: '2027-07-25T14:00:00+07:00',
            zoneLabel: 'WIB',
            venue: 'Aula Serbaguna Melati',
            address: 'Jl. Diponegoro No. 64, Semarang',
            mapsUrl: 'https://maps.google.com/?q=-6.993,110.420',
          },
        ],
      },
      style: {},
      anim: {
        items: { type: 'zoom-in', duration: 750, delay: 0 },
      },
    },
    {
      id: 'khitan_gift',
      type: 'gift',
      visible: true,
      variant: 'cards',
      content: {
        heading: 'Kado Digital',
        description: 'Kehadiran dan doa Anda sudah sangat membahagiakan Raffi.',
        accounts: [
          {
            bank: 'BNI',
            accountName: 'Eko Wijaya',
            accountNumber: '0849102938',
          },
        ],
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 700, delay: 0 },
      },
    },
    {
      id: 'khitan_rsvp',
      type: 'rsvp',
      visible: true,
      variant: 'form',
      content: {
        heading: 'Konfirmasi Kehadiran',
        description: 'Mohon konfirmasi jumlah tamu yang akan hadir.',
        buttonText: 'Simpan Konfirmasi',
        showMessageField: true,
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 700, delay: 0 },
      },
    },
    {
      id: 'khitan_closing',
      type: 'closing',
      visible: true,
      variant: 'center',
      content: {
        heading: 'Terima Kasih',
        message: 'Semoga Raffi tumbuh menjadi pribadi yang membanggakan dan bermanfaat.',
        signature: 'Keluarga Eko Wijaya',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 750, delay: 0 },
      },
    },
  ],
  rsvp: { enabled: true, endpoint: '', maxGuests: 5 },
  guests: [
    { id: 'gk1', name: 'Pak Arifin', phone: '6281566778899', group: 'Warga RT 03' },
  ],
};

export const GRADUATION_SAMPLE: InvitationProject = {
  version: 1,
  id: 'prj_graduation_001',
  eventType: 'graduation',
  meta: {
    title: 'Wisuda Bima Mahendra, S.Kom.',
    description: 'Sabtu, 4 September 2027',
    siteUrl: 'https://situsanda.com/wisuda-bima/',
    shareImage: 'media_grad_cover',
    language: 'id',
  },
  theme: {
    id: 'toga-klasik',
    colors: {
      bg: '#F7F6F2',
      surface: '#FFFFFF',
      text: '#1D222D',
      primary: '#24304A',
      accent: '#A9843B',
    },
    fonts: { heading: 'Playfair Display', body: 'Plus Jakarta Sans' },
    radius: 12,
    spacing: 'normal',
    ornament: 'classic',
  },
  animation: {
    preset: 'elegan',
    opening: 'envelope',
    particles: { type: 'sparkles', density: 16 },
    speed: 1,
  },
  music: { mediaId: '', loop: true, volume: 0.45 },
  sections: [
    {
      id: 'grad_cover',
      type: 'cover',
      visible: true,
      variant: 'center',
      content: {
        label: 'Undangan Syukuran Wisuda',
        heading: 'Bima Mahendra, S.Kom.',
        guestPrefix: 'Kepada Yth.',
        buttonText: 'Buka Undangan',
      },
      style: {
        background: { type: 'image', mediaId: 'media_grad_cover', overlay: 0.4 },
      },
      anim: {
        heading: { type: 'fade-up', duration: 850, delay: 120 },
      },
    },
    {
      id: 'grad_hero',
      type: 'hero',
      visible: true,
      variant: 'editorial',
      content: {
        eyebrow: 'Program Studi Teknik Informatika',
        heading: 'Merayakan Sebuah Pencapaian',
        subheading:
          'Empat tahun perjalanan akhirnya berbuah manis. Mari hadir dan berbagi momen bahagia bersama keluarga serta teman-teman.',
        dateLabel: 'Sabtu, 4 September 2027 · Bandung',
        mediaId: 'media_grad_hero',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 750, delay: 0 },
      },
    },
    {
      id: 'grad_story',
      type: 'story',
      visible: true,
      variant: 'timeline',
      content: {
        heading: 'Jejak Perkuliahan',
        items: [
          {
            date: '2023',
            title: 'Awal Semester',
            body: 'Langkah pertama memasuki dunia rekayasa perangkat lunak dan komunitas kampus.',
          },
          {
            date: '2026',
            title: 'Riset & Tugas Akhir',
            body: 'Mengembangkan platform pembelajaran interaktif untuk sekolah daerah.',
          },
          {
            date: '2027',
            title: 'Sidang & Wisuda',
            body: 'Menyelesaikan studi dengan predikat pujian.',
          },
        ],
      },
      style: {},
      anim: {
        items: { type: 'fade-up', duration: 700, delay: 0, stagger: 100 },
      },
    },
    {
      id: 'grad_events',
      type: 'events',
      visible: true,
      variant: 'cards',
      content: {
        heading: 'Agenda Wisuda',
        items: [
          {
            name: 'Sesi Foto & Ramah Tamah',
            start: '2027-09-04T11:30:00+07:00',
            end: '2027-09-04T14:30:00+07:00',
            zoneLabel: 'WIB',
            venue: 'Halaman Gedung Auditorium',
            address: 'Jl. Ganesa No. 10, Bandung',
            mapsUrl: 'https://maps.google.com/?q=-6.891,107.610',
          },
        ],
      },
      style: {},
      anim: {
        items: { type: 'zoom-in', duration: 750, delay: 0 },
      },
    },
    {
      id: 'grad_rsvp',
      type: 'rsvp',
      visible: true,
      variant: 'form',
      content: {
        heading: 'Konfirmasi Kehadiran',
        description: 'Kabari apabila Anda bisa ikut berfoto bersama usai upacara.',
        buttonText: 'Konfirmasi',
        showMessageField: true,
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 700, delay: 0 },
      },
    },
    {
      id: 'grad_closing',
      type: 'closing',
      visible: true,
      variant: 'center',
      content: {
        heading: 'Terima Kasih',
        message: 'Atas dukungan, bimbingan, dan doa selama masa perkuliahan.',
        signature: 'Bima Mahendra',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 700, delay: 0 },
      },
    },
  ],
  rsvp: { enabled: true, endpoint: '', maxGuests: 3 },
  guests: [
    { id: 'gg1', name: 'Raka Saputra', phone: '6281223344556', group: 'Rekan Lab' },
  ],
};

export const CORPORATE_SAMPLE: InvitationProject = {
  version: 1,
  id: 'prj_corporate_001',
  eventType: 'corporate',
  meta: {
    title: 'Temu Tahunan Nusantara Digital 2027',
    description: 'Kamis, 14 Oktober 2027',
    siteUrl: 'https://situsanda.com/nusantara-2027/',
    shareImage: 'media_corp_cover',
    language: 'id',
  },
  theme: {
    id: 'batu-toska',
    colors: {
      bg: '#F3F5F6',
      surface: '#FFFFFF',
      text: '#1B2428',
      primary: '#1E5F63',
      accent: '#C98A3A',
    },
    fonts: { heading: 'Plus Jakarta Sans', body: 'Plus Jakarta Sans' },
    radius: 10,
    spacing: 'compact',
    ornament: 'none',
  },
  animation: {
    preset: 'tenang',
    opening: 'fade',
    particles: { type: 'none', density: 0 },
    speed: 1,
  },
  music: { mediaId: '', loop: false, volume: 0.4 },
  sections: [
    {
      id: 'corp_cover',
      type: 'cover',
      visible: true,
      variant: 'center',
      content: {
        label: 'Undangan Resmi',
        heading: 'Temu Tahunan 2027',
        guestPrefix: 'Kepada Yth.',
        buttonText: 'Buka Agenda',
      },
      style: {
        background: { type: 'image', mediaId: 'media_corp_cover', overlay: 0.45 },
      },
      anim: {
        heading: { type: 'fade-up', duration: 700, delay: 80 },
      },
    },
    {
      id: 'corp_hero',
      type: 'hero',
      visible: true,
      variant: 'editorial',
      content: {
        eyebrow: 'PT Nusantara Digital Kreatif',
        heading: 'Kolaborasi Menuju 2028',
        subheading:
          'Pertemuan tahunan jajaran manajemen dan mitra strategis untuk memaparkan capaian serta arah inovasi tahun mendatang.',
        dateLabel: 'Kamis, 14 Oktober 2027 · 09.00 WIB',
        mediaId: 'media_corp_hero',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 700, delay: 0 },
      },
    },
    {
      id: 'corp_events',
      type: 'events',
      visible: true,
      variant: 'cards',
      content: {
        heading: 'Agenda Utama',
        items: [
          {
            name: 'Registrasi & Paparan Tahunan',
            start: '2027-10-14T09:00:00+07:00',
            end: '2027-10-14T12:00:00+07:00',
            zoneLabel: 'WIB',
            venue: 'Ballroom Lantai 8, Menara Sudirman',
            address: 'Jl. Jend. Sudirman Kav. 52, Jakarta Pusat',
            mapsUrl: 'https://maps.google.com/?q=-6.224,106.809',
          },
          {
            name: 'Diskusi Panel & Jamuan Siang',
            start: '2027-10-14T13:00:00+07:00',
            end: '2027-10-14T15:30:00+07:00',
            zoneLabel: 'WIB',
            venue: 'Ruang Anggrek, Menara Sudirman',
            address: 'Jl. Jend. Sudirman Kav. 52, Jakarta Pusat',
            mapsUrl: 'https://maps.google.com/?q=-6.224,106.809',
          },
        ],
      },
      style: {},
      anim: {
        items: { type: 'fade-up', duration: 650, delay: 0, stagger: 90 },
      },
    },
    {
      id: 'corp_location',
      type: 'location',
      visible: true,
      variant: 'card',
      content: {
        heading: 'Lokasi Acara',
        venue: 'Menara Sudirman Ballroom',
        address: 'Jl. Jend. Sudirman Kav. 52, Jakarta Pusat',
        mapsUrl: 'https://maps.google.com/?q=-6.224,106.809',
        notes: 'Harap membawa tanda pengenal atau kode undangan di meja registrasi.',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 650, delay: 0 },
      },
    },
    {
      id: 'corp_rsvp',
      type: 'rsvp',
      visible: true,
      variant: 'form',
      content: {
        heading: 'Konfirmasi Kehadiran',
        description: 'Mohon konfirmasi kehadiran paling lambat 7 Oktober 2027.',
        buttonText: 'Konfirmasi Kehadiran',
        showMessageField: false,
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 650, delay: 0 },
      },
    },
    {
      id: 'corp_closing',
      type: 'closing',
      visible: true,
      variant: 'center',
      content: {
        heading: 'Terima Kasih',
        message: 'Atas perhatian dan kerja sama Bapak/Ibu selama ini.',
        signature: 'Panitia Temu Tahunan',
      },
      style: {},
      anim: {
        heading: { type: 'fade-up', duration: 650, delay: 0 },
      },
    },
  ],
  rsvp: { enabled: true, endpoint: '', maxGuests: 2 },
  guests: [
    { id: 'gc1', name: 'Dewi Anggraini', phone: '6281199001122', group: 'Mitra Strategis' },
  ],
};

export const SAMPLE_PROJECTS: ReadonlyArray<InvitationProject> = [
  WEDDING_SAMPLE,
  BIRTHDAY_SAMPLE,
  AQIQAH_SAMPLE,
  KHITANAN_SAMPLE,
  GRADUATION_SAMPLE,
  CORPORATE_SAMPLE,
];

export const SAMPLE_BY_EVENT_TYPE: Record<EventType, InvitationProject> = {
  wedding: WEDDING_SAMPLE,
  birthday: BIRTHDAY_SAMPLE,
  aqiqah: AQIQAH_SAMPLE,
  khitanan: KHITANAN_SAMPLE,
  graduation: GRADUATION_SAMPLE,
  corporate: CORPORATE_SAMPLE,
};
