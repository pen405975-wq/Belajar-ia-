import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { LEARNING_MATERIALS, QUESTION_BANK } from '../data/pelajarData';
import { pelajarVoice } from '../lib/voice';
import type { ExamResultRecord, NavPage, PelajarProfileState, QuizQuestion } from '../types/pelajar';

interface AdaptoAiViewProps {
  profile: PelajarProfileState;
  onAddSuggestedTask: (title: string, subject: string) => void;
  onOpenMaterial: (materialId: string) => void;
  onFinishAdaptiveDrill?: (result: ExamResultRecord) => void;
  onNavigate: (page: NavPage) => void;
}

interface ChatTurn {
  id: string;
  sender: 'student' | 'adapto';
  text: string;
  analysisSummary?: string;
  recommendedSubject?: string;
  nextSteps?: string[];
}

export function AdaptoAiView({
  profile,
  onAddSuggestedTask,
  onOpenMaterial,
  onFinishAdaptiveDrill,
  onNavigate,
}: AdaptoAiViewProps) {
  const avgScore =
    profile.examResults.length > 0
      ? Math.round(
          profile.examResults.reduce((s, r) => s + r.score, 0) / profile.examResults.length
        )
      : 0;

  const activeSubjects = Array.from(
    new Set(profile.programs.flatMap((p) => p.tasks.map((t) => t.subject)))
  );

  // 6-Step Adaptive Difficulty Engine
  const [adaptiveTier, setAdaptiveTier] = useState<'Dasar' | 'Menengah' | 'HOTS'>(() => {
    if (avgScore >= 85) return 'HOTS';
    if (avgScore >= 65) return 'Menengah';
    return 'Dasar';
  });
  const [drillActive, setDrillActive] = useState(false);
  const [drillAnswers, setDrillAnswers] = useState<Record<string, number>>({});
  const [drillSubmitted, setDrillSubmitted] = useState(false);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [addedSteps, setAddedSteps] = useState<string[]>([]);
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: 'adapto_welcome',
      sender: 'adapto',
      text: `Halo ${profile.fullName}! Aku Adapto AI. Berdasarkan level TARGET+ Lv.${profile.level}, rata-rata nilai ${avgScore}/100, dan cita-citamu menjadi ${profile.dreamGoal}, aku siap menyusun rencana belajar adaptif untukmu hari ini.`,
      analysisSummary: `Kamu telah menyelesaikan ${profile.completedMaterialIds.length} materi dan mengumpulkan ${profile.xp} XP. Sistem menyesuaikan tingkat latihan awal di level ${
        avgScore >= 85 ? 'HOTS' : avgScore >= 65 ? 'Menengah' : 'Dasar'
      }.`,
      recommendedSubject: activeSubjects[0] || 'Matematika',
      nextSteps: [
        'Kerjakan Latihan Adaptif 3 Soal untuk kalibrasi level kesulitan otomatis',
        'Baca Bab Ringkasan AI Informatika & Logika Algoritma',
        'Selesaikan 1 tugas aktif di TARGET+ sebelum Timer 5 Jam habis',
      ],
    },
  ]);

  // Identify weak subject from exam history
  const weakestSubject = useMemo(() => {
    if (profile.examResults.length === 0) return activeSubjects[0] || 'Matematika';
    const sorted = [...profile.examResults].sort((a, b) => a.score - b.score);
    return sorted[0]?.subject || 'Matematika';
  }, [profile.examResults, activeSubjects]);

  // Pick 3 adaptive questions matching current tier (with graceful fallback)
  const adaptiveDrillQuestions: QuizQuestion[] = useMemo(() => {
    const byDifficulty = QUESTION_BANK.filter((q) => q.difficulty === adaptiveTier);
    const pool = byDifficulty.length >= 3 ? byDifficulty : QUESTION_BANK;
    return pool.slice(0, 3);
  }, [adaptiveTier]);

  const drillResultStats = useMemo(() => {
    const total = Math.max(1, adaptiveDrillQuestions.length);
    const correct = adaptiveDrillQuestions.filter(
      (q) => drillAnswers[q.id] === q.correctIndex
    ).length;
    const score = Math.round((correct / total) * 100);
    const nextTier: 'Dasar' | 'Menengah' | 'HOTS' =
      score >= 80
        ? adaptiveTier === 'Dasar'
          ? 'Menengah'
          : 'HOTS'
        : score < 50
        ? 'Dasar'
        : adaptiveTier;
    return { total, correct, score, nextTier };
  }, [adaptiveDrillQuestions, drillAnswers, adaptiveTier]);

  const handleSubmitAdaptiveDrill = () => {
    setDrillSubmitted(true);
    const { score, correct, total, nextTier } = drillResultStats;
    const xpEarned = score >= 80 ? 45 : score >= 50 ? 30 : 15;
    setAdaptiveTier(nextTier);

    const record: ExamResultRecord = {
      id: `adapto_${Date.now()}`,
      title: `Latihan Adaptif (${adaptiveTier})`,
      subject: adaptiveDrillQuestions[0]?.subject || weakestSubject,
      mode: 'quiz',
      score,
      totalQuestions: total,
      correctCount: correct,
      xpEarned,
      dateLabel: 'Baru saja',
      feedback:
        score >= 80
          ? `Penguasaan kuat! Kesulitan berikutnya dinaikkan ke ${nextTier}.`
          : `Perlu penguatan pada ${weakestSubject}. Materi tambahan direkomendasikan di tingkat ${nextTier}.`,
    };
    onFinishAdaptiveDrill?.(record);
  };

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userTurn: ChatTurn = {
      id: `stu_${Date.now()}`,
      sender: 'student',
      text: trimmed,
    };
    setTurns((prev) => [...prev, userTurn]);
    setInput('');
    setLoading(true);

    try {
      const resp = await fetch('/api/ai/adapto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: profile.fullName,
          dreamGoal: profile.dreamGoal,
          level: profile.level,
          averageScore: avgScore,
          activeSubjects: activeSubjects.length > 0 ? activeSubjects : ['Matematika', 'Fisika'],
          message: trimmed,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.reply) {
        const aiTurn: ChatTurn = {
          id: `ai_${Date.now()}`,
          sender: 'adapto',
          text: data.reply,
          analysisSummary: data.analysisSummary,
          recommendedSubject: data.recommendedSubject,
          nextSteps: Array.isArray(data.nextSteps) ? data.nextSteps : [],
        };
        setTurns((prev) => [...prev, aiTurn]);
        if (profile.voiceEnabled) {
          pelajarVoice.speakText(data.reply, 'adapto');
        }
      } else {
        setTurns((prev) => [
          ...prev,
          {
            id: `ai_${Date.now()}`,
            sender: 'adapto',
            text: `Untuk mendukung cita-citamu menjadi ${profile.dreamGoal}, fokuslah menyelesaikan materi prioritas hari ini dan uji pemahamanmu lewat Latihan Adaptif 3 soal.`,
            recommendedSubject: weakestSubject,
            nextSteps: [
              'Pelajari ulang materi dengan skor terendah di Rapor Digital',
              'Aktifkan Timer 5 Jam pada 1 tugas latihan soal',
            ],
          },
        ]);
      }
    } catch {
      setTurns((prev) => [
        ...prev,
        {
          id: `ai_${Date.now()}`,
          sender: 'adapto',
          text: 'Koneksi ke server Adapto AI sedang sibuk. Tetap lanjutkan Latihan Adaptif dan target 5 jam pada mata pelajaran prioritas ya!',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const latestAnalysis = [...turns].reverse().find((t) => t.analysisSummary);
  const recommendedLesson =
    LEARNING_MATERIALS.find(
      (m) =>
        m.subject.toLowerCase().includes(weakestSubject.toLowerCase()) ||
        !profile.completedMaterialIds.includes(m.id) ||
        m.subject === latestAnalysis?.recommendedSubject
    ) || LEARNING_MATERIALS[0];

  const quickPrompts = [
    `Buatkan jadwal belajar 5 jam hari ini untuk cita-cita ${profile.dreamGoal}`,
    'Analisis mata pelajaran apa yang perlu aku tingkatkan nilainya',
    'Rekomendasikan latihan soal HOTS untuk persiapan ujian sekolah',
  ];

  const adaptivePipelineSteps = [
    { step: '01', label: 'Kerjakan Latihan', done: drillActive || drillSubmitted || profile.examResults.length > 0 },
    { step: '02', label: 'Analisis Jawaban', done: drillSubmitted || profile.examResults.length > 0 },
    { step: '03', label: 'Identifikasi Lemah', done: true },
    { step: '04', label: 'Rekomendasi Materi', done: true },
    { step: '05', label: `Level: ${adaptiveTier}`, done: true },
    { step: '06', label: 'Simpan ke Rapor', done: drillSubmitted || profile.examResults.length > 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900">
                Adapto AI — Pembelajaran Adaptif Cerdas
              </h1>
              <p className="text-xs text-slate-500">
                Alur adaptif 6 langkah: latihan, analisis jawaban, deteksi kelemahan, rekomendasi materi, penyesuaian kesulitan, dan rapor otomatis
              </p>
            </div>
          </div>
          <div className="font-mono-tabular text-xs font-semibold text-blue-600">
            Level Adaptif: {adaptiveTier} · Rata-rata {avgScore}/100
          </div>
        </div>

        {/* 6-Step Adaptive Flow Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2 border-t border-slate-100">
          {adaptivePipelineSteps.map((s) => (
            <div
              key={s.step}
              className={`rounded-xl border px-3 py-2 text-xs ${
                s.done
                  ? 'border-blue-200 bg-blue-50/70 text-slate-900'
                  : 'border-slate-200 bg-slate-50 text-slate-500'
              }`}
            >
              <div className="font-mono-tabular text-[11px] font-bold text-blue-700">
                Langkah {s.step}
              </div>
              <div className="font-semibold truncate">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Adaptive Drill Panel (Steps 1-6 Live) */}
      <section className="rounded-2xl border border-blue-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700">
              <Layers className="h-4 w-4" />
              <span>Latihan Kalibrasi Adaptif ({adaptiveTier})</span>
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Uji Jawaban untuk Menyesuaikan Tingkat Kesulitan &amp; Rapor Otomatis
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {(['Dasar', 'Menengah', 'HOTS'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => {
                  setAdaptiveTier(tier);
                  setDrillAnswers({});
                  setDrillSubmitted(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  adaptiveTier === tier
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tier}
              </button>
            ))}
            {!drillActive ? (
              <button
                type="button"
                onClick={() => {
                  setDrillActive(true);
                  setDrillAnswers({});
                  setDrillSubmitted(false);
                }}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                Mulai Latihan Adaptif
              </button>
            ) : null}
          </div>
        </div>

        {drillActive ? (
          <div className="space-y-4 border-t border-slate-100 pt-4">
            {adaptiveDrillQuestions.map((q, qIdx) => {
              const chosen = drillAnswers[q.id];
              const isWrong = drillSubmitted && typeof chosen === 'number' && chosen !== q.correctIndex;
              const isRight = drillSubmitted && chosen === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-4 space-y-2.5 ${
                    isWrong
                      ? 'border-rose-300 bg-rose-50/40'
                      : isRight
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-bold text-blue-700">
                      Soal Adaptif #{qIdx + 1} · {q.subject}
                    </span>
                    <span>Tingkat: {q.difficulty}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900">{q.prompt}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const picked = chosen === oIdx;
                      const showKey = drillSubmitted && oIdx === q.correctIndex;
                      const showWrong = drillSubmitted && picked && oIdx !== q.correctIndex;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={drillSubmitted}
                          onClick={() =>
                            setDrillAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                          }
                          className={`text-left rounded-xl border px-3 py-2 text-xs cursor-pointer disabled:cursor-default ${
                            showKey
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold'
                              : showWrong
                              ? 'border-rose-500 bg-rose-50 text-rose-900 font-semibold'
                              : picked
                              ? 'border-blue-600 bg-blue-50 text-blue-900 font-semibold'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {String.fromCharCode(65 + oIdx)}. {opt}
                        </button>
                      );
                    })}
                  </div>
                  {drillSubmitted ? (
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">
                      <span className="font-bold text-slate-900">Pembahasan: </span>
                      {q.explanation}
                    </div>
                  ) : null}
                </div>
              );
            })}

            {!drillSubmitted ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!adaptiveDrillQuestions.every((q) => typeof drillAnswers[q.id] === 'number')}
                  onClick={handleSubmitAdaptiveDrill}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                >
                  Analisis Jawaban &amp; Simpan ke Rapor
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs">
                <div>
                  <div className="font-mono-tabular font-bold text-slate-900">
                    Hasil Kalibrasi: {drillResultStats.score}/100 ({drillResultStats.correct}/
                    {drillResultStats.total} Benar) · Tersimpan ke Rapor Digital
                  </div>
                  <div className="text-slate-700 mt-0.5">
                    Kesulitan otomatis disesuaikan untuk sesi berikutnya:{' '}
                    <strong>{adaptiveTier}</strong>. Fokus penguatan: <strong>{weakestSubject}</strong>.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDrillAnswers({});
                    setDrillSubmitted(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-3 py-1.5 font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Latihan Putaran Berikutnya ({adaptiveTier})</span>
                </button>
              </div>
            )}
          </div>
        ) : null}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: AI Chat Interface */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col space-y-4">
          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {turns.map((turn) => (
              <div
                key={turn.id}
                className={`rounded-2xl p-4 space-y-3 ${
                  turn.sender === 'student'
                    ? 'ml-8 bg-blue-600 text-white'
                    : 'mr-4 border border-slate-200 bg-slate-50 text-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold ${
                      turn.sender === 'student' ? 'text-blue-100' : 'text-blue-700'
                    }`}
                  >
                    {turn.sender === 'student' ? profile.fullName : 'Adapto AI'}
                  </span>
                  {turn.sender === 'adapto' ? (
                    <button
                      type="button"
                      onClick={() => pelajarVoice.speakText(turn.text, 'adapto')}
                      title="Bacakan dengan suara AI"
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-blue-600 hover:bg-blue-50 cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>

                <p className="text-sm leading-relaxed">{turn.text}</p>

                {turn.nextSteps && turn.nextSteps.length > 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
                    <div className="text-xs font-bold text-slate-900">
                      Langkah Belajar Disarankan ({turn.recommendedSubject || 'Sekolah'}):
                    </div>
                    <div className="space-y-2">
                      {turn.nextSteps.map((step, i) => {
                        const alreadyAdded = addedSteps.includes(step);
                        return (
                          <div
                            key={i}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                          >
                            <span className="text-slate-700 font-medium">{step}</span>
                            <button
                              type="button"
                              disabled={alreadyAdded}
                              onClick={() => {
                                onAddSuggestedTask(step, turn.recommendedSubject || 'Matematika');
                                setAddedSteps((prev) => [...prev, step]);
                              }}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold shrink-0 cursor-pointer ${
                                alreadyAdded
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-blue-600 text-white hover:bg-blue-700'
                              }`}
                            >
                              {alreadyAdded ? (
                                <>
                                  <CheckCircle2 className="h-3 w-3" />
                                  <span>Masuk TARGET+</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="h-3 w-3" />
                                  <span>Jadikan Tugas 5 Jam</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          {/* Quick Prompt Buttons */}
          <div className="flex flex-wrap gap-2 pt-1">
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={() => sendPrompt(qp)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors cursor-pointer text-left"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            className="flex gap-2 border-t border-slate-100 pt-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya Adapto AI tentang materi sulit, jadwal belajar, atau latihan soal..."
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{loading ? 'Menganalisis...' : 'Kirim'}</span>
            </button>
          </form>
        </div>

        {/* Right: Learning Analysis & Personalized Recommendations */}
        <div className="lg:col-span-5 space-y-5">
          {/* Progress Analysis Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-blue-600" />
              <h2 className="font-display text-base font-bold text-slate-900">
                Analisis Progres Belajar
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              {latestAnalysis?.analysisSummary}
            </p>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
              <div className="rounded-xl bg-slate-50 p-2.5">
                <div className="font-mono-tabular text-base font-bold text-slate-900">
                  {avgScore}
                </div>
                <div className="text-[11px] text-slate-500">Rata-rata</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5">
                <div className="font-mono-tabular text-base font-bold text-blue-600">
                  {profile.completedMaterialIds.length}
                </div>
                <div className="text-[11px] text-slate-500">Materi Selesai</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5">
                <div className="font-mono-tabular text-base font-bold text-emerald-700">
                  {profile.streak} Hari
                </div>
                <div className="text-[11px] text-slate-500">Streak Aktif</div>
              </div>
            </div>
          </div>

          {/* Recommended Lesson Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-blue-600" />
              <h2 className="font-display text-base font-bold text-slate-900">
                Rekomendasi Pelajaran ({weakestSubject})
              </h2>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-blue-600">{recommendedLesson.subject}</span>
                <span className="font-mono-tabular text-slate-600">
                  +{recommendedLesson.xpReward} XP
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{recommendedLesson.title}</h3>
              <p className="text-xs text-slate-600">{recommendedLesson.description}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenMaterial(recommendedLesson.id)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              <span>Buka Materi Rekomendasi</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Personalized Practice Recommendation */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-blue-600" />
              <h2 className="font-display text-base font-bold text-slate-900">
                Rekomendasi Latihan &amp; Lab Virtual
              </h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Uji pemahamanmu pada topik{' '}
              <strong className="text-slate-900">
                {latestAnalysis?.recommendedSubject || weakestSubject}
              </strong>{' '}
              melalui simulasi kuis 5 soal atau eksperimen Lab Virtual Sains untuk menaikkan nilai Rapor Digital.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              Menuju Practice, Exams &amp; Lab Virtual →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
