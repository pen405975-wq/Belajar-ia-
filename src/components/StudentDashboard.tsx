import {
  ArrowRight,
  Award,
  BookCheck,
  Compass,
  Flame,
  Gamepad2,
  GraduationCap,
  Layers,
  MapPin,
  Sparkles,
  Target,
  Timer,
} from 'lucide-react';
import { LEARNING_MATERIALS } from '../data/pelajarData';
import type {
  ExamResultRecord,
  NavPage,
  PelajarProfileState,
  SmkMajor,
  StudyProgram,
  TargetCategory,
  TargetTask,
} from '../types/pelajar';
import { DualDialogueStage } from './DualDialogueStage';
import type { SmkFastActionType } from './SmkMajorsOverlay';
import { SmkPracticeWorkshop } from './SmkPracticeWorkshop';
import { TargetPlusPanel } from './TargetPlusPanel';

interface StudentDashboardProps {
  profile: PelajarProfileState;
  activeFastAction: SmkFastActionType | null;
  onSetFastAction: (action: SmkFastActionType | null) => void;
  onOpenMajorsOverlay: (pendingAction?: SmkFastActionType | null) => void;
  onNavigate: (page: NavPage) => void;
  onOpenLanguageGame: () => void;
  onOpenKuisTime: () => void;
  onOpenMaterial: (materialId: string) => void;
  onToggleVoice: () => void;
  onCreateProgram: (program: StudyProgram) => void;
  onAddTask: (programId: string, task: TargetTask) => void;
  onStartTaskTimer: (programId: string, taskId: string) => void;
  onCompleteTask: (programId: string, taskId: string) => void;
  onSimulateExpireTask: (programId: string, taskId: string) => void;
  onRetryTask: (programId: string, taskId: string) => void;
  onToggleProgramActive: (programId: string) => void;
  onDeleteProgram: (programId: string) => void;
  onAddPracticeTaskToTarget: (title: string, subject: string, category: TargetCategory, xp: number) => void;
  onFinishExamAttempt: (record: ExamResultRecord) => void;
  onCompletePracticeGame: (major: SmkMajor, xpEarned: number) => void;
}

export function StudentDashboard({
  profile,
  activeFastAction,
  onSetFastAction,
  onOpenMajorsOverlay,
  onNavigate,
  onOpenLanguageGame,
  onOpenKuisTime,
  onOpenMaterial,
  onToggleVoice,
  onCreateProgram,
  onAddTask,
  onStartTaskTimer,
  onCompleteTask,
  onSimulateExpireTask,
  onRetryTask,
  onToggleProgramActive,
  onDeleteProgram,
  onAddPracticeTaskToTarget,
  onFinishExamAttempt,
  onCompletePracticeGame,
}: StudentDashboardProps) {
  const avgScore =
    profile.examResults.length > 0
      ? Math.round(
          profile.examResults.reduce((sum, r) => sum + r.score, 0) / profile.examResults.length
        )
      : 0;

  const weeklyTargetPct = Math.min(
    100,
    Math.round((profile.completedMinutesThisWeek / Math.max(1, profile.weeklyTargetMinutes)) * 100)
  );

  const xpIntoLevel = profile.xp % 100;
  const recommendedMaterials = LEARNING_MATERIALS.slice(0, 3);
  const locationLabel = [profile.regency, profile.province].filter(Boolean).join(', ');
  const completedGeneralMaterials = LEARNING_MATERIALS.filter((m) =>
    profile.completedMaterialIds.includes(m.id)
  ).length;
  const completedCurriculumBabs = profile.completedMaterialIds.filter((id) =>
    id.startsWith('bab_')
  ).length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Region & SMK Major + Level/XP Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-blue-600">
            <span>
              {profile.schoolName} · {profile.className}
            </span>
            {locationLabel ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <MapPin className="h-3.5 w-3.5" />
                  {locationLabel}
                </span>
              </>
            ) : null}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Selamat Datang, {profile.fullName}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Cita-cita utama: <strong className="text-slate-900">{profile.dreamGoal}</strong>.{' '}
            {profile.smkMajorName ? (
              <>
                Jurusan aktif: <strong className="text-blue-700">{profile.smkMajorName}</strong>.{' '}
              </>
            ) : null}
            Mulai dari 0 XP dan selesaikan target belajarmu dalam batas 5 jam untuk terus naik
            level.
          </p>

          <div className="pt-1 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenMajorsOverlay(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>
                {profile.smkMajorName
                  ? `Jurusan: ${profile.smkMajorName} (Ganti)`
                  : 'Peta & Pilih 128 Jurusan SMK'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('materials')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Layers className="h-3.5 w-3.5 text-blue-600" />
              <span>Kurikulum Ruangguru (Perdirjen)</span>
            </button>
            <button
              type="button"
              onClick={onOpenKuisTime}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
            >
              <Timer className="h-3.5 w-3.5" />
              <span>Kuis Time (AI)</span>
            </button>
            <button
              type="button"
              onClick={onOpenLanguageGame}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Gamepad2 className="h-3.5 w-3.5 text-blue-600" />
              <span>Game Bahasa</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 shrink-0">
          <div>
            <div className="text-xs text-slate-500">Level Pelajar</div>
            <div className="font-mono-tabular text-2xl font-bold text-slate-900">
              Level {profile.level}
            </div>
            <div className="font-mono-tabular text-xs text-blue-600 font-semibold">
              {profile.xp} Total XP
            </div>
          </div>
          <div className="h-10 w-px bg-slate-200" />
          <div>
            <div className="text-xs text-slate-500">Streak Belajar</div>
            <div className="inline-flex items-center gap-1.5 font-mono-tabular text-2xl font-bold text-amber-600">
              <Flame className="h-5 w-5" />
              <span>{profile.streak} Hari</span>
            </div>
            <div className="font-mono-tabular text-xs text-slate-500">
              {xpIntoLevel}/100 XP ke Lv.{profile.level + 1}
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Student Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Pelajaran Selesai</span>
            <BookCheck className="h-4 w-4 text-blue-600" />
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-slate-900">
            {completedGeneralMaterials} / {LEARNING_MATERIALS.length}
          </div>
          <p className="text-xs text-slate-500">
            Modul Umum · {completedCurriculumBabs} Bab Kurikulum
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Rata-Rata Nilai</span>
            <GraduationCap className="h-4 w-4 text-blue-600" />
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-slate-900">{avgScore}/100</div>
          <p className="text-xs text-slate-500">
            Dari {profile.examResults.length} kuis &amp; ujian sekolah
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Target Mingguan</span>
            <Target className="h-4 w-4 text-blue-600" />
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-slate-900">
            {weeklyTargetPct}%
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all"
              style={{ width: `${weeklyTargetPct}%` }}
            />
          </div>
          <p className="font-mono-tabular text-xs text-slate-500">
            {profile.completedMinutesThisWeek} / {profile.weeklyTargetMinutes} menit minggu ini
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Lencana &amp; Penghargaan</span>
            <Award className="h-4 w-4 text-blue-600" />
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-slate-900">
            {profile.unlockedBadgeIds.length} Lencana
          </div>
          <p className="text-xs text-slate-500">
            {profile.virtualRewards.length} reward virtual sekolah
          </p>
        </div>
      </section>

      {/* SMK Practice Hub: Randy & Ana + 4 Fast Actions + 128 Indonesian Majors */}
      <SmkPracticeWorkshop
        studentName={profile.fullName}
        dreamGoal={profile.dreamGoal}
        province={profile.province}
        regency={profile.regency}
        smkMajorId={profile.smkMajorId}
        xp={profile.xp}
        level={profile.level}
        voiceEnabled={profile.voiceEnabled}
        activeFastAction={activeFastAction}
        onSetFastAction={onSetFastAction}
        onOpenMajorsOverlay={onOpenMajorsOverlay}
        onToggleVoice={onToggleVoice}
        onAddPracticeTaskToTarget={onAddPracticeTaskToTarget}
        onFinishExamAttempt={onFinishExamAttempt}
        onCompletePracticeGame={onCompletePracticeGame}
      />

      {/* TARGET+ Program, Tasks & 5-Hour Timer Engine */}
      <TargetPlusPanel
        programs={profile.programs}
        onCreateProgram={onCreateProgram}
        onAddTask={onAddTask}
        onStartTaskTimer={onStartTaskTimer}
        onCompleteTask={onCompleteTask}
        onSimulateExpireTask={onSimulateExpireTask}
        onRetryTask={onRetryTask}
        onToggleProgramActive={onToggleProgramActive}
        onDeleteProgram={onDeleteProgram}
      />

      {/* Interactive 2D Characters (Kiki & Daniel) with Dual Spoken Dialogues */}
      <DualDialogueStage
        studentName={profile.fullName}
        dreamGoal={profile.dreamGoal}
        xp={profile.xp}
        level={profile.level}
        voiceEnabled={profile.voiceEnabled}
        onToggleVoice={onToggleVoice}
      />

      {/* Adapto AI Recommendation Banner */}
      <section className="rounded-2xl border border-blue-200 bg-blue-600 p-6 text-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-100">
            <Sparkles className="h-4 w-4" />
            <span>Rekomendasi Adapto AI</span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold">
            Langkah Awal Menuju Cita-Cita: {profile.dreamGoal}
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
            Nilai rata-rata saat ini <span className="font-mono-tabular font-bold text-white">{avgScore}</span>.
            Mulai satu latihan soal atau praktik kejuruan dalam Timer 5 Jam untuk mencetak XP
            awalmu!
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('adapto')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-blue-700 hover:bg-blue-50 cursor-pointer"
          >
            <span>Buka Adapto AI</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="rounded-xl border border-blue-400 bg-blue-700/60 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Mulai Kuis Pertama
          </button>
        </div>
      </section>

      {/* Recommended Courses */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Materi Belajar Rekomendasi
            </h2>
            <p className="text-xs text-slate-500">
              Video interaktif, Buku Sekolah Elektronik (BSE), dan ringkasan AI
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('materials')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
          >
            Lihat Semua Materi →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendedMaterials.map((mat) => {
            const done = profile.completedMaterialIds.includes(mat.id);
            return (
              <div
                key={mat.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-blue-600">{mat.subject}</span>
                    <span>{done ? 'Selesai' : `+${mat.xpReward} XP`}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900 leading-snug">
                    {mat.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">{mat.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenMaterial(mat.id)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors cursor-pointer"
                >
                  {done ? 'Pelajari Ulang' : 'Buka Materi'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
