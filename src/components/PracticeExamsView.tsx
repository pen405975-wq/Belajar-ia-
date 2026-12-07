import { CheckCircle2, ClipboardCheck, Clock, FlaskConical, Gamepad2, RotateCcw, Timer, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { QUESTION_BANK } from '../data/pelajarData';
import type { ExamResultRecord, QuizQuestion, TargetCategory } from '../types/pelajar';
import { KuisTimeArena } from './KuisTimeArena';
import { LanguageGameArena } from './LanguageGameArena';
import { VirtualScienceLab } from './VirtualScienceLab';

interface PracticeExamsViewProps {
  examResults: ExamResultRecord[];
  voiceEnabled: boolean;
  initialTab?: 'bank' | 'language_game' | 'virtual_lab' | 'kuis_time';
  defaultTopicHint?: string;
  onFinishAttempt: (result: ExamResultRecord) => void;
  onCompleteLanguageRound: (trackTitle: string, xpEarned: number) => void;
  onAwardLabXp?: (xp: number, label: string) => void;
  onAddTargetTask: (title: string, subject: string, category: TargetCategory, xp: number) => void;
}

export function PracticeExamsView({
  examResults,
  voiceEnabled,
  initialTab = 'bank',
  defaultTopicHint,
  onFinishAttempt,
  onCompleteLanguageRound,
  onAwardLabXp,
  onAddTargetTask,
}: PracticeExamsViewProps) {
  const [tab, setTab] = useState<'bank' | 'session' | 'language_game' | 'virtual_lab' | 'kuis_time'>(
    initialTab
  );
  const [subjectFilter, setSubjectFilter] = useState<string>('Semua');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Active Quiz/Exam Session State
  const [sessionMode, setSessionMode] = useState<'quiz' | 'exam'>('quiz');
  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [submittedResult, setSubmittedResult] = useState<ExamResultRecord | null>(null);

  const subjects = ['Semua', ...Array.from(new Set(QUESTION_BANK.map((q) => q.subject)))];

  const filteredBank = QUESTION_BANK.filter(
    (q) => subjectFilter === 'Semua' || q.subject === subjectFilter
  );

  useEffect(() => {
    if (tab !== 'session' || submittedResult) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [tab, submittedResult]);

  const startSession = (mode: 'quiz' | 'exam', subject = 'Semua') => {
    const pool =
      subject === 'Semua'
        ? QUESTION_BANK
        : QUESTION_BANK.filter((q) => q.subject === subject);
    const picked = pool.slice(0, mode === 'exam' ? 8 : 5);
    setSessionMode(mode);
    setSessionQuestions(picked);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(mode === 'exam' ? 900 : 300);
    setSubmittedResult(null);
    setTab('session');
  };

  const handleSubmitSession = () => {
    let correctCount = 0;
    for (const q of sessionQuestions) {
      if (answers[q.id] === q.correctIndex) correctCount += 1;
    }
    const total = Math.max(1, sessionQuestions.length);
    const score = Math.round((correctCount / total) * 100);
    const xpEarned = score >= 80 ? 60 : score >= 60 ? 40 : 20;
    const feedback =
      score >= 80
        ? 'Luar biasa! Penguasaan konsep sudah sangat kuat untuk target ujian sekolah.'
        : score >= 60
        ? 'Cukup baik! Pelajari ulang pembahasan soal yang belum tepat bersama Adapto AI.'
        : 'Terus semangat! Buka kembali BSE & Ringkasan AI lalu ulangi kuis ini.';

    const record: ExamResultRecord = {
      id: `ex_${Date.now()}`,
      title:
        sessionMode === 'exam'
          ? `Ujian Simulasi Sekolah (${subjectFilter})`
          : `Kuis Online (${subjectFilter})`,
      subject: subjectFilter === 'Semua' ? 'Campuran Mapel' : subjectFilter,
      mode: sessionMode,
      score,
      totalQuestions: total,
      correctCount,
      xpEarned,
      dateLabel: 'Baru saja',
      feedback,
    };

    setSubmittedResult(record);
    onFinishAttempt(record);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Practice, Kuis Time &amp; Game Bahasa
          </h1>
          <p className="text-xs text-slate-500">
            Bank soal sekolah, simulator ujian AI Kuis Time, lab virtual sains, serta game bahasa interaktif
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab('bank')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                tab === 'bank' || tab === 'session'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bank Soal &amp; Ujian
            </button>
            <button
              type="button"
              onClick={() => setTab('kuis_time')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                tab === 'kuis_time'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Timer className="h-3.5 w-3.5" />
              <span>Kuis Time (AI)</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('language_game')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                tab === 'language_game'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>Game Bahasa</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('virtual_lab')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                tab === 'virtual_lab'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Lab Virtual Sains</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => startSession('quiz', subjectFilter)}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap shrink-0"
          >
            Mulai Kuis Online (5 Soal)
          </button>
          <button
            type="button"
            onClick={() => startSession('exam', subjectFilter)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            Mulai Ujian Simulasi
          </button>
        </div>
      </div>

      {tab === 'kuis_time' ? (
        <KuisTimeArena
          defaultTopicHint={defaultTopicHint}
          onFinishAttempt={onFinishAttempt}
          onAddTargetTask={onAddTargetTask}
        />
      ) : tab === 'virtual_lab' ? (
        <VirtualScienceLab
          onAwardXp={onAwardLabXp}
          onAddTargetTask={onAddTargetTask}
        />
      ) : tab === 'language_game' ? (
        <LanguageGameArena
          voiceEnabled={voiceEnabled}
          onCompleteLanguageRound={onCompleteLanguageRound}
          onAddTargetTask={onAddTargetTask}
        />
      ) : tab === 'bank' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Question Bank Browser */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Bank Soal Sekolah ({filteredBank.length} Soal)
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {subjects.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSubjectFilter(sub)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                      subjectFilter === sub
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredBank.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-blue-600">
                      Soal #{idx + 1} · {q.subject}
                    </span>
                    <span>Tingkat: {q.difficulty}</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{q.prompt}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Past Results & Feedback */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-blue-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Riwayat Skor & Umpan Balik
              </h2>
            </div>

            <div className="space-y-3">
              {examResults.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
                  Belum ada riwayat kuis atau ujian (0). Klik tombol <strong className="text-slate-800">Mulai Kuis Online</strong> di atas untuk memulai!
                </div>
              ) : (
                examResults.map((res) => (
                  <div
                    key={res.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{res.title}</span>
                      <span className="font-mono-tabular text-sm font-bold text-blue-600">
                        {res.score}/100
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono-tabular">
                      {res.subject} · Benar {res.correctCount}/{res.totalQuestions} · +{res.xpEarned}{' '}
                      XP · {res.dateLabel}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{res.feedback}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Active Quiz / Exam Interface */
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
          {!submittedResult ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-semibold text-blue-600">
                    {sessionMode === 'exam' ? 'Mode Ujian Sekolah' : 'Mode Kuis Online'} · Soal{' '}
                    {currentIdx + 1} dari {sessionQuestions.length}
                  </span>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {sessionQuestions[currentIdx]?.subject} ({sessionQuestions[currentIdx]?.difficulty})
                  </h2>
                </div>

                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 font-mono-tabular text-sm font-bold text-amber-700">
                    <Clock className="h-4 w-4" />
                    {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTab('bank')}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>

              {/* Question Number Navigator */}
              <div className="flex flex-wrap gap-2">
                {sessionQuestions.map((q, i) => {
                  const answered = answers[q.id] !== undefined;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(i)}
                      className={`h-8 w-8 rounded-lg text-xs font-mono-tabular font-bold cursor-pointer ${
                        i === currentIdx
                          ? 'bg-blue-600 text-white'
                          : answered
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>

              {/* Active Question */}
              {sessionQuestions[currentIdx] ? (
                <div className="space-y-3">
                  <p className="text-base font-semibold text-slate-900">
                    {sessionQuestions[currentIdx].prompt}
                  </p>
                  <div className="space-y-2.5">
                    {sessionQuestions[currentIdx].options.map((opt, oIdx) => {
                      const chosen = answers[sessionQuestions[currentIdx].id] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [sessionQuestions[currentIdx].id]: oIdx,
                            }))
                          }
                          className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                            chosen
                              ? 'border-blue-600 bg-blue-50 text-blue-900'
                              : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          {String.fromCharCode(65 + oIdx)}. {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  Sebelumnya
                </button>

                <div className="flex items-center gap-2">
                  {currentIdx < sessionQuestions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => i + 1)}
                      className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                    >
                      Soal Berikutnya
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitSession}
                      className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      Kumpulkan & Lihat Nilai
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* Score Results & Explanations */
            <div className="space-y-6">
              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-blue-700">
                    Hasil {submittedResult.title}
                  </div>
                  <h2 className="mt-1 font-display text-3xl font-extrabold text-slate-900 font-mono-tabular">
                    Skor: {submittedResult.score} / 100
                  </h2>
                  <p className="mt-1 text-sm text-slate-700">{submittedResult.feedback}</p>
                </div>
                <div className="text-right">
                  <div className="font-mono-tabular text-lg font-bold text-blue-600">
                    +{submittedResult.xpEarned} XP
                  </div>
                  <div className="text-xs text-slate-600 font-mono-tabular">
                    Benar {submittedResult.correctCount} dari {submittedResult.totalQuestions} soal
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Pembahasan Jawaban:</h3>
                {sessionQuestions.map((q, i) => {
                  const userAns = answers[q.id];
                  const correct = userAns === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border p-4 space-y-1.5 ${
                        correct
                          ? 'border-emerald-200 bg-emerald-50/50'
                          : 'border-red-200 bg-red-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-bold">
                        {correct ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                        <span className={correct ? 'text-emerald-800' : 'text-red-800'}>
                          Soal {i + 1} ({q.subject}): {correct ? 'Benar' : 'Belum Tepat'}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-900">{q.prompt}</p>
                      <p className="text-xs text-slate-700">
                        Jawaban Benar: <strong>{q.options[q.correctIndex]}</strong> — {q.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => startSession(sessionMode, subjectFilter)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Ulangi Latihan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('bank')}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Kembali ke Bank Soal
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
