import type {
  AchievementBadge,
  ClassScheduleItem,
  ForumPost,
  LearningMaterial,
  PelajarProfileState,
  QuizQuestion,
  SchoolClassGroup,
  StudentRosterEntry,
  StudyProgram,
  TargetCategory,
} from '../types/pelajar';

export const FIVE_HOURS_MS = 5 * 60 * 60 * 1000;

export const TARGET_CATEGORY_META: Record<
  TargetCategory,
  { label: string; shortLabel: string; description: string }
> = {
  akademik: {
    label: 'Akademik & Mata Pelajaran',
    shortLabel: 'Akademik',
    description: 'Matematika, IPA, Bahasa, dan penguasaan materi kelas.',
  },
  teknologi: {
    label: 'Teknologi & Coding',
    shortLabel: 'Teknologi',
    description: 'Pemrograman, logika algoritma, dan literasi AI sekolah.',
  },
  kreativitas: {
    label: 'Kreativitas & Karya Tulis',
    shortLabel: 'Kreativitas',
    description: 'Esai ilmiah, presentasi, dan proyek desain kreatif.',
  },
  praktikum: {
    label: 'Praktikum & Eksperimen Lab',
    shortLabel: 'Praktikum',
    description: 'Laporan eksperimen sains, simulasi lab, dan proyek STEM.',
  },
  kebiasaan: {
    label: 'Kebiasaan Belajar Positif',
    shortLabel: 'Kebiasaan',
    description: 'Membaca buku pagi, merangkum catatan, dan disiplin waktu.',
  },
  cita_cita: {
    label: 'Persiapan Cita-Cita & OSN',
    shortLabel: 'Cita-Cita',
    description: 'Latihan HOTS, UTBK/SNBT, dan pembinaan olimpiade.',
  },
};

export const DREAM_GOALS = [
  'Insinyur Kecerdasan Buatan (AI)',
  'Dokter & Peneliti Kesehatan',
  'Guru & Pendidik Inovatif',
  'Arsitek Kota Berkelanjutan',
  'Ilmuwan Data & Matematika',
  'Diplomat & Hubungan Internasional',
];

export const INITIAL_PROGRAMS: StudyProgram[] = [
  {
    id: 'prog_sains_mingguan',
    title: 'Program Fokus Matematika & Sains Mingguan',
    category: 'akademik',
    scheduleDays: 'Senin–Jumat',
    scheduleHours: '15.00–20.00 WIB',
    dreamGoalTag: 'Persiapan Nilai Rapor & Olimpiade',
    active: true,
    tasks: [
      {
        id: 'task_aljabar_15',
        title: 'Selesaikan 15 Soal Fungsi & Aljabar Linear',
        subject: 'Matematika',
        category: 'akademik',
        xpReward: 50,
        progressPct: 0,
        status: 'idle',
        startedAt: null,
        deadlineAt: null,
        completedCount: 0,
        expiredCount: 0,
      },
      {
        id: 'task_rangkum_fisika',
        title: 'Buat Ringkasan Hukum Newton dengan Adapto AI',
        subject: 'Fisika',
        category: 'praktikum',
        xpReward: 35,
        progressPct: 0,
        status: 'idle',
        startedAt: null,
        deadlineAt: null,
        completedCount: 0,
        expiredCount: 0,
      },
      {
        id: 'task_baca_bse',
        title: 'Baca 1 Bab BSE Ekosistem & Buat Catatan Inti',
        subject: 'Biologi',
        category: 'kebiasaan',
        xpReward: 25,
        progressPct: 0,
        status: 'idle',
        startedAt: null,
        deadlineAt: null,
        completedCount: 0,
        expiredCount: 0,
      },
    ],
  },
  {
    id: 'prog_citacita_digital',
    title: 'Program Akselerasi Cita-Cita & Literasi Digital',
    category: 'teknologi',
    scheduleDays: 'Selasa, Kamis & Sabtu',
    scheduleHours: '16.00–21.00 WIB',
    dreamGoalTag: 'Karier Masa Depan & Kreativitas',
    active: true,
    tasks: [
      {
        id: 'task_logika_algo',
        title: 'Latihan Logika Algoritma & Struktur Keputusan',
        subject: 'Informatika',
        category: 'teknologi',
        xpReward: 45,
        progressPct: 0,
        status: 'idle',
        startedAt: null,
        deadlineAt: null,
        completedCount: 0,
        expiredCount: 0,
      },
      {
        id: 'task_esai_indo',
        title: 'Tulis Kerangka Esai Cita-Cita untuk Indonesia 2045',
        subject: 'Bahasa Indonesia',
        category: 'kreativitas',
        xpReward: 30,
        progressPct: 0,
        status: 'idle',
        startedAt: null,
        deadlineAt: null,
        completedCount: 0,
        expiredCount: 0,
      },
    ],
  },
];

export const LEARNING_MATERIALS: LearningMaterial[] = [
  {
    id: 'mat_matematika_fungsi',
    title: 'Fungsi Kuadrat & Pemodelan Masalah Sehari-hari',
    subject: 'Matematika',
    category: 'akademik',
    type: 'video',
    gradeLevel: 'SMA Kelas X–XI',
    durationLabel: '18 menit · Link Video + Soal',
    xpReward: 40,
    videoUrl: 'https://www.youtube.com/watch?v=xJ3sV3m3i2E',
    sourceKind: 'video_link',
    description:
      'Memahami grafik parabola, titik puncak, dan penerapan fungsi kuadrat dalam menghitung lintasan gerak serta optimasi ruang.',
    videoKeyPoints: [
      'Bentuk umum f(x) = ax^2 + bx + c dengan a != 0 menentukan arah buka kurva.',
      'Sumbu simetri x = -b / (2a) membantu menemukan nilai maksimum atau minimum.',
      'Diskriminan D = b^2 - 4ac menentukan jumlah titik potong terhadap sumbu-X.',
    ],
    bseChapters: [
      {
        title: 'Bab 1: Mengenal Kurva Parabola',
        content:
          'Dalam kehidupan sehari-hari, lintasan bola basket atau pancuran air di taman sekolah membentuk kurva simetris yang disebut parabola. Koefisien a positif membuat kurva terbuka ke atas (memiliki nilai minimum), sedangkan koefisien a negatif membuat kurva terbuka ke bawah (memiliki nilai maksimum).',
      },
      {
        title: 'Bab 2: Menentukan Titik Puncak & Akar',
        content:
          'Untuk menemukan titik puncak P(xp, yp), hitung xp = -b/(2a) lalu substitusikan xp ke dalam fungsi f(xp). Pemfaktoran atau rumus kuadratik digunakan untuk mencari pembuat nol fungsi.',
      },
    ],
    aiSummary:
      'Ringkasan Inti: Fungsi kuadrat f(x) = ax^2 + bx + c membentuk parabola. Cek nilai a untuk arah kurva, hitung x = -b/2a untuk titik ekstrem, dan gunakan diskriminan D = b^2 - 4ac untuk melihat banyaknya akar real.',
    flashConcepts: [
      { term: 'Sumbu Simetri', definition: 'Garis x = -b / (2a) yang membagi parabola sama rata kiri dan kanan.' },
      { term: 'Diskriminan (D)', definition: 'Nilai b^2 - 4ac penentu jumlah akar real fungsi kuadrat.' },
    ],
    practiceQuestions: [
      {
        id: 'mat_f_p1',
        subject: 'Matematika',
        category: 'akademik',
        difficulty: 'Dasar',
        prompt: 'Jika f(x) = -2x^2 + 8x + 3, maka grafik parabola terbuka ke arah...',
        options: ['Atas (nilai minimum)', 'Bawah (nilai maksimum)', 'Kanan sejajar sumbu-X', 'Tidak melengkung'],
        correctIndex: 1,
        explanation: 'Perhatikan tanda koefisien x^2 yaitu a = -2 (negatif). Karena a < 0, parabola terbuka ke bawah dan memiliki titik puncak maksimum, bukan minimum.',
      },
      {
        id: 'mat_f_p2',
        subject: 'Matematika',
        category: 'akademik',
        difficulty: 'Menengah',
        prompt: 'Sumbu simetri dari f(x) = x^2 - 6x + 5 adalah...',
        options: ['x = -3', 'x = 3', 'x = 5', 'x = 6'],
        correctIndex: 1,
        explanation: 'Gunakan rumus x = -b/(2a) dengan a = 1 dan b = -6. Diperoleh x = -(-6)/(2·1) = 6/2 = 3. Jangan lupa tanda negatif di depan b!',
      },
    ],
  },
  {
    id: 'mat_fisika_newton',
    title: 'Hukum Gerak Newton & Dinamika Gaya di Sekolah',
    subject: 'Fisika',
    category: 'praktikum',
    type: 'bse',
    gradeLevel: 'SMA Kelas X–XI',
    durationLabel: '24 halaman · BSE + Video',
    xpReward: 45,
    videoUrl: 'https://www.youtube.com/watch?v=kKKM8Y-u7ds',
    sourceKind: 'bse',
    description:
      'Buku Sekolah Elektronik (BSE) membahas Hukum I, II, dan III Newton lengkap dengan contoh praktikum laboratorium sekolah.',
    videoKeyPoints: [
      'Hukum I Newton (Inersia): benda mempertahankan keadaan diam atau GLB jika resultan gaya = 0.',
      'Hukum II Newton: percepatan berbanding lurus dengan gaya total dan berbanding terbalik dengan massa (F = m · a).',
      'Hukum III Newton: setiap gaya aksi menimbulkan gaya reaksi yang sama besar dan berlawanan arah.',
    ],
    bseChapters: [
      {
        title: 'Bab 1: Kelembaman dan Kesetimbangan Gaya',
        content:
          'Ketika buku diletakkan diam di atas meja kelas, gaya berat ke bawah diimbangi oleh gaya normal meja ke atas sehingga resultan gaya bernilai nol. Kondisi ini menggambarkan Hukum I Newton.',
      },
      {
        title: 'Bab 2: Eksperimen Kereta Dinamika (F = m · a)',
        content:
          'Dalam praktikum lab fisika, menarik kereta beban dengan gaya lebih besar menghasilkan percepatan lebih tinggi. Sebaliknya, menambah massa kereta dengan gaya tetap akan memperkecil percepatannya.',
      },
    ],
    aiSummary:
      'Ringkasan Inti: Tiga hukum Newton menjelaskan hubungan gaya dan gerak. Ingat ΣF = 0 untuk benda setimbang/GLB, ΣF = m·a untuk benda dipercepat, serta pasangan aksi-reaksi bekerja pada dua benda berbeda.',
    practiceQuestions: [
      {
        id: 'fis_p1',
        subject: 'Fisika',
        category: 'praktikum',
        difficulty: 'Dasar',
        prompt: 'Sebuah balok 4 kg menerima gaya dorong 20 N tanpa gesekan. Berapakah percepatan balok?',
        options: ['4 m/s²', '5 m/s²', '16 m/s²', '80 m/s²'],
        correctIndex: 1,
        explanation: 'Hukum II Newton menyatakan F = m · a, sehingga a = F / m = 20 N / 4 kg = 5 m/s². Kesalahan umum adalah mengalikan F · m (20×4=80) atau mengurangkannya (20-4=16).',
      },
    ],
  },
  {
    id: 'mat_informatika_algo',
    title: 'Dasar Algoritma, Percabangan & Pengenalan AI',
    subject: 'Informatika',
    category: 'teknologi',
    type: 'ai_summary',
    gradeLevel: 'SMA Kelas X–XII',
    durationLabel: '15 menit · Link + Ringkasan AI',
    xpReward: 50,
    videoUrl: 'https://www.youtube.com/watch?v=zOjov-2OZ0E',
    sourceKind: 'video_link',
    description:
      'Belajar menyusun langkah logis (flowchart & pseudocode), percabangan kondisi, serta cara kerja model AI dalam pendidikan.',
    videoKeyPoints: [
      'Algoritma yang baik memiliki input jelas, langkah terbatas, logika terurut, dan output tepat.',
      'Struktur kontrol percabangan (IF-ELSE) dan perulangan (LOOP) menjadi fondasi seluruh perangkat lunak.',
      'Kecerdasan buatan belajar pola dari data latih untuk membantu rekomendasi belajar adaptif.',
    ],
    bseChapters: [
      {
        title: 'Bab 1: Berpikir Komputasional (Computational Thinking)',
        content:
          'Dekomposisi memecah masalah besar menjadi bagian kecil, pengenalan pola menemukan kesamaan, abstraksi menyaring informasi inti, dan algoritma menyusun langkah penyelesaian terstruktur.',
      },
      {
        title: 'Bab 2: Pseudocode & Evaluasi Kondisi',
        content:
          'Contoh aturan timer belajar 5 jam: JIKA waktu_selesai <= batas_5_jam MAKA status = BERHASIL dan tambah XP; JIKA TIDAK MAKA status = KEDALUWARSA dan reset progres ke 0%.',
      },
    ],
    aiSummary:
      'Ringkasan Inti: Berpikir komputasional bertumpu pada 4 pilar (Dekomposisi, Pola, Abstraksi, Algoritma). Logika IF-ELSE membantu komputer mengambil keputusan otomatis berdasarkan kondisi nyata.',
    practiceQuestions: [
      {
        id: 'inf_p1',
        subject: 'Informatika',
        category: 'teknologi',
        difficulty: 'Dasar',
        prompt: 'Jika nilai ujian = 65 dan aturan algoritma berbunyi `IF nilai >= 75 THEN "Tuntas" ELSE "Pelajari Pembahasan"`, hasil yang keluar adalah...',
        options: ['"Tuntas"', '"Pelajari Pembahasan"', 'Error sintaks', 'Nilai menjadi 100'],
        correctIndex: 1,
        explanation: 'Karena 65 >= 75 bernilai SALAH (false), komputer tidak menjalankan blok THEN melainkan melompat ke cabang ELSE yaitu "Pelajari Pembahasan".',
      },
    ],
  },
  {
    id: 'mat_bindo_argumentasi',
    title: 'Menulis Teks Argumentasi & Karya Ilmiah Remaja',
    subject: 'Bahasa Indonesia',
    category: 'kreativitas',
    type: 'bse',
    gradeLevel: 'SMA Kelas XI',
    durationLabel: '18 halaman · BSE Digital',
    xpReward: 35,
    description:
      'Panduan menyusun paragraf deduktif-induktif, menyajikan data valid, dan menulis gagasan cita-cita secara persuasif.',
    videoKeyPoints: [
      'Teks argumentasi wajib memuat klaim utama, alasan logis, serta bukti/data faktual.',
      'Gunakan konjungsi kausalitas (karena, oleh sebab itu, akibatnya) untuk menjaga kohesi antarkalimat.',
      'Hindari sesat pikir (logical fallacy) dan pastikan kutipan sumber akurat.',
    ],
    bseChapters: [
      {
        title: 'Bab 1: Struktur Teks Argumentasi',
        content:
          'Paragraf pembuka mengenalkan isu pendidikan atau sains di Indonesia; bagian isi memaparkan argumen disertai fakta; bagian penutup menegaskan kesimpulan yang kuat.',
      },
    ],
    aiSummary:
      'Ringkasan Inti: Argumentasi kuat dibangun dari Tesis + Bukti Fakta + Penalaran Logis + Simpulan. Pastikan kalimat efektif sesuai PUEBI/EYD V.',
  },
  {
    id: 'mat_bing_reading',
    title: 'Academic Reading Comprehension & Future Career Vocabulary',
    subject: 'Bahasa Inggris',
    category: 'cita_cita',
    type: 'video',
    gradeLevel: 'SMA Kelas X–XII',
    durationLabel: '20 menit · Video Interaktif',
    xpReward: 40,
    description:
      'Strategi skimming, scanning, mencari main idea, dan kosakata akademik untuk beasiswa maupun ujian masuk perguruan tinggi.',
    videoKeyPoints: [
      'Skimming untuk menangkap gagasan utama paragraf secara cepat melalui topic sentence.',
      'Scanning untuk menemukan tanggal, angka, atau nama tokoh spesifik.',
      'Context clues membantu menebak arti kata akademik baru tanpa langsung membuka kamus.',
    ],
    bseChapters: [
      {
        title: 'Chapter 1: Finding Main Ideas and Supporting Details',
        content:
          'Most academic passages place the main idea in the first or last sentence of a paragraph. Supporting sentences provide examples, statistics, or expert explanations.',
      },
    ],
    aiSummary:
      'Ringkasan Inti: Gunakan Skimming untuk ide pokok, Scanning untuk detail spesifik, dan perhatikan kata transisi (however, therefore, moreover) untuk memahami alur argumen penulis.',
  },
  {
    id: 'mat_biologi_sel',
    title: 'Struktur Sel, Metabolisme & Ekosistem Nusantara',
    subject: 'Biologi',
    category: 'praktikum',
    type: 'video',
    gradeLevel: 'SMA Kelas XI',
    durationLabel: '22 menit · Video + Lab Virtual',
    xpReward: 45,
    description:
      'Mengenal organel sel tumbuhan dan hewan, proses fotosintesis, serta keseimbangan rantai makanan di hutan tropis Indonesia.',
    videoKeyPoints: [
      'Mitokondria berperan menghasilkan ATP melalui respirasi seluler.',
      'Kloroplas pada sel tumbuhan melakukan fotosintesis mengubah CO2 dan H2O menjadi glukosa.',
      'Keanekaragaman hayati Indonesia memerlukan konservasi berbasis sains.',
    ],
    bseChapters: [
      {
        title: 'Bab 1: Organel Sel Eukariotik',
        content:
          'Sel tumbuhan memiliki dinding sel dan kloroplas yang tidak dimiliki sel hewan. Inti sel (nukleus) mengatur seluruh aktivitas genetik sel.',
      },
    ],
    aiSummary:
      'Ringkasan Inti: Sel adalah unit terkecil kehidupan. Bedakan organel khas tumbuhan (dinding sel, kloroplas, vakuola besar) dengan hewan, serta pahami peran mitokondria sebagai penghasil energi.',
  },
  {
    id: 'mat_agama_akhlak',
    title: 'Etos Kerja Pelajar, Kejujuran Akademik & Toleransi Nusantara',
    subject: 'Pendidikan Agama & Budi Pekerti',
    category: 'kebiasaan',
    type: 'bse',
    gradeLevel: 'Muatan Nasional · Kelas X–XII',
    durationLabel: '16 halaman · BSE Digital',
    xpReward: 35,
    description:
      'Membangun karakter pelajar berintegritas, amanah dalam ujian serta praktikum, dan rukun dalam keberagaman Indonesia.',
    videoKeyPoints: [
      'Kejujuran akademik membentuk kepercayaan diri sejati tanpa bergantung pada contekan.',
      'Etos kerja keras dan disiplin waktu 5 jam adalah bagian dari tanggung jawab amanah.',
      'Sikap saling menghargai antarteman dari berbagai suku dan daerah memperkuat persatuan kelas.',
    ],
    bseChapters: [
      {
        title: 'Bab 1: Amanah Ilmu dan Etika Berpraktik',
        content:
          'Setiap ilmu pengetahuan maupun keterampilan bengkel menuntut kejujuran pencatatan data. Menyajikan hasil pengukuran apa adanya melatih karakter profesional sejak bangku sekolah.',
      },
    ],
    aiSummary:
      'Ringkasan Inti: Pelajar unggul memadukan kecerdasan keahlian dengan akhlak mulia—jujur dalam berkarya, disiplin waktu, dan toleran terhadap sesama.',
  },
  {
    id: 'mat_ppkn_pancasila',
    title: 'Pancasila, Konstitusi UUD 1945 & Hak Warga Negara Muda',
    subject: 'PPKn',
    category: 'kebiasaan',
    type: 'bse',
    gradeLevel: 'Muatan Nasional · Kelas X–XII',
    durationLabel: '20 halaman · BSE Digital',
    xpReward: 35,
    description:
      'Implementasi nilai-nilai Pancasila dalam musyawarah sekolah, tata hukum, serta kontribusi pemuda bagi kemajuan daerah.',
    videoKeyPoints: [
      'Pancasila menjadi dasar etika berbangsa, bermusyawarah, dan berkolaborasi.',
      'Keseimbangan hak memperoleh pendidikan dan kewajiban menjaga fasilitas umum sekolah.',
      'Etika bermedia sosial menjaga ruang digital Indonesia tetap sehat dan konstruktif.',
    ],
    bseChapters: [
      {
        title: 'Bab 1: Gotong Royong & Kewargaan Digital',
        content:
          'Semangat gotong royong tidak hanya hadir saat kerja bakti kelas, tetapi juga dalam proyek kelompok kejuruan dan berbagi ilmu dengan rekan sebaya di seluruh Nusantara.',
      },
    ],
    aiSummary:
      'Ringkasan Inti: Warga negara muda berperan aktif melalui musyawarah demokratis, ketaatan hukum, serta pemanfaatan teknologi yang beretika.',
  },
  {
    id: 'mat_sejarah_proklamasi',
    title: 'Pergerakan Nasional, Sumpah Pemuda & Proklamasi 1945',
    subject: 'Sejarah Indonesia',
    category: 'akademik',
    type: 'video',
    gradeLevel: 'Muatan Nasional · Kelas X',
    durationLabel: '18 menit · Video Interaktif',
    xpReward: 35,
    description:
      'Menelusuri peran pelajar dan pemuda dari berbagai daerah Indonesia dalam mewujudkan persatuan dan kemerdekaan bangsa.',
    videoKeyPoints: [
      'Kebangkitan Nasional 1908 menandai lahirnya kesadaran berorganisasi modern.',
      'Sumpah Pemuda 28 Oktober 1928 mengikat satu tanah air, satu bangsa, dan satu bahasa Indonesia.',
      'Proklamasi 17 Agustus 1945 menjadi tonggak kedaulatan untuk mengisi pembangunan.',
    ],
    bseChapters: [
      {
        title: 'Bab 1: Peran Pelajar Nusantara Menuju Kemerdekaan',
        content:
          'Para pelajar di berbagai kota mendirikan ruang diskusi, sekolah rakyat, dan surat kabar perjuangan yang mempersatukan cita-cita kemerdekaan Indonesia.',
      },
    ],
    aiSummary:
      'Ringkasan Inti: Sejarah Pergerakan Nasional membuktikan bahwa persatuan pelajar lintas daerah mampu mengubah masa depan bangsa Indonesia.',
  },
  {
    id: 'mat_senibudaya_nusantara',
    title: 'Apresiasi Seni Rupa, Musik & Wastra Tradisional Indonesia',
    subject: 'Seni Budaya',
    category: 'kreativitas',
    type: 'video',
    gradeLevel: 'Muatan Kewilayahan · Kelas X',
    durationLabel: '16 menit · Video + Galeri',
    xpReward: 30,
    description:
      'Mengenal prinsip estetika seni Nusantara (batik, tenun, ukir, musik tradisi) serta adaptasinya ke desain industri kreatif.',
    videoKeyPoints: [
      'Unsur titik, garis, warna, dan irama membentuk komposisi visual yang harmonis.',
      'Motif wastra Nusantara mencerminkan filosofi alam dan kearifan lokal setiap provinsi.',
      'Kepekaan estetika meningkatkan nilai tambah produk desain, kemasan, dan kriya.',
    ],
    bseChapters: [
      {
        title: 'Bab 1: Ragam Karya Seni Daerah & Inovasi Modern',
        content:
          'Mempelajari seni daerah membuka peluang menggabungkan warisan tradisi Indonesia dengan teknologi desain digital masa kini.',
      },
    ],
    aiSummary:
      'Ringkasan Inti: Seni Budaya Nusantara memperkaya kepekaan estetika sekaligus menjadi sumber inspirasi inovasi produk kreatif lokal.',
  },
  {
    id: 'mat_pjok_kebugaran',
    title: 'Kebugaran Jasmani, Ergonomi Belajar & Keselamatan Aktivitas',
    subject: 'PJOK',
    category: 'kebiasaan',
    type: 'ai_summary',
    gradeLevel: 'Muatan Kewilayahan · Kelas X–XI',
    durationLabel: '14 menit · Panduan Praktis',
    xpReward: 30,
    description:
      'Menjaga daya tahan tubuh pelajar, postur ergonomis di meja belajar maupun bengkel praktik, dan pencegahan cedera.',
    videoKeyPoints: [
      'Latihan peregangan leher, punggung, dan pergelangan tangan mencegah kelelahan saat praktikum.',
      'Hidrasi cukup dan pola tidur teratur memperkuat daya ingat belajar.',
      'Pemanasan sebelum olahraga dan pendinginan setelahnya wajib untuk melindungi sendi.',
    ],
    bseChapters: [
      {
        title: 'Bab 1: Postur Ergonomis Saat Belajar dan Praktik',
        content:
          'Posisikan layar sejajar pandangan mata atau meja kerja sesuai tinggi siku agar tulang belakang tetap netral selama sesi fokus 5 jam.',
      },
    ],
    aiSummary:
      'Ringkasan Inti: Tubuh bugar dan posisi kerja ergonomis menjaga konsentrasi pelajar tetap prima dari pagi hingga sore hari.',
  },
  {
    id: 'mat_kimia_stoikiometri',
    title: 'Stoikiometri, Larutan Asam-Basa & Keselamatan Bahan Laboratorium',
    subject: 'Kimia',
    category: 'praktikum',
    type: 'bse',
    gradeLevel: 'Dasar Bidang C1 · Kelas X',
    durationLabel: '20 halaman · BSE Digital',
    xpReward: 40,
    description:
      'Konsep mol, penyetaraan reaksi kimia, pengukuran pH larutan, dan standar penanganan bahan berbahaya (B3) di lab maupun industri.',
    videoKeyPoints: [
      'Hukum Kekekalan Massa Lavoisier: massa zat sebelum dan sesudah reaksi selalu sama.',
      'Skala pH 0–14 membedakan larutan asam (<7), netral (7), dan basa (>7).',
      'Simbol keselamatan laboratorium (korosif, mudah terbakar, oksidator) wajib dibaca sebelum eksperimen.',
    ],
    bseChapters: [
      {
        title: 'Bab 1: Pengenalan Mol dan Konsentrasi Larutan',
        content:
          'Jumlah mol (n = massa / Mr) menghubungkan massa yang ditimbang di neraca laboratorium dengan jumlah partikel zat yang bereaksi.',
      },
    ],
    aiSummary:
      'Ringkasan Inti: Kuasai konsep mol (n = m/Mr), pengukuran pH, serta pembacaan lembar data keselamatan bahan sebelum memulai uji lab.',
  },
];

export const QUESTION_BANK: QuizQuestion[] = [
  {
    id: 'q_mat_1',
    subject: 'Matematika',
    category: 'akademik',
    difficulty: 'Dasar',
    prompt: 'Diketahui fungsi kuadrat f(x) = x^2 - 6x + 8. Berapakah sumbu simetri grafik fungsi tersebut?',
    options: ['x = -3', 'x = 3', 'x = 6', 'x = 8'],
    correctIndex: 1,
    explanation: 'Sumbu simetri dihitung dengan x = -b / (2a) = -(-6) / (2·1) = 3.',
  },
  {
    id: 'q_mat_2',
    subject: 'Matematika',
    category: 'cita_cita',
    difficulty: 'HOTS',
    prompt: 'Sebuah roket air diluncurkan dengan ketinggian h(t) = -5t^2 + 30t meter. Ketinggian maksimum yang dicapai roket adalah...',
    options: ['30 meter', '45 meter', '60 meter', '90 meter'],
    correctIndex: 1,
    explanation: 'Waktu puncak t = -30 / (2·(-5)) = 3 detik. Substitusi t = 3: h(3) = -5(9) + 30(3) = 45 meter.',
  },
  {
    id: 'q_fis_1',
    subject: 'Fisika',
    category: 'praktikum',
    difficulty: 'Dasar',
    prompt: 'Sebuah troli praktikum bermassa 4 kg didorong dengan gaya total 12 N di lantai licin. Berapakah percepatannya?',
    options: ['2 m/s^2', '3 m/s^2', '8 m/s^2', '48 m/s^2'],
    correctIndex: 1,
    explanation: 'Sesuai Hukum II Newton, a = F / m = 12 N / 4 kg = 3 m/s^2.',
  },
  {
    id: 'q_fis_2',
    subject: 'Fisika',
    category: 'akademik',
    difficulty: 'Menengah',
    prompt: 'Penumpang terdorong ke depan saat bus sekolah direm mendadak. Peristiwa ini sesuai dengan...',
    options: ['Hukum I Newton (Inersia)', 'Hukum II Newton', 'Hukum Kekekalan Energi', 'Hukum Archimedes'],
    correctIndex: 0,
    explanation: 'Tubuh penumpang cenderung mempertahankan keadaan geraknya (kelembaman / Hukum I Newton).',
  },
  {
    id: 'q_inf_1',
    subject: 'Informatika',
    category: 'teknologi',
    difficulty: 'Dasar',
    prompt: 'Langkah memecah masalah belajar yang besar menjadi sub-tugas kecil yang terukur disebut...',
    options: ['Abstraksi', 'Dekomposisi', 'Enkripsi', 'Kompilasi'],
    correctIndex: 1,
    explanation: 'Dekomposisi adalah pilar berpikir komputasional untuk memecah persoalan kompleks menjadi bagian kecil.',
  },
  {
    id: 'q_inf_2',
    subject: 'Informatika',
    category: 'teknologi',
    difficulty: 'Menengah',
    prompt: 'Dalam sistem TARGET+ 5 jam, jika waktu pengerjaan >= 5 jam sebelum tugas diselesaikan, maka status tugas menjadi...',
    options: ['Otomatis Lulus +10 XP', 'Kedaluwarsa dan progres kembali ke 0%', 'Tertunda ke bulan depan', 'Menghapus akun'],
    correctIndex: 1,
    explanation: 'Aturan 5 jam mewajibkan penyelesaian sebelum 5 jam; jika habis, tugas kedaluwarsa, progres kembali 0%, dan dapat diulang.',
  },
  {
    id: 'q_bio_1',
    subject: 'Biologi',
    category: 'praktikum',
    difficulty: 'Dasar',
    prompt: 'Organel sel yang berfungsi menghasilkan energi ATP melalui respirasi seluler adalah...',
    options: ['Ribosom', 'Lisosom', 'Mitokondria', 'Badan Golgi'],
    correctIndex: 2,
    explanation: 'Mitokondria dikenal sebagai pusat pembangkit energi (ATP) di dalam sel eukariotik.',
  },
  {
    id: 'q_bindo_1',
    subject: 'Bahasa Indonesia',
    category: 'kreativitas',
    difficulty: 'Menengah',
    prompt: 'Unsur terpenting yang membedakan teks argumentasi dengan teks narasi adalah keberadaan...',
    options: ['Tokoh protagonis dan antagonis', 'Klaim logis yang didukung fakta serta data valid', 'Alur mundur yang dramatis', 'Dialog antartokoh'],
    correctIndex: 1,
    explanation: 'Teks argumentasi bertujuan meyakinkan pembaca dengan argumen rasional dan bukti faktual.',
  },
  {
    id: 'q_bing_1',
    subject: 'Bahasa Inggris',
    category: 'cita_cita',
    difficulty: 'Menengah',
    prompt: 'Which reading technique is best used to quickly locate a specific year or statistic in an academic passage?',
    options: ['Scanning', 'Proofreading', 'Summarizing', 'Paraphrasing'],
    correctIndex: 0,
    explanation: 'Scanning is used to locate specific facts such as numbers, dates, or names quickly.',
  },
  {
    id: 'q_bing_2',
    subject: 'Bahasa Inggris',
    category: 'kebiasaan',
    difficulty: 'HOTS',
    prompt: 'Choose the sentence with the most accurate academic register:',
    options: [
      'Students gotta study super hard if they wanna get scholarships.',
      'Consistent daily study habits significantly enhance students’ readiness for national scholarships.',
      'Study everyday makes you smart fast.',
      'Scholarships is easy when reading sometimes.',
    ],
    correctIndex: 1,
    explanation: 'Academic writing uses formal vocabulary ("significantly enhance", "readiness") and accurate subject-verb agreement.',
  },
];

export const SCHOOL_SCHEDULES: ClassScheduleItem[] = [
  {
    id: 'sch_1',
    day: 'Senin',
    time: '08.00–09.30 WIB',
    subject: 'Matematika Peminatan',
    teacherName: 'Ibu Ratna Kusuma, M.Pd.',
    room: 'Ruang Kelas Pintar 11-A',
    status: 'Berlangsung',
    topic: 'Pemodelan Fungsi Kuadrat & Latihan HOTS',
  },
  {
    id: 'sch_2',
    day: 'Selasa',
    time: '10.00–11.30 WIB',
    subject: 'Fisika Eksperimen',
    teacherName: 'Pak Hendra Wijaya, S.Si.',
    room: 'Laboratorium Sains Terpadu',
    status: 'Terjadwal',
    topic: 'Praktikum Hukum II Newton (F = m·a)',
  },
  {
    id: 'sch_3',
    day: 'Rabu',
    time: '13.00–14.30 WIB',
    subject: 'Informatika & AI Dasar',
    teacherName: 'Pak Bagus Pratama, M.Kom.',
    room: 'Lab Komputer Nusantara',
    status: 'Terjadwal',
    topic: 'Algoritma Percabangan & Etika AI',
  },
  {
    id: 'sch_4',
    day: 'Kamis',
    time: '09.30–11.00 WIB',
    subject: 'Bahasa Indonesia & Karya Ilmiah',
    teacherName: 'Ibu Sari Wulandari, M.Pd.',
    room: 'Perpustakaan Digital Sekolah',
    status: 'Terjadwal',
    topic: 'Menulis Esai Gagasan Indonesia 2045',
  },
  {
    id: 'sch_5',
    day: 'Jumat',
    time: '15.00–16.30 WIB',
    subject: 'Bimbingan Cita-Cita (TARGET+)',
    teacherName: 'Kiki & Daniel + Wali Kelas',
    room: 'Aula Sekolah Nusantara',
    status: 'Selesai',
    topic: 'Evaluasi Target 5 Jam & Strategi Beasiswa',
  },
];

export const INITIAL_FORUM_POSTS: ForumPost[] = [
  {
    id: 'fp_1',
    authorName: 'Nadia Putri (XI IPA 1)',
    authorRole: 'student',
    subject: 'Matematika',
    title: 'Cara cepat menentukan nilai maksimum pada soal cerita parabola?',
    body: 'Teman-teman, kalau soal cerita tidak menyebut rumus fungsinya langsung, langkah pertama yang paling aman bagaimana ya?',
    upvotes: 14,
    timestamp: '2 jam lalu',
    replies: [
      {
        id: 'fr_1',
        authorName: 'Ibu Ratna Kusuma (Guru)',
        authorRole: 'teacher',
        text: 'Bagus sekali pertanyaannya, Nadia! Tentukan dulu variabel x dan y dari cerita, lalu susun persamaan kuadratnya sebelum menghitung xp = -b/2a.',
        timestamp: '1 jam lalu',
      },
      {
        id: 'fr_2',
        authorName: 'Daniel (Pemandu Sekolah)',
        authorRole: 'student',
        text: 'Tambahan tips: aktifkan Timer 5 Jam di tugas Matematika lalu uji 3 soal latihan bersama Adapto AI supaya makin mantap!',
        timestamp: '45 menit lalu',
      },
    ],
  },
  {
    id: 'fp_2',
    authorName: 'Raka Pratama (XI IPA 2)',
    authorRole: 'student',
    subject: 'Informatika',
    title: 'Tips menjaga streak belajar 5 hari berturut-turut di TARGET+',
    body: 'Aku biasa pilih 1 tugas ringan 25 XP setelah pulang sekolah jam 15.30 sebelum mengerjakan tugas latihan soal 50 XP.',
    upvotes: 9,
    timestamp: 'Kemarin',
    replies: [
      {
        id: 'fr_3',
        authorName: 'Kiki (Pemandu Sekolah)',
        authorRole: 'student',
        text: 'Strategi cerdas, Raka! Memulai dari tugas kecil membangun momentum agar timer 5 jam selalu selesai tepat waktu.',
        timestamp: 'Kemarin',
      },
    ],
  },
];

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    id: 'badge_first_target',
    title: 'Penakluk Target Pertama',
    description: 'Menyelesaikan 1 tugas TARGET+ sebelum batas waktu 5 jam habis.',
    category: 'Disiplin Waktu',
    requirement: 'Selesaikan 1 tugas TARGET+',
    rewardTitle: 'Pin Emas Disiplin Sekolah',
  },
  {
    id: 'badge_streak_3',
    title: 'Api Semangat Belajar',
    description: 'Menjaga konsistensi belajar sekolah dan menyelesaikan target harian.',
    category: 'Kebiasaan Positif',
    requirement: 'Capai Streak >= 3 Hari',
    rewardTitle: 'Lencana Pelita Ilmu',
  },
  {
    id: 'badge_exam_80',
    title: 'Bintang Ujian Sekolah',
    description: 'Meraih nilai 80 ke atas pada sesi Kuis Online atau Ujian.',
    category: 'Akademik',
    requirement: 'Skor Kuis/Ujian >= 80',
    rewardTitle: 'Sertifikat Prestasi Akademik',
  },
  {
    id: 'badge_explorer',
    title: 'Penjelajah Perpustakaan Digital',
    description: 'Mempelajari minimal 2 materi Video/BSE/Ringkasan AI di sekolah.',
    category: 'Literasi',
    requirement: 'Selesaikan >= 2 Materi',
    rewardTitle: 'Kartu Anggota Kehormatan Perpus',
  },
  {
    id: 'badge_level_3',
    title: 'Kandidat Pelajar Teladan',
    description: 'Mengumpulkan XP dari program belajar hingga mencapai Level 3.',
    category: 'Cita-Cita',
    requirement: 'Capai Level 3',
    rewardTitle: 'Toga Bintang Cita-Cita Virtual',
  },
];

export const SAMPLE_SCHOOL_CLASSES: SchoolClassGroup[] = [
  {
    id: 'cls_11ipa1',
    name: 'XI IPA 1 — Unggulan Sains',
    grade: 'Kelas XI',
    subject: 'Matematika & Fisika',
    studentCount: 32,
    schedule: 'Senin & Rabu · 08.00 WIB',
    averageScore: 86,
    completionRate: 88,
  },
  {
    id: 'cls_11ipa2',
    name: 'XI IPA 2 — Riset & Teknologi',
    grade: 'Kelas XI',
    subject: 'Informatika & Biologi',
    studentCount: 30,
    schedule: 'Selasa & Kamis · 10.00 WIB',
    averageScore: 83,
    completionRate: 81,
  },
  {
    id: 'cls_10merdeka',
    name: 'X Merdeka 3 — Literasi & Bahasa',
    grade: 'Kelas X',
    subject: 'Bahasa Indonesia & Inggris',
    studentCount: 34,
    schedule: 'Jumat · 09.00 WIB',
    averageScore: 84,
    completionRate: 85,
  },
];

export const SAMPLE_STUDENT_ROSTER: StudentRosterEntry[] = [
  {
    id: 'stu_nadia',
    name: 'Nadia Putri',
    className: 'XI IPA 1',
    dreamGoal: 'Dokter & Peneliti Kesehatan',
    level: 5,
    xp: 480,
    averageScore: 91,
    completedTasks: 14,
    expiredTasks: 1,
    streak: 6,
    teacherNote: 'Konsisten menyelesaikan tugas Biologi dan Matematika tepat waktu.',
  },
  {
    id: 'stu_raka',
    name: 'Raka Pratama',
    className: 'XI IPA 2',
    dreamGoal: 'Insinyur Kecerdasan Buatan (AI)',
    level: 4,
    xp: 390,
    averageScore: 87,
    completedTasks: 11,
    expiredTasks: 2,
    streak: 4,
    teacherNote: 'Aktif di forum Informatika; tingkatkan ketelitian soal cerita HOTS.',
  },
  {
    id: 'stu_alya',
    name: 'Alya Maharani',
    className: 'X Merdeka 3',
    dreamGoal: 'Diplomat & Hubungan Internasional',
    level: 4,
    xp: 345,
    averageScore: 85,
    completedTasks: 9,
    expiredTasks: 1,
    streak: 5,
    teacherNote: 'Kemampuan esai argumentasi dan Bahasa Inggris sangat menonjol.',
  },
  {
    id: 'stu_bagas',
    name: 'Bagas Aditya',
    className: 'XI IPA 1',
    dreamGoal: 'Arsitek Kota Berkelanjutan',
    level: 3,
    xp: 220,
    averageScore: 78,
    completedTasks: 6,
    expiredTasks: 3,
    streak: 2,
    teacherNote: 'Perlu pendampingan manajemen timer 5 jam pada latihan Fisika.',
  },
];

export function createInitialPelajarState(
  uid = 'local_pelajar',
  fullName = 'Bima Pratama',
  email = 'bima@pelajar.sch.id',
  role: 'student' | 'teacher' = 'student',
  dreamGoal = 'Insinyur Kecerdasan Buatan (AI)',
  extra?: {
    educationTrack?: 'SMK' | 'SMA';
    province?: string;
    regency?: string;
    smkMajorId?: string;
    smkMajorName?: string;
    smkBidang?: string;
  }
): PelajarProfileState {
  const track = extra?.educationTrack || 'SMK';
  const schoolName =
    track === 'SMK' ? 'SMK Negeri Nusantara Pintar' : 'SMA Negeri Nusantara Pintar';
  return {
    uid,
    fullName,
    email,
    role,
    educationTrack: track,
    province: extra?.province || '',
    regency: extra?.regency || '',
    smkMajorId: extra?.smkMajorId || '',
    smkMajorName: extra?.smkMajorName || '',
    smkBidang: extra?.smkBidang || '',
    schoolName,
    className:
      role === 'teacher'
        ? `Pengampu Kelas XI ${track}`
        : track === 'SMK'
        ? 'Kelas XI Kejuruan'
        : 'Kelas XI IPA 1',
    dreamGoal,
    xp: 0,
    level: 0,
    streak: 0,
    weeklyTargetMinutes: 300,
    completedMinutesThisWeek: 0,
    tutorialCompleted: false,
    voiceEnabled: true,
    programs: JSON.parse(JSON.stringify(INITIAL_PROGRAMS)) as StudyProgram[],
    completedMaterialIds: [],
    examResults: [],
    unlockedBadgeIds: [],
    virtualRewards: [],
    weeklyXpSeries: [
      { label: 'Sen', xp: 0, minutes: 0 },
      { label: 'Sel', xp: 0, minutes: 0 },
      { label: 'Rab', xp: 0, minutes: 0 },
      { label: 'Kam', xp: 0, minutes: 0 },
      { label: 'Jum', xp: 0, minutes: 0 },
      { label: 'Sab', xp: 0, minutes: 0 },
      { label: 'Min', xp: 0, minutes: 0 },
    ],
    monthlyXpSeries: [
      { label: 'Minggu 1', xp: 0, score: 0 },
      { label: 'Minggu 2', xp: 0, score: 0 },
      { label: 'Minggu 3', xp: 0, score: 0 },
      { label: 'Minggu 4', xp: 0, score: 0 },
    ],
  };
}
