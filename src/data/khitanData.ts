export interface ParentInfo {
  father: string;
  mother: string;
}

export interface ChildProfileData {
  shortName: string;
  initial: string;
  fullName: string;
  roleLabel: string;
  childOrder: string;
  ageLabel: string;
  doaHarapan: string;
  parents: ParentInfo;
  photo: string;
}

export interface EventDetail {
  id: 'khitan' | 'walimatul';
  title: string;
  day: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  mapsUrl: string;
}

export interface DressCodeSwatch {
  name: string;
  hex: string;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  imageClassName?: string;
  frameBgClassName?: string;
}

export interface MilestoneItem {
  year: string;
  title: string;
  description: string;
}

export interface BankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface GiftAddress {
  recipient: string;
  address: string;
}

export type AttendanceStatus = 'Hadir' | 'Tidak hadir' | 'Masih ragu';

export interface WishEntry {
  id: string;
  name: string;
  status: AttendanceStatus;
  guestCount: number;
  message: string;
  createdAt: string;
}

export const khitanData = {
  eventTypeTitle: 'Walimatul Khitan',
  childTitle: 'Muhammad Rafka',
  childShortTitle: 'Rafka Wijaya',
  eventDateDisplay: 'Sabtu, 27 Maret 2027',
  eventDateNumeric: '27 . 03 . 27',
  eventIsoDateTime: '2027-03-27T08:00:00+07:00',
  locationSummary: 'Pendopo Agung Ndalem Suryonegoro, Yogyakarta',

  // User-uploaded khitanan boy portrait
  childPhoto: '/assets/aistudio/i_05b1b5c6.jpg',

  child: {
    shortName: 'Rafka',
    initial: 'R',
    fullName: 'Muhammad Rafka Wijaya Kusuma',
    roleLabel: 'Putra yang Dikhitan',
    childOrder: 'Putra pertama dari',
    ageLabel: 'Usia 9 Tahun',
    doaHarapan:
      'Semoga menjadi anak yang sholeh, berbakti kepada kedua orang tua, cerdas, sehat, serta bermanfaat bagi agama, nusa, dan bangsa.',
    parents: {
      father: 'Bapak Ir. Bambang Suryonegoro',
      mother: 'Ibu Dra. Ratna Puspitasari',
    },
    photo: '/assets/aistudio/i_05b1b5c6.jpg',
  } satisfies ChildProfileData,

  quranicVerse: {
    arabic:
      'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ',
    translation:
      '"Ya Tuhanku, jadikanlah aku dan anak cucuku orang-orang yang tetap mendirikan shalat, ya Tuhan kami, perkenankanlah doaku."',
    reference: '- QS. Ibrahim : 40 -',
  },

  khitanIntro:
    'Bismillahirrahmanirrahim. Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan Tasyakuran Walimatul Khitan putra tercinta kami:',

  saveTheDateIntro:
    'Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara Walimatul Khitan putra kami yang Insya Allah akan dilaksanakan pada:',

  events: [
    {
      id: 'walimatul',
      title: 'Walimatul Khitan',
      day: 'Sabtu',
      date: '27 Maret 2027',
      time: '11.00 WIB - 14.30 WIB',
      venue: 'Pendopo Agung Kraton',
      address: 'Jl. Taman Sari No. 48, Kraton, Kota Yogyakarta, DIY 55133',
      mapsUrl: 'https://maps.google.com/?q=Pendopo+Agung+Yogyakarta',
    },
  ] satisfies EventDetail[],

  dressCode: {
    title: 'Busana Tamu',
    description:
      'Kami dengan hormat menganjurkan Bapak/Ibu/Saudara/i untuk mengenakan busana bernuansa warna berikut pada hari tasyakuran putra kami.',
    swatches: [
      { name: 'Warm Stone', hex: '#D4CECB' },
      { name: 'Sage Olive', hex: '#697565' },
      { name: 'Charcoal', hex: '#3C3D37' },
      { name: 'Dusty Taupe', hex: '#B5A19A' },
    ] satisfies DressCodeSwatch[],
  },

  liveStreaming: {
    youtubeUrl: 'https://www.youtube.com/live',
    instagramUrl: 'https://www.instagram.com',
    description:
      'Bagi kerabat dan sahabat yang berhalangan hadir secara langsung, silakan mengikuti doa bersama dan tasyakuran khitanan secara virtual melalui tautan di bawah ini.',
  },

  gallery: [
    {
      id: 'gal-1',
      src: '/assets/aistudio/i_05b1b5c6.jpg',
      alt: 'Muhammad Rafka dalam busana koko hitam dan sarung batik Jawa',
      caption: 'Ananda Muhammad Rafka — Putra Kebanggaan Keluarga',
      imageClassName: 'object-contain bg-[#FAF6EC] p-2',
      frameBgClassName: 'bg-[#FAF6EC]',
    },
    {
      id: 'gal-2',
      src: '/assets/aistudio/i_05b1b5c6.jpg',
      alt: 'Potret wajah Ananda Muhammad Rafka siap melangkah ke babak baru',
      caption: 'Senyum Tenang Menyambut Hari Istimewa',
      imageClassName: 'object-cover object-[50%_10%] scale-125 bg-[#FAF6EC]',
      frameBgClassName: 'bg-[#FAF6EC]',
    },
    {
      id: 'gal-3',
      src: '/assets/aistudio/i_05b1b5c6.jpg',
      alt: 'Detail corak sarung batik Jawa yang dikenakan Ananda Rafka',
      caption: 'Wastra Batik Parang & Kembang Tradisi Jawa',
      imageClassName: 'object-cover object-[50%_75%] scale-125 bg-[#FAF6EC]',
      frameBgClassName: 'bg-[#FAF6EC]',
    },
  ] satisfies GalleryPhoto[],

  milestones: [
    {
      year: '2018',
      title: 'Kelahiran & Aqiqah',
      description:
        'Anugerah terindah hadir di tengah keluarga kami. Dengan penuh syukur kami menamai putra pertama kami Muhammad Rafka Wijaya Kusuma.',
    },
    {
      year: '2022',
      title: 'Langkah Awal Belajar',
      description:
        'Rafka mulai menapaki bangku Taman Kanak-Kanak dengan penuh rasa ingin tahu, semangat belajar, serta keceriaan bersama teman-teman.',
    },
    {
      year: '2025',
      title: 'Tumbuh Cerdas & Berbakti',
      description:
        'Gemar membaca, rajin beribadah, dan tekun mempelajari nilai-nilai luhur budaya Jawa serta hafalan surat-surat pendek Al-Qur’an.',
    },
    {
      year: '2027',
      title: 'Menunaikan Sunnah Khitan',
      description:
        'Kini tiba saatnya Rafka melangkah menuju kedewasaan iman melalui prosesi khitanan. Mohon doa restu agar menjadi anak sholeh yang membanggakan.',
    },
  ] satisfies MilestoneItem[],

  khitanGift: {
    intro:
      '"Doa restu dan kehadiran Bapak/Ibu/Saudara/i pada hari tasyakuran putra kami adalah anugerah terindah. Namun, apabila berkenan memberikan tanda kasih untuk Ananda Rafka secara digital, dapat melalui rekening di bawah ini. Terima kasih."',
    banks: [
      {
        bankName: 'BCA',
        accountNumber: '0378192456',
        accountHolder: 'Bambang Suryonegoro',
      },
      {
        bankName: 'BCA',
        accountNumber: '137001948271',
        accountHolder: 'Ratna Puspitasari',
      },
    ] satisfies BankAccount[],
    physicalGift: {
      recipient: 'Keluarga Bpk. Bambang Suryonegoro (u.p. Ananda Rafka)',
      address: 'Jl. Taman Sari No. 48, Kecamatan Kraton, Kota Yogyakarta',
    } satisfies GiftAddress,
  },

  initialWishes: [
    {
      id: 'wish-1',
      name: 'Raden Mas Aditya Nugraha',
      status: 'Hadir',
      guestCount: 2,
      message:
        'Sugeng mangayubagya khitanipun Nak Mas Rafka. Semoga sehat selalu, lekas pulih, dan dados putra ingkang sholeh.',
      createdAt: '2 hari lalu',
    },
    {
      id: 'wish-2',
      name: 'dr. Larasati Kusumawardhani',
      status: 'Hadir',
      guestCount: 1,
      message:
        'Selamat dikhitan untuk Rafka! Semoga tumbuh menjadi anak yang cerdas, sehat, dan berbakti kepada Bapak & Ibu.',
      createdAt: '4 hari lalu',
    },
    {
      id: 'wish-3',
      name: 'Keluarga Besar Bapak H. Gunawan',
      status: 'Masih ragu',
      guestCount: 2,
      message:
        'Barakallahu fiikum, selamat menunaikan sunnah khitan Ananda Rafka. Doa terbaik selalu menyertai keluarga.',
      createdAt: '1 minggu lalu',
    },
    {
      id: 'wish-4',
      name: 'Dimas Pradipta',
      status: 'Tidak hadir',
      guestCount: 1,
      message:
        'Selamat atas khitanan Nak Rafka, semoga acara doa bersama dan tasyakuran di Yogyakarta berjalan lancar penuh berkah.',
      createdAt: '1 minggu lalu',
    },
  ] satisfies WishEntry[],

  closing: {
    quote:
      "Merupakan suatu kebahagiaan & kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan do'a restu untuk putra kami tercinta.",
    signOff: 'Kami Yang Berbahagia,',
    familySignature: 'Kel. Bpk. Bambang Suryonegoro & Ibu Ratna Puspitasari',
  },
};
