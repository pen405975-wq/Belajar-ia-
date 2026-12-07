import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Maximize2,
  MessageCircle,
  Play,
  Repeat,
  RotateCcw,
  Send,
  Sparkles,
  Timer,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { pelajarVoice, type GuideSpeakerId } from '../lib/voice';
import type { EducationTrack, ExamResultRecord, NavPage } from '../types/pelajar';
import { Character2D, type CharacterEmotion } from './Character2D';

interface FloatingCornerCompanionProps {
  userId?: string;
  studentName: string;
  dreamGoal: string;
  educationTrack?: EducationTrack;
  smkMajorName?: string;
  province?: string;
  regency?: string;
  xp: number;
  level: number;
  activePage: NavPage;
  voiceEnabled: boolean;
  suppressed?: boolean;
  onToggleVoice: () => void;
  onFinishExamAttempt?: (result: ExamResultRecord) => void;
  onOpenKuisTime?: () => void;
}

type CompanionMode = 'both' | 'first' | 'second';
type GuideTeam = 'smk' | 'sma';
type PanelView = 'dialog' | 'kuis_time';
type CornerQuizScreen = 'setup' | 'loading' | 'quiz' | 'result';
type TimePeriodId = 'subuh' | 'pagi' | 'siang' | 'sore' | 'malam';

interface CornerQuizQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const CORNER_QUIZ_PRESETS = [
  {
    label: 'DKV & Multimedia',
    prompt:
      'DKV: Design Brief, Prinsip Desain, CorelDRAW, Figma, Website, Teori Animasi, dan Macromedia Flash 8',
  },
  {
    label: 'PPKn & UUD 1945',
    prompt:
      'PPKn SMA: Menjiwai Pancasila sebagai Ideologi Terbuka & Demokrasi Konstitusional berdasarkan UUD NRI 1945',
  },
  {
    label: 'Advanced English',
    prompt:
      'Advanced English Grammar: Error Recognition, Structural Inversion, Subjunctive, dan Subject-Verb Agreement',
  },
];

const CORNER_TIMER_PRESETS = [
  { label: '3 Mnt', minutes: 3 },
  { label: '5 Mnt', minutes: 5 },
  { label: '10 Mnt', minutes: 10 },
  { label: '15 Mnt', minutes: 15 },
  { label: 'Bebas', minutes: 0 },
];

const CORNER_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

interface DailyGreetingInfo {
  dateKey: string;
  periodId: TimePeriodId;
  periodLabel: string;
  speaker: 'first' | 'second';
  firstLine: string;
  firstEmotion: CharacterEmotion;
  secondLine: string;
  secondEmotion: CharacterEmotion;
}

const DAILY_GREETING_STORAGE_PREFIX = 'pelajar_ai_daily_greeting_v1_';

function getLocalDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildDailyGreeting(
  now: Date,
  params: {
    studentName: string;
    dreamGoal: string;
    xp: number;
    level: number;
    team: GuideTeam;
    smkMajorName?: string;
  }
): DailyGreetingInfo {
  const hour = now.getHours();
  const dateKey = getLocalDateKey(now);
  const firstName = params.studentName.trim().split(/\s+/)[0] || 'Pelajar';
  const goal = params.dreamGoal || 'Target Belajarmu';
  const isSmk = params.team === 'smk';
  const majorHint = params.smkMajorName || 'kejuruan SMK pilihanmu';

  if (hour >= 5 && hour < 11) {
    return {
      dateKey,
      periodId: 'pagi',
      periodLabel: 'Selamat Pagi',
      speaker: 'first',
      firstLine: isSmk
        ? `Selamat pagi, ${firstName}! Randy udah siap di bengkel nih. Yuk mulai praktik ${majorHint} dan nyalakan Timer 5 Jam TARGET+!`
        : `Selamat pagi, ${firstName}! Udara pagi gini enak banget buat mulai satu langkah kecil di TARGET+, biar makin dekat ke ${goal}.`,
      firstEmotion: 'happy',
      secondLine: isSmk
        ? `Pagi, ${firstName}! Aku Ana. Kamu lagi di Level ${params.level} (${params.xp} XP). Mau langsung buka Ringkasan, Soal Ujian, atau Game Simulasi?`
        : `Pagi, ${firstName}! Sekarang kamu lagi di Level ${params.level} dengan ${params.xp} XP. Yuk, nyalain Timer 5 Jam pertamamu bareng!`,
      secondEmotion: 'explaining',
    };
  }

  if (hour >= 11 && hour < 15) {
    return {
      dateKey,
      periodId: 'siang',
      periodLabel: 'Selamat Siang',
      speaker: 'second',
      firstLine: isSmk
        ? `Siang, ${firstName}! Kalau baru selesai sekolah, yuk coba satu misi Game Simulasi Praktik biar skill bengkelmu makin tajam.`
        : `Siang, ${firstName}! Kalau mulai capek, coba minta ringkasan cepat ke Adapto AI ya, biar belajarnya tetap ringan.`,
      firstEmotion: 'happy',
      secondLine: isSmk
        ? `Selamat siang, ${firstName}! Tanya aku atau Randy kapan saja kalau ada prosedur alat praktik atau soal uji kompetensi yang bikin bingung.`
        : `Selamat siang, ${firstName}! Tengah hari gini paling pas kerjain satu kuis singkat atau baca modul sebentar buat nambah XP.`,
      secondEmotion: 'explaining',
    };
  }

  if (hour >= 15 && hour < 18) {
    return {
      dateKey,
      periodId: 'sore',
      periodLabel: 'Selamat Sore',
      speaker: 'first',
      firstLine: isSmk
        ? `Selamat sore, ${firstName}! Sore gini pas banget buat ngecek kelengkapan alat dan nyelesain target praktik 5 jammu!`
        : `Selamat sore, ${firstName}! Sore gini asyik buat mengulas materi hari ini sambil ngelihat progresmu di Rapor Digital.`,
      firstEmotion: 'encouraging',
      secondLine: isSmk
        ? `Sore, ${firstName}! Pastikan target praktik TARGET+ selesai sebelum batas 5 jam habis ya biar XP-mu langsung bertambah.`
        : `Sore, ${firstName}! Jangan lupa cek tugas TARGET+ yang lagi aktif ya, pastikan kelar sebelum Timer 5 Jam habis.`,
      secondEmotion: 'explaining',
    };
  }

  if (hour >= 18) {
    return {
      dateKey,
      periodId: 'malam',
      periodLabel: 'Selamat Malam',
      speaker: 'second',
      firstLine: isSmk
        ? `Malam, ${firstName}! Semangat banget belajarnya, tapi tetap jaga tenaga biar besok siap praktik lapangan lagi.`
        : `Malam, ${firstName}! Semangat banget, tapi ingat jaga istirahat juga ya supaya tetap fit ngejar ${goal}.`,
      firstEmotion: 'happy',
      secondLine: isSmk
        ? `Selamat malam, ${firstName}! Malam ini cocok buat baca Ringkasan Praktik santai atau nyiapin program TARGET+ buat besok.`
        : `Selamat malam, ${firstName}! Malam ini cocok buat santai ngulang soal ringan atau nyusun jadwal besok sebelum tidur.`,
      secondEmotion: 'encouraging',
    };
  }

  return {
    dateKey,
    periodId: 'subuh',
    periodLabel: 'Selamat Dini Hari',
    speaker: 'first',
    firstLine: isSmk
      ? `Wah rajin banget nih ${firstName} udah siap belajar dini hari! Mulai dari target praktik yang ringan dulu aja ya.`
      : `Wah, kamu udah bangun pagi banget nih, ${firstName}! Mulai pelan-pelan aja dulu ya biar tetap segar mengejar ${goal}.`,
    firstEmotion: 'encouraging',
    secondLine: `Halo ${firstName}, kamu sekarang di Level ${params.level} dengan ${params.xp} XP. Pilih satu target ringan dulu aja ya.`,
    secondEmotion: 'thinking',
  };
}

interface PageDialogueSeed {
  kikiLine: string;
  kikiEmotion: CharacterEmotion;
  danielLine: string;
  danielEmotion: CharacterEmotion;
  randyLine: string;
  anaLine: string;
}

const PAGE_TIPS: Record<NavPage, PageDialogueSeed> = {
  dashboard: {
    kikiLine: 'Hai! Aku Kiki, senang banget bisa nemenin kamu bangun progres belajarmu dari nol.',
    kikiEmotion: 'happy',
    danielLine: 'Aku Daniel. Tinggal pilih satu tugas di TARGET+, terus nyalain Timer 5 Jam buat dapat XP pertamamu!',
    danielEmotion: 'explaining',
    randyLine: 'Halo! Aku Randy, pemandu bengkel SMK. Yuk pilih 1 dari 128 jurusan dan langsung praktik!',
    anaLine: 'Aku Ana! Klik Ringkasan, Soal Ujian, atau Game Simulasi kapan aja buat langsung beraksi.',
  },
  materials: {
    kikiLine: 'Nah, di Learning Materials ini ada Video, BSE Digital, sampai Ringkasan AI buat tiap bab.',
    kikiEmotion: 'encouraging',
    danielLine: 'Kalau sudah selesai baca, klik tandai selesai ya, biar XP langsung masuk ke levelmu.',
    danielEmotion: 'explaining',
    randyLine: 'Materi dan BSE ini penting buat dasar teori sebelum kamu pegang alat praktik di bengkel.',
    anaLine: 'Tandai selesai setelah membaca supaya progres dan XP jurusanmu terus naik!',
  },
  practice: {
    kikiLine: 'Yuk uji kemampuanmu! Ada Kuis Online 5 soal dan Ujian Simulasi berwaktu di sini.',
    kikiEmotion: 'happy',
    danielLine: 'Kalau nilaimu 80 ke atas, Lencana Bintang Ujian di Rapor Digital langsung kebuka lho.',
    danielEmotion: 'thinking',
    randyLine: 'Siap hadapi kuis dan simulasi ujian? Latihan terus bikin refleks kerja makin presisi!',
    anaLine: 'Raih nilai 80 ke atas untuk membuka Lencana Bintang Ujian di Rapor Digital.',
  },
  classroom: {
    kikiLine: 'Di Ruang Kelas Live ini, kamu bisa ngobrol dan diskusi bareng guru sama teman sekelas.',
    kikiEmotion: 'happy',
    danielLine: 'Kalau ada yang bikin bingung, tinggal pakai Angkat Tangan atau Chat Live aja ya.',
    danielEmotion: 'explaining',
    randyLine: 'Diskusi sama instruktur dan teman sekelas membantu menyamakan langkah praktik.',
    anaLine: 'Gunakan fitur Angkat Tangan kalau butuh penjelasan ulang di papan tulis live!',
  },
  adapto: {
    kikiLine: 'Adapto AI bisa bantuin analisis progresmu dan nyusunin langkah belajar yang pas buatmu.',
    kikiEmotion: 'encouraging',
    danielLine: 'Enaknya lagi, tinggal klik Jadikan Tugas 5 Jam kalau mau langsung masuk jadwal TARGET+.',
    danielEmotion: 'explaining',
    randyLine: 'Minta Adapto AI merancang urutan latihan praktik sesuai jurusan SMK pilihanmu!',
    anaLine: 'Klik Jadikan Tugas 5 Jam agar rekomendasi AI langsung masuk jadwal TARGET+.',
  },
  report: {
    kikiLine: 'Semua nilai ujian, grafik mingguan, sampai lencana prestasimu kesimpan rapi di sini.',
    kikiEmotion: 'happy',
    danielLine: 'Pelan-pelan aja tiap hari, yang penting konsisten biar grafik XP-mu naik terus!',
    danielEmotion: 'encouraging',
    randyLine: 'Portofolio ujian kejuruan dan progres praktikmu tersimpan rapi di Rapor Digital ini.',
    anaLine: 'Konsisten menyelesaikan tugas 5 jam bikin grafik kemampuanmu naik terus setiap minggu!',
  },
  settings: {
    kikiLine: 'Di sini kamu bisa ubah target menit mingguan, cita-cita, atau putar ulang tutorial awal.',
    kikiEmotion: 'happy',
    danielLine: 'Pastikan tombol suaranya aktif ya kalau mau tetap ngobrol langsung bareng kami.',
    danielEmotion: 'explaining',
    randyLine: 'Kamu bisa memperbarui data daerah, kabupaten, dan jurusan SMK pilihanmu di sini.',
    anaLine: 'Pastikan jalur sekolah dan suara pemandu aktif sesuai kebutuhan praktikmu.',
  },
  teacher_classes: {
    kikiLine: 'Halo! Di halaman ini guru bisa atur rombel kelas dan lihat ketuntasan siswa secara langsung.',
    kikiEmotion: 'explaining',
    danielLine: 'Tinggal tambah kelas baru kapan aja buat menyesuaikan jadwal belajar sekolah.',
    danielEmotion: 'explaining',
    randyLine: 'Atur jadwal bengkel dan kelas kejuruan SMK agar praktik siswa lebih terstruktur.',
    anaLine: 'Guru dapat memantau tingkat ketuntasan praktik tiap rombel secara langsung.',
  },
  teacher_modules: {
    kikiLine: 'Di sini bisa bikin modul ajar baru atau kirim tugas Timer 5 Jam langsung ke siswa.',
    kikiEmotion: 'encouraging',
    danielLine: 'Begitu dikirim, tugasnya otomatis muncul di daftar TARGET+ semua siswa.',
    danielEmotion: 'explaining',
    randyLine: 'Terbitkan jobsheet praktik atau tugas Timer 5 Jam untuk langsung dikerjakan siswa SMK.',
    anaLine: 'Setiap tugas baru otomatis masuk ke papan TARGET+ siswa.',
  },
  teacher_reports: {
    kikiLine: 'Pantau nilai rata-rata siswa dan lihat tugas mana yang udah beres atau kedaluwarsa.',
    kikiEmotion: 'happy',
    danielLine: 'Jangan lupa kasih catatan penyemangat biar siswa makin termotivasi ngejar cita-citanya.',
    danielEmotion: 'explaining',
    randyLine: 'Cek kesiapan uji kompetensi siswa dan catatan ketuntasan tugas bengkel mereka.',
    anaLine: 'Berikan umpan balik positif agar siswa semakin percaya diri menghadapi praktik industri.',
  },
};

export function FloatingCornerCompanion({
  userId,
  studentName,
  dreamGoal,
  educationTrack = 'SMK',
  smkMajorName = '',
  province = '',
  regency = '',
  xp,
  level,
  activePage,
  voiceEnabled,
  suppressed = false,
  onToggleVoice,
  onFinishExamAttempt,
  onOpenKuisTime,
}: FloatingCornerCompanionProps) {
  const [team, setTeam] = useState<GuideTeam>(educationTrack === 'SMK' ? 'smk' : 'sma');
  const [expanded, setExpanded] = useState(false);
  const [panelView, setPanelView] = useState<PanelView>('dialog');
  const [minimizedCorner, setMinimizedCorner] = useState(false);
  const [mode, setMode] = useState<CompanionMode>('both');
  const [transitionKey, setTransitionKey] = useState(0);
  const [dailyGreetingBadge, setDailyGreetingBadge] = useState<{
    periodLabel: string;
    speaker: 'first' | 'second';
  } | null>(null);

  const initialSeed = PAGE_TIPS[activePage];
  const initialFirst = team === 'smk' ? initialSeed.randyLine : initialSeed.kikiLine;
  const initialSecond = team === 'smk' ? initialSeed.anaLine : initialSeed.danielLine;

  const [firstLine, setFirstLine] = useState(initialFirst);
  const [secondLine, setSecondLine] = useState(initialSecond);
  const [firstEmotion, setFirstEmotion] = useState<CharacterEmotion>(initialSeed.kikiEmotion);
  const [secondEmotion, setSecondEmotion] = useState<CharacterEmotion>(initialSeed.danielEmotion);

  const [speakingSlot, setSpeakingSlot] = useState<'first' | 'second' | null>(null);
  const [firstChars, setFirstChars] = useState(initialFirst.length);
  const [secondChars, setSecondChars] = useState(initialSecond.length);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Embedded Kuis Time State inside the two-character corner icon
  const [quizScreen, setQuizScreen] = useState<CornerQuizScreen>('setup');
  const [quizTopic, setQuizTopic] = useState('');
  const [quizCount, setQuizCount] = useState<number>(5);
  const [quizMinutes, setQuizMinutes] = useState<number>(5);
  const [quizQuestions, setQuizQuestions] = useState<CornerQuizQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Array<number | null>>([]);
  const [quizRemainingSec, setQuizRemainingSec] = useState<number>(0);
  const [quizTotalSec, setQuizTotalSec] = useState<number>(0);
  const [quizNotice, setQuizNotice] = useState<string | null>(null);
  const [quizConfirmAction, setQuizConfirmAction] = useState<'submit' | 'quit' | null>(null);
  const [quizResult, setQuizResult] = useState<{
    score: number;
    correct: number;
    wrong: number;
    xpEarned: number;
  } | null>(null);

  const tokenRef = useRef(0);
  const prevPageRef = useRef<NavPage>(activePage);
  const timeUpHandledRef = useRef(false);

  const firstCharId = team === 'smk' ? 'randy' : 'kiki';
  const secondCharId = team === 'smk' ? 'ana' : 'daniel';
  const firstLabel = team === 'smk' ? 'Randy' : 'Kiki';
  const secondLabel = team === 'smk' ? 'Ana' : 'Daniel';

  useEffect(() => {
    setTeam(educationTrack === 'SMK' ? 'smk' : 'sma');
  }, [educationTrack]);

  useEffect(() => {
    pelajarVoice.setMuted(!voiceEnabled);
  }, [voiceEnabled]);

  useEffect(() => {
    if (suppressed) {
      tokenRef.current += 1;
      pelajarVoice.stop();
      setSpeakingSlot(null);
    }
  }, [suppressed]);

  useEffect(() => {
    return () => {
      tokenRef.current += 1;
      pelajarVoice.stop();
    };
  }, []);

  const speakSingleSpeaker = useCallback(
    (slot: 'first' | 'second', speakerId: GuideSpeakerId, text: string, emotion?: CharacterEmotion) => {
      const token = ++tokenRef.current;
      pelajarVoice.stop();
      if (slot === 'first') {
        setFirstChars(0);
        setSpeakingSlot('first');
        pelajarVoice.speakText(text, speakerId, {
          emotion,
          onProgress: (c) => tokenRef.current === token && setFirstChars(c),
          onDone: () => {
            if (tokenRef.current !== token) return;
            setFirstChars(text.length);
            setSpeakingSlot(null);
          },
        });
      } else {
        setSecondChars(0);
        setSpeakingSlot('second');
        pelajarVoice.speakText(text, speakerId, {
          emotion,
          onProgress: (c) => tokenRef.current === token && setSecondChars(c),
          onDone: () => {
            if (tokenRef.current !== token) return;
            setSecondChars(text.length);
            setSpeakingSlot(null);
          },
        });
      }
    },
    []
  );

  const triggerDailyGreeting = useCallback(
    (persistToday: boolean) => {
      const now = new Date();
      const greeting = buildDailyGreeting(now, {
        studentName,
        dreamGoal,
        xp,
        level,
        team,
        smkMajorName,
      });

      if (persistToday) {
        try {
          const storageKey = `${DAILY_GREETING_STORAGE_PREFIX}${userId || 'guest'}`;
          localStorage.setItem(storageKey, greeting.dateKey);
        } catch {
          // ignore storage quota errors
        }
      }

      setMinimizedCorner(false);
      setExpanded(true);
      setMode('both');
      setDailyGreetingBadge({
        periodLabel: greeting.periodLabel,
        speaker: greeting.speaker,
      });
      setFirstLine(greeting.firstLine);
      setSecondLine(greeting.secondLine);
      setFirstEmotion(greeting.firstEmotion);
      setSecondEmotion(greeting.secondEmotion);
      setFirstChars(greeting.firstLine.length);
      setSecondChars(greeting.secondLine.length);
      setTransitionKey((k) => k + 1);

      const spokenLine = greeting.speaker === 'first' ? greeting.firstLine : greeting.secondLine;
      const spokenEmotion =
        greeting.speaker === 'first' ? greeting.firstEmotion : greeting.secondEmotion;
      const spokenId = greeting.speaker === 'first' ? firstCharId : secondCharId;
      speakSingleSpeaker(greeting.speaker, spokenId, spokenLine, spokenEmotion);
    },
    [userId, studentName, dreamGoal, xp, level, team, smkMajorName, firstCharId, secondCharId, speakSingleSpeaker]
  );

  // Automatic Daily Greeting Trigger on the first open of each local calendar day
  useEffect(() => {
    if (suppressed) return;
    const storageKey = `${DAILY_GREETING_STORAGE_PREFIX}${userId || 'guest'}`;
    const todayKey = getLocalDateKey();
    let alreadyGreetedToday = false;
    try {
      alreadyGreetedToday = localStorage.getItem(storageKey) === todayKey;
    } catch {
      alreadyGreetedToday = false;
    }
    if (alreadyGreetedToday) return;

    const timerId = window.setTimeout(() => {
      triggerDailyGreeting(true);
    }, 450);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [suppressed, userId, triggerDailyGreeting]);

  // Smooth transition animation + context-aware lines when navigating or switching team
  useEffect(() => {
    const tip = PAGE_TIPS[activePage] || PAGE_TIPS.dashboard;
    const nextF = team === 'smk' ? tip.randyLine : tip.kikiLine;
    const nextS = team === 'smk' ? tip.anaLine : tip.danielLine;
    if (prevPageRef.current !== activePage) {
      prevPageRef.current = activePage;
      setDailyGreetingBadge(null);
    }
    setFirstLine(nextF);
    setSecondLine(nextS);
    setFirstEmotion(tip.kikiEmotion);
    setSecondEmotion(tip.danielEmotion);
    setFirstChars(nextF.length);
    setSecondChars(nextS.length);
    setTransitionKey((k) => k + 1);
  }, [activePage, team]);

  const speakLines = (
    fText: string,
    sText: string,
    targetMode: CompanionMode = mode,
    emotions?: { first?: CharacterEmotion; second?: CharacterEmotion }
  ) => {
    const token = ++tokenRef.current;
    pelajarVoice.stop();

    if (targetMode === 'second') {
      setSecondChars(0);
      setSpeakingSlot('second');
      pelajarVoice.speakText(sText, secondCharId, {
        emotion: emotions?.second ?? secondEmotion,
        onProgress: (c) => tokenRef.current === token && setSecondChars(c),
        onDone: () => {
          if (tokenRef.current !== token) return;
          setSecondChars(sText.length);
          setSpeakingSlot(null);
        },
      });
      return;
    }

    setFirstChars(0);
    setSpeakingSlot('first');
    pelajarVoice.speakText(fText, firstCharId, {
      emotion: emotions?.first ?? firstEmotion,
      onProgress: (c) => tokenRef.current === token && setFirstChars(c),
      onDone: () => {
        if (tokenRef.current !== token) return;
        setFirstChars(fText.length);
        if (targetMode === 'first') {
          setSpeakingSlot(null);
          return;
        }
        setSecondChars(0);
        setSpeakingSlot('second');
        pelajarVoice.speakText(sText, secondCharId, {
          emotion: emotions?.second ?? secondEmotion,
          onProgress: (c) => tokenRef.current === token && setSecondChars(c),
          onDone: () => {
            if (tokenRef.current !== token) return;
            setSecondChars(sText.length);
            setSpeakingSlot(null);
          },
        });
      },
    });
  };

  const handleModeSwitch = (nextMode: CompanionMode) => {
    setMode(nextMode);
    setTransitionKey((k) => k + 1);
  };

  const handleAskCorner = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    setInput('');
    setLoading(true);
    setExpanded(true);
    setDailyGreetingBadge(null);

    try {
      const resp = await fetch('/api/ai/dual-dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          dreamGoal,
          xp,
          level,
          guideTeam: team,
          smkMajorName,
          province,
          regency,
          question: trimmed,
        }),
      });
      const data = await resp.json();
      const line1 = data.randyLine || data.kikiLine;
      const line2 = data.anaLine || data.danielLine;
      if (resp.ok && line1 && line2) {
        const emo1 = ((data.randyEmotion || data.kikiEmotion) as CharacterEmotion) || 'happy';
        const emo2 = ((data.anaEmotion || data.danielEmotion) as CharacterEmotion) || 'explaining';
        setFirstLine(line1);
        setSecondLine(line2);
        setFirstEmotion(emo1);
        setSecondEmotion(emo2);
        setTransitionKey((k) => k + 1);
        speakLines(line1, line2, mode, { first: emo1, second: emo2 });
        return;
      }
      throw new Error('Fallback');
    } catch {
      const fallback1 =
        team === 'smk'
          ? `Pertanyaan mantap, ${studentName}! Untuk praktik ${smkMajorName || 'SMK'}, cek alat K3 dulu lalu mulai langkah kerja terukur.`
          : `Semangat ${studentName}! Fokus ke satu langkah kecil dulu untuk cita-cita ${dreamGoal}.`;
      const fallback2 =
        team === 'smk'
          ? `Betul! Jangan lupa catat hasilnya di Timer 5 Jam TARGET+ supaya poin Level ${level} (${xp} XP) kamu langsung naik.`
          : `Saat ini kamu di Level ${level} (${xp} XP). Mulai Timer 5 Jam atau buka kuis agar progresmu naik!`;
      setFirstLine(fallback1);
      setSecondLine(fallback2);
      setFirstEmotion('encouraging');
      setSecondEmotion('explaining');
      setTransitionKey((k) => k + 1);
      speakLines(fallback1, fallback2);
    } finally {
      setLoading(false);
    }
  };

  const finishCornerQuiz = useCallback(
    (answersOverride?: Array<number | null>) => {
      const snap = answersOverride ?? quizAnswers;
      const total = Math.max(1, quizQuestions.length);
      let correct = 0;
      quizQuestions.forEach((q, idx) => {
        if (snap[idx] === q.correctIndex) correct += 1;
      });
      const wrong = total - correct;
      const score = Math.round((correct / total) * 100);
      const xpEarned = score >= 85 ? 75 : score >= 65 ? 50 : 25;
      const feedback =
        score >= 85
          ? 'Luar biasa! Pemahaman konseptualmu sangat tajam menurut Dosen Penguji Kritis.'
          : score >= 65
          ? 'Cukup baik! Pelajari ulang pembahasan butir yang masih keliru di bawah.'
          : 'Perlu pendalaman materi lebih serius. Baca pembahasan tiap soal lalu coba lagi!';

      setQuizResult({ score, correct, wrong, xpEarned });
      setQuizConfirmAction(null);
      setQuizScreen('result');

      const shortSubject =
        quizTopic.trim().length > 32
          ? `${quizTopic.trim().slice(0, 32)}...`
          : quizTopic.trim() || 'Kuis Time Ikon';

      if (onFinishExamAttempt) {
        onFinishExamAttempt({
          id: `kuis_time_icon_${Date.now()}`,
          title: `Kuis Time Karakter (${total} Soal)`,
          subject: shortSubject,
          mode: quizMinutes > 0 ? 'exam' : 'quiz',
          score,
          totalQuestions: total,
          correctCount: correct,
          xpEarned,
          dateLabel: 'Baru saja',
          feedback,
        });
      }

      const line1 =
        score >= 80
          ? `Keren banget ${studentName}! Nilai Kuis Time kamu ${score} dari 100 dan langsung dapat ${xpEarned} XP!`
          : `Mantap sudah berjuang, ${studentName}! Nilaimu ${score} dari 100. Yuk cek pembahasan dosen penguji bareng!`;
      const line2 = `Semua skor dan analisis tiap soal sudah aku rekap di sini dan masuk ke Rapor Digitalmu.`;
      setFirstLine(line1);
      setSecondLine(line2);
      setFirstEmotion(score >= 80 ? 'happy' : 'encouraging');
      setSecondEmotion('explaining');
      speakLines(line1, line2, mode, {
        first: score >= 80 ? 'happy' : 'encouraging',
        second: 'explaining',
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [quizAnswers, quizQuestions, quizTopic, quizMinutes, onFinishExamAttempt, studentName, mode]
  );

  // Live countdown timer when corner Kuis Time is active
  useEffect(() => {
    if (quizScreen !== 'quiz' || quizTotalSec <= 0) return;
    const id = window.setInterval(() => {
      setQuizRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          if (!timeUpHandledRef.current) {
            timeUpHandledRef.current = true;
            setQuizNotice('Waktu Kuis Time habis! Jawaban otomatis dikunci dan dinilai.');
            setExpanded(true);
            setPanelView('kuis_time');
            finishCornerQuiz();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finishCornerQuiz, quizScreen, quizTotalSec]);

  const startCornerQuizSession = (questions: CornerQuizQuestion[], minutes: number) => {
    timeUpHandledRef.current = false;
    setQuizQuestions(questions);
    setQuizIndex(0);
    setQuizAnswers(new Array(questions.length).fill(null));
    const secs = Math.max(0, minutes) * 60;
    setQuizTotalSec(secs);
    setQuizRemainingSec(secs);
    setQuizResult(null);
    setQuizNotice(null);
    setQuizConfirmAction(null);
    setQuizScreen('quiz');
  };

  const handleGenerateCornerQuiz = async () => {
    const clean = quizTopic.trim();
    if (!clean) {
      setQuizNotice('Isi materi atau pilih salah satu topik cepat terlebih dahulu.');
      return;
    }
    if (Number.isNaN(quizMinutes) || quizMinutes < 0 || quizMinutes > 180) {
      setQuizNotice('Durasi timer harus antara 0 (bebas) sampai 180 menit.');
      return;
    }

    setQuizNotice(null);
    setQuizScreen('loading');
    try {
      const resp = await fetch('/api/ai/quiz-time', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: clean,
          count: quizCount,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !Array.isArray(data?.questions) || data.questions.length === 0) {
        throw new Error(data?.error || 'Gagal menyusun soal Kuis Time.');
      }
      startCornerQuizSession(data.questions as CornerQuizQuestion[], quizMinutes);

      const intro1 = `Siap ${studentName}! ${data.questions.length} soal HOTS sudah siap. Baca opsi A sampai E dengan teliti ya!`;
      const intro2 =
        quizMinutes > 0
          ? `Timer ${quizMinutes} menit sudah berjalan. Semangat, kamu pasti bisa!`
          : `Mode tanpa batas waktu aktif, fokus analisis konsepnya pelan-pelan!`;
      setFirstLine(intro1);
      setSecondLine(intro2);
      setFirstEmotion('encouraging');
      setSecondEmotion('explaining');
    } catch (err) {
      setQuizScreen('setup');
      setQuizNotice(
        err instanceof Error ? err.message : 'Kendala saat menghubungi server AI Kuis Time.'
      );
    }
  };

  const quizMins = Math.floor(quizRemainingSec / 60);
  const quizSecs = quizRemainingSec % 60;
  const isCornerQuizLowTime =
    quizTotalSec > 0 && (quizRemainingSec <= 30 || quizRemainingSec / quizTotalSec <= 0.2);

  if (suppressed) return null;

  if (minimizedCorner) {
    return (
      <div className="fixed bottom-4 right-4 z-40 char2d-panel-enter">
        <button
          type="button"
          onClick={() => {
            setMinimizedCorner(false);
            setTransitionKey((k) => k + 1);
          }}
          className="inline-flex items-center gap-2 rounded-2xl border border-blue-200 bg-white px-3.5 py-2 shadow-lg hover:bg-blue-50 transition-colors cursor-pointer"
        >
          <MessageCircle className="h-4 w-4 text-blue-600" />
          <span className="text-xs font-bold text-slate-900">
            {firstLabel} &amp; {secondLabel}
          </span>
          <ChevronUp className="h-3.5 w-3.5 text-slate-500" />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label={`Pemandu Karakter 2D ${firstLabel} dan ${secondLabel}`}
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 max-w-[calc(100vw-2rem)]"
    >
      {/* Expanded Dual-Dialogue + Kuis Time Panel */}
      {expanded ? (
        <div
          key={`panel-${transitionKey}`}
          className={`char2d-panel-enter rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden ${
            panelView === 'kuis_time'
              ? 'w-[350px] sm:w-[445px]'
              : 'w-[340px] sm:w-[395px]'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 bg-blue-600 px-4 py-2.5 text-white">
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">
                {panelView === 'kuis_time'
                  ? `Kuis Time AI · ${firstLabel} & ${secondLabel}`
                  : `Pemandu 2D · ${firstLabel} & ${secondLabel}`}
              </div>
              <div className="text-[11px] text-blue-100 font-mono-tabular">
                Lv.{level} · {xp} XP · {team === 'smk' ? 'Mode Praktik SMK' : 'Mode Sekolah'}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onToggleVoice}
                aria-label={voiceEnabled ? 'Matikan suara pemandu' : 'Aktifkan suara pemandu'}
                className="rounded-lg bg-white/15 p-1.5 text-white hover:bg-white/25 cursor-pointer"
              >
                {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPanelView('dialog');
                  triggerDailyGreeting(false);
                }}
                title="Putar Sapaan Harian sesuai waktu saat ini"
                className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2 py-1 text-[11px] font-semibold text-white hover:bg-white/25 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="h-3 w-3" />
                <span>Sapaan</span>
              </button>
              <button
                type="button"
                onClick={() => speakLines(firstLine, secondLine)}
                className="rounded-lg bg-white/15 px-2 py-1 text-[11px] font-semibold text-white hover:bg-white/25 cursor-pointer whitespace-nowrap"
              >
                Bicara
              </button>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Perkecil panel pemandu"
                className="rounded-lg bg-white/15 p-1.5 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Panel Mode Bar: Dialog vs Kuis Time + Team & Character Switcher */}
          <div className="px-3 pt-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 bg-slate-50/70">
            <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setPanelView('dialog')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold cursor-pointer whitespace-nowrap ${
                  panelView === 'dialog' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                <MessageCircle className="h-3 w-3" />
                <span>Dialog</span>
              </button>
              <button
                type="button"
                onClick={() => setPanelView('kuis_time')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold cursor-pointer whitespace-nowrap ${
                  panelView === 'kuis_time' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Timer className="h-3 w-3" />
                <span>Kuis Time</span>
              </button>
            </div>

            {panelView === 'dialog' ? (
              <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setTeam('smk')}
                  className={`rounded-md px-2 py-1 font-semibold cursor-pointer whitespace-nowrap ${
                    team === 'smk' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Randy &amp; Ana
                </button>
                <button
                  type="button"
                  onClick={() => setTeam('sma')}
                  className={`rounded-md px-2 py-1 font-semibold cursor-pointer whitespace-nowrap ${
                    team === 'sma' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Kiki &amp; Daniel
                </button>
              </div>
            ) : onOpenKuisTime ? (
              <button
                type="button"
                onClick={() => {
                  setExpanded(false);
                  onOpenKuisTime();
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer whitespace-nowrap"
              >
                <Maximize2 className="h-3 w-3" />
                <span>Layar Penuh</span>
              </button>
            ) : null}
          </div>

          {panelView === 'kuis_time' ? (
            <div className="p-3.5 max-h-[70vh] overflow-y-auto space-y-3.5">
              {/* Compact Duo Host Banner inside Kuis Time */}
              <div className="flex items-center justify-between gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex items-end -space-x-1 shrink-0">
                    <Character2D
                      character={firstCharId}
                      emotion={firstEmotion}
                      isSpeaking={speakingSlot === 'first'}
                      facing="right"
                      size="sm"
                      className="w-8 h-9"
                    />
                    <Character2D
                      character={secondCharId}
                      emotion={secondEmotion}
                      isSpeaking={speakingSlot === 'second'}
                      facing="left"
                      size="sm"
                      className="w-8 h-9"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-blue-900 truncate">
                      {firstLabel} &amp; {secondLabel} · Dosen Penguji AI
                    </div>
                    <div className="text-[11px] text-slate-600 truncate">
                      5 Opsi A–E · Pembahasan Kritis
                    </div>
                  </div>
                </div>

                {quizScreen === 'quiz' ? (
                  <div
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold font-mono-tabular shrink-0 ${
                      quizTotalSec === 0
                        ? 'border-slate-200 bg-white text-slate-700'
                        : isCornerQuizLowTime
                        ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse'
                        : 'border-blue-200 bg-white text-blue-700'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      {quizTotalSec === 0
                        ? 'Bebas'
                        : `${String(quizMins).padStart(2, '0')}:${String(quizSecs).padStart(2, '0')}`}
                    </span>
                  </div>
                ) : null}
              </div>

              {quizNotice ? (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
                  <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <span className="flex-1 leading-relaxed">{quizNotice}</span>
                </div>
              ) : null}

              {/* 1. Corner Kuis Time Setup */}
              {quizScreen === 'setup' ? (
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="corner-kuis-topic"
                      className="block text-xs font-bold text-slate-800 mb-1.5"
                    >
                      Materi / Prompt Ujian
                    </label>
                    <textarea
                      id="corner-kuis-topic"
                      rows={2}
                      value={quizTopic}
                      onChange={(e) => setQuizTopic(e.target.value)}
                      placeholder="Contoh: DKV, PPKn UUD 1945, Advanced English, atau kejuruan SMK..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-600 focus:outline-none"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {smkMajorName ? (
                        <button
                          type="button"
                          onClick={() =>
                            setQuizTopic(
                              `Kompetensi Keahlian SMK (${smkMajorName}): Prosedur praktik industri, K3, dan analisis kasus.`
                            )
                          }
                          className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer whitespace-nowrap"
                        >
                          Jurusan: {smkMajorName}
                        </button>
                      ) : null}
                      {CORNER_QUIZ_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setQuizTopic(preset.prompt)}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-1.5">
                      <label
                        htmlFor="corner-kuis-count"
                        className="block text-[11px] font-bold text-slate-700"
                      >
                        Jumlah Soal
                      </label>
                      <select
                        id="corner-kuis-count"
                        value={quizCount}
                        onChange={(e) => setQuizCount(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
                      >
                        <option value={5}>5 Soal</option>
                        <option value={10}>10 Soal</option>
                        <option value={15}>15 Soal</option>
                      </select>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-1.5">
                      <label
                        htmlFor="corner-kuis-minutes"
                        className="block text-[11px] font-bold text-slate-700"
                      >
                        Timer (Menit)
                      </label>
                      <input
                        id="corner-kuis-minutes"
                        type="number"
                        min={0}
                        max={180}
                        value={quizMinutes}
                        onChange={(e) => setQuizMinutes(Math.max(0, Number(e.target.value)))}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono-tabular font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {CORNER_TIMER_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setQuizMinutes(preset.minutes)}
                        className={`rounded-md border px-2 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                          quizMinutes === preset.minutes
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleGenerateCornerQuiz}
                    className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Buat Soal &amp; Mulai Kuis Time</span>
                  </button>
                </div>
              ) : null}

              {/* 2. Corner Kuis Time Loading */}
              {quizScreen === 'loading' ? (
                <div className="py-8 text-center space-y-3">
                  <div className="relative w-12 h-12 mx-auto">
                    <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
                    <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center text-blue-600">
                      <BrainCircuit className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    Menyusun {quizCount} Soal HOTS...
                  </div>
                  <p className="text-xs text-slate-500">
                    {firstLabel} &amp; {secondLabel} sedang menyiapkan pertanyaan 5 opsi beserta
                    pembahasan kritisnya.
                  </p>
                </div>
              ) : null}

              {/* 3. Corner Interactive Quiz */}
              {quizScreen === 'quiz' && quizQuestions[quizIndex] ? (
                <div className="space-y-3">
                  {/* Question Dots & Progress */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono-tabular">
                      <span className="font-bold text-slate-700">
                        Soal {quizIndex + 1} / {quizQuestions.length}
                      </span>
                      <span className="text-slate-500">
                        {quizAnswers.filter((a) => a !== null).length} Terjawab
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {quizQuestions.map((q, idx) => {
                        const isCur = idx === quizIndex;
                        const isAns = quizAnswers[idx] !== null;
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => setQuizIndex(idx)}
                            className={`h-6 w-6 rounded-md text-[11px] font-mono-tabular font-bold cursor-pointer ${
                              isCur
                                ? 'bg-blue-600 text-white'
                                : isAns
                                ? 'border border-blue-300 bg-blue-100 text-blue-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Question */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 space-y-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                      {quizQuestions[quizIndex].category}
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 leading-relaxed">
                      {quizQuestions[quizIndex].question}
                    </p>

                    <div className="space-y-1.5">
                      {quizQuestions[quizIndex].options.map((opt, optIdx) => {
                        const isSel = quizAnswers[quizIndex] === optIdx;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => {
                                const next = [...prev];
                                next[quizIndex] = optIdx;
                                return next;
                              })
                            }
                            className={`w-full rounded-xl border p-2.5 text-left flex items-start gap-2.5 transition-colors cursor-pointer ${
                              isSel
                                ? 'border-blue-600 bg-blue-50 text-blue-950'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                            }`}
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-extrabold ${
                                isSel ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {CORNER_LETTERS[optIdx] || String.fromCharCode(65 + optIdx)}
                            </span>
                            <span className="text-xs leading-relaxed font-medium">{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Inline Confirm Bar */}
                  {quizConfirmAction ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 space-y-2">
                      <p className="text-xs font-semibold text-amber-900">
                        {quizConfirmAction === 'quit'
                          ? 'Keluar dari Kuis Time sekarang? Progres akan direset.'
                          : quizAnswers.some((a) => a === null)
                          ? `Masih ada ${quizAnswers.filter((a) => a === null).length} soal kosong. Tetap kumpulkan jawaban?`
                          : 'Semua soal sudah terjawab. Kumpulkan jawaban sekarang?'}
                      </p>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setQuizConfirmAction(null)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (quizConfirmAction === 'quit') {
                              setQuizConfirmAction(null);
                              setQuizScreen('setup');
                            } else {
                              finishCornerQuiz();
                            }
                          }}
                          className={`rounded-lg px-3 py-1 text-[11px] font-bold text-white cursor-pointer ${
                            quizConfirmAction === 'quit'
                              ? 'bg-rose-600 hover:bg-rose-700'
                              : 'bg-emerald-600 hover:bg-emerald-700'
                          }`}
                        >
                          {quizConfirmAction === 'quit' ? 'Ya, Keluar' : 'Ya, Kumpulkan'}
                        </button>
                      </div>
                    </div>
                  ) : null}

                  {/* Quiz Footer Controls */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setQuizConfirmAction('quit')}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:border-rose-200 hover:text-rose-600 cursor-pointer"
                    >
                      Keluar
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={quizIndex === 0}
                        onClick={() => setQuizIndex((i) => Math.max(0, i - 1))}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowLeft className="h-3 w-3" />
                        <span>Prev</span>
                      </button>

                      {quizIndex < quizQuestions.length - 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setQuizIndex((i) => Math.min(quizQuestions.length - 1, i + 1))
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700 cursor-pointer"
                        >
                          <span>Next</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setQuizConfirmAction('submit')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Selesai</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : null}

              {/* 4. Corner Result & Examiner Review */}
              {quizScreen === 'result' && quizResult ? (
                <div className="space-y-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-center space-y-2.5">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                      <Award className="h-5 w-5" />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-lg border border-slate-200 bg-white p-2">
                        <div className="text-[10px] font-semibold uppercase text-slate-500">Skor</div>
                        <div className="font-mono-tabular text-lg font-black text-blue-600">
                          {quizResult.score}
                        </div>
                      </div>
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2">
                        <div className="text-[10px] font-semibold uppercase text-emerald-700">
                          Benar
                        </div>
                        <div className="font-mono-tabular text-lg font-black text-emerald-600">
                          {quizResult.correct}
                        </div>
                      </div>
                      <div className="rounded-lg border border-rose-200 bg-rose-50 p-2">
                        <div className="text-[10px] font-semibold uppercase text-rose-700">
                          Salah
                        </div>
                        <div className="font-mono-tabular text-lg font-black text-rose-600">
                          {quizResult.wrong}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setQuizScreen('setup')}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Kuis Baru</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => startCornerQuizSession(quizQuestions, quizMinutes)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Repeat className="h-3 w-3" />
                        <span>Ulangi Soal</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {quizQuestions.map((q, idx) => {
                      const uAns = quizAnswers[idx];
                      const ok = uAns === q.correctIndex;
                      return (
                        <div
                          key={q.id}
                          className={`rounded-xl border p-3 space-y-1.5 ${
                            ok ? 'border-emerald-200 bg-emerald-50/40' : 'border-rose-200 bg-rose-50/40'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className="text-slate-600">
                              Soal #{idx + 1} · {q.category}
                            </span>
                            <span className={ok ? 'text-emerald-700' : 'text-rose-700'}>
                              {ok ? '✓ Tepat' : uAns === null ? '− Kosong' : '✕ Keliru'}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-900">{q.question}</p>
                          <div className="text-[11px] text-emerald-800 font-semibold">
                            Kunci: {CORNER_LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                          </div>
                          {!ok && uAns !== null ? (
                            <div className="text-[11px] text-rose-700 font-medium">
                              Jawabanmu: {CORNER_LETTERS[uAns]}. {q.options[uAns]}
                            </div>
                          ) : null}
                          <div className="rounded-lg bg-white/90 border border-blue-100 p-2 text-[11px] text-slate-700 leading-relaxed">
                            <strong className="text-blue-900">Pembahasan: </strong>
                            {q.explanation}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              {dailyGreetingBadge ? (
                <div className="mx-3 mt-3 flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900">
                  <div className="flex items-center gap-1.5 font-semibold min-w-0">
                    <Sparkles className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                    <span className="truncate">
                      Sapaan Harian · {dailyGreetingBadge.periodLabel}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-blue-700 shrink-0">
                    {dailyGreetingBadge.speaker === 'first'
                      ? `${firstLabel} menyapa`
                      : `${secondLabel} menyapa`}
                  </span>
                </div>
              ) : null}

              {/* Character Mode Selector */}
              <div className="px-3 pt-2.5 flex items-center justify-end">
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px]">
                  {(
                    [
                      { id: 'both', label: 'Berdua' },
                      { id: 'first', label: firstLabel },
                      { id: 'second', label: secondLabel },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleModeSwitch(tab.id)}
                      className={`rounded-md px-2 py-1 font-semibold cursor-pointer ${
                        mode === tab.id ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

          {/* Dual Character Stage + Animated Dialogues */}
          <div className="p-3 space-y-2.5 max-h-[340px] overflow-y-auto">
            {mode === 'both' || mode === 'first' ? (
              <div
                className={`rounded-xl border p-2.5 flex items-center gap-2.5 transition-all duration-300 ${
                  speakingSlot === 'first'
                    ? 'border-blue-600 bg-blue-50/70'
                    : 'border-slate-200 bg-slate-50/50'
                }`}
              >
                <div
                  className={`shrink-0 rounded-lg bg-white border border-blue-100 p-1 ${
                    speakingSlot === 'first' ? 'char2d-speaking-bob' : ''
                  }`}
                >
                  <Character2D
                    character={firstCharId}
                    emotion={firstEmotion}
                    isSpeaking={speakingSlot === 'first'}
                    facing="right"
                    size="sm"
                    className="w-14 h-16"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-blue-700">
                      Dialog 1 · {firstLabel}
                    </span>
                    {speakingSlot === 'first' ? (
                      <span className="inline-flex items-end gap-0.5 h-3">
                        <span className="w-0.5 h-full bg-blue-600 rounded-full char2d-wavebar-1" />
                        <span className="w-0.5 h-full bg-blue-600 rounded-full char2d-wavebar-2" />
                        <span className="w-0.5 h-full bg-blue-600 rounded-full char2d-wavebar-3" />
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-800">
                    “{firstLine.slice(0, firstChars)}”
                  </p>
                </div>
              </div>
            ) : null}

            {mode === 'both' || mode === 'second' ? (
              <div
                className={`rounded-xl border p-2.5 flex flex-row-reverse items-center gap-2.5 transition-all duration-300 ${
                  speakingSlot === 'second'
                    ? 'border-blue-600 bg-blue-50/70'
                    : 'border-slate-200 bg-slate-50/50'
                }`}
              >
                <div
                  className={`shrink-0 rounded-lg bg-white border border-slate-200 p-1 ${
                    speakingSlot === 'second' ? 'char2d-speaking-bob' : ''
                  }`}
                >
                  <Character2D
                    character={secondCharId}
                    emotion={secondEmotion}
                    isSpeaking={speakingSlot === 'second'}
                    facing="left"
                    size="sm"
                    className="w-14 h-16"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-900">
                      Dialog 2 · {secondLabel}
                    </span>
                    {speakingSlot === 'second' ? (
                      <span className="inline-flex items-end gap-0.5 h-3">
                        <span className="w-0.5 h-full bg-blue-600 rounded-full char2d-wavebar-1" />
                        <span className="w-0.5 h-full bg-blue-600 rounded-full char2d-wavebar-2" />
                        <span className="w-0.5 h-full bg-blue-600 rounded-full char2d-wavebar-3" />
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-800">
                    “{secondLine.slice(0, secondChars)}”
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          {/* Quick Player Chat */}
          <form
            onSubmit={handleAskCorner}
            className="flex gap-1.5 border-t border-slate-100 p-2.5 bg-white"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Tanya ${firstLabel} & ${secondLabel}...`}
              className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-3 w-3" />
              <span>{loading ? '...' : 'Kirim'}</span>
            </button>
          </form>
            </>
          )}
        </div>
      ) : null}

      {/* Floating Corner 2D Characters Dock */}
      <div
        key={`dock-${transitionKey}`}
        className="char2d-panel-enter flex items-end gap-2 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur px-3 py-2 shadow-lg"
      >
        <button
          type="button"
          onClick={() => {
            const next = !expanded;
            setExpanded(next);
            if (next && !speakingSlot) {
              speakLines(firstLine, secondLine);
            }
          }}
          className="flex items-end gap-1.5 cursor-pointer group"
          title={`Buka percakapan 2D ${firstLabel} & ${secondLabel}`}
        >
          {mode === 'both' || mode === 'first' ? (
            <div
              className={`rounded-xl border px-1 pt-1 transition-all duration-300 ${
                speakingSlot === 'first'
                  ? 'border-blue-600 bg-blue-50 char2d-speaking-bob'
                  : 'border-blue-100 bg-blue-50/60 group-hover:border-blue-300'
              }`}
            >
              <Character2D
                character={firstCharId}
                emotion={firstEmotion}
                isSpeaking={speakingSlot === 'first'}
                facing="right"
                size="sm"
                className="w-12 h-14"
              />
            </div>
          ) : null}

          {mode === 'both' || mode === 'second' ? (
            <div
              className={`rounded-xl border px-1 pt-1 transition-all duration-300 ${
                speakingSlot === 'second'
                  ? 'border-blue-600 bg-blue-50 char2d-speaking-bob'
                  : 'border-slate-200 bg-slate-50 group-hover:border-blue-300'
              }`}
            >
              <Character2D
                character={secondCharId}
                emotion={secondEmotion}
                isSpeaking={speakingSlot === 'second'}
                facing="left"
                size="sm"
                className="w-12 h-14"
              />
            </div>
          ) : null}

          <div className="text-left pl-1 pr-1 pb-1">
            <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <span>
                {mode === 'first'
                  ? firstLabel
                  : mode === 'second'
                  ? secondLabel
                  : `${firstLabel} & ${secondLabel}`}
              </span>
              {speakingSlot ? (
                <span className="inline-flex items-end gap-0.5 h-3">
                  <span className="w-0.5 h-full bg-blue-600 rounded-full char2d-wavebar-1" />
                  <span className="w-0.5 h-full bg-blue-600 rounded-full char2d-wavebar-2" />
                  <span className="w-0.5 h-full bg-blue-600 rounded-full char2d-wavebar-3" />
                </span>
              ) : null}
            </div>
            <div className="text-[11px] text-blue-600 font-semibold font-mono-tabular">
              {quizScreen === 'quiz'
                ? quizTotalSec > 0
                  ? `Kuis Time · ${String(quizMins).padStart(2, '0')}:${String(quizSecs).padStart(2, '0')}`
                  : `Kuis Time · Soal ${quizIndex + 1}/${quizQuestions.length}`
                : speakingSlot
                ? `${speakingSlot === 'first' ? firstLabel : secondLabel} berbicara...`
                : expanded
                ? 'Tutup panel'
                : team === 'smk'
                ? 'Tanya & Kuis Time'
                : 'Dialog & Kuis Time'}
            </div>
          </div>
        </button>

        {/* Direct Kuis Time shortcut button on the two-character corner icon dock */}
        <button
          type="button"
          onClick={() => {
            setMinimizedCorner(false);
            setExpanded(true);
            setPanelView('kuis_time');
          }}
          title="Buka Kuis Time langsung di ikon karakter"
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
            expanded && panelView === 'kuis_time'
              ? 'border-blue-600 bg-blue-600 text-white'
              : quizScreen === 'quiz'
              ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
              : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
          }`}
        >
          <Timer className="h-3.5 w-3.5" />
          <span>Kuis</span>
        </button>

        <button
          type="button"
          onClick={() => {
            tokenRef.current += 1;
            pelajarVoice.stop();
            setSpeakingSlot(null);
            setExpanded(false);
            setMinimizedCorner(true);
          }}
          aria-label="Sembunyikan pemandu sudut"
          className="self-start rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}
