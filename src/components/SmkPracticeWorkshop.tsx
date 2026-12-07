import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  FileText,
  Gamepad2,
  Map as MapIcon,
  MessageCircle,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildSmkMajorQuiz,
  buildSmkMajorSummary,
  buildSmkPracticeGame,
  getSmkMajorById,
} from '../data/smkMajorsData';
import { pelajarVoice } from '../lib/voice';
import type { ExamResultRecord, SmkMajor, TargetCategory } from '../types/pelajar';
import { Character2D, type CharacterEmotion } from './Character2D';
import type { SmkFastActionType } from './SmkMajorsOverlay';

interface SmkPracticeWorkshopProps {
  studentName: string;
  dreamGoal: string;
  province: string;
  regency: string;
  smkMajorId: string;
  xp: number;
  level: number;
  voiceEnabled: boolean;
  activeFastAction: SmkFastActionType | null;
  onSetFastAction: (action: SmkFastActionType | null) => void;
  onOpenMajorsOverlay: (pendingAction?: SmkFastActionType | null) => void;
  onToggleVoice: () => void;
  onAddPracticeTaskToTarget: (title: string, subject: string, category: TargetCategory, xp: number) => void;
  onFinishExamAttempt: (record: ExamResultRecord) => void;
  onCompletePracticeGame: (major: SmkMajor, xpEarned: number) => void;
}

const SMK_QUICK_QUESTIONS = [
  'Langkah aman sebelum mulai praktik bengkel hari ini?',
  'Alat apa saja yang wajib dikuasai di jurusan ini?',
  'Bagaimana tips lulus uji kompetensi praktik SMK?',
];

export function SmkPracticeWorkshop({
  studentName,
  dreamGoal,
  province,
  regency,
  smkMajorId,
  xp,
  level,
  voiceEnabled,
  activeFastAction,
  onSetFastAction,
  onOpenMajorsOverlay,
  onToggleVoice,
  onAddPracticeTaskToTarget,
  onFinishExamAttempt,
  onCompletePracticeGame,
}: SmkPracticeWorkshopProps) {
  const selectedMajor = useMemo(() => getSmkMajorById(smkMajorId), [smkMajorId]);
  const firstName = studentName.trim().split(/\s+/)[0] || 'Sobat SMK';

  // Randy & Ana 2D Interactive Dialogue State
  const [questionInput, setQuestionInput] = useState('');
  const [asking, setAsking] = useState(false);
  const [speakingChar, setSpeakingChar] = useState<'randy' | 'ana' | null>(null);

  const initialRandyLine = selectedMajor
    ? `Halo ${firstName}! Aku Randy, pemandu praktik bengkel. Di jurusan ${selectedMajor.name}, kita langsung pegang alat ${selectedMajor.practiceTools[0]} ya.`
    : `Halo ${firstName}! Aku Randy, pemandu praktik SMK. Klik aksi cepat di bawah atau pilih dulu 1 dari 128 jurusan SMK Indonesia biar kita langsung praktik!`;
  const initialAnaLine = selectedMajor
    ? `Aku Ana! Kalau ada pertanyaan tentang SOP K3, soal ujian kejuruan, atau simulasi proyek ${selectedMajor.name}, langsung tanya aja ke kami berdua.`
    : `Dan aku Ana! Mau langsung Ringkasan, Soal Ujian, Game Praktik, atau lihat Peta 128 Jurusan? Tinggal klik tombol aksi cepatnya ya!`;

  const [randyLine, setRandyLine] = useState(initialRandyLine);
  const [anaLine, setAnaLine] = useState(initialAnaLine);
  const [randyEmotion, setRandyEmotion] = useState<CharacterEmotion>('happy');
  const [anaEmotion, setAnaEmotion] = useState<CharacterEmotion>('explaining');
  const [randyChars, setRandyChars] = useState(initialRandyLine.length);
  const [anaChars, setAnaChars] = useState(initialAnaLine.length);

  // Fast Action Interactive State: Summary AI boost
  const [aiSummaryLoading, setAiSummaryLoading] = useState(false);
  const [aiDeepSummary, setAiDeepSummary] = useState<{ summary: string; keyPoints: string[] } | null>(
    null
  );

  // Fast Action Interactive State: Quiz
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Fast Action Interactive State: Practice Simulation Game
  const [gameStepIndex, setGameStepIndex] = useState(0);
  const [gameFeedback, setGameFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [gameFinished, setGameFinished] = useState(false);

  const speechTokenRef = useRef(0);

  // Update Randy & Ana greeting whenever selectedMajor changes
  useEffect(() => {
    const nextR = selectedMajor
      ? `Mantap, ${firstName}! Jurusan ${selectedMajor.name} sudah aktif. Alat utama yang kita latih hari ini: ${selectedMajor.practiceTools.join(', ')}.`
      : `Halo ${firstName}! Aku Randy, pemandu praktik SMK. Yuk pilih dulu dari 128 jurusan SMK biar kita bisa langsung mulai simulasi.`;
    const nextA = selectedMajor
      ? `Siap! Kamu tinggal klik Ringkasan, Soal Ujian, atau Game Simulasi Praktik untuk ${selectedMajor.name}, atau tanya apa saja ke kami.`
      : `Klik Ringkasan, Soal Ujian, atau Game Praktik untuk langsung memilih "Jurusan Apa?" dan bertindak cepat!`;

    setRandyLine(nextR);
    setAnaLine(nextA);
    setRandyChars(nextR.length);
    setAnaChars(nextA.length);
    setAiDeepSummary(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setGameStepIndex(0);
    setGameFeedback(null);
    setGameFinished(false);
  }, [selectedMajor, firstName]);

  useEffect(() => {
    return () => {
      speechTokenRef.current += 1;
      pelajarVoice.stop();
    };
  }, []);

  const speakRandyAndAna = (
    rText: string,
    aText: string,
    rEmo: CharacterEmotion = 'explaining',
    aEmo: CharacterEmotion = 'happy'
  ) => {
    const token = ++speechTokenRef.current;
    pelajarVoice.stop();
    setRandyChars(0);
    setAnaChars(0);
    setSpeakingChar('randy');

    pelajarVoice.speakText(rText, 'randy', {
      emotion: rEmo,
      onProgress: (c) => speechTokenRef.current === token && setRandyChars(c),
      onDone: () => {
        if (speechTokenRef.current !== token) return;
        setRandyChars(rText.length);
        setSpeakingChar('ana');
        pelajarVoice.speakText(aText, 'ana', {
          emotion: aEmo,
          onProgress: (c) => speechTokenRef.current === token && setAnaChars(c),
          onDone: () => {
            if (speechTokenRef.current !== token) return;
            setAnaChars(aText.length);
            setSpeakingChar(null);
          },
        });
      },
    });
  };

  const handleAskRandyAna = async (customQ?: string) => {
    const q = (customQ ?? questionInput).trim();
    if (!q || asking) return;
    if (!customQ) setQuestionInput('');
    setAsking(true);

    try {
      const resp = await fetch('/api/ai/dual-dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          dreamGoal,
          xp,
          level,
          guideTeam: 'smk',
          smkMajorName: selectedMajor ? `${selectedMajor.name} (${selectedMajor.program})` : '',
          province,
          regency,
          question: q,
        }),
      });
      const data = await resp.json();
      if (resp.ok && (data.randyLine || data.kikiLine) && (data.anaLine || data.danielLine)) {
        const rText = data.randyLine || data.kikiLine;
        const aText = data.anaLine || data.danielLine;
        const rEmo = ((data.randyEmotion || data.kikiEmotion) as CharacterEmotion) || 'explaining';
        const aEmo = ((data.anaEmotion || data.danielEmotion) as CharacterEmotion) || 'happy';
        setRandyLine(rText);
        setAnaLine(aText);
        setRandyEmotion(rEmo);
        setAnaEmotion(aEmo);
        speakRandyAndAna(rText, aText, rEmo, aEmo);
        return;
      }
      throw new Error('Fallback SMK dialogue');
    } catch {
      const fallbackR = selectedMajor
        ? `Pertanyaan bagus soal "${q}"! Di praktik ${selectedMajor.name}, mulai dengan cek APD, kalibrasi ${selectedMajor.practiceTools[0]}, lalu uji langkah kerjanya pelan-pelan.`
        : `Pertanyaan bagus! Pilih dulu salah satu dari 128 jurusan SMK supaya aku bisa kasih panduan alat & teknik praktik bengkel yang paling pas.`;
      const fallbackA = selectedMajor
        ? `Betul kata Randy! Catat hasil pengukuran pakai ${selectedMajor.practiceTools[1]} dan langsung masukkan ke Timer 5 Jam TARGET+ biar portofoliomu siap.`
        : `Tenang ya, tinggal klik tombol "Pilih Jurusan Apa?" di atas, nanti kami berdua langsung bantu jawab detail per bidang keahlian!`;
      setRandyLine(fallbackR);
      setAnaLine(fallbackA);
      setRandyEmotion('explaining');
      setAnaEmotion('encouraging');
      speakRandyAndAna(fallbackR, fallbackA, 'explaining', 'encouraging');
    } finally {
      setAsking(false);
    }
  };

  // Fast-action button click handler: if no major chosen yet, prompt "Pilih Jurusan Apa?" via Overlay
  const triggerFastAction = (action: SmkFastActionType) => {
    if (action === 'peta') {
      onOpenMajorsOverlay('peta');
      return;
    }
    if (!selectedMajor) {
      onOpenMajorsOverlay(action);
      return;
    }
    onSetFastAction(action);
    if (action === 'ujian') {
      setQuizAnswers({});
      setQuizSubmitted(false);
    } else if (action === 'game') {
      setGameStepIndex(0);
      setGameFeedback(null);
      setGameFinished(false);
    }
  };

  const summaryPack = useMemo(
    () => (selectedMajor ? buildSmkMajorSummary(selectedMajor) : null),
    [selectedMajor]
  );
  const quizItems = useMemo(
    () => (selectedMajor ? buildSmkMajorQuiz(selectedMajor) : []),
    [selectedMajor]
  );
  const practiceGame = useMemo(
    () => (selectedMajor ? buildSmkPracticeGame(selectedMajor) : null),
    [selectedMajor]
  );

  const handleFetchAiSummary = async () => {
    if (!selectedMajor || aiSummaryLoading) return;
    setAiSummaryLoading(true);
    try {
      const resp = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `Praktik Kejuruan SMK: ${selectedMajor.name}`,
          subject: selectedMajor.bidangLabel,
          content: `${selectedMajor.practiceFocus} Peralatan inti: ${selectedMajor.practiceTools.join(', ')}. Hub industri: ${selectedMajor.regionHub}.`,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.summary) {
        setAiDeepSummary({
          summary: data.summary,
          keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints : [],
        });
      }
    } catch {
      // Keep local summaryPack cleanly visible
    } finally {
      setAiSummaryLoading(false);
    }
  };

  const handleSubmitQuiz = () => {
    if (!selectedMajor || quizItems.length === 0) return;
    let correct = 0;
    for (const q of quizItems) {
      if (quizAnswers[q.id] === q.correctIndex) correct += 1;
    }
    const score = Math.round((correct / quizItems.length) * 100);
    const xpEarned = Math.max(25, Math.round(score * 0.6));
    setQuizSubmitted(true);
    onFinishExamAttempt({
      id: `smk_exam_${Date.now()}`,
      title: `Ujian Praktik SMK: ${selectedMajor.name}`,
      subject: selectedMajor.bidangLabel,
      mode: 'quiz',
      score,
      totalQuestions: quizItems.length,
      correctCount: correct,
      xpEarned,
      dateLabel: new Date().toLocaleDateString('id-ID'),
      feedback:
        score >= 80
          ? `Luar biasa! Randy & Ana menilai kesiapan praktik ${selectedMajor.name} sangat kuat.`
          : `Terus berlatih prosedur alat ${selectedMajor.practiceTools.join(', ')} agar makin siap UKK.`,
    });
  };

  const handlePickGameChoice = (choiceIdx: number) => {
    if (!practiceGame || !selectedMajor || gameFinished) return;
    const step = practiceGame.steps[gameStepIndex];
    if (choiceIdx === step.correctIndex) {
      setGameFeedback({ ok: true, text: `Ana: "${step.anaSuccess}"` });
      if (gameStepIndex + 1 >= practiceGame.steps.length) {
        setGameFinished(true);
        onCompletePracticeGame(selectedMajor, 55);
      } else {
        window.setTimeout(() => {
          setGameStepIndex((s) => s + 1);
          setGameFeedback(null);
        }, 900);
      }
    } else {
      setGameFeedback({ ok: false, text: `Randy: "${step.randyHint}"` });
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
      {/* Header + Selected Major Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
            <Wrench className="h-4 w-4 shrink-0" />
            <span>Zona Praktik SMK · 128 Kompetensi Keahlian Indonesia</span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
            {selectedMajor
              ? `${selectedMajor.name} (${selectedMajor.code})`
              : 'Pilih Jurusan Apa? Mulai Aksi Cepat Praktik SMK'}
          </h2>
          <p className="text-xs text-slate-600">
            {selectedMajor
              ? `${selectedMajor.bidangLabel} · Alat Inti: ${selectedMajor.practiceTools.join(', ')}`
              : 'Klik Ringkasan, Soal Ujian, Game Praktik, atau Peta 128 Jurusan untuk langsung menentukan jurusan keahlianmu.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenMajorsOverlay(null)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer whitespace-nowrap"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{selectedMajor ? 'Ganti Jurusan (128)' : 'Pilih Jurusan (128)'}</span>
          </button>

          {selectedMajor ? (
            <button
              type="button"
              onClick={() =>
                onAddPracticeTaskToTarget(
                  `Praktik ${selectedMajor.name}: Uji ${selectedMajor.practiceTools[0]}`,
                  selectedMajor.program,
                  'praktikum',
                  50
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Tambah ke Timer 5 Jam</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* 4 Fast-Action Buttons (Bertindak Cepat) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => triggerFastAction('ringkasan')}
          className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
            activeFastAction === 'ringkasan'
              ? 'border-blue-600 bg-blue-50 text-blue-900'
              : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-blue-300 hover:bg-white'
          }`}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shrink-0">
            <FileText className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">Ringkasan Praktik</div>
            <div className="text-[11px] text-slate-500 truncate">
              {selectedMajor ? 'SOP & alat inti' : 'Pilih jurusan dulu'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => triggerFastAction('ujian')}
          className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
            activeFastAction === 'ujian'
              ? 'border-blue-600 bg-blue-50 text-blue-900'
              : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-blue-300 hover:bg-white'
          }`}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shrink-0">
            <ClipboardCheck className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">Soal Ujian UKK</div>
            <div className="text-[11px] text-slate-500 truncate">
              {selectedMajor ? 'Latihan cepat + XP' : 'Pilih jurusan dulu'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => triggerFastAction('game')}
          className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
            activeFastAction === 'game'
              ? 'border-blue-600 bg-blue-50 text-blue-900'
              : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-blue-300 hover:bg-white'
          }`}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shrink-0">
            <Gamepad2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">Game Simulasi</div>
            <div className="text-[11px] text-slate-500 truncate">
              {selectedMajor ? 'Misi bengkel +55 XP' : 'Pilih jurusan dulu'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => triggerFastAction('peta')}
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left text-slate-800 hover:border-blue-300 hover:bg-white transition-colors cursor-pointer"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-white shrink-0">
            <MapIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">Peta 128 Jurusan</div>
            <div className="text-[11px] text-slate-500 truncate">Nusantara &amp; bidang</div>
          </div>
        </button>
      </div>

      {/* Active Fast-Action Workspace (Inline Execution) */}
      {selectedMajor && activeFastAction === 'ringkasan' && summaryPack ? (
        <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">{summaryPack.headline}</h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleFetchAiSummary}
                disabled={aiSummaryLoading}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{aiSummaryLoading ? 'Menyusun AI...' : 'Perdalam via AI'}</span>
              </button>
              <button
                type="button"
                onClick={() => onSetFastAction(null)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {aiDeepSummary ? aiDeepSummary.summary : summaryPack.coreOverview}
          </p>

          <ul className="space-y-1.5 text-xs text-slate-700">
            {(aiDeepSummary && aiDeepSummary.keyPoints.length > 0
              ? aiDeepSummary.keyPoints
              : summaryPack.keySteps
            ).map((step, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                <span>{step}</span>
              </li>
            ))}
          </ul>

          <div className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            SOP K3: {summaryPack.safetyChecklist}
          </div>
        </div>
      ) : null}

      {selectedMajor && activeFastAction === 'ujian' && quizItems.length > 0 ? (
        <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Ujian Cepat Kejuruan: {selectedMajor.name}
              </h3>
              <p className="text-xs text-slate-500">
                Jawab 4 soal inti praktik untuk menyimpan nilai ke Rapor Digital dan meraih XP.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSetFastAction(null)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Tutup
            </button>
          </div>

          <div className="space-y-3">
            {quizItems.map((q, qIdx) => {
              const picked = quizAnswers[q.id];
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
                  <p className="text-xs sm:text-sm font-semibold text-slate-900">
                    {qIdx + 1}. {q.prompt}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isPicked = picked === optIdx;
                      const isCorrect = q.correctIndex === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() =>
                            setQuizAnswers((prev) => ({
                              ...prev,
                              [q.id]: optIdx,
                            }))
                          }
                          className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                            quizSubmitted
                              ? isCorrect
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold'
                                : isPicked
                                ? 'border-red-400 bg-red-50 text-red-800'
                                : 'border-slate-200 bg-slate-50 text-slate-500'
                              : isPicked
                              ? 'border-blue-600 bg-blue-50 text-blue-900 font-semibold'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted ? (
                    <p className="text-[11px] text-slate-600 pt-1">Pembahasan: {q.explanation}</p>
                  ) : null}
                </div>
              );
            })}
          </div>

          {!quizSubmitted ? (
            <button
              type="button"
              disabled={Object.keys(quizAnswers).length < quizItems.length}
              onClick={handleSubmitQuiz}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              <span>Kumpulkan &amp; Hitung Skor</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <div className="flex items-center justify-between rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
              <span>Nilai ujian praktik sudah tersimpan otomatis di Rapor Digital!</span>
              <button
                type="button"
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="underline cursor-pointer"
              >
                Ulangi Soal
              </button>
            </div>
          )}
        </div>
      ) : null}

      {selectedMajor && activeFastAction === 'game' && practiceGame ? (
        <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">{practiceGame.title}</h3>
              <p className="text-xs text-slate-600">{practiceGame.scenario}</p>
            </div>
            <button
              type="button"
              onClick={() => onSetFastAction(null)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Tutup
            </button>
          </div>

          {!gameFinished ? (
            <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-blue-700">
                <span>
                  Langkah {gameStepIndex + 1} dari {practiceGame.steps.length}
                </span>
                <span>Hadiah Misi: +55 XP</span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-900">
                {practiceGame.steps[gameStepIndex].instruction}
              </p>
              <div className="space-y-2">
                {practiceGame.steps[gameStepIndex].choices.map((ch, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePickGameChoice(idx)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-left text-xs text-slate-800 hover:border-blue-500 hover:bg-blue-50/60 transition-colors cursor-pointer"
                  >
                    {ch}
                  </button>
                ))}
              </div>
              {gameFeedback ? (
                <div
                  className={`rounded-lg px-3 py-2 text-xs font-medium ${
                    gameFeedback.ok
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border border-amber-200 text-amber-900'
                  }`}
                >
                  {gameFeedback.text}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-emerald-900">
                <Award className="h-5 w-5 text-emerald-600 shrink-0" />
                <div>
                  <div className="text-sm font-bold">
                    Simulasi Praktik {selectedMajor.name} Selesai (+55 XP)!
                  </div>
                  <div className="text-xs text-emerald-700">
                    Randy &amp; Ana mencatat keterampilan kerjamu berhasil diuji sesuai SOP industri.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setGameStepIndex(0);
                  setGameFeedback(null);
                  setGameFinished(false);
                }}
                className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
              >
                Main Lagi
              </button>
            </div>
          )}
        </div>
      ) : null}

      {/* Interactive 2D Randy & Ana Mentor Stage */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <MessageCircle className="h-4 w-4 text-blue-600" />
            <span>Pemandu Praktik SMK 2D · Randy &amp; Ana (Tanya Jawab Langsung)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleVoice}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {voiceEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-blue-600" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span>{voiceEnabled ? 'Suara Aktif' : 'Bisukan'}</span>
            </button>
            <button
              type="button"
              onClick={() => speakRandyAndAna(randyLine, anaLine, randyEmotion, anaEmotion)}
              className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
            >
              Dengarkan Randy &amp; Ana
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Randy Dialog */}
          <div
            className={`rounded-xl border bg-white p-3.5 flex items-center gap-3 transition-all ${
              speakingChar === 'randy' ? 'border-blue-600 ring-2 ring-blue-100' : 'border-slate-200'
            }`}
          >
            <div
              className={`shrink-0 rounded-xl border border-blue-100 bg-blue-50/50 p-1 ${
                speakingChar === 'randy' ? 'char2d-speaking-bob' : ''
              }`}
            >
              <Character2D
                character="randy"
                emotion={randyEmotion}
                isSpeaking={speakingChar === 'randy'}
                facing="right"
                size="sm"
                className="w-16 h-20"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-blue-700">Randy · Mentor Bengkel</span>
                {speakingChar === 'randy' ? (
                  <span className="inline-flex items-end gap-0.5 h-3">
                    <span className="w-0.5 h-full bg-blue-600 rounded-full char2d-wavebar-1" />
                    <span className="w-0.5 h-full bg-blue-600 rounded-full char2d-wavebar-2" />
                    <span className="w-0.5 h-full bg-blue-600 rounded-full char2d-wavebar-3" />
                  </span>
                ) : null}
              </div>
              <p className="text-xs leading-relaxed text-slate-700">
                “{randyLine.slice(0, randyChars)}”
              </p>
            </div>
          </div>

          {/* Ana Dialog */}
          <div
            className={`rounded-xl border bg-white p-3.5 flex flex-row-reverse items-center gap-3 transition-all ${
              speakingChar === 'ana' ? 'border-teal-600 ring-2 ring-teal-100' : 'border-slate-200'
            }`}
          >
            <div
              className={`shrink-0 rounded-xl border border-teal-100 bg-teal-50/50 p-1 ${
                speakingChar === 'ana' ? 'char2d-speaking-bob' : ''
              }`}
            >
              <Character2D
                character="ana"
                emotion={anaEmotion}
                isSpeaking={speakingChar === 'ana'}
                facing="left"
                size="sm"
                className="w-16 h-20"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-teal-700">Ana · Mentor Lab &amp; Uji Mutu</span>
                {speakingChar === 'ana' ? (
                  <span className="inline-flex items-end gap-0.5 h-3">
                    <span className="w-0.5 h-full bg-teal-600 rounded-full char2d-wavebar-1" />
                    <span className="w-0.5 h-full bg-teal-600 rounded-full char2d-wavebar-2" />
                    <span className="w-0.5 h-full bg-teal-600 rounded-full char2d-wavebar-3" />
                  </span>
                ) : null}
              </div>
              <p className="text-xs leading-relaxed text-slate-700">
                “{anaLine.slice(0, anaChars)}”
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Question Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAskRandyAna();
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            placeholder={
              selectedMajor
                ? `Tanya Randy & Ana tentang praktik ${selectedMajor.name}...`
                : 'Tanya Randy & Ana seputar praktik SMK, alat bengkel, atau pilihan jurusan...'
            }
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={asking || !questionInput.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{asking ? 'Menjawab...' : 'Tanya Praktik'}</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {SMK_QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={asking}
              onClick={() => handleAskRandyAna(q)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50/40 cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
