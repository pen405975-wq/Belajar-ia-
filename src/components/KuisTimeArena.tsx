import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpenCheck,
  BrainCircuit,
  CheckCircle2,
  Clock,
  GraduationCap,
  ListOrdered,
  LogOut,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ExamResultRecord, TargetCategory } from '../types/pelajar';

interface KuisTimeQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface KuisTimeModalState {
  title: string;
  message: string;
  tone: 'warning' | 'danger' | 'info';
  confirmText: string;
  showCancel: boolean;
  onConfirm?: () => void;
}

interface KuisTimeArenaProps {
  defaultTopicHint?: string;
  onFinishAttempt: (result: ExamResultRecord) => void;
  onAddTargetTask?: (title: string, subject: string, category: TargetCategory, xp: number) => void;
}

const TOPIC_PRESETS = [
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

const TIMER_PRESETS = [
  { label: '3 Mnt', minutes: 3 },
  { label: '5 Mnt', minutes: 5 },
  { label: '10 Mnt', minutes: 10 },
  { label: '15 Mnt', minutes: 15 },
  { label: 'Bebas', minutes: 0 },
];

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export function KuisTimeArena({
  defaultTopicHint,
  onFinishAttempt,
  onAddTargetTask,
}: KuisTimeArenaProps) {
  const [screen, setScreen] = useState<'setup' | 'loading' | 'quiz' | 'result'>('setup');
  const [topicPrompt, setTopicPrompt] = useState('');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [customMinutes, setCustomMinutes] = useState<number>(10);

  const [quizData, setQuizData] = useState<KuisTimeQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Array<number | null>>([]);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [totalConfiguredSeconds, setTotalConfiguredSeconds] = useState<number>(0);
  const [modal, setModal] = useState<KuisTimeModalState | null>(null);
  const [lastScoreSummary, setLastScoreSummary] = useState<{
    score: number;
    correct: number;
    wrong: number;
    xpEarned: number;
  } | null>(null);

  const timeUpPromptedRef = useRef(false);

  const finishExam = useCallback(
    (answersSnapshot?: Array<number | null>) => {
      const finalAnswers = answersSnapshot ?? userAnswers;
      const total = Math.max(1, quizData.length);
      let correct = 0;
      quizData.forEach((q, idx) => {
        if (finalAnswers[idx] === q.correctIndex) {
          correct += 1;
        }
      });
      const wrong = total - correct;
      const score = Math.round((correct / total) * 100);
      const xpEarned = score >= 85 ? 75 : score >= 65 ? 50 : 25;

      const feedback =
        score >= 85
          ? 'Luar biasa! Pemahaman konseptual Anda sangat tajam dan memenuhi standar dosen penguji.'
          : score >= 65
          ? 'Cukup baik, namun masih terdapat beberapa jebakan konsep yang perlu Anda perhatikan pada pembahasan.'
          : 'Perlu pendalaman materi lebih serius. Pelajari analisis kritis pada setiap soal yang keliru.';

      setLastScoreSummary({ score, correct, wrong, xpEarned });
      setScreen('result');

      const trimmedTopic = topicPrompt.trim();
      const shortSubject =
        trimmedTopic.length > 34 ? `${trimmedTopic.slice(0, 34)}...` : trimmedTopic || 'Kuis Time AI';

      onFinishAttempt({
        id: `kuis_time_${Date.now()}`,
        title: `Kuis Time AI (${total} Soal)`,
        subject: shortSubject,
        mode: customMinutes > 0 ? 'exam' : 'quiz',
        score,
        totalQuestions: total,
        correctCount: correct,
        xpEarned,
        dateLabel: 'Baru saja',
        feedback,
      });
    },
    [customMinutes, onFinishAttempt, quizData, topicPrompt, userAnswers]
  );

  // Countdown timer when in active quiz screen
  useEffect(() => {
    if (screen !== 'quiz' || totalConfiguredSeconds <= 0) return;

    const timerId = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          if (!timeUpPromptedRef.current) {
            timeUpPromptedRef.current = true;
            setModal({
              title: 'Waktu Ujian Habis!',
              message:
                'Durasi timer yang Anda atur telah berakhir. Sistem akan mengunci jawaban dan menampilkan hasil evaluasi Anda.',
              tone: 'warning',
              confirmText: 'Lihat Hasil Sekarang',
              showCancel: false,
              onConfirm: () => finishExam(),
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [finishExam, screen, totalConfiguredSeconds]);

  const startQuizSession = (questions: KuisTimeQuestion[], minutes: number) => {
    timeUpPromptedRef.current = false;
    setQuizData(questions);
    setCurrentIdx(0);
    setUserAnswers(new Array(questions.length).fill(null));
    const totalSecs = Math.max(0, minutes) * 60;
    setTotalConfiguredSeconds(totalSecs);
    setRemainingSeconds(totalSecs);
    setLastScoreSummary(null);
    setScreen('quiz');
  };

  const handleGenerateQuiz = async () => {
    const cleanTopic = topicPrompt.trim();
    if (!cleanTopic) {
      setModal({
        title: 'Materi Belum Diisi',
        message:
          'Silakan masukkan topik atau prompt materi ujian terlebih dahulu sebelum memulai Kuis Time.',
        tone: 'warning',
        confirmText: 'Mengerti',
        showCancel: false,
      });
      return;
    }

    if (Number.isNaN(customMinutes) || customMinutes < 0 || customMinutes > 180) {
      setModal({
        title: 'Durasi Timer Tidak Valid',
        message: 'Masukkan angka menit antara 0 (tanpa batas waktu) hingga 180 menit.',
        tone: 'warning',
        confirmText: 'Perbaiki',
        showCancel: false,
      });
      return;
    }

    setScreen('loading');
    try {
      const resp = await fetch('/api/ai/quiz-time', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: cleanTopic,
          count: questionCount,
        }),
      });
      const payload = await resp.json();
      if (!resp.ok || !Array.isArray(payload?.questions) || payload.questions.length === 0) {
        throw new Error(payload?.error || 'Gagal menyusun soal Kuis Time dari server.');
      }

      startQuizSession(payload.questions as KuisTimeQuestion[], customMinutes);
    } catch (err) {
      setScreen('setup');
      setModal({
        title: 'Gagal Membuat Soal AI',
        message:
          err instanceof Error
            ? err.message
            : 'Terjadi kendala saat menyusun soal Kuis Time. Silakan coba beberapa saat lagi.',
        tone: 'danger',
        confirmText: 'Tutup',
        showCancel: false,
      });
    }
  };

  const handleConfirmQuit = () => {
    setModal({
      title: 'Keluar dari Kuis Time?',
      message: 'Progres ujian Anda saat ini akan hilang dan timer akan dihentikan.',
      tone: 'danger',
      confirmText: 'Ya, Keluar',
      showCancel: true,
      onConfirm: () => {
        setScreen('setup');
      },
    });
  };

  const handleConfirmSubmit = () => {
    const unanswered = userAnswers.filter((a) => a === null).length;
    const msg =
      unanswered > 0
        ? `Masih ada ${unanswered} soal yang belum Anda jawab. Apakah Anda yakin ingin mengakhiri ujian sekarang?`
        : 'Semua soal telah terjawab. Apakah Anda yakin ingin mengumpulkan jawaban dan melihat hasil evaluasi?';

    setModal({
      title: 'Kumpulkan Jawaban Ujian?',
      message: msg,
      tone: 'info',
      confirmText: 'Ya, Kumpulkan',
      showCancel: true,
      onConfirm: () => finishExam(),
    });
  };

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const isTimeLow =
    totalConfiguredSeconds > 0 &&
    (remainingSeconds <= 30 || remainingSeconds / totalConfiguredSeconds <= 0.2);

  const answeredCount = userAnswers.filter((a) => a !== null).length;
  const currentQuestion = quizData[currentIdx];

  return (
    <div className="space-y-6">
      {/* Top Simulator Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs shrink-0">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 leading-tight">
              Kuis Time — Simulator Ujian AI
            </h2>
            <p className="text-xs text-slate-500">
              Mode Dosen Penguji Kritis &amp; Perfeksionis · 5 Opsi (A–E) + Timer Kustom
            </p>
          </div>
        </div>

        {screen === 'quiz' ? (
          <div className="flex items-center gap-3">
            <div
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-bold font-mono-tabular transition-colors ${
                totalConfiguredSeconds === 0
                  ? 'border-slate-200 bg-slate-100 text-slate-700'
                  : isTimeLow
                  ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse'
                  : 'border-blue-200 bg-blue-50 text-blue-700'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>
                {totalConfiguredSeconds === 0
                  ? 'Tanpa Batas'
                  : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`}
              </span>
            </div>

            <button
              type="button"
              onClick={handleConfirmQuit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        ) : null}
      </div>

      {/* 1. SETUP SCREEN */}
      {screen === 'setup' ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Generator Kuis Adaptif AI</span>
            </div>
            <h3 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">
              Atur Ujian &amp; Waktu Anda
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Masukkan materi atau prompt ujian yang diinginkan, tentukan jumlah soal serta durasi
              timer sesuai kebutuhan Anda, lalu mulai simulasi ujian HOTS.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="kuis-time-topic"
                className="block text-sm font-semibold text-slate-800 mb-2"
              >
                Materi / Prompt Ujian <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="kuis-time-topic"
                rows={3}
                value={topicPrompt}
                onChange={(e) => setTopicPrompt(e.target.value)}
                placeholder="Contoh: Desain Komunikasi Visual (CorelDRAW, Figma, Prinsip Desain, Teori Animasi, Macromedia Flash 8) atau Bahasa Inggris tingkat lanjut..."
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
              />

              {/* Quick Topic Presets */}
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Isi Cepat:</span>
                {defaultTopicHint ? (
                  <button
                    type="button"
                    onClick={() =>
                      setTopicPrompt(
                        `Kompetensi Keahlian SMK (${defaultTopicHint}): Prosedur kerja standar industri, keselamatan kerja (K3), analisis troubleshooting, dan studi kasus proyek.`
                      )
                    }
                    className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer whitespace-nowrap"
                  >
                    Jurusan Aktif: {defaultTopicHint}
                  </button>
                ) : null}
                {TOPIC_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setTopicPrompt(preset.prompt)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 cursor-pointer whitespace-nowrap transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Question Count */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <label
                  htmlFor="kuis-time-count"
                  className="flex items-center gap-2 text-sm font-semibold text-slate-800"
                >
                  <ListOrdered className="h-4 w-4 text-blue-600" />
                  <span>Jumlah Soal Pilihan Ganda</span>
                </label>
                <select
                  id="kuis-time-count"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none"
                >
                  <option value={5}>5 Soal (Latihan Singkat)</option>
                  <option value={10}>10 Soal (Standar Ujian)</option>
                  <option value={15}>15 Soal (Ujian Intensif)</option>
                </select>
                <p className="text-xs text-slate-500">
                  Setiap soal memiliki tepat 5 opsi jawaban (A, B, C, D, E).
                </p>
              </div>

              {/* Timer Setup */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                <label
                  htmlFor="kuis-time-minutes"
                  className="flex items-center gap-2 text-sm font-semibold text-slate-800"
                >
                  <Timer className="h-4 w-4 text-blue-600" />
                  <span>Pengaturan Timer Ujian</span>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    id="kuis-time-minutes"
                    type="number"
                    min={0}
                    max={180}
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(Math.max(0, Number(e.target.value)))}
                    className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-center font-mono-tabular text-sm font-bold text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none"
                  />
                  <span className="text-sm font-medium text-slate-700">Menit</span>
                  <span className="text-xs text-slate-500">(0 = Tanpa batas waktu)</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {TIMER_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setCustomMinutes(preset.minutes)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                        customMinutes === preset.minutes
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerateQuiz}
              className="w-full rounded-xl bg-blue-600 px-6 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-blue-700 active:bg-blue-800 shadow-sm transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Buat Soal &amp; Mulai Ujian Sekarang</span>
            </button>
          </div>
        </section>
      ) : null}

      {/* 2. LOADING SCREEN */}
      {screen === 'loading' ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 sm:p-14 text-center shadow-xs">
          <div className="relative w-16 h-16 mx-auto mb-5">
            <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
            <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center text-blue-600">
              <BrainCircuit className="h-7 w-7" />
            </div>
          </div>
          <h3 className="font-display text-xl font-bold text-slate-900 mb-2">
            Dosen Penguji Sedang Menyusun Soal...
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            Merancang {questionCount} pertanyaan analitis HOTS dengan 5 opsi pengecoh akademik dan
            pembahasan mendalam sesuai materi Anda.
          </p>
        </section>
      ) : null}

      {/* 3. INTERACTIVE QUIZ SCREEN */}
      {screen === 'quiz' && currentQuestion ? (
        <div className="space-y-5">
          {/* Progress & Question Navigator */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-800 font-mono-tabular">
                Soal {currentIdx + 1} dari {quizData.length}
              </span>
              <span className="font-semibold text-slate-600 font-mono-tabular">
                {answeredCount} dari {quizData.length} Terjawab
              </span>
            </div>

            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / quizData.length) * 100}%` }}
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {quizData.map((q, idx) => {
                const isCurrent = idx === currentIdx;
                const isAnswered = userAnswers[idx] !== null;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-8 w-8 rounded-lg text-xs font-mono-tabular font-bold flex items-center justify-center cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-blue-600 text-white ring-2 ring-blue-200'
                        : isAnswered
                        ? 'border border-blue-300 bg-blue-100 text-blue-800'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Question Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
                {currentQuestion.category}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                {currentQuestion.question}
              </h3>
            </div>

            <div className="space-y-3">
              {currentQuestion.options.map((optText, optIdx) => {
                const isSelected = userAnswers[currentIdx] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => {
                      setUserAnswers((prev) => {
                        const next = [...prev];
                        next[currentIdx] = optIdx;
                        return next;
                      });
                    }}
                    className={`w-full rounded-xl border-2 p-4 text-left flex items-start gap-3.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 text-blue-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold transition-colors ${
                        isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {LETTERS[optIdx] || String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="text-sm sm:text-base font-medium leading-relaxed">
                      {optText}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Sebelumnya</span>
              </button>

              {currentIdx < quizData.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(quizData.length - 1, i + 1))}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                >
                  <span>Selanjutnya</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmSubmit}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Selesai &amp; Lihat Nilai</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* 4. RESULT & CRITICAL EXAMINER REVIEW */}
      {screen === 'result' && lastScoreSummary ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center shadow-xs space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Award className="h-9 w-9" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                Hasil Evaluasi Ujian
              </h3>
              <p className="text-sm text-slate-600 max-w-xl mx-auto">
                {lastScoreSummary.score >= 85
                  ? 'Luar biasa! Pemahaman konseptual Anda sangat tajam dan memenuhi standar dosen penguji.'
                  : lastScoreSummary.score >= 65
                  ? 'Cukup baik, namun masih terdapat beberapa jebakan konsep yang perlu Anda perhatikan pada pembahasan di bawah.'
                  : 'Perlu pendalaman materi lebih serius. Pelajari analisis kritis pada setiap soal yang keliru di bawah ini.'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-lg mx-auto">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase text-slate-500">Skor Akhir</div>
                <div className="mt-1 font-mono-tabular text-2xl sm:text-3xl font-black text-blue-600">
                  {lastScoreSummary.score}
                </div>
                <div className="text-[11px] font-semibold text-blue-600 font-mono-tabular">
                  +{lastScoreSummary.xpEarned} XP
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="text-xs font-semibold uppercase text-emerald-700">Benar</div>
                <div className="mt-1 font-mono-tabular text-2xl sm:text-3xl font-black text-emerald-600">
                  {lastScoreSummary.correct}
                </div>
              </div>

              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
                <div className="text-xs font-semibold uppercase text-rose-700">Salah / Kosong</div>
                <div className="mt-1 font-mono-tabular text-2xl sm:text-3xl font-black text-rose-600">
                  {lastScoreSummary.wrong}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setScreen('setup')}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Buat Kuis Baru</span>
              </button>
              <button
                type="button"
                onClick={() => startQuizSession(quizData, customMinutes)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                <Repeat className="h-4 w-4" />
                <span>Ulangi Soal Ini</span>
              </button>
              {onAddTargetTask ? (
                <button
                  type="button"
                  onClick={() =>
                    onAddTargetTask(
                      `Review Kuis Time: ${topicPrompt.slice(0, 48) || 'Materi Evaluasi'}`,
                      'Kuis Time AI',
                      'akademik',
                      50
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-5 py-2.5 text-xs sm:text-sm font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer whitespace-nowrap"
                >
                  <Target className="h-4 w-4" />
                  <span>+ Timer 5 Jam TARGET+</span>
                </button>
              ) : null}
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 px-1">
              <BookOpenCheck className="h-5 w-5 text-blue-600" />
              <span>Pembahasan Kritis Dosen Penguji</span>
            </h4>

            <div className="space-y-4">
              {quizData.map((q, idx) => {
                const userAns = userAnswers[idx];
                const isCorrect = userAns === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border bg-white p-5 sm:p-6 shadow-xs space-y-4 ${
                      isCorrect ? 'border-emerald-200' : 'border-rose-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase text-slate-500">
                        Soal #{idx + 1} · {q.category}
                      </span>
                      <span
                        className={`text-xs font-bold ${
                          isCorrect ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isCorrect
                          ? '✓ Jawaban Tepat'
                          : userAns === null
                          ? '− Tidak Dijawab'
                          : '✕ Jawaban Keliru'}
                      </span>
                    </div>

                    <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                      {q.question}
                    </p>

                    <div className="space-y-2">
                      {q.options.map((opt, oIdx) => {
                        const isThisCorrect = oIdx === q.correctIndex;
                        const isThisUserChoice = oIdx === userAns;
                        return (
                          <div
                            key={oIdx}
                            className={`rounded-xl border p-3 text-xs sm:text-sm flex items-center gap-2.5 ${
                              isThisCorrect
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold'
                                : isThisUserChoice
                                ? 'border-rose-400 bg-rose-50 text-rose-950 font-medium'
                                : 'border-slate-200 bg-slate-50/60 text-slate-600'
                            }`}
                          >
                            <span className="font-extrabold">
                              {LETTERS[oIdx] || String.fromCharCode(65 + oIdx)}.
                            </span>
                            <span className="flex-1">{opt}</span>
                            {isThisCorrect ? (
                              <span className="text-xs font-bold text-emerald-700 shrink-0">
                                Kunci Jawaban
                              </span>
                            ) : isThisUserChoice ? (
                              <span className="text-xs font-bold text-rose-700 shrink-0">
                                Jawaban Anda
                              </span>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>

                    <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <strong className="block text-blue-900 mb-1">
                        Analisis &amp; Pembahasan Dosen Penguji:
                      </strong>
                      {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {/* IN-APP CONFIRMATION / ALERT MODAL */}
      {modal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-5">
            <div className="flex items-start gap-3.5">
              <div
                className={`rounded-xl p-2.5 shrink-0 ${
                  modal.tone === 'danger'
                    ? 'bg-rose-50 text-rose-600'
                    : modal.tone === 'info'
                    ? 'bg-blue-50 text-blue-600'
                    : 'bg-amber-50 text-amber-600'
                }`}
              >
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-display text-lg font-bold text-slate-900">{modal.title}</h4>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{modal.message}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5">
              {modal.showCancel ? (
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  const cb = modal.onConfirm;
                  setModal(null);
                  if (cb) cb();
                }}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold text-white cursor-pointer ${
                  modal.tone === 'danger'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {modal.confirmText}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
