import type { SmkBidangId, SmkMajor, TargetCategory } from '../types/pelajar';

export const PERDIRJEN_PDF_URL =
  '/assets/aistudio/STRUKTUR_Perdirjen_07_2018_OK_rev_eaa7889f.pdf';

export type CurriculumGroup =
  | 'A_NASIONAL'
  | 'B_KEWILAYAHAN'
  | 'C1_BIDANG'
  | 'C2_PROGRAM'
  | 'C3_KOMPETENSI';

export type CurriculumGrade = 'X' | 'XI' | 'XII' | 'XIII';

export interface CurriculumChapter {
  id: string;
  title: string;
  grade: CurriculumGrade;
  durationMin: number;
  xpReward: number;
  coreConcept: string;
  practicalSummary: string;
  reflectionPrompt: string;
  linkedMaterialId?: string;
  isLanguageGameLinked?: boolean;
}

export interface CurriculumSubject {
  id: string;
  name: string;
  group: CurriculumGroup;
  totalJp: number;
  jpPerGrade: {
    X: number;
    XI: number;
    XII: number;
    XIII?: number;
  };
  targetCategory: TargetCategory;
  note?: string;
  chapters: CurriculumChapter[];
}

export interface MajorCurriculumSpec {
  durationYears: 3 | 4;
  totalProgramJp: number;
  weeklyTotals: {
    X: number;
    XI: number;
    XII: number;
    XIII?: number;
  };
  subjects: CurriculumSubject[];
}

export const CURRICULUM_GROUP_META: Record<
  CurriculumGroup,
  { code: string; label: string; shortLabel: string; description: string }
> = {
  A_NASIONAL: {
    code: 'A',
    label: 'A. Muatan Nasional (Materi Umum)',
    shortLabel: 'Muatan Nasional',
    description: 'Mata pelajaran umum wajib nasional: Agama, PPKn, Bahasa Indonesia, Matematika, Sejarah, Bahasa Inggris.',
  },
  B_KEWILAYAHAN: {
    code: 'B',
    label: 'B. Muatan Kewilayahan (Materi Umum)',
    shortLabel: 'Kewilayahan',
    description: 'Seni Budaya Nusantara serta Pendidikan Jasmani, Olahraga dan Kesehatan (PJOK).',
  },
  C1_BIDANG: {
    code: 'C1',
    label: 'C1. Dasar Bidang Keahlian',
    shortLabel: 'C1 Dasar Bidang',
    description: 'Fondasi sains terapan, simulasi komunikasi digital, dan wawasan bidang keahlian di Kelas X.',
  },
  C2_PROGRAM: {
    code: 'C2',
    label: 'C2. Dasar Program Keahlian',
    shortLabel: 'C2 Dasar Program',
    description: 'Kompetensi teknik dasar, K3 bengkel/lab, dan alat kerja utama program keahlian di Kelas X.',
  },
  C3_KOMPETENSI: {
    code: 'C3',
    label: 'C3. Kompetensi Keahlian',
    shortLabel: 'C3 Kompetensi',
    description: 'Praktik kejuruan inti Kelas XI–XII/XIII dan Produk Kreatif & Kewirausahaan (PKK).',
  },
};

const FOUR_YEAR_CODES = new Set([
  '1.1.1',
  '1.1.2',
  '1.2.2',
  '1.3.4',
  '1.7.2',
  '1.9.2',
  '1.9.3',
  '1.10.3',
  '1.13.3',
  '2.2.1',
  '3.1.4',
  '4.4.2',
  '5.1.3',
  '5.1.5',
  '5.1.6',
  '5.2.3',
  '5.3.2',
  '5.5.2',
  '6.3.5',
  '8.1.3',
  '8.3.2',
  '8.4.2',
  '9.4.2',
]);

export function buildGeneralMuatanNasional(isFourYear: boolean): CurriculumSubject[] {
  const englishTotal = isFourYear ? 488 : 352;
  return [
    {
      id: 'mapel_pai',
      name: 'Pendidikan Agama dan Budi Pekerti',
      group: 'A_NASIONAL',
      totalJp: isFourYear ? 426 : 318,
      jpPerGrade: isFourYear ? { X: 3, XI: 3, XII: 3, XIII: 3 } : { X: 3, XI: 3, XII: 3 },
      targetCategory: 'kebiasaan',
      chapters: [
        {
          id: 'bab_pai_1',
          title: 'Bab 1: Integritas, Kejujuran Akademik & Etos Kerja Pelajar',
          grade: 'X',
          durationMin: 15,
          xpReward: 25,
          coreConcept:
            'Nilai amanah dan kejujuran menjadi fondasi karakter pelajar Indonesia baik saat mengerjakan ujian sekolah maupun praktik bengkel/industri.',
          practicalSummary:
            'Terapkan disiplin waktu 5 jam tanpa menunda dan hindari plagiarisme dalam setiap tugas karya tulis maupun proyek praktik.',
          reflectionPrompt: 'Tuliskan satu kebiasaan jujur dan disiplin yang kamu terapkan di kelas hari ini.',
          linkedMaterialId: 'mat_agama_akhlak',
        },
        {
          id: 'bab_pai_2',
          title: 'Bab 2: Toleransi & Kerukunan di Lingkungan Sekolah Nusantara',
          grade: 'XI',
          durationMin: 15,
          xpReward: 25,
          coreConcept:
            'Keberagaman budaya dan keyakinan di sekolah Indonesia menuntut sikap saling menghormati serta kolaborasi lintas daerah.',
          practicalSummary:
            'Gunakan bahasa santun dalam diskusi kelompok kelas online dan hargai pendapat teman dari berbagai provinsi.',
          reflectionPrompt: 'Bagaimana cara membangun kerja tim yang rukun saat praktik kelompok berbeda latar belakang?',
          linkedMaterialId: 'mat_agama_akhlak',
        },
      ],
    },
    {
      id: 'mapel_ppkn',
      name: 'Pendidikan Pancasila dan Kewarganegaraan',
      group: 'A_NASIONAL',
      totalJp: isFourYear ? 284 : 212,
      jpPerGrade: isFourYear ? { X: 2, XI: 2, XII: 2, XIII: 2 } : { X: 2, XI: 2, XII: 2 },
      targetCategory: 'kebiasaan',
      chapters: [
        {
          id: 'bab_ppkn_1',
          title: 'Bab 1: Nilai Pancasila dalam Kehidupan Sekolah & Daerah',
          grade: 'X',
          durationMin: 15,
          xpReward: 25,
          coreConcept:
            'Kelima sila Pancasila menjadi pedoman musyawarah kelas, keadilan sosial di sekolah, serta tanggung jawab warga negara muda.',
          practicalSummary:
            'Hubungkan gotong royong di lingkungan kabupaten/kota asalmu dengan proyek pengabdian sekolah.',
          reflectionPrompt: 'Sebutkan contoh penerapan sila ke-5 di lingkungan sekolah atau tempat tinggalmu.',
          linkedMaterialId: 'mat_ppkn_pancasila',
        },
        {
          id: 'bab_ppkn_2',
          title: 'Bab 2: Hak, Kewajiban & Konstitusi UUD NRI 1945',
          grade: 'XI',
          durationMin: 18,
          xpReward: 25,
          coreConcept:
            'Memahami keseimbangan antara hak memperoleh pendidikan berkualitas dan kewajiban mematuhi tata tertib hukum serta etika digital.',
          practicalSummary:
            'Pastikan aktivitas digital dan komunikasi daring selalu mematuhi norma kesopanan dan aturan perundangan.',
          reflectionPrompt: 'Mengapa kewajiban warga negara harus berjalan beriringan dengan hak pribadi?',
          linkedMaterialId: 'mat_ppkn_pancasila',
        },
      ],
    },
    {
      id: 'mapel_bindo',
      name: 'Bahasa Indonesia',
      group: 'A_NASIONAL',
      totalJp: isFourYear ? 424 : 320,
      jpPerGrade: isFourYear ? { X: 4, XI: 3, XII: 2, XIII: 3 } : { X: 4, XI: 3, XII: 2 },
      targetCategory: 'kreativitas',
      chapters: [
        {
          id: 'bab_bindo_1',
          title: 'Bab 1: Teks Laporan Hasil Observasi & Prosedur Praktik',
          grade: 'X',
          durationMin: 18,
          xpReward: 30,
          coreConcept:
            'Teks prosedur dan laporan observasi memakai kalimat imperatif yang jelas, kata kerja material, dan struktur fakta objektif.',
          practicalSummary:
            'Susun laporan kegiatan praktik atau pengamatan sains dengan struktur: Pernyataan Umum, Deskripsi Bagian, dan Simpulan.',
          reflectionPrompt: 'Mengapa teks prosedur keselamatan K3 wajib disusun secara runtut?',
          linkedMaterialId: 'mat_bindo_argumentasi',
          isLanguageGameLinked: true,
        },
        {
          id: 'bab_bindo_2',
          title: 'Bab 2: Teks Argumentasi, EYD V & Karya Ilmiah Remaja',
          grade: 'XI',
          durationMin: 20,
          xpReward: 30,
          coreConcept:
            'Paragraf argumentatif memadukan tesis, data empiris, dan kaidah penulisan EYD V (ejaan baku, tanda baca, dan kalimat efektif).',
          practicalSummary:
            'Latih ketepatan kosakata baku dan penulisan kalimat efektif melalui Game Bahasa Indonesia di menu Practice & Exams.',
          reflectionPrompt: 'Perbaiki satu kalimat tidak efektif yang sering muncul di catatan harianmu.',
          linkedMaterialId: 'mat_bindo_argumentasi',
          isLanguageGameLinked: true,
        },
      ],
    },
    {
      id: 'mapel_mtk',
      name: 'Matematika',
      group: 'A_NASIONAL',
      totalJp: isFourYear ? 568 : 424,
      jpPerGrade: isFourYear ? { X: 4, XI: 4, XII: 4, XIII: 4 } : { X: 4, XI: 4, XII: 4 },
      targetCategory: 'akademik',
      chapters: [
        {
          id: 'bab_mtk_1',
          title: 'Bab 1: Persamaan Linear, Matriks & Eksponen Terapan',
          grade: 'X',
          durationMin: 22,
          xpReward: 35,
          coreConcept:
            'Sistem persamaan linear dua/tiga variabel dan sifat pangkat berguna untuk menghitung anggaran produksi, campuran bahan, dan skala gambar.',
          practicalSummary:
            'Ubah masalah cerita menjadi model aljabar variabel x dan y sebelum melakukan eliminasi atau substitusi.',
          reflectionPrompt: 'Bagaimana persamaan linear membantu menghitung kebutuhan bahan proyek sekolah?',
          linkedMaterialId: 'mat_matematika_fungsi',
        },
        {
          id: 'bab_mtk_2',
          title: 'Bab 2: Fungsi Kuadrat, Peluang & Statistika Deskriptif',
          grade: 'XI',
          durationMin: 22,
          xpReward: 35,
          coreConcept:
            'Analisis nilai puncak parabola f(x)=ax^2+bx+c serta ukuran pemusatan data (mean, median, modus) untuk membaca tren capaian nilai.',
          practicalSummary:
            'Gunakan xp = -b/(2a) untuk optimasi maksimum/minimum dan cek grafik tren nilai pada Rapor Digital.',
          reflectionPrompt: 'Kapan nilai modus lebih tepat dipakai daripada nilai rata-rata?',
          linkedMaterialId: 'mat_matematika_fungsi',
        },
      ],
    },
    {
      id: 'mapel_sejarah',
      name: 'Sejarah Indonesia',
      group: 'A_NASIONAL',
      totalJp: 108,
      jpPerGrade: isFourYear ? { X: 3, XI: 0, XII: 0, XIII: 0 } : { X: 3, XI: 0, XII: 0 },
      targetCategory: 'akademik',
      chapters: [
        {
          id: 'bab_sejarah_1',
          title: 'Bab 1: Pergerakan Nasional, Sumpah Pemuda & Proklamasi 1945',
          grade: 'X',
          durationMin: 18,
          xpReward: 25,
          coreConcept:
            'Persatuan pemuda dari seluruh daerah Nusantara sejak 1908 dan Sumpah Pemuda 1928 melahirkan kemerdekaan Indonesia 17 Agustus 1945.',
          practicalSummary:
            'Kenali tokoh perintis pendidikan, sains, dan keahlian bangsa sebagai inspirasi cita-cita Indonesia Emas 2045.',
          reflectionPrompt: 'Nilai perjuangan apa yang paling relevan bagi pelajar daerahmu saat ini?',
          linkedMaterialId: 'mat_sejarah_proklamasi',
        },
      ],
    },
    {
      id: 'mapel_bing',
      name: 'Bahasa Inggris dan Bahasa Asing Lainnya*',
      group: 'A_NASIONAL',
      totalJp: englishTotal,
      jpPerGrade: isFourYear ? { X: 3, XI: 3, XII: 4, XIII: 4 } : { X: 3, XI: 3, XII: 4 },
      targetCategory: 'cita_cita',
      note: 'Perdirjen p.307: Inggris 3 JP (X–XI) & 2 JP (XII–XIII); Bahasa Asing Pilihan 2 JP (XII–XIII).',
      chapters: [
        {
          id: 'bab_bing_1',
          title: 'Bab 1: Academic Reading, Skimming & Functional Texts',
          grade: 'X',
          durationMin: 20,
          xpReward: 30,
          coreConcept:
            'Menguasai teknik skimming (ide pokok), scanning (detail spesifik), dan manual teks prosedur berbahasa Inggris.',
          practicalSummary:
            'Biasakan membaca manual peralatan, dokumen instruksi, serta teks ilmiah singkat secara terstruktur.',
          reflectionPrompt: 'Apa perbedaan utama tujuan skimming dan scanning saat ujian?',
          linkedMaterialId: 'mat_bing_reading',
          isLanguageGameLinked: true,
        },
        {
          id: 'bab_bing_2',
          title: 'Bab 2: Vocational Communication & Bahasa Asing Pilihan (Jepang/Mandarin)',
          grade: 'XII',
          durationMin: 22,
          xpReward: 35,
          coreConcept:
            'Sesuai catatan struktur Perdirjen 07/2018, kelas XII menambah porsi Bahasa Asing Lainnya untuk memperluas kesiapan karier global dan beasiswa.',
          practicalSummary:
            'Mainkan tantangan Susun Kalimat, Listening, dan Pasangkan Istilah di Game Bahasa Interaktif.',
          reflectionPrompt: 'Susun 1 kalimat perkenalan diri profesional dalam Bahasa Inggris atau Bahasa Asing.',
          linkedMaterialId: 'mat_bing_reading',
          isLanguageGameLinked: true,
        },
      ],
    },
  ];
}

export function buildGeneralMuatanKewilayahan(isFourYear: boolean): CurriculumSubject[] {
  return [
    {
      id: 'mapel_senbud',
      name: 'Seni Budaya',
      group: 'B_KEWILAYAHAN',
      totalJp: 108,
      jpPerGrade: isFourYear ? { X: 3, XI: 0, XII: 0, XIII: 0 } : { X: 3, XI: 0, XII: 0 },
      targetCategory: 'kreativitas',
      chapters: [
        {
          id: 'bab_senbud_1',
          title: 'Bab 1: Apresiasi Seni Rupa, Musik & Wastra Daerah Nusantara',
          grade: 'X',
          durationMin: 16,
          xpReward: 25,
          coreConcept:
            'Indonesia memiliki kekayaan seni rupa, motif tekstil tradisional, gamelan, dan tari daerah sebagai identitas kreatif bangsa.',
          practicalSummary:
            'Eksplorasi ragam budaya daerah asalmu dan terapkan kepekaan estetika ke dalam proyek desain atau presentasi kelas.',
          reflectionPrompt: 'Kesenian daerah mana dari provinsimu yang paling ingin kamu kenalkan ke dunia?',
          linkedMaterialId: 'mat_senibudaya_nusantara',
        },
      ],
    },
    {
      id: 'mapel_pjok',
      name: 'Pendidikan Jasmani, Olahraga dan Kesehatan',
      group: 'B_KEWILAYAHAN',
      totalJp: 144,
      jpPerGrade: isFourYear ? { X: 2, XI: 2, XII: 0, XIII: 0 } : { X: 2, XI: 2, XII: 0 },
      targetCategory: 'kebiasaan',
      chapters: [
        {
          id: 'bab_pjok_1',
          title: 'Bab 1: Kebugaran Jasmani, Ergonomi Kerja & Kesehatan Remaja',
          grade: 'X',
          durationMin: 15,
          xpReward: 25,
          coreConcept:
            'Postur kerja ergonomis di bengkel/meja belajar, peregangan berkala, dan kebugaran kardiorespirasi menjaga fokus belajar 5 jam.',
          practicalSummary:
            'Lakukan peregangan 5 menit setiap 60 menit sesi belajar atau praktikum agar konsentrasi tetap optimal.',
          reflectionPrompt: 'Bagaimana posisi duduk atau berdiri yang aman saat praktik kerja?',
          linkedMaterialId: 'mat_pjok_kebugaran',
        },
      ],
    },
  ];
}

function buildC1SubjectsForBidang(bidangId: SmkBidangId, isFourYear: boolean): CurriculumSubject[] {
  const grade13 = isFourYear ? { XIII: 0 } : {};
  const simdig: CurriculumSubject = {
    id: 'mapel_c1_simdig',
    name: 'Simulasi dan Komunikasi Digital',
    group: 'C1_BIDANG',
    totalJp: 108,
    jpPerGrade: { X: 3, XI: 0, XII: 0, ...grade13 },
    targetCategory: 'teknologi',
    chapters: [
      {
        id: 'bab_simdig_1',
        title: 'Bab 1: Logika Algoritma, Peta Minda & Etika Kewargaan Digital',
        grade: 'X',
        durationMin: 18,
        xpReward: 30,
        coreConcept:
          'Menyusun flowchart logika, mengolah dokumen digital rapi, serta berkomunikasi secara aman dan produktif di ruang belajar daring.',
        practicalSummary:
          'Gunakan peta minda untuk memecah bab sulit menjadi sub-target belajar berdurasi 5 jam.',
        reflectionPrompt: 'Buat alur langkah singkat untuk menyelesaikan satu tugas praktik minggu ini.',
        linkedMaterialId: 'mat_informatika_algo',
      },
    ],
  };

  if (bidangId === 'teknologi_rekayasa' || bidangId === 'tik' || bidangId === 'energi_pertambangan') {
    const fisikaWeekly = bidangId === 'energi_pertambangan' ? 4 : 3;
    return [
      simdig,
      {
        id: 'mapel_c1_fisika',
        name: 'Fisika',
        group: 'C1_BIDANG',
        totalJp: fisikaWeekly * 36,
        jpPerGrade: { X: fisikaWeekly, XI: 0, XII: 0, ...grade13 },
        targetCategory: 'praktikum',
        chapters: [
          {
            id: 'bab_c1_fis_1',
            title: 'Bab 1: Besaran, Pengukuran Presisi, Gaya & Kelistrikan Dasar',
            grade: 'X',
            durationMin: 20,
            xpReward: 35,
            coreConcept:
              'Pengukuran jangka sorong/mikrometer, Hukum Newton (F = m·a), usaha-energi, serta Hukum Ohm (V = I·R) menjadi dasar seluruh teknik.',
            practicalSummary:
              'Selalu cek satuan SI dan ketelitian alat ukur sebelum memulai perakitan atau pengujian di bengkel.',
            reflectionPrompt: 'Jika tegangan 12V melewati hambatan 4 Ohm, berapa kuat arusnya?',
            linkedMaterialId: 'mat_fisika_newton',
          },
        ],
      },
      {
        id: 'mapel_c1_kimia',
        name: 'Kimia',
        group: 'C1_BIDANG',
        totalJp: 108,
        jpPerGrade: { X: 3, XI: 0, XII: 0, ...grade13 },
        targetCategory: 'praktikum',
        chapters: [
          {
            id: 'bab_c1_kim_1',
            title: 'Bab 1: Struktur Materi, Reaksi Redoks, Korosi & Keselamatan Bahan',
            grade: 'X',
            durationMin: 18,
            xpReward: 30,
            coreConcept:
              'Memahami ikatan kimia, sifat bahan logam/polimer, reaksi oksidasi-reduksi (korosi), dan simbol B3 di laboratorium/bengkel.',
            practicalSummary:
              'Kenali label MSDS bahan kimia, pelarut, atau baterai sebelum menggunakannya di bengkel kerja.',
            reflectionPrompt: 'Bagaimana cara mencegah korosi pada peralatan logam bengkel?',
            linkedMaterialId: 'mat_kimia_stoikiometri',
          },
        ],
      },
    ];
  }

  if (bidangId === 'kesehatan_sosial' || bidangId === 'agribisnis' || bidangId === 'kemaritiman') {
    return [
      simdig,
      {
        id: 'mapel_c1_fis_terapan',
        name: bidangId === 'kemaritiman' ? 'Fisika Terapan' : 'Fisika',
        group: 'C1_BIDANG',
        totalJp: 72,
        jpPerGrade: { X: 2, XI: 0, XII: 0, ...grade13 },
        targetCategory: 'praktikum',
        chapters: [
          {
            id: 'bab_c1_fister_1',
            title: 'Bab 1: Fluida, Tekanan Hidrostatis, Suhu & Alat Ukur Terapan',
            grade: 'X',
            durationMin: 18,
            xpReward: 30,
            coreConcept:
              'Konsep tekanan fluida, kesetimbangan suhu, dan kalibrasi instrumen ukur sangat krusial di lab kesehatan, pertanian, dan kelautan.',
            practicalSummary:
              'Catat hasil pengukuran suhu, pH, atau tekanan secara konsisten untuk menjamin keakuratan data praktik.',
            reflectionPrompt: 'Mengapa tekanan hidrostatis bertambah seiring kedalaman?',
            linkedMaterialId: 'mat_fisika_newton',
          },
        ],
      },
      {
        id: 'mapel_c1_bio',
        name: bidangId === 'kemaritiman' ? 'Biologi Perikanan / Terapan' : 'Biologi',
        group: 'C1_BIDANG',
        totalJp: bidangId === 'agribisnis' ? 108 : 72,
        jpPerGrade: { X: bidangId === 'agribisnis' ? 3 : 2, XI: 0, XII: 0, ...grade13 },
        targetCategory: 'praktikum',
        chapters: [
          {
            id: 'bab_c1_bio_1',
            title: 'Bab 1: Sel, Anatomi Dasar, Mikrobiologi & Ekosistem Nusantara',
            grade: 'X',
            durationMin: 20,
            xpReward: 30,
            coreConcept:
              'Memahami struktur sel, peran mikroorganisme, nutrisi jaringan hidup, serta sanitasi lingkungan kerja biologis.',
            practicalSummary:
              'Terapkan prosedur sterilisasi dan biosekuriti untuk mencegah kontaminasi pada sampel maupun produk.',
            reflectionPrompt: 'Sebutkan dua alasan prosedur aseptik wajib dilakukan di laboratorium.',
            linkedMaterialId: 'mat_biologi_sel',
          },
        ],
      },
      {
        id: 'mapel_c1_kim_terapan',
        name: 'Kimia',
        group: 'C1_BIDANG',
        totalJp: 72,
        jpPerGrade: { X: 2, XI: 0, XII: 0, ...grade13 },
        targetCategory: 'praktikum',
        chapters: [
          {
            id: 'bab_c1_kimter_1',
            title: 'Bab 1: Larutan, Konsentrasi Molaritas, Asam-Basa & pH',
            grade: 'X',
            durationMin: 18,
            xpReward: 30,
            coreConcept:
              'Menghitung kadar larutan (persen massa, molaritas) dan mengendalikan tingkat keasaman (pH) dalam praktik.',
            practicalSummary:
              'Gunakan indikator atau pH meter terkalibrasi sebelum mencampurkan reagen atau larutan nutrisi.',
            reflectionPrompt: 'Berapakah rentang pH netral pada skala pH?',
            linkedMaterialId: 'mat_kimia_stoikiometri',
          },
        ],
      },
    ];
  }

  if (bidangId === 'bisnis_manajemen') {
    return [
      simdig,
      {
        id: 'mapel_c1_ekbis',
        name: 'Ekonomi Bisnis',
        group: 'C1_BIDANG',
        totalJp: 72,
        jpPerGrade: { X: 2, XI: 0, XII: 0, ...grade13 },
        targetCategory: 'akademik',
        chapters: [
          {
            id: 'bab_c1_ekbis_1',
            title: 'Bab 1: Kelangkaan, Permintaan-Penawaran & Kalkulasi Biaya Usaha',
            grade: 'X',
            durationMin: 18,
            xpReward: 30,
            coreConcept:
              'Menganalisis perilaku konsumen, titik keseimbangan pasar, serta menghitung Break Even Point (BEP) bisnis.',
            practicalSummary:
              'Pisahkan biaya tetap (fixed cost) dan biaya variabel sebelum menetapkan harga jual produk.',
            reflectionPrompt: 'Bagaimana hukum permintaan bekerja ketika harga barang naik?',
          },
        ],
      },
      {
        id: 'mapel_c1_adum',
        name: 'Administrasi Umum',
        group: 'C1_BIDANG',
        totalJp: 72,
        jpPerGrade: { X: 2, XI: 0, XII: 0, ...grade13 },
        targetCategory: 'akademik',
        chapters: [
          {
            id: 'bab_c1_adum_1',
            title: 'Bab 1: Tata Kelola Dokumen Kantor, Arsip & SOP Layanan',
            grade: 'X',
            durationMin: 16,
            xpReward: 25,
            coreConcept:
              'Sistem kearsipan kronologis/abjad/subjek dan pencatatan transaksi administrasi yang tertib.',
            practicalSummary:
              'Terapkan penamaan file digital yang konsisten agar dokumen usaha mudah dilacak dalam hitungan detik.',
            reflectionPrompt: 'Mengapa sistem arsip digital mempercepat audit transaksi?',
          },
        ],
      },
      {
        id: 'mapel_c1_ipa',
        name: 'IPA',
        group: 'C1_BIDANG',
        totalJp: 72,
        jpPerGrade: { X: 2, XI: 0, XII: 0, ...grade13 },
        targetCategory: 'praktikum',
        chapters: [
          {
            id: 'bab_c1_ipa_1',
            title: 'Bab 1: Mitigasi Bencana, Kesehatan Kerja & Pengelolaan Limbah Usaha',
            grade: 'X',
            durationMin: 16,
            xpReward: 25,
            coreConcept:
              'Penerapan ilmu alam untuk ergonomi perkantoran, efisiensi energi gedung, dan pengelolaan limbah ramah lingkungan.',
            practicalSummary:
              'Pastikan pencahayaan dan sirkulasi ruang belajar/kerja memenuhi standar kesehatan.',
            reflectionPrompt: 'Sebutkan satu langkah penghematan energi di lingkungan kantor atau sekolah.',
          },
        ],
      },
    ];
  }

  if (bidangId === 'pariwisata') {
    return [
      simdig,
      {
        id: 'mapel_c1_ipater',
        name: 'IPA Terapan',
        group: 'C1_BIDANG',
        totalJp: 108,
        jpPerGrade: { X: 3, XI: 0, XII: 0, ...grade13 },
        targetCategory: 'praktikum',
        chapters: [
          {
            id: 'bab_c1_ipater_1',
            title: 'Bab 1: Gizi Pangan, Sanitasi Higienitas & Reaksi Bahan Jasa Wisata',
            grade: 'X',
            durationMin: 18,
            xpReward: 30,
            coreConcept:
              'Prinsip suhu penyimpanan bahan, reaksi kimia dasar tata boga/kosmetika, serta standar kebersihan lingkungan jasa.',
            practicalSummary:
              'Jaga zona suhu aman pangan dan sterilitas perlengkapan kerja sebelum melayani tamu.',
            reflectionPrompt: 'Mengapa pemisahan talenan bahan mentah dan matang wajib diterapkan?',
          },
        ],
      },
      {
        id: 'mapel_c1_kepar',
        name: 'Kepariwisataan',
        group: 'C1_BIDANG',
        totalJp: 108,
        jpPerGrade: { X: 3, XI: 0, XII: 0, ...grade13 },
        targetCategory: 'cita_cita',
        chapters: [
          {
            id: 'bab_c1_kepar_1',
            title: 'Bab 1: Sapta Pesona Indonesia, Ekowisata & Hospitality Excellence',
            grade: 'X',
            durationMin: 18,
            xpReward: 30,
            coreConcept:
              'Tujuh unsur Sapta Pesona (Aman, Tertib, Bersih, Sejuk, Indah, Ramah, Kenangan) dalam industri pariwisata daerah.',
            practicalSummary:
              'Padukan keramahan lokal Nusantara dengan kemampuan bahasa asing untuk menyambut wisatawan.',
            reflectionPrompt: 'Apa potensi wisata unggulan di kabupaten/kota tempat tinggalmu?',
            isLanguageGameLinked: true,
          },
        ],
      },
    ];
  }

  // seni_ekraf
  return [
    simdig,
    {
      id: 'mapel_c1_tinjauan_seni',
      name: 'Tinjauan Seni',
      group: 'C1_BIDANG',
      totalJp: 72,
      jpPerGrade: { X: 2, XI: 0, XII: 0, ...grade13 },
      targetCategory: 'kreativitas',
      chapters: [
        {
          id: 'bab_c1_tinjauan_1',
          title: 'Bab 1: Sejarah Gaya Seni, Estetika Nusantara & Kritik Karya',
          grade: 'X',
          durationMin: 18,
          xpReward: 30,
          coreConcept:
            'Membedah unsur rupa, harmoni komposisi, dan makna simbolik dalam seni rupa, pertunjukan, kriya, serta media digital.',
          practicalSummary:
            'Dokumentasikan referensi visual daerah Indonesia sebelum membuat konsep sketsa atau storyboard.',
          reflectionPrompt: 'Unsur estetika tradisional apa yang menarik diadaptasi ke karya modern?',
          linkedMaterialId: 'mat_senibudaya_nusantara',
        },
      ],
    },
    {
      id: 'mapel_c1_kreativitas',
      name: 'Dasar-dasar Kreativitas',
      group: 'C1_BIDANG',
      totalJp: 72,
      jpPerGrade: { X: 2, XI: 0, XII: 0, ...grade13 },
      targetCategory: 'kreativitas',
      chapters: [
        {
          id: 'bab_c1_kreatif_1',
          title: 'Bab 1: Proses Berpikir Divergen, Eksplorasi Ide & Prototipe Cepat',
          grade: 'X',
          durationMin: 18,
          xpReward: 30,
          coreConcept:
            'Teknik brainstorming terstruktur, moodboard, dan iterasi purwarupa untuk melahirkan karya kreatif bernilai ekonomi.',
          practicalSummary:
            'Buat minimal 3 sketsa alternatif sebelum memutuskan desain final proyekmu.',
          reflectionPrompt: 'Bagaimana membedakan tahap eksplorasi ide dengan tahap kurasi?',
        },
      ],
    },
  ];
}

function buildC2AndC3ForMajor(
  major: SmkMajor | null,
  isFourYear: boolean
): CurriculumSubject[] {
  const grade13Zero = isFourYear ? { XIII: 0 } : {};
  if (!major) {
    return [
      {
        id: 'mapel_c2_general',
        name: 'Dasar Program Keahlian Pilihan (Pilih 128 Jurusan SMK)',
        group: 'C2_PROGRAM',
        totalJp: 360,
        jpPerGrade: { X: 10, XI: 0, XII: 0, ...grade13Zero },
        targetCategory: 'praktikum',
        chapters: [
          {
            id: 'bab_c2_pick',
            title: 'Bab 1: Eksplorasi Peta 128 Kompetensi Keahlian SMK Indonesia',
            grade: 'X',
            durationMin: 12,
            xpReward: 25,
            coreConcept:
              'Pilih salah satu dari 128 kompetensi keahlian sesuai Perdirjen 07/D.D5/KK/2018 untuk membuka silabus C2 & C3 lengkap beserta alat praktiknya.',
            practicalSummary:
              'Klik tombol Pilih Jurusan SMK di bagian atas agar Randy & Ana menyiapkan materi praktikum spesifik untukmu.',
            reflectionPrompt: 'Bidang keahlian SMK mana yang paling sesuai dengan cita-citamu?',
          },
        ],
      },
    ];
  }

  const tools = major.practiceTools;
  const pkkJp = isFourYear ? 864 : 524;

  const c2Subjects: CurriculumSubject[] = [
    {
      id: `mapel_c2_${major.id}_1`,
      name: `Dasar-Dasar ${major.program}`,
      group: 'C2_PROGRAM',
      totalJp: 180,
      jpPerGrade: { X: 5, XI: 0, XII: 0, ...grade13Zero },
      targetCategory: 'praktikum',
      chapters: [
        {
          id: `bab_c2_${major.id}_1a`,
          title: `Bab 1: Pengenalan K3LH, SOP & Alat Inti (${tools[0]})`,
          grade: 'X',
          durationMin: 20,
          xpReward: 35,
          coreConcept: `Standar Keselamatan, Kesehatan Kerja, dan Lingkungan Hidup (K3LH) serta kalibrasi awal ${tools[0]} pada program ${major.program}.`,
          practicalSummary: `Selalu lakukan pemeriksaan prapakai pada ${tools[0]} sebelum mengeksekusi langkah kerja utama.`,
          reflectionPrompt: `Sebutkan 2 risiko kerja di lab/bengkel ${major.name} dan cara mitigasinya.`,
        },
        {
          id: `bab_c2_${major.id}_1b`,
          title: `Bab 2: Teknik Pengukuran, Gambar/Rancangan & Pemeliharaan ${tools[1]}`,
          grade: 'X',
          durationMin: 22,
          xpReward: 35,
          coreConcept: `Membaca spesifikasi teknis, ukuran toleransi, serta prosedur pengoperasian ${tools[1]} sesuai standar industri.`,
          practicalSummary: `Catat setiap hasil pembacaan atau parameter operasi ${tools[1]} dalam lembar kerja praktik.`,
          reflectionPrompt: `Mengapa ketelitian parameter awal menentukan mutu hasil praktik ${major.name}?`,
        },
      ],
    },
    {
      id: `mapel_c2_${major.id}_2`,
      name: `Teknik Dasar Praktik ${major.bidangLabel}`,
      group: 'C2_PROGRAM',
      totalJp: 144,
      jpPerGrade: { X: 4, XI: 0, XII: 0, ...grade13Zero },
      targetCategory: 'teknologi',
      chapters: [
        {
          id: `bab_c2_${major.id}_2a`,
          title: `Bab 1: Alur Kerja Dasar & Dokumentasi Hasil Uji (${tools[2]})`,
          grade: 'X',
          durationMin: 18,
          xpReward: 30,
          coreConcept: `Menghubungkan teori sains C1 dengan penggunaan langsung ${tools[2]} untuk menghasilkan luaran praktik yang terukur.`,
          practicalSummary: `Gunakan daftar periksa inspeksi mutu agar setiap proyek kecil di Kelas X siap naik tingkat ke Kelas XI.`,
          reflectionPrompt: `Bagaimana memverifikasi hasil kerja memakai ${tools[2]}?`,
        },
      ],
    },
  ];

  const c3Subjects: CurriculumSubject[] = [
    {
      id: `mapel_c3_${major.id}_core1`,
      name: `Kompetensi Inti I: Operasi & Praktik ${major.name}`,
      group: 'C3_KOMPETENSI',
      totalJp: isFourYear ? 720 : 490,
      jpPerGrade: isFourYear
        ? { X: 0, XI: 7, XII: 7, XIII: 6 }
        : { X: 0, XI: 7, XII: 7 },
      targetCategory: 'praktikum',
      chapters: [
        {
          id: `bab_c3_${major.id}_1a`,
          title: `Bab 1: Eksekusi Proyek Terpadu (${tools[0]} & ${tools[1]})`,
          grade: 'XI',
          durationMin: 25,
          xpReward: 40,
          coreConcept: `${major.practiceFocus} Bab ini memandu prosedur kerja berurutan dari persiapan stasiun kerja hingga eksekusi teknis.`,
          practicalSummary: `Ikuti panduan Randy & Ana pada Bengkel Praktik untuk melatih kecepatan dan presisi kerja ${major.name}.`,
          reflectionPrompt: `Jelaskan langkah paling menentukan pada tahap eksekusi proyek ${major.name}.`,
        },
        {
          id: `bab_c3_${major.id}_1b`,
          title: `Bab 2: Troubleshooting, Kalibrasi Lanjut & Standar Industri (${major.regionHub})`,
          grade: 'XII',
          durationMin: 25,
          xpReward: 45,
          coreConcept: `Mendiagnosis penyimpangan proses kerja, melakukan perbaikan tepat sasaran, dan memenuhi standar uji kompetensi LSP/industri.`,
          practicalSummary: `Dokumentasikan studi kasus troubleshooting pada portofolio digital agar siap menghadapi Uji Kompetensi Keahlian (UKK).`,
          reflectionPrompt: `Jika hasil pengujian awal meleset dari standar, langkah diagnostik apa yang dilakukan pertama kali?`,
        },
      ],
    },
    {
      id: `mapel_c3_${major.id}_core2`,
      name: `Kompetensi Inti II: Uji Mutu & Kendali ${major.program}`,
      group: 'C3_KOMPETENSI',
      totalJp: isFourYear ? 648 : 420,
      jpPerGrade: isFourYear
        ? { X: 0, XI: 6, XII: 6, XIII: 6 }
        : { X: 0, XI: 6, XII: 6 },
      targetCategory: 'praktikum',
      chapters: [
        {
          id: `bab_c3_${major.id}_2a`,
          title: `Bab 1: Pengujian Kinerja & Jaminan Mutu Memakai ${tools[2]}`,
          grade: 'XI',
          durationMin: 22,
          xpReward: 40,
          coreConcept: `Setiap produk/jasa lulusan ${major.name} wajib lolos inspeksi kualitas, efisiensi waktu, dan dokumentasi serah terima.`,
          practicalSummary: `Latih ketelitian inspeksi akhir dan siapkan jadwal praktik 5 jam di TARGET+ untuk mengunci konsistensi skill.`,
          reflectionPrompt: `Apa kriteria utama produk/layanan ${major.name} dinyatakan layak serah terima?`,
        },
      ],
    },
    {
      id: `mapel_c3_${major.id}_pkk`,
      name: 'Produk Kreatif dan Kewirausahaan (PKK)',
      group: 'C3_KOMPETENSI',
      totalJp: pkkJp,
      jpPerGrade: isFourYear
        ? { X: 0, XI: 7, XII: 8, XIII: 9 }
        : { X: 0, XI: 7, XII: 8 },
      targetCategory: 'kreativitas',
      note: 'Resmi Perdirjen 07/2018: 524 JP (Program 3 Tahun) / 864 JP (Program 4 Tahun).',
      chapters: [
        {
          id: `bab_c3_${major.id}_pkk1`,
          title: `Bab 1: Merancang Purwarupa Produk/Jasa ${major.name} Bernilai Jual`,
          grade: 'XI',
          durationMin: 20,
          xpReward: 35,
          coreConcept: `Mengubah keahlian ${major.name} menjadi produk/layanan nyata lengkap dengan analisis peluang pasar lokal dan HPP.`,
          practicalSummary: `Hitung biaya bahan, jam kerja, dan tentukan keunggulan produk bagi masyarakat di wilayahmu.`,
          reflectionPrompt: `Produk atau jasa apa dari jurusan ${major.name} yang paling dibutuhkan daerahmu?`,
        },
        ...(isFourYear
          ? [
              {
                id: `bab_c3_${major.id}_pkk2`,
                title: 'Bab 2 (Kelas XIII): Praktik Kerja Lapangan (PKL) & Skala Usaha Industri',
                grade: 'XIII' as const,
                durationMin: 25,
                xpReward: 50,
                coreConcept:
                  'Program 4 Tahun Perdirjen 07/2018 membekali Kelas XIII dengan pendalaman proyek industri nyata dan kesiapan wirausaha mandiri.',
                practicalSummary:
                  'Susun laporan proyek akhir industri dan evaluasi KPI mutu bersama pembimbing sekolah serta DUDI.',
                reflectionPrompt:
                  'Bagaimana strategi skala usaha agar proyek SMK mampu bersaing di pasar regional?',
              },
            ]
          : []),
      ],
    },
  ];

  return [...c2Subjects, ...c3Subjects];
}

export function getPerdirjenCurriculumForMajor(major: SmkMajor | null): MajorCurriculumSpec {
  const isFourYear = Boolean(major && FOUR_YEAR_CODES.has(major.code));
  const isFishingVessel = major?.code === '6.1.1' || major?.code === '6.1.2';

  const totalProgramJp = isFourYear ? 6648 : isFishingVessel ? 5052 : 5016;
  const weeklyTotals = isFourYear
    ? { X: 46, XI: 48, XII: 48, XIII: 48 }
    : { X: isFishingVessel ? 47 : 46, XI: 48, XII: 48 };

  const subjects: CurriculumSubject[] = [
    ...buildGeneralMuatanNasional(isFourYear),
    ...buildGeneralMuatanKewilayahan(isFourYear),
    ...(major ? buildC1SubjectsForBidang(major.bidangId, isFourYear) : buildC1SubjectsForBidang('tik', isFourYear)),
    ...buildC2AndC3ForMajor(major, isFourYear),
  ];

  return {
    durationYears: isFourYear ? 4 : 3,
    totalProgramJp,
    weeklyTotals,
    subjects,
  };
}

// =========================================================================
// GABUNGAN GAME BAHASA (Combined Language Game Engine)
// Linked to Perdirjen Muatan Nasional (Bahasa Indonesia & Bahasa Inggris/Asing)
// =========================================================================

export type LanguageChallengeType = 'sentence_builder' | 'listening_choice' | 'pair_match';

export interface SentenceBuilderChallenge {
  id: string;
  type: 'sentence_builder';
  prompt: string;
  indonesianMeaning: string;
  tokens: string[];
  correctTokens: string[];
  mentorNote: string;
  voiceText: string;
}

export interface ListeningChoiceChallenge {
  id: string;
  type: 'listening_choice';
  prompt: string;
  spokenAudioText: string;
  spokenSubtitle: string;
  options: string[];
  correctIndex: number;
  mentorNote: string;
}

export interface PairMatchChallenge {
  id: string;
  type: 'pair_match';
  prompt: string;
  pairs: Array<{ id: string; left: string; right: string }>;
  mentorNote: string;
}

export type LanguageChallenge =
  | SentenceBuilderChallenge
  | ListeningChoiceChallenge
  | PairMatchChallenge;

export interface LanguageGameTrack {
  id: string;
  title: string;
  subjectTag: string;
  gradeTag: string;
  jpNote: string;
  description: string;
  xpReward: number;
  challenges: LanguageChallenge[];
}

export const LANGUAGE_GAME_TRACKS: LanguageGameTrack[] = [
  {
    id: 'lang_eng_vocational',
    title: 'Bahasa Inggris Akademik & Kejuruan',
    subjectTag: 'Muatan Nasional · Bahasa Inggris',
    gradeTag: 'Kelas X–XII',
    jpNote: '3 JP/mgg (X–XI) · 2 JP/mgg (XII)',
    description:
      'Susun kalimat instruksi K3/akademik, uji pendengaran suara mentor alami, dan pasangkan kosakata karier.',
    xpReward: 45,
    challenges: [
      {
        id: 'eng_1',
        type: 'sentence_builder',
        prompt: 'Susun kalimat instruksi keselamatan bengkel yang tepat:',
        indonesianMeaning: 'Selalu pakai kacamata pelindung sebelum memulai praktik.',
        tokens: ['practice', 'Always', 'safety', 'wear', 'glasses', 'before', 'starting'],
        correctTokens: ['Always', 'wear', 'safety', 'glasses', 'before', 'starting', 'practice'],
        mentorNote: 'Kalimat imperatif selalu diawali kata kerja dasar (wear) atau keterangan frekuensi (Always wear).',
        voiceText: 'Always wear safety glasses before starting practice.',
      },
      {
        id: 'eng_2',
        type: 'listening_choice',
        prompt: 'Putar suara pemandu dan pilih terjemahan / maksud yang paling tepat:',
        spokenAudioText: 'Please calibrate the measuring tool carefully to achieve accurate test results.',
        spokenSubtitle: 'Dengarkan kalimat instruksi laboratorium dengan saksama.',
        options: [
          'Tolong kalibrasi alat ukur dengan teliti untuk memperoleh hasil uji yang akurat.',
          'Matikan seluruh panel listrik sebelum ruang praktik dibuka.',
          'Simpan buku pelajaran di rak perpustakaan setelah jam istirahat.',
          'Tulis ringkasan sejarah proklamasi kemerdekaan di buku catatan.',
        ],
        correctIndex: 0,
        mentorNote: '"Calibrate" berarti mengkalibrasi dan "accurate test results" bermakna hasil uji akurat.',
      },
      {
        id: 'eng_3',
        type: 'pair_match',
        prompt: 'Pasangkan istilah teknis Bahasa Inggris dengan arti Bahasa Indonesia yang tepat:',
        pairs: [
          { id: 'p1', left: 'Blueprint', right: 'Cetak Biru Rancangan' },
          { id: 'p2', left: 'Maintenance', right: 'Pemeliharaan Berkala' },
          { id: 'p3', left: 'Deadline', right: 'Batas Waktu (5 Jam)' },
          { id: 'p4', left: 'Scholarship', right: 'Beasiswa Pendidikan' },
        ],
        mentorNote: 'Menguasai istilah kerja dan akademik membantumu membaca manual standar internasional.',
      },
    ],
  },
  {
    id: 'lang_indo_eydv',
    title: 'Bahasa Indonesia — EYD V & Teks Ilmiah',
    subjectTag: 'Muatan Nasional · Bahasa Indonesia',
    gradeTag: 'Kelas X–XII',
    jpNote: '4 JP (X) · 3 JP (XI) · 2 JP (XII)',
    description:
      'Rangkai kalimat baku berstandar EYD V, kenali struktur teks argumentasi, dan padankan kata baku.',
    xpReward: 40,
    challenges: [
      {
        id: 'indo_1',
        type: 'sentence_builder',
        prompt: 'Susun kalimat efektif berstandar EYD V untuk teks laporan ilmiah:',
        indonesianMeaning: 'Susun urutan Subjek + Predikat + Objek + Keterangan yang logis.',
        tokens: [
          'mengukur',
          'Siswa SMK',
          'di laboratorium',
          'tingkat keasaman larutan',
          'dengan teliti',
        ],
        correctTokens: [
          'Siswa SMK',
          'mengukur',
          'tingkat keasaman larutan',
          'dengan teliti',
          'di laboratorium',
        ],
        mentorNote: 'Kalimat efektif memadukan pola SPOK yang ringkas, jelas, dan bebas pleonasme.',
        voiceText: 'Siswa SMK mengukur tingkat keasaman larutan dengan teliti di laboratorium.',
      },
      {
        id: 'indo_2',
        type: 'listening_choice',
        prompt: 'Dengarkan pernyataan dan pilih kelompok kata baku sesuai KBBI & EYD V:',
        spokenAudioText: 'Analisis praktik dilakukan secara objektif sesuai jadwal produktivitas.',
        spokenSubtitle: 'Perhatikan pelafalan kata baku serapan.',
        options: [
          'Analisa — praktek — obyektif — jadual — produktifitas',
          'Analisis — praktik — objektif — jadwal — produktivitas',
          'Analisis — praktek — objektif — jadwal — produktifitas',
          'Analisa — praktik — obyektif — jadual — produktivitas',
        ],
        correctIndex: 1,
        mentorNote: 'Bentuk baku KBBI adalah analisis, praktik, objektif, jadwal, dan produktivitas.',
      },
      {
        id: 'indo_3',
        type: 'pair_match',
        prompt: 'Pasangkan jenis teks Bahasa Indonesia dengan fungsi utamanya:',
        pairs: [
          { id: 'i1', left: 'Teks Prosedur', right: 'Langkah kerja urut dan jelas' },
          { id: 'i2', left: 'Teks Argumentasi', right: 'Meyakinkan pembaca dengan data' },
          { id: 'i3', left: 'Teks Observasi', right: 'Memaparkan hasil pengamatan objektif' },
          { id: 'i4', left: 'Ringkasan Eksekutif', right: 'Intisari padat sebuah laporan' },
        ],
        mentorNote: 'Keterampilan membedakan struktur teks mempermudah penyusunan laporan PKL dan esai beasiswa.',
      },
    ],
  },
  {
    id: 'lang_maritime_tech',
    title: 'Maritime & Technical English (Kejuruan)',
    subjectTag: 'SMK Kemaritiman & Rekayasa',
    gradeTag: 'Kelas XI–XIII',
    jpNote: 'Kompetensi C3 & Bahasa Inggris Teknis',
    description:
      'Latihan komunikasi standar pelayaran (SMCP), manufaktur, dan perintah bengkel presisi.',
    xpReward: 50,
    challenges: [
      {
        id: 'mar_1',
        type: 'sentence_builder',
        prompt: 'Susun perintah standar inspeksi mesin & kapal:',
        indonesianMeaning: 'Periksa pengukur tekanan sebelum menghidupkan generator utama.',
        tokens: ['pressure', 'Check', 'the', 'before', 'gauge', 'starting', 'the', 'main', 'generator'],
        correctTokens: ['Check', 'the', 'pressure', 'gauge', 'before', 'starting', 'the', 'main', 'generator'],
        mentorNote: 'Urutan frasa benda "the pressure gauge" dan "the main generator" harus tepat agar instruksi tidak ambigu.',
        voiceText: 'Check the pressure gauge before starting the main generator.',
      },
      {
        id: 'mar_2',
        type: 'listening_choice',
        prompt: 'Dengarkan pesan ruang kemudi/bengkel dan pilih respons paling aman:',
        spokenAudioText: 'Warning! Engine temperature is rising above normal operating limit.',
        spokenSubtitle: 'Pesan darurat teknis dari panel indikator.',
        options: [
          'Lakukan pengecekan sistem pendingin dan turunkan beban kerja sesuai SOP.',
          'Tingkatkan putaran mesin hingga batas maksimum.',
          'Abaikan alarm karena tidak memengaruhi keselamatan.',
          'Tutup seluruh ventilasi ruang kerja agar tetap hangat.',
        ],
        correctIndex: 0,
        mentorNote: 'Ketika indikator suhu melewati batas normal, keselamatan menuntut pemeriksaan pendingin dan penurunan beban.',
      },
      {
        id: 'mar_3',
        type: 'pair_match',
        prompt: 'Pasangkan istilah maritim & teknik dengan maknanya:',
        pairs: [
          { id: 'm1', left: 'Starboard', right: 'Sisi kanan kapal' },
          { id: 'm2', left: 'Circuit Breaker', right: 'Pemutus arus proteksi' },
          { id: 'm3', left: 'Troubleshooting', right: 'Pelacakan sumber gangguan' },
          { id: 'm4', left: 'Quality Control', right: 'Pemeriksaan mutu akhir' },
        ],
        mentorNote: 'Istilah ini sering muncul di sertifikasi keahlian dan wawancara perusahaan multinasional.',
      },
    ],
  },
  {
    id: 'lang_foreign_elective',
    title: 'Bahasa Asing Pilihan — Jepang & Mandarin Dasar',
    subjectTag: 'Muatan Nasional · Bahasa Asing Lainnya*',
    gradeTag: 'Kelas XII–XIII',
    jpNote: 'Sesuai Catatan Perdirjen p.307 (2 JP/mgg)',
    description:
      'Kosakata kerja internasional (Jepang Kaizen & Mandarin Dasar) untuk persiapan kerja global & magang.',
    xpReward: 50,
    challenges: [
      {
        id: 'for_1',
        type: 'sentence_builder',
        prompt: 'Susun kalimat sopan perkenalan pelajar dalam Bahasa Jepang (Romaji):',
        indonesianMeaning: 'Halo, saya siswa SMK dari Indonesia.',
        tokens: ['Konnichiwa,', 'watashi', 'wa', 'Indonesia', 'no', 'seito', 'desu'],
        correctTokens: ['Konnichiwa,', 'watashi', 'wa', 'Indonesia', 'no', 'seito', 'desu'],
        mentorNote: 'Partikel "wa" menandai topik kalimat dan "desu" menutup pernyataan sopan.',
        voiceText: 'Konnichiwa, watashi wa Indonesia no seito desu.',
      },
      {
        id: 'for_2',
        type: 'listening_choice',
        prompt: 'Dengarkan istilah budaya kerja Jepang (5S) dan pilih arti yang benar:',
        spokenAudioText: 'Anzen daiichi! Keselamatan kerja adalah prioritas utama.',
        spokenSubtitle: 'Slogan keselamatan standar pabrik & bengkel Jepang.',
        options: [
          'Anzen Daiichi — Utamakan Keselamatan Kerja',
          'Ohayou Gozaimasu — Selamat Malam',
          'Sayonara — Selamat Datang di Kelas',
          'Arigatou — Mohon Maaf Atas Kesalahan',
        ],
        correctIndex: 0,
        mentorNote: 'Di industri otomotif, manufaktur, dan kesehatan Jepang, "Anzen Daiichi" selalu diucapkan sebelum shift kerja.',
      },
      {
        id: 'for_3',
        type: 'pair_match',
        prompt: 'Pasangkan kosakata kerja Jepang/Mandarin dengan artinya:',
        pairs: [
          { id: 'f1', left: 'Kaizen (改善)', right: 'Perbaikan berkelanjutan' },
          { id: 'f2', left: 'Seiri & Seiton', right: 'Ringkas & Rapi (5S)' },
          { id: 'f3', left: 'Ni Hao (你好)', right: 'Halo / Salam sapa Mandarin' },
          { id: 'f4', left: 'Xie Xie (谢谢)', right: 'Terima kasih (Mandarin)' },
        ],
        mentorNote: 'Bekal Bahasa Asing Lainnya membuka peluang magang dan kerja ke Jepang maupun kawasan Asia Timur.',
      },
    ],
  },
];
