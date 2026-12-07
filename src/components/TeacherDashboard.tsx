import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileText,
  Plus,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import type {
  LearningMaterial,
  NavPage,
  PelajarProfileState,
  SchoolClassGroup,
  StudentRosterEntry,
  TargetCategory,
} from '../types/pelajar';
import { TARGET_CATEGORY_META } from '../data/pelajarData';

interface TeacherDashboardProps {
  section: Extract<
    NavPage,
    'dashboard' | 'teacher_classes' | 'teacher_modules' | 'teacher_reports'
  >;
  profile: PelajarProfileState;
  classes: SchoolClassGroup[];
  roster: StudentRosterEntry[];
  customMaterials: LearningMaterial[];
  onCreateClass: (cls: SchoolClassGroup) => void;
  onAddModule: (mat: LearningMaterial) => void;
  onAssignTargetTaskToStudent: (title: string, subject: string, category: TargetCategory, xp: number) => void;
  onUpdateStudentNote: (studentId: string, note: string) => void;
  onNavigate: (page: NavPage) => void;
}

export function TeacherDashboard({
  section,
  classes,
  roster,
  customMaterials,
  onCreateClass,
  onAddModule,
  onAssignTargetTaskToStudent,
  onUpdateStudentNote,
  onNavigate,
}: TeacherDashboardProps) {
  // Class Management Form
  const [clsName, setClsName] = useState('');
  const [clsGrade, setClsGrade] = useState('Kelas XI');
  const [clsSubject, setClsSubject] = useState('Matematika');
  const [clsSchedule, setClsSchedule] = useState('Senin · 09.00 WIB');

  // Teaching Module & TARGET+ Assignment Form
  const [modTitle, setModTitle] = useState('');
  const [modSubject, setModSubject] = useState('Matematika');
  const [modCategory, setModCategory] = useState<TargetCategory>('akademik');
  const [modType, setModType] = useState<'video' | 'bse' | 'ai_summary'>('video');
  const [modDesc, setModDesc] = useState('');
  const [assignTitle, setAssignTitle] = useState('');
  const [assignSubject, setAssignSubject] = useState('Fisika');
  const [assignXp, setAssignXp] = useState(50);
  const [assignNotice, setAssignNotice] = useState<string | null>(null);

  // Student Report Note Editing
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // RPP & Modul Ajar Generator State (persisted in localStorage)
  interface TeacherRppItem {
    id: string;
    subject: string;
    phase: string;
    topic: string;
    durationJp: number;
    objectives: string;
    activities: string;
    assessment: string;
  }
  const [rppList, setRppList] = useState<TeacherRppItem[]>(() => {
    try {
      const raw = localStorage.getItem('pelajar_ai_teacher_rpp_v1');
      if (raw) return JSON.parse(raw) as TeacherRppItem[];
    } catch {
      // ignore
    }
    return [
      {
        id: 'rpp_init_1',
        subject: 'Matematika',
        phase: 'Fase E / Kelas X',
        topic: 'Fungsi Kuadrat & Pemodelan Masalah Kontekstual',
        durationJp: 4,
        objectives: 'Peserta didik mampu memodelkan masalah nyata ke dalam fungsi kuadrat dan menentukan titik puncak grafik.',
        activities: '1) Pemantik kasus lintasan proyektil; 2) Eksplorasi grafik parabola; 3) Latihan HOTS & Timer 5 Jam TARGET+.',
        assessment: 'Kuis formatif 4 soal berbantuan Adapto AI + proyek mini grafik fungsi.',
      },
    ];
  });
  const [rppSubject, setRppSubject] = useState('Matematika');
  const [rppPhase, setRppPhase] = useState('Fase F / Kelas XI');
  const [rppTopic, setRppTopic] = useState('');
  const [rppJp, setRppJp] = useState(4);
  const [rppObjectives, setRppObjectives] = useState('');
  const [rppActivities, setRppActivities] = useState('');
  const [rppAssessment, setRppAssessment] = useState('');
  const [rppGenerating, setRppGenerating] = useState(false);

  const handleDraftRppWithAi = async () => {
    if (!rppTopic.trim()) return;
    setRppGenerating(true);
    try {
      const resp = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `RPP / Modul Ajar: ${rppTopic.trim()}`,
          subject: `${rppSubject} (${rppPhase}, ${rppJp} JP)`,
          content: `Susun tujuan pembelajaran, 3 langkah kegiatan inti kelas, dan asesmen formatif untuk topik ${rppTopic.trim()} jenjang ${rppPhase}.`,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.summary) {
        setRppObjectives(data.summary);
        setRppActivities(
          Array.isArray(data.keyPoints)
            ? data.keyPoints.map((kp: string, idx: number) => `${idx + 1}) ${kp}`).join('\n')
            : '1) Apersepsi & pemantik; 2) Diskusi kelompok / praktikum; 3) Refleksi TARGET+.'
        );
        setRppAssessment('Kuis formatif 5 soal online + penugasan Timer 5 Jam TARGET+ dan umpan balik Rapor Digital.');
      }
    } catch {
      setRppObjectives(`Peserta didik memahami konsep inti dan penerapan praktis topik ${rppTopic.trim()}.`);
      setRppActivities('1) Apersepsi masalah nyata; 2) Eksplorasi video & diskusi kelas; 3) Latihan formatif TARGET+.');
      setRppAssessment('Tes formatif online & rubrik proyek praktik.');
    } finally {
      setRppGenerating(false);
    }
  };

  const handleSaveRpp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rppTopic.trim()) return;
    const entry: TeacherRppItem = {
      id: `rpp_${Date.now()}`,
      subject: rppSubject.trim() || 'Umum',
      phase: rppPhase,
      topic: rppTopic.trim(),
      durationJp: Math.max(1, Number(rppJp) || 2),
      objectives:
        rppObjectives.trim() ||
        `Peserta didik menguasai kompetensi dasar ${rppTopic.trim()} sesuai Kurikulum Merdeka/SMK.`,
      activities:
        rppActivities.trim() ||
        '1) Pengantar konsep; 2) Eksplorasi & diskusi; 3) Evaluasi soal berpembahasan.',
      assessment: rppAssessment.trim() || 'Kuis formatif 4 soal & observasi praktik.',
    };
    const nextList = [entry, ...rppList];
    setRppList(nextList);
    try {
      localStorage.setItem('pelajar_ai_teacher_rpp_v1', JSON.stringify(nextList));
    } catch {
      // ignore
    }
    setRppTopic('');
    setRppObjectives('');
    setRppActivities('');
    setRppAssessment('');
    setAssignNotice(`RPP "${entry.topic}" tersimpan!`);
    window.setTimeout(() => setAssignNotice(null), 3000);
  };

  const totalStudents = classes.reduce((s, c) => s + c.studentCount, 0);
  const totalCompletedTasks = roster.reduce((s, r) => s + r.completedTasks, 0);
  const totalExpiredTasks = roster.reduce((s, r) => s + r.expiredTasks, 0);
  const avgClassScore =
    classes.length > 0
      ? Math.round(classes.reduce((s, c) => s + c.averageScore, 0) / classes.length)
      : 0;

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clsName.trim()) return;
    onCreateClass({
      id: `cls_${Date.now()}`,
      name: clsName.trim(),
      grade: clsGrade,
      subject: clsSubject,
      studentCount: 28,
      schedule: clsSchedule,
      averageScore: 82,
      completionRate: 80,
    });
    setClsName('');
  };

  const handleAddModuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modTitle.trim()) return;
    onAddModule({
      id: `mat_teacher_${Date.now()}`,
      title: modTitle.trim(),
      subject: modSubject,
      category: modCategory,
      type: modType,
      gradeLevel: 'Kelas X–XII',
      durationLabel: 'Modul Guru · +40 XP',
      xpReward: 40,
      description: modDesc.trim() || 'Modul ajar sekolah yang disusun oleh guru pengampu.',
      videoKeyPoints: ['Pahami konsep inti dari guru kelas.', 'Kerjakan latihan 5 jam setelah membaca.'],
      bseChapters: [
        {
          title: 'Materi Inti Kelas',
          content: modDesc.trim() || 'Pelajari konsep pokok materi dan diskusikan di Kelas Online.',
        },
      ],
      aiSummary: `Ringkasan Modul Guru (${modSubject}): ${modTitle.trim()}.`,
    });
    setModTitle('');
    setModDesc('');
    setAssignNotice('Modul ajar baru ditambahkan ke Perpustakaan Materi Belajar!');
    window.setTimeout(() => setAssignNotice(null), 3000);
  };

  const handleAssignTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTitle.trim()) return;
    onAssignTargetTaskToStudent(assignTitle.trim(), assignSubject, modCategory, assignXp);
    setAssignTitle('');
    setAssignNotice('Tugas TARGET+ (Timer 5 Jam) berhasil dikirim ke dashboard siswa!');
    window.setTimeout(() => setAssignNotice(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Section Switch */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-600">
            Dashboard Pengajar · SMA Negeri Nusantara Pintar
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            {section === 'teacher_classes'
              ? 'Manajemen Kelas Sekolah'
              : section === 'teacher_modules'
              ? 'Modul Ajar & Penugasan TARGET+'
              : section === 'teacher_reports'
              ? 'Laporan Performa & Nilai Siswa'
              : 'Ringkasan Akademik Guru'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
          {[
            { id: 'dashboard' as const, label: 'Ringkasan' },
            { id: 'teacher_classes' as const, label: 'Manajemen Kelas' },
            { id: 'teacher_modules' as const, label: 'Modul & Tugas' },
            { id: 'teacher_reports' as const, label: 'Laporan Siswa' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                section === tab.id
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Teacher KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Siswa</span>
            <Users className="h-4 w-4 text-blue-600" />
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-slate-900">
            {totalStudents} Siswa
          </div>
          <p className="text-xs text-slate-500">Terdaftar di seluruh rombel aktif</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Kelas Aktif</span>
            <BookOpen className="h-4 w-4 text-blue-600" />
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-slate-900">
            {classes.length} Kelas
          </div>
          <p className="text-xs text-slate-500">Rata-rata nilai {avgClassScore}/100</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Statistik Tugas 5 Jam</span>
            <ClipboardList className="h-4 w-4 text-blue-600" />
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-slate-900">
            {totalCompletedTasks} Selesai
          </div>
          <p className="font-mono-tabular text-xs text-amber-700">
            {totalExpiredTasks} tugas kedaluwarsa (&gt;5 jam)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Modul Ajar Terbit</span>
            <BarChart3 className="h-4 w-4 text-blue-600" />
          </div>
          <div className="font-mono-tabular text-2xl font-bold text-slate-900">
            {6 + customMaterials.length} Modul
          </div>
          <p className="text-xs text-slate-500">Video, BSE & Ringkasan AI</p>
        </div>
      </div>

      {/* Overview: Student Performance Charts + Quick Class/Assignment Preview */}
      {section === 'dashboard' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Grafik Performa Kelas & Ketuntasan Tugas 5 Jam
              </h2>
              <p className="text-xs text-slate-500">
                Perbandingan nilai rata-rata dan tingkat penyelesaian target siswa per kelas
              </p>
            </div>

            <div className="space-y-4 pt-2">
              {classes.map((cls) => (
                <div key={cls.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{cls.name}</span>
                    <span className="font-mono-tabular text-slate-600">
                      Nilai {cls.averageScore} · Ketuntasan {cls.completionRate}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{ width: `${cls.averageScore}%` }}
                      />
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${cls.completionRate}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-6 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
                Rata-rata Nilai (0–100)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
                Ketuntasan Tugas 5 Jam (%)
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Kirim Tugas TARGET+ ke Siswa
            </h2>
            <p className="text-xs text-slate-500">
              Tugas yang dibuat guru otomatis muncul di program belajar siswa dengan Timer 5 Jam.
            </p>
            <form onSubmit={handleAssignTask} className="space-y-3">
              <input
                type="text"
                required
                value={assignTitle}
                onChange={(e) => setAssignTitle(e.target.value)}
                placeholder="Judul tugas (mis. Kerjakan 10 Soal HOTS Dinamika)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={assignSubject}
                  onChange={(e) => setAssignSubject(e.target.value)}
                  placeholder="Mata Pelajaran"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
                <input
                  type="number"
                  min={15}
                  max={150}
                  step={5}
                  value={assignXp}
                  onChange={(e) => setAssignXp(Number(e.target.value))}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono-tabular text-slate-900"
                />
              </div>
              {assignNotice ? (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                  {assignNotice}
                </div>
              ) : null}
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Terbitkan Tugas 5 Jam</span>
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {/* Class Management View */}
      {section === 'teacher_classes' ? (
        <div className="space-y-5">
          <form
            onSubmit={handleAddClass}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
          >
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Kelas</label>
              <input
                type="text"
                required
                value={clsName}
                onChange={(e) => setClsName(e.target.value)}
                placeholder="Contoh: XII IPA 1 — Persiapan UTBK"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tingkat</label>
              <select
                value={clsGrade}
                onChange={(e) => setClsGrade(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
              >
                <option value="Kelas X">Kelas X</option>
                <option value="Kelas XI">Kelas XI</option>
                <option value="Kelas XII">Kelas XII</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mapel Utama</label>
              <input
                type="text"
                value={clsSubject}
                onChange={(e) => setClsSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah Kelas</span>
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {classes.map((cls) => (
              <div
                key={cls.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="text-xs font-semibold text-blue-600">
                  {cls.grade} · {cls.subject}
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">{cls.name}</h3>
                <div className="text-xs text-slate-500 space-y-1">
                  <div>Jadwal: {cls.schedule}</div>
                  <div className="font-mono-tabular">
                    Jumlah Siswa: {cls.studentCount} · Nilai Rata-rata: {cls.averageScore}
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="font-mono-tabular text-xs font-semibold text-emerald-700">
                    Ketuntasan {cls.completionRate}%
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('teacher_reports')}
                    className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    Lihat Siswa →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Teaching Modules & RPP View */}
      {section === 'teacher_modules' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddModuleSubmit}
              className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-slate-900">
                Tambah Modul Materi Belajar Baru
              </h2>
              <div className="space-y-3">
                <input
                  type="text"
                  required
                  value={modTitle}
                  onChange={(e) => setModTitle(e.target.value)}
                  placeholder="Judul modul ajar (mis. Termodinamika & Mesin Kalor)"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={modSubject}
                    onChange={(e) => setModSubject(e.target.value)}
                    placeholder="Mapel"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                  <select
                    value={modCategory}
                    onChange={(e) => setModCategory(e.target.value as TargetCategory)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  >
                    {Object.entries(TARGET_CATEGORY_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.shortLabel}
                      </option>
                    ))}
                  </select>
                  <select
                    value={modType}
                    onChange={(e) => setModType(e.target.value as 'video' | 'bse' | 'ai_summary')}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  >
                    <option value="video">Video Interaktif</option>
                    <option value="bse">BSE Digital</option>
                    <option value="ai_summary">Ringkasan AI</option>
                  </select>
                </div>
                <textarea
                  rows={3}
                  value={modDesc}
                  onChange={(e) => setModDesc(e.target.value)}
                  placeholder="Ringkasan materi atau instruksi belajar untuk siswa..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  Simpan ke Learning Materials
                </button>
              </div>
            </form>

            <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Terbitkan Tugas TARGET+ (Timer 5 Jam)
              </h2>
              <form onSubmit={handleAssignTask} className="space-y-3">
                <input
                  type="text"
                  required
                  value={assignTitle}
                  onChange={(e) => setAssignTitle(e.target.value)}
                  placeholder="Nama aktivitas belajar siswa"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={assignSubject}
                    onChange={(e) => setAssignSubject(e.target.value)}
                    placeholder="Mata Pelajaran"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                  />
                  <input
                    type="number"
                    min={10}
                    max={200}
                    step={5}
                    value={assignXp}
                    onChange={(e) => setAssignXp(Number(e.target.value))}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono-tabular text-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  Kirim ke Program Belajar Siswa
                </button>
              </form>
              {assignNotice ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{assignNotice}</span>
                </div>
              ) : null}
            </div>
          </div>

          {/* RPP & Modul Ajar Studio */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Penyusun RPP &amp; Modul Ajar Sekolah
                  </h2>
                  <p className="text-xs text-slate-500">
                    Susun Rencana Pelaksanaan Pembelajaran (RPP), lengkapi otomatis dengan AI, lalu terbitkan ke siswa
                  </p>
                </div>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-blue-600">
                {rppList.length} Dokumen RPP
              </span>
            </div>

            <form onSubmit={handleSaveRpp} className="grid grid-cols-1 lg:grid-cols-12 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="lg:col-span-4 space-y-2.5">
                <input
                  type="text"
                  required
                  value={rppTopic}
                  onChange={(e) => setRppTopic(e.target.value)}
                  placeholder="Topik / Materi Pokok RPP..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={rppSubject}
                    onChange={(e) => setRppSubject(e.target.value)}
                    placeholder="Mata Pelajaran"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                  />
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={rppJp}
                    onChange={(e) => setRppJp(Number(e.target.value))}
                    placeholder="JP"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono-tabular text-slate-900"
                  />
                </div>
                <select
                  value={rppPhase}
                  onChange={(e) => setRppPhase(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  <option value="Fase E / Kelas X">Fase E / Kelas X</option>
                  <option value="Fase F / Kelas XI">Fase F / Kelas XI</option>
                  <option value="Fase F / Kelas XII">Fase F / Kelas XII</option>
                </select>
                <button
                  type="button"
                  disabled={rppGenerating || !rppTopic.trim()}
                  onClick={handleDraftRppWithAi}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{rppGenerating ? 'Menyusun Draf RPP...' : 'Bantu Susun Draf dengan AI'}</span>
                </button>
              </div>

              <div className="lg:col-span-8 space-y-2.5">
                <textarea
                  rows={2}
                  value={rppObjectives}
                  onChange={(e) => setRppObjectives(e.target.value)}
                  placeholder="Tujuan Pembelajaran (CP/TP)..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                />
                <textarea
                  rows={2}
                  value={rppActivities}
                  onChange={(e) => setRppActivities(e.target.value)}
                  placeholder="Langkah Kegiatan Pembelajaran (Pendahuluan, Inti, Penutup)..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                />
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={rppAssessment}
                    onChange={(e) => setRppAssessment(e.target.value)}
                    placeholder="Rencana Asesmen Formatif & Sumatif..."
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                  >
                    Simpan Dokumen RPP
                  </button>
                </div>
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rppList.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-blue-600">
                      {item.subject} · {item.phase}
                    </span>
                    <span className="font-mono-tabular text-slate-500">{item.durationJp} JP</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{item.topic}</h3>
                  <p className="text-slate-600">
                    <strong className="text-slate-800">Tujuan:</strong> {item.objectives}
                  </p>
                  <p className="text-slate-600 whitespace-pre-line">
                    <strong className="text-slate-800">Kegiatan:</strong> {item.activities}
                  </p>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500 truncate">
                      Asesmen: {item.assessment}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onAddModule({
                          id: `rpp_mat_${item.id}`,
                          title: item.topic,
                          subject: item.subject,
                          category: 'akademik',
                          type: 'ai_summary',
                          gradeLevel: item.phase,
                          durationLabel: `Modul RPP · ${item.durationJp} JP`,
                          xpReward: 40,
                          description: item.objectives,
                          videoKeyPoints: item.activities.split('\n').filter(Boolean),
                          bseChapters: [{ title: 'Langkah Pembelajaran', content: item.activities }],
                          aiSummary: `${item.objectives} Asesmen: ${item.assessment}`,
                        })
                      }
                      className="text-xs font-semibold text-blue-600 hover:underline shrink-0 cursor-pointer"
                    >
                      Terbitkan ke Siswa →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Student Reports Table */}
      {section === 'teacher_reports' || section === 'dashboard' ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Laporan Progres & Target 5 Jam Siswa
            </h2>
            <p className="text-xs text-slate-500">
              Pantau nilai rata-rata, level TARGET+, tugas kedaluwarsa, dan berikan catatan pembimbing
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 pr-4">Nama Siswa</th>
                  <th className="py-3 pr-4">Kelas & Cita-Cita</th>
                  <th className="py-3 pr-4 text-right">Level / XP</th>
                  <th className="py-3 pr-4 text-right">Nilai</th>
                  <th className="py-3 pr-4 text-right">Tugas 5 Jam</th>
                  <th className="py-3">Catatan Guru</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {roster.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4 font-bold text-slate-900 whitespace-nowrap">
                      {st.name}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-600">
                      <div>{st.className}</div>
                      <div className="text-[11px] text-slate-400">{st.dreamGoal}</div>
                    </td>
                    <td className="py-3.5 pr-4 text-right font-mono-tabular font-semibold text-blue-600">
                      Lv.{st.level} · {st.xp} XP
                    </td>
                    <td className="py-3.5 pr-4 text-right font-mono-tabular font-bold text-slate-900">
                      {st.averageScore}
                    </td>
                    <td className="py-3.5 pr-4 text-right font-mono-tabular">
                      <span className="text-emerald-700 font-semibold">{st.completedTasks}✓</span>
                      {' / '}
                      <span className="text-red-600">{st.expiredTasks} exp</span>
                    </td>
                    <td className="py-3.5 text-slate-600 max-w-xs">
                      {editingStudentId === st.id ? (
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            className="flex-1 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateStudentNote(st.id, noteDraft);
                              setEditingStudentId(null);
                            }}
                            className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                          >
                            Simpan
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate">{st.teacherNote}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingStudentId(st.id);
                              setNoteDraft(st.teacherNote);
                            }}
                            className="text-[11px] font-semibold text-blue-600 hover:underline shrink-0 cursor-pointer"
                          >
                            Ubah
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
