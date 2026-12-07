import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { FIVE_HOURS_MS, TARGET_CATEGORY_META } from '../data/pelajarData';
import type { StudyProgram, TargetCategory, TargetTask } from '../types/pelajar';

interface TargetPlusPanelProps {
  programs: StudyProgram[];
  onCreateProgram: (program: StudyProgram) => void;
  onAddTask: (programId: string, task: TargetTask) => void;
  onStartTaskTimer: (programId: string, taskId: string) => void;
  onCompleteTask: (programId: string, taskId: string) => void;
  onSimulateExpireTask: (programId: string, taskId: string) => void;
  onRetryTask: (programId: string, taskId: string) => void;
  onToggleProgramActive: (programId: string) => void;
  onDeleteProgram: (programId: string) => void;
}

function formatCountdown(msRemaining: number): string {
  const safe = Math.max(0, Math.floor(msRemaining / 1000));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function TargetPlusPanel({
  programs,
  onCreateProgram,
  onAddTask,
  onStartTaskTimer,
  onCompleteTask,
  onSimulateExpireTask,
  onRetryTask,
  onToggleProgramActive,
  onDeleteProgram,
}: TargetPlusPanelProps) {
  const [now, setNow] = useState(() => Date.now());
  const [showNewProgram, setShowNewProgram] = useState(false);
  const [addingTaskToProgId, setAddingTaskToProgId] = useState<string | null>(null);

  // New Program form state
  const [progTitle, setProgTitle] = useState('');
  const [progCategory, setProgCategory] = useState<TargetCategory>('akademik');
  const [progDays, setProgDays] = useState('Senin–Jumat');
  const [progHours, setProgHours] = useState('15.00–20.00 WIB');
  const [progGoal, setProgGoal] = useState('Target Rapor & Cita-Cita');

  // New Task form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskSubject, setTaskSubject] = useState('Matematika');
  const [taskXp, setTaskXp] = useState(40);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleCreateProgramSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!progTitle.trim()) return;
    const newProgram: StudyProgram = {
      id: `prog_${Date.now()}`,
      title: progTitle.trim(),
      category: progCategory,
      scheduleDays: progDays.trim() || 'Senin–Jumat',
      scheduleHours: progHours.trim() || '15.00–20.00 WIB',
      dreamGoalTag: progGoal.trim() || 'Cita-Cita Indonesia',
      active: true,
      tasks: [],
    };
    onCreateProgram(newProgram);
    setProgTitle('');
    setShowNewProgram(false);
    setAddingTaskToProgId(newProgram.id);
  };

  const handleAddTaskSubmit = (e: React.FormEvent, programId: string, category: TargetCategory) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const newTask: TargetTask = {
      id: `task_${Date.now()}`,
      title: taskTitle.trim(),
      subject: taskSubject.trim() || 'Umum',
      category,
      xpReward: Math.max(10, Math.min(200, Number(taskXp) || 30)),
      progressPct: 0,
      status: 'idle',
      startedAt: null,
      deadlineAt: null,
      completedCount: 0,
      expiredCount: 0,
    };
    onAddTask(programId, newTask);
    setTaskTitle('');
    setAddingTaskToProgId(null);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-blue-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              TARGET+ Sekolah — Program, Tugas & Batas Waktu 5 Jam
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Selesaikan tugas belajar sebelum timer 5 jam habis untuk meraih XP, Level, dan Badge.
            Jika melewati 5 jam, tugas kedaluwarsa dan progres kembali ke 0% agar bisa diulang.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewProgram((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{showNewProgram ? 'Tutup Form' : 'Buat Program Belajar'}</span>
        </button>
      </div>

      {/* Create New Program Form */}
      {showNewProgram ? (
        <form
          onSubmit={handleCreateProgramSubmit}
          className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3"
        >
          <h3 className="text-sm font-bold text-slate-900">Buat Program Belajar Baru</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Program
              </label>
              <input
                type="text"
                required
                value={progTitle}
                onChange={(e) => setProgTitle(e.target.value)}
                placeholder="Contoh: Program Persiapan Olimpiade & UTBK"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kategori Target
              </label>
              <select
                value={progCategory}
                onChange={(e) => setProgCategory(e.target.value as TargetCategory)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                {Object.entries(TARGET_CATEGORY_META).map(([k, meta]) => (
                  <option key={k} value={k}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hari Belajar
              </label>
              <input
                type="text"
                value={progDays}
                onChange={(e) => setProgDays(e.target.value)}
                placeholder="Senin–Jumat"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jadwal Jam
              </label>
              <input
                type="text"
                value={progHours}
                onChange={(e) => setProgHours(e.target.value)}
                placeholder="15.00–20.00 WIB"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tujuan / Cita-Cita Terkait
              </label>
              <input
                type="text"
                value={progGoal}
                onChange={(e) => setProgGoal(e.target.value)}
                placeholder="Contoh: Masuk Fakultas Kedokteran / Teknik"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                Simpan Program
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {/* Program List */}
      <div className="space-y-4">
        {programs.map((program) => {
          const catMeta = TARGET_CATEGORY_META[program.category];
          const completedTasksCount = program.tasks.filter((t) => t.status === 'completed').length;

          return (
            <div
              key={program.id}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 space-y-4"
            >
              {/* Program Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-blue-700">{catMeta.shortLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{program.scheduleDays}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{program.scheduleHours}</span>
                    <span aria-hidden="true">·</span>
                    <span>{program.active ? 'Aktif' : 'Dijeda'}</span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                    {program.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Fokus Cita-Cita: {program.dreamGoalTag} · {completedTasksCount}/
                    {program.tasks.length} Tugas Selesai
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setAddingTaskToProgId((cur) => (cur === program.id ? null : program.id))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 text-blue-600" />
                    <span>Tambah Tugas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleProgramActive(program.id)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    {program.active ? 'Jeda' : 'Aktifkan'}
                  </button>
                  {programs.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => onDeleteProgram(program.id)}
                      aria-label={`Hapus ${program.title}`}
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-red-600 hover:border-red-200 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Add Task Form inside Program */}
              {addingTaskToProgId === program.id ? (
                <form
                  onSubmit={(e) => handleAddTaskSubmit(e, program.id, program.category)}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2.5"
                >
                  <input
                    type="text"
                    required
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="Aktivitas tugas (mis. Kerjakan 10 Soal Kimia)"
                    className="sm:col-span-2 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                  <input
                    type="text"
                    value={taskSubject}
                    onChange={(e) => setTaskSubject(e.target.value)}
                    placeholder="Mata Pelajaran"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={10}
                      max={200}
                      step={5}
                      value={taskXp}
                      onChange={(e) => setTaskXp(Number(e.target.value))}
                      className="w-20 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-mono-tabular text-slate-900"
                      title="Reward XP"
                    />
                    <button
                      type="submit"
                      className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                    >
                      Tambah
                    </button>
                  </div>
                </form>
              ) : null}

              {/* Task Rows */}
              {program.tasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-center text-xs text-slate-500">
                  Belum ada tugas di program ini. Klik &ldquo;Tambah Tugas&rdquo; untuk memulai
                  target 5 jam.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {program.tasks.map((task) => {
                    const remainingMs =
                      task.status === 'active' && task.deadlineAt
                        ? Math.max(0, task.deadlineAt - now)
                        : FIVE_HOURS_MS;
                    const isActive = task.status === 'active';
                    const isCompleted = task.status === 'completed';
                    const isExpired = task.status === 'expired';

                    return (
                      <div
                        key={task.id}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">
                              {task.title}
                            </span>
                            {task.assignedByTeacher ? (
                              <span className="text-[11px] font-semibold text-blue-600">
                                · Tugas Guru
                              </span>
                            ) : null}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                            <span>{task.subject}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular font-semibold text-blue-600">
                              +{task.xpReward} XP
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">
                              Progres: {task.progressPct}%
                            </span>
                            <span aria-hidden="true">·</span>
                            {isActive ? (
                              <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-amber-700">
                                <Clock className="h-3.5 w-3.5" />
                                Sisa {formatCountdown(remainingMs)}
                              </span>
                            ) : isCompleted ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Berhasil (Selesai {task.completedCount}x)
                              </span>
                            ) : isExpired ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                                <AlertTriangle className="h-3.5 w-3.5" />
                                Kedaluwarsa (Progres Reset 0% · {task.expiredCount}x)
                              </span>
                            ) : (
                              <span>Batas waktu 5 jam</span>
                            )}
                          </div>

                          {/* Clean Progress Bar */}
                          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                isCompleted
                                  ? 'bg-emerald-600'
                                  : isExpired
                                  ? 'bg-red-500'
                                  : isActive
                                  ? 'bg-blue-600'
                                  : 'bg-slate-300'
                              }`}
                              style={{ width: `${task.progressPct}%` }}
                            />
                          </div>
                        </div>

                        {/* Task Action Controls */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {task.status === 'idle' ? (
                            <button
                              type="button"
                              onClick={() => onStartTaskTimer(program.id, task.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                            >
                              <Play className="h-3.5 w-3.5" />
                              <span>Mulai Timer 5 Jam</span>
                            </button>
                          ) : null}

                          {isActive ? (
                            <>
                              <button
                                type="button"
                                onClick={() => onCompleteTask(program.id, task.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Selesaikan (+{task.xpReward} XP)</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onSimulateExpireTask(program.id, task.id)}
                                title="Uji mekanisme saat waktu 5 jam habis"
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 cursor-pointer"
                              >
                                Simulasi Habis 5 Jam
                              </button>
                            </>
                          ) : null}

                          {isExpired || isCompleted ? (
                            <button
                              type="button"
                              onClick={() => onRetryTask(program.id, task.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <RotateCcw className="h-3.5 w-3.5 text-blue-600" />
                              <span>{isExpired ? 'Ulangi Tugas (5 Jam Baru)' : 'Kerjakan Ulang'}</span>
                            </button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
