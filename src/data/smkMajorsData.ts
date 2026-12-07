import type { SmkBidangId, SmkMajor } from '../types/pelajar';

export interface SmkBidangMeta {
  id: SmkBidangId;
  label: string;
  shortLabel: string;
  accentBg: string;
  accentText: string;
  description: string;
  mapX: number;
  mapY: number;
}

export const SMK_BIDANG_LIST: SmkBidangMeta[] = [
  {
    id: 'teknologi_rekayasa',
    label: 'Teknologi dan Rekayasa',
    shortLabel: 'Teknologi & Rekayasa',
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-700',
    description: 'Manufaktur, konstruksi, kelistrikan, otomotif, pesawat udara & elektronika.',
    mapX: 255,
    mapY: 195,
  },
  {
    id: 'energi_pertambangan',
    label: 'Energi dan Pertambangan',
    shortLabel: 'Energi & Tambang',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-700',
    description: 'Migas, geologi pertambangan, panel surya, hidro & energi terbarukan.',
    mapX: 340,
    mapY: 130,
  },
  {
    id: 'tik',
    label: 'Teknologi Informasi & Komunikasi',
    shortLabel: 'TIK & Digital',
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    description: 'RPL, jaringan TKJ, SIJA, multimedia, telekomunikasi & pengembangan gim.',
    mapX: 225,
    mapY: 175,
  },
  {
    id: 'kesehatan_sosial',
    label: 'Kesehatan & Pekerjaan Sosial',
    shortLabel: 'Kesehatan & Sosial',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    description: 'Keperawatan, farmasi, lab medik, asisten gigi & pelayanan sosial.',
    mapX: 175,
    mapY: 140,
  },
  {
    id: 'agribisnis',
    label: 'Agribisnis dan Agroteknologi',
    shortLabel: 'Agribisnis',
    accentBg: 'bg-lime-50',
    accentText: 'text-lime-700',
    description: 'Pertanian modern, peternakan, kesehatan hewan, pengolahan pangan & kehutanan.',
    mapX: 115,
    mapY: 115,
  },
  {
    id: 'kemaritiman',
    label: 'Kemaritiman',
    shortLabel: 'Kemaritiman',
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-700',
    description: 'Nautika & teknika pelayaran kapal niaga/ikan serta budidaya perikanan.',
    mapX: 465,
    mapY: 155,
  },
  {
    id: 'bisnis_manajemen',
    label: 'Bisnis dan Manajemen',
    shortLabel: 'Bisnis & Manajemen',
    accentBg: 'bg-slate-100',
    accentText: 'text-slate-700',
    description: 'Bisnis digital, ritel, perkantoran modern, akuntansi, perbankan & logistik.',
    mapX: 290,
    mapY: 205,
  },
  {
    id: 'pariwisata',
    label: 'Pariwisata',
    shortLabel: 'Pariwisata',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-700',
    description: 'Perhotelan, wisata bahari, kuliner/boga, kecantikan & tata busana.',
    mapX: 375,
    mapY: 220,
  },
  {
    id: 'seni_ekraf',
    label: 'Seni dan Ekonomi Kreatif',
    shortLabel: 'Seni & Ekraf',
    accentBg: 'bg-violet-50',
    accentText: 'text-violet-700',
    description: 'DKV, animasi, kriya batik/kayu/logam, musik, tari, teater & penyiaran.',
    mapX: 590,
    mapY: 170,
  },
];

type RawMajorSeed = [
  code: string,
  name: string,
  program: string,
  bidangId: SmkBidangId,
  practiceTools: [string, string, string],
  practiceFocus: string,
  regionHub: string,
];

const BIDANG_LABEL_MAP: Record<SmkBidangId, string> = SMK_BIDANG_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item.label;
    return acc;
  },
  {} as Record<SmkBidangId, string>
);

const RAW_128_MAJORS: RawMajorSeed[] = [
  // 1. Teknologi dan Rekayasa (44)
  ['1.1.1', 'Konstruksi Gedung, Sanitasi dan Perawatan', 'Teknik Konstruksi & Properti', 'teknologi_rekayasa', ['Meteran Laser', 'CAD Konstruksi', 'Alat Uji Pipa'], 'Praktik pemasangan struktur, instalasi air bersih & sanitasi gedung bertingkat.', 'Jawa Tengah'],
  ['1.1.2', 'Konstruksi Jalan, Irigasi dan Jembatan', 'Teknik Konstruksi & Properti', 'teknologi_rekayasa', ['Theodolite', 'Waterpass', 'Penguji Beton'], 'Praktik survei kontur tanah, perkerasan jalan raya & saluran irigasi.', 'Sumatera Selatan'],
  ['1.1.3', 'Bisnis Konstruksi dan Properti', 'Teknik Konstruksi & Properti', 'teknologi_rekayasa', ['RAB Spreadsheet', 'Maket Arsitektur', 'Jadwal Proyek'], 'Praktik hitung Rencana Anggaran Biaya (RAB) & manajemen proyek properti.', 'DKI Jakarta'],
  ['1.1.4', 'Desain Pemodelan dan Informasi Bangunan', 'Teknik Konstruksi & Properti', 'teknologi_rekayasa', ['AutoCAD / BIM', 'SketchUp 3D', 'Plotter Gambar'], 'Praktik menggambar denah 2D/3D bangunan & pemodelan informasi BIM.', 'Jawa Barat'],
  ['1.2.1', 'Teknik Geomatika', 'Teknik Geomatika & Geospasial', 'teknologi_rekayasa', ['Total Station', 'GPS Geodetik', 'Drone Pemetaan'], 'Praktik pengukuran topografi lahan dan pengolahan koordinat survei lapangan.', 'Kalimantan Timur'],
  ['1.2.2', 'Informasi Geospasial', 'Teknik Geomatika & Geospasial', 'teknologi_rekayasa', ['QGIS / ArcGIS', 'Citra Satelit', 'Peta Kontur'], 'Praktik digitasi peta tematik wilayah kabupaten dan analisis spasial.', 'DI Yogyakarta'],
  ['1.3.1', 'Teknik Pembangkit Tenaga Listrik', 'Teknik Ketenagalistrikan', 'teknologi_rekayasa', ['Simulator Turbin', 'Megger Tester', 'Panel Sinkronisasi'], 'Praktik pengoperasian dan pemeliharaan generator pembangkit listrik.', 'Jawa Timur'],
  ['1.3.2', 'Teknik Jaringan Tenaga Listrik', 'Teknik Ketenagalistrikan', 'teknologi_rekayasa', ['Tang Ampere', 'APD Panjat Tiang', 'Transformator Uji'], 'Praktik inspeksi jaringan distribusi tegangan menengah dan gardu.', 'Sumatera Utara'],
  ['1.3.3', 'Teknik Instalasi Tenaga Listrik', 'Teknik Ketenagalistrikan', 'teknologi_rekayasa', ['Multimeter', 'Panel MCB/Kontaktor', 'Tang Krimping'], 'Praktik merangkai instalasi penerangan, panel 3 fasa, dan proteksi arus.', 'Jawa Tengah'],
  ['1.3.4', 'Teknik Otomasi Industri', 'Teknik Ketenagalistrikan', 'teknologi_rekayasa', ['PLC Trainer', 'Sensor Optik', 'Aktuator Pneumatik'], 'Praktik pemrograman PLC ladder diagram dan kendali konveyor otomatis.', 'Jawa Barat'],
  ['1.3.5', 'Teknik Pendinginan dan Tata Udara', 'Teknik Ketenagalistrikan', 'teknologi_rekayasa', ['Manifold Gauge', 'Pompa Vakum', 'Flaring Tool'], 'Praktik pengisian refrigeran, vakum sistem, dan servis unit AC/chiller.', 'Kepulauan Riau'],
  ['1.4.1', 'Teknik Pemesinan', 'Teknik Mesin', 'teknologi_rekayasa', ['Mesin Bubut', 'Mesin Frais / CNC', 'Mikrometer'], 'Praktik pembubutan presisi, frais roda gigi, dan pemrograman mesin CNC.', 'Jawa Barat'],
  ['1.4.2', 'Teknik Pengelasan', 'Teknik Mesin', 'teknologi_rekayasa', ['Mesin Las SMAW/MIG', 'Topeng Las Otomatis', 'Gerinda Tangan'], 'Praktik pengelasan sambungan baja posisi 1G–4G sesuai standar keselamatan.', 'Kepulauan Riau'],
  ['1.4.3', 'Teknik Pengecoran Logam', 'Teknik Mesin', 'teknologi_rekayasa', ['Cetakan Pasir', 'Tanur Peleburan', 'Pyrometer'], 'Praktik pembuatan pola cetakan logam dan pengecoran komponen otomotif.', 'Jawa Tengah'],
  ['1.4.4', 'Teknik Mekanik Industri', 'Teknik Mesin', 'teknologi_rekayasa', ['Tachometer', 'Puller Bearing', 'Alat Alignment'], 'Praktik perawatan berkala mesin produksi pabrik, pompa & sistem pneumatik.', 'Banten'],
  ['1.4.5', 'Teknik Perancangan dan Gambar Mesin', 'Teknik Mesin', 'teknologi_rekayasa', ['SolidWorks / Inventor', 'Jangka Sorong', 'Standar ISO'], 'Praktik merancang komponen mekanik 3D lengkap dengan toleransi ukuran.', 'Jawa Timur'],
  ['1.5.1', 'Airframe Powerplant', 'Teknologi Pesawat Udara', 'teknologi_rekayasa', ['Torque Wrench', 'Borescope', 'Manual AMM'], 'Praktik pemeriksaan struktur badan pesawat dan sistem mesin turbin/piston.', 'Jawa Barat'],
  ['1.5.2', 'Aircraft Machining', 'Teknologi Pesawat Udara', 'teknologi_rekayasa', ['CNC 5-Axis', 'Dial Indicator', 'Alumunium Aerospace'], 'Praktik pemesinan komponen presisi berbahan paduan logam pesawat.', 'Jawa Barat'],
  ['1.5.3', 'Aircraft Sheet Metal Forming', 'Teknologi Pesawat Udara', 'teknologi_rekayasa', ['Rivet Gun', 'Cleco Fastener', 'Sheet Shear'], 'Praktik pembentukan pelat badan pesawat dan penyambungan paku keling.', 'Banten'],
  ['1.5.4', 'Airframe Mechanic', 'Teknologi Pesawat Udara', 'teknologi_rekayasa', ['Rigging Board', 'Hydraulic Tester', 'Safety Wire Pliers'], 'Praktik perbaikan kendali terbang, roda pendarat, dan rangka pesawat.', 'Sulawesi Selatan'],
  ['1.5.5', 'Aircraft Electricity', 'Teknologi Pesawat Udara', 'teknologi_rekayasa', ['Avionics Multimeter', 'Crimper Mil-Spec', 'Bus Bar Tester'], 'Praktik instalasi rangkaian kelistrikan pesawat dan pencahayaan kabin.', 'Jawa Barat'],
  ['1.5.6', 'Aviation Electronics', 'Teknologi Pesawat Udara', 'teknologi_rekayasa', ['Oscilloscope', 'Navigasi VOR/ILS', 'Test Bench Avionik'], 'Praktik kalibrasi instrumen komunikasi, radar, dan navigasi penerbangan.', 'DKI Jakarta'],
  ['1.6.1', 'Desain Grafika', 'Teknik Grafika', 'teknologi_rekayasa', ['Corel/Illustrator', 'Pantone Color Guide', 'Prepress Proofing'], 'Praktik tata letak cetak kemasan, buku, dan pemisahan warna CMYK.', 'Jawa Timur'],
  ['1.6.2', 'Produksi Grafika', 'Teknik Grafika', 'teknologi_rekayasa', ['Mesin Cetak Offset', 'Densitometer', 'Mesin Potong Kertas'], 'Praktik kalibrasi pelat cetak offset, pencampuran tinta, dan penjilidan.', 'DKI Jakarta'],
  ['1.7.1', 'Teknik Instrumentasi Logam', 'Teknik Instrumentasi Industri', 'teknologi_rekayasa', ['Kalibrator Tekanan', 'Flow Meter', 'Thermocouple'], 'Praktik kalibrasi sensor suhu, aliran, dan katup kontrol proses pabrik.', 'Jawa Barat'],
  ['1.7.2', 'Kontrol Proses', 'Teknik Instrumentasi Industri', 'teknologi_rekayasa', ['SCADA / DCS', 'PID Controller', 'Transmitter 4-20mA'], 'Praktik penyetelan loop kontrol otomatis suhu & tekanan kilang industri.', 'Riau'],
  ['1.8.1', 'Teknik Pengendalian Produksi', 'Teknik Industri', 'teknologi_rekayasa', ['Stopwatch Time Study', 'Kanban Board', 'SPC Chart'], 'Praktik pengukuran waktu baku kerja, tata letak pabrik & kontrol kualitas.', 'Jawa Barat'],
  ['1.8.2', 'Teknik Tata Kelola Logistik', 'Teknik Industri', 'teknologi_rekayasa', ['Scanner Barcode WMS', 'Pallet Layout', 'Routing Sheet'], 'Praktik manajemen pergudangan modern, stok FIFO, dan distribusi armada.', 'Jawa Timur'],
  ['1.9.1', 'Teknik Pemintalan Serat Buatan', 'Teknologi Tekstil', 'teknologi_rekayasa', ['Spinneret Tester', 'Viscometer', 'Uji Kekuatan Serat'], 'Praktik pemrosesan polimer menjadi filamen serat tekstil berkualitas.', 'Jawa Tengah'],
  ['1.9.2', 'Teknik Pembuatan Benang', 'Teknologi Tekstil', 'teknologi_rekayasa', ['Mesin Ring Spinning', 'Twist Tester', 'Timbangan Denier'], 'Praktik pemintalan kapas & poliester menjadi benang sesuai nomor kehalusan.', 'Jawa Barat'],
  ['1.9.3', 'Teknik Pembuatan Kain', 'Teknologi Tekstil', 'teknologi_rekayasa', ['Mesin Tenun Shuttleless', 'Kaca Pembesar Kain', 'Loom Controller'], 'Praktik penenunan dan perajutan pola kain serta pemeriksaan cacat tenun.', 'Jawa Tengah'],
  ['1.10.1', 'Analisis Pengujian Laboratorium', 'Teknik Kimia', 'teknologi_rekayasa', ['Spektrofotometer', 'Buret Titrasi', 'Neraca Analitik'], 'Praktik analisis volumetri, gravimetri, dan uji kualitas air serta bahan pangan.', 'Jawa Barat'],
  ['1.10.2', 'Kimia Industri', 'Teknik Kimia', 'teknologi_rekayasa', ['Reaktor Skala Pilot', 'Distilasi Fraksional', 'pH Meter Digital'], 'Praktik pengendalian proses kimia, sintesis sabun/biodiesel & K3 lab.', 'Jawa Timur'],
  ['1.10.3', 'Kimia Tekstil', 'Teknik Kimia', 'teknologi_rekayasa', ['Bak Pencelupan', 'Spectro Color Match', 'Alat Uji Tahan Luntur'], 'Praktik proses persiapan, pencelupan warna, dan penyempurnaan kain.', 'Jawa Tengah'],
  ['1.11.1', 'Teknik Kendaraan Ringan Otomotif', 'Teknik Otomotif', 'teknologi_rekayasa', ['OBD-II Scanner', 'Dongkrak Hidrolik', 'Timing Light'], 'Praktik tune-up mesin EFI, servis rem ABS, transmisi, dan kelistrikan mobil.', 'Jawa Tengah'],
  ['1.11.2', 'Teknik dan Bisnis Sepeda Motor', 'Teknik Otomotif', 'teknologi_rekayasa', ['Diagnostic Tool Injeksi', 'Feeler Gauge', 'Bike Lift'], 'Praktik perawatan mesin injeksi roda dua, CVT, serta pengelolaan bengkel.', 'Jawa Timur'],
  ['1.11.3', 'Teknik Alat Berat', 'Teknik Otomotif', 'teknologi_rekayasa', ['Hydraulic Pressure Kit', 'Diagnostic Excavator', 'Torque Multiplier'], 'Praktik pemeliharaan sistem hidrolik, undercarriage & mesin diesel alat berat.', 'Kalimantan Selatan'],
  ['1.11.4', 'Teknik Bodi Otomotif', 'Teknik Otomotif', 'teknologi_rekayasa', ['Spray Gun HVLP', 'Spot Welder', 'Infrared Dryer'], 'Praktik perbaikan panel bodi kendaraan, pendempulan halus, dan pengecatan oven.', 'Jawa Barat'],
  ['1.11.5', 'Teknik Ototronik', 'Teknik Otomotif', 'teknologi_rekayasa', ['CAN-Bus Analyzer', 'ECU Simulator', 'Oscilloscope Auto'], 'Praktik diagnosis sensor elektronik kendaraan, sistem immobilizer & EV dasar.', 'DI Yogyakarta'],
  ['1.12.1', 'Teknik Konstruksi Kapal Baja', 'Teknik Perkapalan', 'teknologi_rekayasa', ['Las Pelat Kapal', 'Ultrasonic Thickness', 'Gambar Lines Plan'], 'Praktik pemotongan pelat lambung kapal baja dan inspeksi sambungan las.', 'Jawa Timur'],
  ['1.12.2', 'Teknik Kelistrikan Kapal', 'Teknik Perkapalan', 'teknologi_rekayasa', ['Panel Switchboard', 'Megger Marine', 'Generator Sinkron'], 'Praktik instalasi kelistrikan kapal, sistem alarm kamar mesin & lampu navigasi.', 'Kepulauan Riau'],
  ['1.13.1', 'Teknik Audio Video', 'Teknik Elektronika', 'teknologi_rekayasa', ['Audio Mixer', 'Signal Generator', 'Soldering Station'], 'Praktik perakitan penguat audio, servis TV digital, dan sistem tata suara.', 'Sumatera Barat'],
  ['1.13.2', 'Teknik Elektronika Industri', 'Teknik Elektronika', 'teknologi_rekayasa', ['PCB Etching Kit', 'Mikrokontroler', 'Logic Analyzer'], 'Praktik desain PCB, pemrograman sistem kendali industri & perbaikan inverter.', 'Jawa Tengah'],
  ['1.13.3', 'Teknik Mekatronika', 'Teknik Elektronika', 'teknologi_rekayasa', ['Lengan Robot Edukasi', 'Motor Stepper/Servo', 'PLC + HMI'], 'Praktik integrasi mekanik, elektronika, sensor, dan kontrol robotika.', 'Jawa Barat'],

  // 2. Energi dan Pertambangan (6)
  ['2.1.1', 'Teknik Produksi Minyak dan Gas', 'Teknik Perminyakan', 'energi_pertambangan', ['Simulator Wellhead', 'Pressure Gauge', 'Separator Uji'], 'Praktik pemantauan laju alir sumur migas dan pengendalian tekanan produksi.', 'Riau'],
  ['2.1.2', 'Teknik Pemboran Minyak dan Gas', 'Teknik Perminyakan', 'energi_pertambangan', ['Mud Balance Tester', 'Simulator Rig Bor', 'BOP Trainer'], 'Praktik pengujian lumpur pemboran, pengoperasian menara bor & keselamatan K3.', 'Sumatera Selatan'],
  ['2.1.3', 'Teknik Pengolahan Minyak, Gas dan Petrokimia', 'Teknik Perminyakan', 'energi_pertambangan', ['Kolom Distilasi', 'Gas Chromatograph', 'Flash Point Tester'], 'Praktik fraksinasi minyak mentah, pengujian oktan, dan kontrol kilang.', 'Kalimantan Timur'],
  ['2.2.1', 'Geologi Pertambangan', 'Geologi Pertambangan', 'energi_pertambangan', ['Kompas Geologi', 'Palu Batuan', 'Lup 10x & Peta Tambang'], 'Praktik identifikasi mineral/batuan, pemetaan singkapan & survei tambang.', 'Kalimantan Selatan'],
  ['2.3.1', 'Teknik Energi Surya, Hidro, dan Angin', 'Teknik Energi Terbarukan', 'energi_pertambangan', ['Panel Surya PV', 'Solar Charge Controller', 'Anemometer'], 'Praktik perancangan PLTS atap, turbin mikrohidro, dan manajemen baterai.', 'Nusa Tenggara Timur'],
  ['2.3.2', 'Teknik Energi Biomassa', 'Teknik Energi Terbarukan', 'energi_pertambangan', ['Biodigester Biogas', 'Bomb Calorimeter', 'Mesin Briket'], 'Praktik konversi limbah organik pertanian menjadi biogas dan briket energi.', 'Lampung'],

  // 3. Teknologi Informasi dan Komunikasi (8)
  ['3.1.1', 'Rekayasa Perangkat Lunak', 'Pengembangan Perangkat Lunak & Gim', 'tik', ['VS Code & Git', 'Database SQL/NoSQL', 'Framework Web/Mobile'], 'Praktik merancang basis data, membangun aplikasi web/mobile & uji bug.', 'DI Yogyakarta'],
  ['3.1.2', 'Teknik Komputer dan Jaringan', 'Teknik Jaringan Komputer & Telekomunikasi', 'tik', ['MikroTik / Cisco', 'Crimping RJ45', 'Fusion Splicer'], 'Praktik konfigurasi routing jaringan, server Linux, firewall & fiber optik.', 'Jawa Timur'],
  ['3.1.3', 'Multimedia', 'Desain & Produksi Media Digital', 'tik', ['Kamera DSLR/Mirrorless', 'Video Editing Suite', 'Pen Tablet'], 'Praktik produksi video kreatif, motion graphics 2D/3D, dan audio editing.', 'Bali'],
  ['3.1.4', 'Sistem Informatika, Jaringan dan Aplikasi', 'Pengembangan Perangkat Lunak & Gim', 'tik', ['Cloud Container', 'IoT Kit ESP32', 'Monitoring Server'], 'Praktik integrasi cloud computing, perangkat IoT & keamanan jaringan.', 'Jawa Barat'],
  ['3.1.5', 'Teknik Transmisi Telekomunikasi', 'Teknik Telekomunikasi', 'tik', ['Spectrum Analyzer', 'Antena Parabola', 'OTDR Fiber'], 'Praktik pengujian sinyal gelombang mikro, BTS seluler, dan link satelit.', 'Sulawesi Selatan'],
  ['3.1.6', 'Teknik Jaringan Akses Telekomunikasi', 'Teknik Telekomunikasi', 'tik', ['Optical Power Meter', 'ODP/ONT FTTH', 'Cleaver Fiber'], 'Praktik instalasi jaringan Fiber-to-the-Home (FTTH) dan uji redaman optik.', 'DKI Jakarta'],
  ['3.1.7', 'Pengembangan Gim', 'Pengembangan Perangkat Lunak & Gim', 'tik', ['Game Engine 2D/3D', 'Aseprite Pixel Art', 'Audio SFX Mixer'], 'Praktik membuat mekanik permainan, desain level 2D/3D, dan ekspor playable.', 'Jawa Timur'],
  ['3.1.8', 'Layanan Komputasi Awan & Keamanan Siber', 'Teknik Jaringan Komputer & Telekomunikasi', 'tik', ['Wireshark', 'Linux Hardening Lab', 'Docker CLI'], 'Praktik audit celah jaringan, enkripsi trafik, dan otomasi deployment server.', 'DKI Jakarta'],

  // 4. Kesehatan dan Pekerjaan Sosial (8)
  ['4.1.1', 'Asisten Keperawatan', 'Layanan Kesehatan', 'kesehatan_sosial', ['Tensimeter Digital', 'Manekin Perawatan', 'Alat Sterilisasi'], 'Praktik pemeriksaan tanda vital pasien, perawatan dasar & teknik aseptik.', 'Jawa Tengah'],
  ['4.1.2', 'Dental Asisten', 'Layanan Kesehatan Gigi', 'kesehatan_sosial', ['Model Anatomi Gigi', 'Instrumen Diagnostik', 'Autoclave Mini'], 'Praktik penyiapan alat kedokteran gigi, sterilisasi & edukasi kesehatan mulut.', 'Jawa Barat'],
  ['4.2.1', 'Teknologi Laboratorium Medik', 'Teknik Laboratorium Medik', 'kesehatan_sosial', ['Mikroskop Binokuler', 'Centrifuge', 'Mikropipet'], 'Praktik pemeriksaan sampel hematologi, urinalisis & kimia klinik dasar.', 'DI Yogyakarta'],
  ['4.3.1', 'Farmasi Klinis dan Komunitas', 'Teknologi Farmasi', 'kesehatan_sosial', ['Mortir & Stamper', 'Timbangan Gram', 'Etiket Resep'], 'Praktik pembacaan resep dokter, peracikan sediaan salep/kapsul & informasi obat.', 'Jawa Timur'],
  ['4.3.2', 'Farmasi Industri', 'Teknologi Farmasi', 'kesehatan_sosial', ['Tablet Press Mini', 'Dissolution Tester', 'Ruang Laminar'], 'Praktik produksi sediaan farmasi standar CPOB dan uji mutu tablet.', 'Jawa Barat'],
  ['4.4.1', 'Social Care (Keperawatan Sosial)', 'Pekerjaan Sosial', 'kesehatan_sosial', ['Alat Bantu Mobilitas', 'Formulir Asesmen', 'Kit P3K'], 'Praktik pendampingan harian lansia, penyandang disabilitas & komunikasi empatik.', 'Bali'],
  ['4.4.2', 'Caregiver Layanan Kesehatan', 'Layanan Kesehatan', 'kesehatan_sosial', ['Kursi Roda Latih', 'Oxymeter', 'Panduan Gizi'], 'Praktik asistensi mobilitas aman, pemantauan nutrisi & pertolongan pertama.', 'Jawa Tengah'],
  ['4.4.3', 'Pekerjaan Sosial', 'Pekerjaan Sosial', 'kesehatan_sosial', ['Panduan Konseling', 'Peta Layanan Sosial', 'Jurnal Kasus'], 'Praktik asesmen kebutuhan keluarga/komunitas dan mediasi layanan sosial.', 'Sumatera Utara'],

  // 5. Agribisnis dan Agroteknologi (16)
  ['5.1.1', 'Agribisnis Tanaman Pangan dan Hortikultura', 'Agribisnis Tanaman', 'agribisnis', ['pH Tanah Digital', 'Sprayer Presisi', 'Greenhouse Hidroponik'], 'Praktik budidaya padi, sayuran hidroponik, pemupukan berimbang & panen.', 'Jawa Barat'],
  ['5.1.2', 'Agribisnis Tanaman Perkebunan', 'Agribisnis Tanaman', 'agribisnis', ['Alat Sadap / Panen', 'Refraktometer', 'Bibit Unggul'], 'Praktik pembibitan kopi, kakao, kelapa sawit dan pemeliharaan lahan kebun.', 'Sumatera Utara'],
  ['5.1.3', 'Pemuliaan dan Perbenihan Tanaman', 'Agribisnis Tanaman', 'agribisnis', ['Lab Kultur Jaringan', 'Pinset Okulasi', 'Germination Box'], 'Praktik persilangan varietas unggul, kultur jaringan & uji daya kecambah benih.', 'Jawa Timur'],
  ['5.1.4', 'Lanskap dan Pertamanan', 'Agribisnis Tanaman', 'agribisnis', ['Desain Taman CAD', 'Gunting Pangkas', 'Irigasi Tetes'], 'Praktik perancangan tata hijau kota, pemasangan sistem irigasi & penataan taman.', 'Bali'],
  ['5.1.5', 'Produksi dan Pengelolaan Perkebunan', 'Agribisnis Tanaman', 'agribisnis', ['Peta Blok Kebun', 'GPS Lahan', 'Tabel Taksonomi Hama'], 'Praktik pengawasan blok tanam, sensus produktivitas & manajemen tenaga kebun.', 'Riau'],
  ['5.1.6', 'Agribisnis Organik Ekologi', 'Agribisnis Tanaman', 'agribisnis', ['Komposter Aerob', 'Pestisida Nabati', 'Uji Residu Tanah'], 'Praktik pembuatan pupuk organik cair, pengendalian hama hayati & sertifikasi organik.', 'DI Yogyakarta'],
  ['5.2.1', 'Agribisnis Ternak Ruminansia', 'Agribisnis Ternak', 'agribisnis', ['Timbangan Ternak', 'Chopper Pakan', 'Alat Pemerahan'], 'Praktik formulasi ransum pakan sapi/kambing, pemerahan higienis & sanitasi kandang.', 'Jawa Timur'],
  ['5.2.2', 'Agribisnis Ternak Unggas', 'Agribisnis Ternak', 'agribisnis', ['Mesin Tetas Otomatis', 'Candler Telur', 'Thermohygrometer'], 'Praktik manajemen kandang closed house, penetasan telur & biosekuriti.', 'Jawa Barat'],
  ['5.2.3', 'Industri Peternakan', 'Agribisnis Ternak', 'agribisnis', ['Mixer Pakan', 'Cold Storage Mini', 'Grading Telur'], 'Praktik manajemen rantai pasok peternakan modern dan pengolahan hasil ternak.', 'Lampung'],
  ['5.3.1', 'Keperawatan Hewan', 'Kesehatan Hewan', 'agribisnis', ['Stetoskop Veteriner', 'Meja Grooming Medis', 'Alat Injeksi Latih'], 'Praktik penanganan hewan kesayangan/ternak, pemeriksaan fisik & sanitasi klinik.', 'Jawa Barat'],
  ['5.3.2', 'Kesehatan dan Reproduksi Hewan', 'Kesehatan Hewan', 'agribisnis', ['Kontainer Nitrogen Cair', 'Insemination Gun', 'Mikroskop'], 'Praktik pemeriksaan kebuntingan ternak, vaksinasi & manajemen kesehatan kawanan.', 'Nusa Tenggara Barat'],
  ['5.4.1', 'Agribisnis Pengolahan Hasil Pertanian', 'Agribisnis Pengolahan Hasil Pertanian', 'agribisnis', ['Vacuum Sealer', 'Oven Pengering', 'Refraktometer Brix'], 'Praktik pengolahan komoditas pangan lokal, fermentasi & pengemasan tahan simpan.', 'Jawa Tengah'],
  ['5.4.2', 'Pengawasan Mutu Hasil Pertanian', 'Agribisnis Pengolahan Hasil Pertanian', 'agribisnis', ['Kadar Air Tester', 'Cawan Petri Lab', 'Alat Uji Tekstur'], 'Praktik uji mikrobiologi pangan, pengawasan standar HACCP & mutu bahan baku.', 'Jawa Barat'],
  ['5.5.1', 'Alat Mesin Pertanian', 'Teknik Pertanian', 'agribisnis', ['Traktor Roda 4', 'Combine Harvester', 'Mesin Perontok'], 'Praktik pengoperasian, kalibrasi, dan perawatan mesin pengolah tanah & panen.', 'Sulawesi Selatan'],
  ['5.5.2', 'Otomatisasi Pertanian', 'Teknik Pertanian', 'agribisnis', ['Sensor Kelembapan IoT', 'Pompa Otomatis', 'Drone Semprot'], 'Praktik penyiraman pintar berbasis sensor cuaca dan pemantauan lahan drone.', 'Jawa Tengah'],
  ['5.6.1', 'Konservasi Sumber Daya Hutan', 'Kehutanan', 'agribisnis', ['Klinometer Pohon', 'GPS Hutan', 'Kit Pembibitan'], 'Praktik inventarisasi tegakan pohon, rehabilitasi lahan & pengawasan ekowisata.', 'Kalimantan Tengah'],

  // 6. Kemaritiman (10)
  ['6.1.1', 'Nautika Kapal Penangkap Ikan', 'Pelayaran Kapal Penangkap Ikan', 'kemaritiman', ['GPS Plotter Laut', 'Kompas Magnet', 'Alat Tangkap Eco'], 'Praktik navigasi pelayaran perikanan, olah gerak kapal & keselamatan laut.', 'Sulawesi Utara'],
  ['6.1.2', 'Teknika Kapal Penangkap Ikan', 'Pelayaran Kapal Penangkap Ikan', 'kemaritiman', ['Mesin Diesel Kapal', 'Alat Pendingin Palka', 'Pompa Bilga'], 'Praktik perawatan mesin penggerak kapal ikan dan sistem mesin pendingin ikan.', 'Maluku'],
  ['6.2.1', 'Nautika Kapal Niaga', 'Pelayaran Kapal Niaga', 'kemaritiman', ['Bridge Simulator', 'ECDIS / Radar ARPA', 'Sextant & Peta Laut'], 'Praktik penentuan posisi pelayaran niaga, aturan P2TL & prosedur darurat kapal.', 'Jawa Timur'],
  ['6.2.2', 'Teknika Kapal Niaga', 'Pelayaran Kapal Niaga', 'kemaritiman', ['Engine Room Simulator', 'Purifier Minyak', 'Indikator Tekanan'], 'Praktik pengawasan kamar mesin kapal niaga, boiler & perawatan permesinan.', 'DKI Jakarta'],
  ['6.3.1', 'Agribisnis Perikanan Air Tawar', 'Perikanan', 'kemaritiman', ['DO Meter Oksigen', 'Kincir Tambak', 'Kolam Bioflok'], 'Praktik pembenihan ikan nila/lele/patin, manajemen kualitas air & bioflok.', 'Jawa Barat'],
  ['6.3.2', 'Agribisnis Perikanan Air Payau dan Laut', 'Perikanan', 'kemaritiman', ['Refraktometer Salinitas', 'Keramba Jaring Apung', 'Aerator Tambak'], 'Praktik budidaya udang vaname, bandeng, kerapu & pengelolaan tambak pesisir.', 'Sulawesi Selatan'],
  ['6.3.3', 'Agribisnis Ikan Hias', 'Perikanan', 'kemaritiman', ['Akuarium Karantina', 'Filter Biologis', 'Kit Packing Oksigen'], 'Praktik pemijahan ikan hias ekspor, aquascape & teknik pengemasan hidup.', 'Jawa Timur'],
  ['6.3.4', 'Agribisnis Rumput Laut', 'Perikanan', 'kemaritiman', ['Tali Ris Longline', 'Pengering Surya', 'Uji Kadar Gel'], 'Praktik pembibitan rumput laut Gracilaria/Eucheuma & penanganan pascapanen.', 'Nusa Tenggara Timur'],
  ['6.3.5', 'Industri Perikanan Laut', 'Perikanan', 'kemaritiman', ['Sonar Ikan', 'Cold Chain Box', 'Alat Sortir Mutu'], 'Praktik rantai dingin tangkapan laut dan manajemen pelabuhan perikanan.', 'Papua Barat'],
  ['6.4.1', 'Agribisnis Pengolahan Hasil Perikanan', 'Pengolahan Hasil Perikanan', 'kemaritiman', ['Food Dehydrator', 'Mesin Bakso Ikan', 'Freezer ABF'], 'Praktik pembuatan produk olahan ikan bernilai tambah & uji organoleptik.', 'Aceh'],

  // 7. Bisnis dan Manajemen (8)
  ['7.1.1', 'Bisnis Daring dan Pemasaran', 'Bisnis dan Pemasaran', 'bisnis_manajemen', ['Dashboard Ads & SEO', 'Studio Foto Produk', 'CRM Pelanggan'], 'Praktik riset pasar digital, konten promosi, dan manajemen toko online.', 'DKI Jakarta'],
  ['7.1.2', 'Manajemen Ritel', 'Bisnis dan Pemasaran', 'bisnis_manajemen', ['Mesin Kasir POS', 'Display Planogram', 'Scanner Stok'], 'Praktik penataan visual barang toko ritel, pelayanan kasir & audit persediaan.', 'Jawa Barat'],
  ['7.2.1', 'Otomatisasi dan Tata Kelola Perkantoran', 'Manajemen Perkantoran', 'bisnis_manajemen', ['Sistem Arsip Digital', 'Aplikasi Persuratan', 'Telekonferensi'], 'Praktik tata naskah dinas, pengelolaan agenda pimpinan & kearsipan elektronik.', 'Jawa Tengah'],
  ['7.3.1', 'Akuntansi dan Keuangan Lembaga', 'Akuntansi dan Keuangan', 'bisnis_manajemen', ['Software MYOB/Accurate', 'Spreadsheet Pajak', 'Buku Besar'], 'Praktik pencatatan jurnal akuntansi perusahaan dagang/jasa, neraca & SPT pajak.', 'DI Yogyakarta'],
  ['7.3.2', 'Perbankan dan Keuangan Mikro', 'Akuntansi dan Keuangan', 'bisnis_manajemen', ['Aplikasi Teller Mini', 'Alat Hitung Uang', 'Kalkulator Kredit'], 'Praktik simulasi layanan teller bank mini sekolah, analisis kredit & buku tabungan.', 'Jawa Timur'],
  ['7.3.3', 'Perbankan Syariah', 'Akuntansi dan Keuangan', 'bisnis_manajemen', ['Simulasi Akad Syariah', 'Buku Kas Bagi Hasil', 'Core Banking Mini'], 'Praktik transaksi akad mudharabah/murabahah dan pencatatan laporan keuangan syariah.', 'Aceh'],
  ['7.4.1', 'Manajemen Logistik & Rantai Pasok', 'Bisnis dan Pemasaran', 'bisnis_manajemen', ['Dokumen Manifest Ekspor', 'Software ERP Mini', 'Checklist Gudang'], 'Praktik koordinasi pengadaan barang, pengiriman antar-pulau & pelacakan kargo.', 'Banten'],
  ['7.4.2', 'Layanan Bisnis Digital & E-Commerce', 'Bisnis dan Pemasaran', 'bisnis_manajemen', ['Live Commerce Studio', 'Analytics Dashboard', 'Payment Gateway Uji'], 'Praktik operasional live selling UMKM daerah dan strategi retensi pelanggan.', 'Jawa Tengah'],

  // 8. Pariwisata (10)
  ['8.1.1', 'Usaha Perjalanan Wisata', 'Perhotelan dan Jasa Pariwisata', 'pariwisata', ['Sistem Reservasi GDS', 'Itinerary Planner', 'Peta Wisata Lokal'], 'Praktik merancang paket tur wisata daerah, pemanduan wisata & tiket.', 'Bali'],
  ['8.1.2', 'Perhotelan', 'Perhotelan dan Jasa Pariwisata', 'pariwisata', ['Front Office PMS', 'Trolley Housekeeping', 'Linen Standar Hotel'], 'Praktik pelayanan check-in tamu, penataan kamar hotel & tata graha profesional.', 'Nusa Tenggara Barat'],
  ['8.1.3', 'Wisata Bahari dan Ekowisata', 'Perhotelan dan Jasa Pariwisata', 'pariwisata', ['Peralatan Snorkeling', 'Peta Jalur Konservasi', 'Kit Keselamatan Air'], 'Praktik pemanduan wisata alam pesisir berkelanjutan dan interpretasi ekosistem.', 'Sulawesi Utara'],
  ['8.2.1', 'Kuliner / Tata Boga', 'Kuliner', 'pariwisata', ['Kompor Industri', 'Pisau Chef Set', 'Plating & Thermoprobe'], 'Praktik pengolahan masakan Nusantara & kontinental sesuai higienitas dapur.', 'Sumatera Barat'],
  ['8.2.2', 'Jasa Boga dan Pastry Bakery', 'Kuliner', 'pariwisata', ['Deck Oven Roti', 'Stand Mixer Kapasitas', 'Timbangan Digital'], 'Praktik pembuatan roti artisan, kue pastri modern & manajemen katering.', 'Jawa Barat'],
  ['8.3.1', 'Tata Kecantikan Kulit dan Rambut', 'Tata Kecantikan', 'pariwisata', ['Steamer Wajah', 'Hair Styling Kit', 'Skin Analyzer'], 'Praktik perawatan kulit wajah, penataan rambut profesional & higienitas salon.', 'DKI Jakarta'],
  ['8.3.2', 'Spa dan Beauty Therapy', 'Tata Kecantikan', 'pariwisata', ['Aromaterapi Herbal', 'Hot Stone Kit', 'Ruang Terapi Relaksasi'], 'Praktik teknik pijat relaksasi Nusantara, lulur rempah tradisional & pelayanan spa.', 'Bali'],
  ['8.4.1', 'Tata Busana', 'Tata Busana', 'pariwisata', ['Mesin Jahit High-Speed', 'Mesin Obras', 'Manekin Pola Draping'], 'Praktik mengukur tubuh, membuat pola pakaian, menggunting kain & menjahit rapi.', 'Jawa Tengah'],
  ['8.4.2', 'Desain Fesyen', 'Tata Busana', 'pariwisata', ['Sketchbook Ilustrasi', 'Moodboard Tekstil', 'Software Pola Digital'], 'Praktik perancangan koleksi busana siap pakai berunsur wastra daerah Indonesia.', 'Jawa Barat'],
  ['8.4.3', 'Tata Rias Pengantin & Karakter', 'Tata Kecantikan', 'pariwisata', ['Palet Makeup Pro', 'Aksesoris Adat Nusantara', 'Lighting Ring'], 'Praktik tata rias pengantin adat daerah Indonesia dan makeup karakter panggung.', 'DI Yogyakarta'],

  // 9. Seni dan Ekonomi Kreatif (18)
  ['9.1.1', 'Seni Lukis', 'Seni Rupa', 'seni_ekraf', ['Kanvas & Cat Minyak/Akrilik', 'Easel Studio', 'Palet Pisau'], 'Praktik teknik melukis realis, dekoratif, serta kurasi pameran karya seni rupa.', 'DI Yogyakarta'],
  ['9.1.2', 'Seni Patung', 'Seni Rupa', 'seni_ekraf', ['Pahat Kayu/Batu', 'Meja Putar Patung', 'Bahan Cor Resin'], 'Praktik pembentukan patung figuratif & relief tiga dimensi serta teknik cetak.', 'Bali'],
  ['9.2.1', 'Desain Komunikasi Visual', 'Desain', 'seni_ekraf', ['Tablet Grafis', 'Software Desain Vektor', 'Mockup Kemasan'], 'Praktik merancang identitas merek UMKM, poster kampanye, tipografi & ilustrasi.', 'Jawa Barat'],
  ['9.2.2', 'Animasi', 'Desain', 'seni_ekraf', ['Storyboard Animasi', 'Pen Display 2D/3D', 'Render Station'], 'Praktik pembuatan karakter, rigging 2D/3D, prinsip animasi & film pendek.', 'Jawa Timur'],
  ['9.3.1', 'Kriya Kreatif Batik dan Tekstil', 'Kriya', 'seni_ekraf', ['Canting & Malam Lilin', 'Wajan Batik', 'Pewarna Alami'], 'Praktik membatik tulis dan cap, pewarnaan soga/indigo serta inovasi tenun.', 'Jawa Tengah'],
  ['9.3.2', 'Kriya Kreatif Kulit dan Imitasi', 'Kriya', 'seni_ekraf', ['Pisau Skiving Kulit', 'Mesin Jahit Kulit', 'Stamp Emboss'], 'Praktik pembuatan tas, sepatu, dan aksesori kulit dengan jahitan presisi.', 'Jawa Timur'],
  ['9.3.3', 'Kriya Kreatif Keramik', 'Kriya', 'seni_ekraf', ['Meja Putar Keramik', 'Tungku Pembakaran Kiln', 'Glasir Mineral'], 'Praktik pembentukan tanah liat teknik putar/cetak, pelapisan glasir & pembakaran.', 'Jawa Barat'],
  ['9.3.4', 'Kriya Kreatif Logam dan Perhiasan', 'Kriya', 'seni_ekraf', ['Gergaji Perhiasan', 'Brander Patri', 'Palu Tatah Logam'], 'Praktik penempaan kuningan/perak, tatahan relief logam & desain perhiasan.', 'DI Yogyakarta'],
  ['9.3.5', 'Kriya Kreatif Kayu dan Rotan', 'Kriya', 'seni_ekraf', ['Pahat Ukir', 'Mesin Router Kayu', 'Anyaman Rotan'], 'Praktik ukiran kayu Nusantara, sambungan mebel presisi & anyaman rotan ekspor.', 'Jawa Tengah'],
  ['9.4.1', 'Seni Musik Klasik', 'Seni Pertunjukan', 'seni_ekraf', ['Instrumen Piano/Biola/Tiup', 'Partitur Not Balok', 'Metronom'], 'Praktik pembacaan partitur prima vista, teknik ansambel kamar & harmoni musik.', 'DI Yogyakarta'],
  ['9.4.2', 'Seni Musik Populer', 'Seni Pertunjukan', 'seni_ekraf', ['DAW Rekaman Audio', 'Gitar/Keyboard/Drum', 'Antarmuka Audio'], 'Praktik aransemen lagu populer, rekaman multitrack studio & pertunjukan live.', 'DKI Jakarta'],
  ['9.4.3', 'Seni Tari Tradisional & Kontemporer', 'Seni Pertunjukan', 'seni_ekraf', ['Studio Cermin Tari', 'Busana & Properti Tari', 'Audio Iringan'], 'Praktik olah tubuh, wiraga-wirama-wirasa tari tradisi daerah & tari kreasi.', 'Bali'],
  ['9.4.4', 'Penataan Tari (Koreografi)', 'Seni Pertunjukan', 'seni_ekraf', ['Pola Lantai Stage', 'Video Dokumentasi Gerak', 'Pencahayaan'], 'Praktik penciptaan komposisi gerak kelompok, tata lampu & penyutradaraan tari.', 'Sumatera Barat'],
  ['9.4.5', 'Seni Karawitan', 'Seni Pertunjukan', 'seni_ekraf', ['Seperangkat Gamelan', 'Tabuh Pelog/Slendro', 'Notasi Kepatihan'], 'Praktik memainkan instrumen gamelan laras pelog-slendro & garap gending.', 'Jawa Tengah'],
  ['9.4.6', 'Seni Pedalangan', 'Seni Pertunjukan', 'seni_ekraf', ['Wayang Kulit/Golek', 'Kelir & Blencong', 'Cempala & Kepyak'], 'Praktik sabetan wayang, olah vokal suluk-antawacana, dan struktur lakon.', 'Jawa Timur'],
  ['9.4.7', 'Pemeranan (Akting Teater)', 'Seni Pertunjukan', 'seni_ekraf', ['Naskah Lakon', 'Mikrofon Panggung', 'Pemanasan Vokal'], 'Praktik olah vokal, olah sukma, improvisasi peran, dan pementasan drama.', 'DKI Jakarta'],
  ['9.4.8', 'Tata Artistik Teater', 'Seni Pertunjukan', 'seni_ekraf', ['Set Panggung Skala', 'Konsol DMX Lighting', 'Alat Efek Kostum'], 'Praktik perancangan tata panggung, properti artistik, dan pencahayaan drama.', 'Jawa Barat'],
  ['9.5.1', 'Produksi dan Siaran Program Radio & Televisi / Film', 'Seni Broadcasting dan Film', 'seni_ekraf', ['Kamera Cinema 4K', 'Switcher Live Broadcast', 'Boom Mic'], 'Praktik penulisan naskah siaran, pengoperasian kamera multi-angle & penyuntingan film.', 'DKI Jakarta'],
];

export const SMK_MAJORS: SmkMajor[] = RAW_128_MAJORS.map((item, idx) => ({
  id: `smk_${String(idx + 1).padStart(3, '0')}`,
  code: item[0],
  name: item[1],
  program: item[2],
  bidangId: item[3],
  bidangLabel: BIDANG_LABEL_MAP[item[3]],
  practiceTools: item[4],
  practiceFocus: item[5],
  regionHub: item[6],
}));

export interface IndonesiaProvinceItem {
  province: string;
  island: 'Sumatera' | 'Jawa' | 'Kalimantan' | 'Sulawesi' | 'Bali & Nusa Tenggara' | 'Maluku & Papua';
  regencies: string[];
}

export const INDONESIA_PROVINCES: IndonesiaProvinceItem[] = [
  { province: 'Aceh', island: 'Sumatera', regencies: ['Kota Banda Aceh', 'Kabupaten Aceh Besar', 'Kota Lhokseumawe', 'Kabupaten Aceh Utara'] },
  { province: 'Sumatera Utara', island: 'Sumatera', regencies: ['Kota Medan', 'Kabupaten Deli Serdang', 'Kota Binjai', 'Kota Pematangsiantar', 'Kabupaten Simalungun'] },
  { province: 'Sumatera Barat', island: 'Sumatera', regencies: ['Kota Padang', 'Kota Bukittinggi', 'Kota Payakumbuh', 'Kabupaten Agam'] },
  { province: 'Riau', island: 'Sumatera', regencies: ['Kota Pekanbaru', 'Kota Dumai', 'Kabupaten Kampar', 'Kabupaten Bengkalis'] },
  { province: 'Kepulauan Riau', island: 'Sumatera', regencies: ['Kota Batam', 'Kota Tanjungpinang', 'Kabupaten Bintan', 'Kabupaten Karimun'] },
  { province: 'Jambi', island: 'Sumatera', regencies: ['Kota Jambi', 'Kabupaten Muaro Jambi', 'Kota Sungai Penuh'] },
  { province: 'Sumatera Selatan', island: 'Sumatera', regencies: ['Kota Palembang', 'Kota Prabumulih', 'Kabupaten Muara Enim', 'Kabupaten Banyuasin'] },
  { province: 'Kepulauan Bangka Belitung', island: 'Sumatera', regencies: ['Kota Pangkalpinang', 'Kabupaten Bangka', 'Kabupaten Belitung'] },
  { province: 'Bengkulu', island: 'Sumatera', regencies: ['Kota Bengkulu', 'Kabupaten Rejang Lebong', 'Kabupaten Bengkulu Utara'] },
  { province: 'Lampung', island: 'Sumatera', regencies: ['Kota Bandar Lampung', 'Kota Metro', 'Kabupaten Lampung Selatan', 'Kabupaten Lampung Tengah'] },
  { province: 'DKI Jakarta', island: 'Jawa', regencies: ['Jakarta Pusat', 'Jakarta Selatan', 'Jakarta Timur', 'Jakarta Barat', 'Jakarta Utara', 'Kepulauan Seribu'] },
  { province: 'Banten', island: 'Jawa', regencies: ['Kota Tangerang', 'Kota Tangerang Selatan', 'Kota Serang', 'Kota Cilegon', 'Kabupaten Tangerang'] },
  { province: 'Jawa Barat', island: 'Jawa', regencies: ['Kota Bandung', 'Kabupaten Bandung', 'Kota Bekasi', 'Kabupaten Bekasi', 'Kota Bogor', 'Kabupaten Bogor', 'Kota Depok', 'Kabupaten Karawang', 'Kota Cirebon'] },
  { province: 'Jawa Tengah', island: 'Jawa', regencies: ['Kota Semarang', 'Kota Surakarta', 'Kabupaten Banyumas', 'Kabupaten Cilacap', 'Kabupaten Jepara', 'Kabupaten Klaten', 'Kabupaten Kudus', 'Kota Tegal'] },
  { province: 'DI Yogyakarta', island: 'Jawa', regencies: ['Kota Yogyakarta', 'Kabupaten Sleman', 'Kabupaten Bantul', 'Kabupaten Kulon Progo', 'Kabupaten Gunungkidul'] },
  { province: 'Jawa Timur', island: 'Jawa', regencies: ['Kota Surabaya', 'Kota Malang', 'Kabupaten Malang', 'Kabupaten Sidoarjo', 'Kabupaten Gresik', 'Kota Kediri', 'Kabupaten Banyuwangi', 'Kabupaten Jember'] },
  { province: 'Bali', island: 'Bali & Nusa Tenggara', regencies: ['Kota Denpasar', 'Kabupaten Badung', 'Kabupaten Gianyar', 'Kabupaten Buleleng', 'Kabupaten Tabanan'] },
  { province: 'Nusa Tenggara Barat', island: 'Bali & Nusa Tenggara', regencies: ['Kota Mataram', 'Kabupaten Lombok Barat', 'Kabupaten Lombok Timur', 'Kabupaten Sumbawa'] },
  { province: 'Nusa Tenggara Timur', island: 'Bali & Nusa Tenggara', regencies: ['Kota Kupang', 'Kabupaten Manggarai Barat', 'Kabupaten Ende', 'Kabupaten Sumba Timur'] },
  { province: 'Kalimantan Barat', island: 'Kalimantan', regencies: ['Kota Pontianak', 'Kota Singkawang', 'Kabupaten Kubu Raya', 'Kabupaten Ketapang'] },
  { province: 'Kalimantan Tengah', island: 'Kalimantan', regencies: ['Kota Palangka Raya', 'Kabupaten Kotawaringin Timur', 'Kabupaten Kapuas'] },
  { province: 'Kalimantan Selatan', island: 'Kalimantan', regencies: ['Kota Banjarmasin', 'Kota Banjarbaru', 'Kabupaten Tabalong', 'Kabupaten Tanah Bumbu'] },
  { province: 'Kalimantan Timur', island: 'Kalimantan', regencies: ['Kota Samarinda', 'Kota Balikpapan', 'Kota Bontang', 'Kabupaten Kutai Kartanegara'] },
  { province: 'Kalimantan Utara', island: 'Kalimantan', regencies: ['Kota Tarakan', 'Kabupaten Bulungan', 'Kabupaten Nunukan'] },
  { province: 'Sulawesi Utara', island: 'Sulawesi', regencies: ['Kota Manado', 'Kota Bitung', 'Kota Tomohon', 'Kabupaten Minahasa'] },
  { province: 'Gorontalo', island: 'Sulawesi', regencies: ['Kota Gorontalo', 'Kabupaten Gorontalo', 'Kabupaten Bone Bolango'] },
  { province: 'Sulawesi Tengah', island: 'Sulawesi', regencies: ['Kota Palu', 'Kabupaten Morowali', 'Kabupaten Banggai'] },
  { province: 'Sulawesi Barat', island: 'Sulawesi', regencies: ['Kabupaten Mamuju', 'Kabupaten Polewali Mandar', 'Kabupaten Majene'] },
  { province: 'Sulawesi Selatan', island: 'Sulawesi', regencies: ['Kota Makassar', 'Kota Parepare', 'Kabupaten Gowa', 'Kabupaten Luwu Timur'] },
  { province: 'Sulawesi Tenggara', island: 'Sulawesi', regencies: ['Kota Kendari', 'Kota Baubau', 'Kabupaten Konawe'] },
  { province: 'Maluku', island: 'Maluku & Papua', regencies: ['Kota Ambon', 'Kota Tual', 'Kabupaten Maluku Tengah'] },
  { province: 'Maluku Utara', island: 'Maluku & Papua', regencies: ['Kota Ternate', 'Kota Tidore Kepulauan', 'Kabupaten Halmahera Tengah'] },
  { province: 'Papua', island: 'Maluku & Papua', regencies: ['Kota Jayapura', 'Kabupaten Jayapura', 'Kabupaten Biak Numfor'] },
  { province: 'Papua Barat', island: 'Maluku & Papua', regencies: ['Kabupaten Manokwari', 'Kabupaten Fakfak', 'Kabupaten Teluk Bintuni'] },
  { province: 'Papua Barat Daya', island: 'Maluku & Papua', regencies: ['Kota Sorong', 'Kabupaten Sorong', 'Kabupaten Raja Ampat'] },
  { province: 'Papua Tengah', island: 'Maluku & Papua', regencies: ['Kabupaten Nabire', 'Kabupaten Mimika', 'Kabupaten Paniai'] },
  { province: 'Papua Pegunungan', island: 'Maluku & Papua', regencies: ['Kabupaten Jayawijaya', 'Kabupaten Yahukimo'] },
  { province: 'Papua Selatan', island: 'Maluku & Papua', regencies: ['Kabupaten Merauke', 'Kabupaten Asmat'] },
];

export function getSmkMajorById(majorId?: string): SmkMajor | null {
  if (!majorId) return null;
  return SMK_MAJORS.find((m) => m.id === majorId) || null;
}

export interface SmkSummaryPack {
  headline: string;
  coreOverview: string;
  keySteps: string[];
  safetyChecklist: string;
}

export function buildSmkMajorSummary(major: SmkMajor): SmkSummaryPack {
  return {
    headline: `Ringkasan Praktik: ${major.name}`,
    coreOverview: `Di jurusan ${major.name} (${major.bidangLabel}), siswa berfokus pada penguasaan langsung: ${major.practiceFocus} Kompetensi ini sangat dibutuhkan di sentra industri ${major.regionHub} dan seluruh Indonesia.`,
    keySteps: [
      `1. Persiapan Alat & K3: Siapkan ${major.practiceTools.join(', ')} sesuai standar keselamatan bengkel/lab.`,
      `2. Eksekusi Praktik Inti: Jalankan prosedur kerja terukur (${major.program}) dengan catatan hasil uji nyata.`,
      `3. Evaluasi & Portofolio: Bandingkan hasil praktik dengan standar mutu industri bersama Randy & Ana.`,
    ],
    safetyChecklist: `Wajib memakai APD lengkap sesuai SOP ${major.bidangLabel} dan memeriksa kalibrasi ${major.practiceTools[0]} sebelum praktik dimulai.`,
  };
}

export interface SmkQuickExamItem {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export function buildSmkMajorQuiz(major: SmkMajor): SmkQuickExamItem[] {
  return [
    {
      id: `${major.id}_q1`,
      prompt: `Alat utama yang wajib disiapkan dan diperiksa sebelum memulai praktik ${major.name} adalah...`,
      options: [
        major.practiceTools[0],
        'Kamera film 35mm tanpa kalibrasi',
        'Peralatan dapur tanpa SOP K3',
        'Kertas gambar kosong saja',
      ],
      correctIndex: 0,
      explanation: `${major.practiceTools[0]} adalah perlengkapan inti untuk praktik ${major.name}.`,
    },
    {
      id: `${major.id}_q2`,
      prompt: `Apa fokus utama kompetensi praktik bagi siswa jurusan ${major.name}?`,
      options: [
        'Menghafal teori tanpa menyentuh alat praktik',
        major.practiceFocus,
        'Hanya membuat poster acara sekolah',
        'Mengabaikan prosedur kerja standar industri',
      ],
      correctIndex: 1,
      explanation: `Kompetensi keahlian ${major.name} berpusat pada: ${major.practiceFocus}`,
    },
    {
      id: `${major.id}_q3`,
      prompt: `Dalam program ${major.program}, langkah pertama sebelum mengoperasikan ${major.practiceTools[1]} adalah...`,
      options: [
        'Langsung menyalakan alat dengan kecepatan maksimal',
        'Melepas semua pelindung keselamatan agar lebih cepat',
        'Melakukan pemeriksaan kondisi alat, memakai APD, dan membaca SOP kerja',
        'Menunggu batas waktu 5 jam habis dulu',
      ],
      correctIndex: 2,
      explanation: 'Keselamatan dan Kesehatan Kerja (K3) serta inspeksi awal wajib dilakukan sebelum praktik dimulai.',
    },
    {
      id: `${major.id}_q4`,
      prompt: `Setelah menyelesaikan praktik menggunakan ${major.practiceTools[2]}, sikap profesional siswa SMK adalah...`,
      options: [
        'Meninggalkan peralatan dalam kondisi kotor di meja kerja',
        'Menguji mutu hasil kerja, mencatat laporan praktik, dan merapikan alat kembali',
        'Menghapus data pengukuran agar tidak diketahui guru',
        'Mengulang tanpa memeriksa kesalahan sebelumnya',
      ],
      correctIndex: 1,
      explanation: 'Uji mutu hasil kerja dan perawatan alat kembali adalah standar industri SMK.',
    },
  ];
}

export interface SmkPracticeGameMission {
  title: string;
  scenario: string;
  steps: Array<{
    instruction: string;
    choices: string[];
    correctIndex: number;
    randyHint: string;
    anaSuccess: string;
  }>;
}

export function buildSmkPracticeGame(major: SmkMajor): SmkPracticeGameMission {
  return {
    title: `Simulasi Bengkel Kerja: ${major.name}`,
    scenario: `Randy dan Ana menugaskanmu menyelesaikan proyek praktik cepat untuk jurusan ${major.name} memakai ${major.practiceTools.join(', ')}.`,
    steps: [
      {
        instruction: `Tahap 1 — Persiapan Stasiun Kerja (${major.code}): Apa yang kamu lakukan pertama kali sebelum menyentuh proyek?`,
        choices: [
          `Cek K3, pakai APD, dan siapkan ${major.practiceTools[0]} sesuai prosedur`,
          'Langsung bekerja tanpa mengecek kondisi alat dan instruksi kerja',
          'Meninggalkan stasiun kerja sebelum memulai',
        ],
        correctIndex: 0,
        randyHint: `Ingat kata Randy: di bengkel ${major.program}, K3 dan kesiapan ${major.practiceTools[0]} selalu nomor satu!`,
        anaSuccess: `Tepat! ${major.practiceTools[0]} siap dipakai dan area kerjamu aman.`,
      },
      {
        instruction: `Tahap 2 — Eksekusi Praktik Utama: Bagaimana kamu menerapkan ${major.practiceTools[1]} pada benda kerja/proyek?`,
        choices: [
          'Mengoperasikan asal-asalan agar cepat selesai tanpa ukuran baku',
          `Menjalankan prosedur terukur dengan ${major.practiceTools[1]} dan memantau hasilnya secara berkala`,
          'Mengganti seluruh rencana kerja tanpa konsultasi standar mutu',
        ],
        correctIndex: 1,
        randyHint: `Fokus ya! Gunakan ${major.practiceTools[1]} sesuai ukuran/parameter standar ${major.bidangLabel}.`,
        anaSuccess: `Mantap! Proses inti berjalan presisi dan hasilnya rapi.`,
      },
      {
        instruction: `Tahap 3 — Uji Mutu & Serah Terima: Proyek hampir selesai. Apa langkah validasi terakhirmu?`,
        choices: [
          `Lakukan inspeksi akhir memakai ${major.practiceTools[2]}, catat hasil uji, dan rapikan bengkel`,
          'Matikan listrik utama sebelum menyimpan laporan',
          'Biarkan hasil praktik tanpa pengecekan kualitas',
        ],
        correctIndex: 0,
        randyHint: `Sedikit lagi selesai! Cek hasil akhir dengan ${major.practiceTools[2]} biar lolos uji kompetensi.`,
        anaSuccess: `Sempurna! Kamu menuntaskan simulasi praktik ${major.name} dan meraih +55 XP!`,
      },
    ],
  };
}
