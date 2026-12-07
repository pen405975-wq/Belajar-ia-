import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  ExternalLink,
  FileText,
  Gamepad2,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { getSmkMajorById } from '../data/smkMajorsData';
import {
  CURRICULUM_GROUP_META,
  getPerdirjenCurriculumForMajor,
  PERDIRJEN_PDF_URL,
  type CurriculumChapter,
  type CurriculumGrade,
  type CurriculumGroup,
  type CurriculumSubject,
} from '../data/smkCurriculumData';
import { QUESTION_BANK } from '../data/pelajarData';
import { resolveMediaEmbed } from '../lib/mediaEmbed';
import type { PelajarProfileState, QuizQuestion, TargetCategory } from '../types/pelajar';

interface RuangguruCurriculumViewProps {
  profile: PelajarProfileState;
  onOpenMajorsOverlay: () => void;
  onCompleteChapter: (chapterId: string, chapterTitle: string, xpReward: number) => void;
  onAddTargetTask: (title: string, subject: string, category: TargetCategory, xp: number) => void;
  onOpenLinkedMaterial: (materialId: string) => void;
  onOpenSummarizerWithLink?: (url?: string) => void;
  onOpenLanguageGame: () => void;
}

export function RuangguruCurriculumView({
  profile,
  onOpenMajorsOverlay,
  onCompleteChapter,
  onAddTargetTask,
  onOpenLinkedMaterial,
  onOpenSummarizerWithLink,
  onOpenLanguageGame,
}: RuangguruCurriculumViewProps) {
  const activeMajor = useMemo(
    () => getSmkMajorById(profile.smkMajorId),
    [profile.smkMajorId]
  );

  const spec = useMemo(
    () => getPerdirjenCurriculumForMajor(activeMajor),
    [activeMajor]
  );

  const [gradeFilter, setGradeFilter] = useState<'ALL' | CurriculumGrade>('ALL');
  const [groupFilter, setGroupFilter] = useState<'ALL' | CurriculumGroup>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSubjectIds, setExpandedSubjectIds] = useState<string[]>([
    'mapel_bindo',
    'mapel_mtk',
    'mapel_bing',
  ]);
  const [activeChapterModal, setActiveChapterModal] = useState<{
    subject: CurriculumSubject;
    chapter: CurriculumChapter;
  } | null>(null);
  const [reflectionAnswer, setReflectionAnswer] = useState('');
  const [chapterVideoLink, setChapterVideoLink] = useState('');
  const [chapterQuizChoice, setChapterQuizChoice] = useState<number | null>(null);
  const [chapterQuizChecked, setChapterQuizChecked] = useState(false);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);

  const chapterEmbed = useMemo(() => resolveMediaEmbed(chapterVideoLink), [chapterVideoLink]);

  const chapterQuickQuestion: QuizQuestion | null = useMemo(() => {
    if (!activeChapterModal) return null;
    const subLower = activeChapterModal.subject.name.toLowerCase();
    const matched = QUESTION_BANK.find((q) => {
      const qSub = q.subject.toLowerCase();
      return subLower.includes(qSub) || qSub.includes(subLower.split(' ')[0]);
    });
    if (matched) return matched;
    return {
      id: `chap_q_${activeChapterModal.chapter.id}`,
      subject: activeChapterModal.subject.name,
      category: activeChapterModal.subject.targetCategory,
      difficulty: 'Dasar',
      prompt: `Apa fokus utama saat mempelajari bab "${activeChapterModal.chapter.title}" pada ${activeChapterModal.subject.name}?`,
      options: [
        activeChapterModal.chapter.coreConcept,
        'Menghafal daftar hadir tanpa memahami konsep materi',
        'Melewatkan keselamatan kerja dan prinsip dasar materi',
        'Menunda latihan soal hingga batas 5 jam habis',
      ],
      correctIndex: 0,
      explanation: `Fokus utama bab ini adalah memahami konsep inti (${activeChapterModal.chapter.coreConcept}) serta menerapkannya sesuai rangkuman praktis (${activeChapterModal.chapter.practicalSummary}).`,
    };
  }, [activeChapterModal]);

  const toggleExpandSubject = (id: string) => {
    setExpandedSubjectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return spec.subjects
      .map((sub) => {
        if (groupFilter !== 'ALL' && sub.group !== groupFilter) return null;

        const matchingChapters = sub.chapters.filter((ch) => {
          const matchesGrade = gradeFilter === 'ALL' || ch.grade === gradeFilter;
          const matchesSearch =
            !q ||
            sub.name.toLowerCase().includes(q) ||
            ch.title.toLowerCase().includes(q) ||
            ch.coreConcept.toLowerCase().includes(q);
          return matchesGrade && matchesSearch;
        });

        const subjectMatchesSearch =
          !q ||
          sub.name.toLowerCase().includes(q) ||
          (sub.note && sub.note.toLowerCase().includes(q));

        const chaptersToShow =
          matchingChapters.length > 0
            ? matchingChapters
            : gradeFilter === 'ALL' && subjectMatchesSearch
            ? sub.chapters
            : [];

        if (chaptersToShow.length === 0) return null;
        return { ...sub, chapters: chaptersToShow };
      })
      .filter((s): s is CurriculumSubject => s !== null);
  }, [spec.subjects, groupFilter, gradeFilter, searchQuery]);

  const totalChaptersCount = useMemo(
    () => spec.subjects.reduce((acc, s) => acc + s.chapters.length, 0),
    [spec.subjects]
  );

  const completedChaptersCount = useMemo(() => {
    const allIds = new Set<string>();
    for (const s of spec.subjects) {
      for (const ch of s.chapters) {
        if (profile.completedMaterialIds.includes(ch.id)) {
          allIds.add(ch.id);
        }
      }
    }
    return allIds.size;
  }, [spec.subjects, profile.completedMaterialIds]);

  const gradeOptions: Array<{ id: 'ALL' | CurriculumGrade; label: string }> = [
    { id: 'ALL', label: 'Semua Tingkat' },
    { id: 'X', label: 'Kelas X' },
    { id: 'XI', label: 'Kelas XI' },
    { id: 'XII', label: 'Kelas XII' },
    ...(spec.durationYears === 4 ? [{ id: 'XIII' as const, label: 'Kelas XIII (4 Thn)' }] : []),
  ];

  const groupOptions: Array<{ id: 'ALL' | CurriculumGroup; label: string }> = [
    { id: 'ALL', label: 'Semua Kelompok' },
    { id: 'A_NASIONAL', label: 'A. Muatan Nasional (Umum)' },
    { id: 'B_KEWILAYAHAN', label: 'B. Kewilayahan (Umum)' },
    { id: 'C1_BIDANG', label: 'C1. Dasar Bidang' },
    { id: 'C2_PROGRAM', label: 'C2. Dasar Program' },
    { id: 'C3_KOMPETENSI', label: 'C3. Kompetensi Keahlian' },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Official Perdirjen 07/2018 Summary Strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-blue-600">
              <span>Struktur Kurikulum Terpadu</span>
              <span aria-hidden="true">·</span>
              <span>Perdirjen Dikdasmen No. 07/D.D5/KK/2018</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {activeMajor
                ? `${activeMajor.name} (${activeMajor.code})`
                : 'Kurikulum Sekolah Umum & Kejuruan SMK'}
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
              Materi umum nasional (Agama, PPKn, Bahasa Indonesia, Matematika, Sejarah, Bahasa Inggris) tetap utuh berdampingan dengan pelajaran keahlian C1–C3 sesuai struktur resmi Kemdikbud.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenLanguageGame}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>Mainkan Game Bahasa</span>
            </button>
            <button
              type="button"
              onClick={onOpenMajorsOverlay}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5 text-blue-600" />
              <span>{activeMajor ? 'Ganti Jurusan (128)' : 'Pilih 128 Jurusan SMK'}</span>
            </button>
            <button
              type="button"
              onClick={() => setPdfModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5 text-blue-600" />
              <span>Dokumen Resmi Perdirjen PDF</span>
            </button>
          </div>
        </div>

        {/* Official JP Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
          <div className="space-y-0.5">
            <div className="text-[11px] font-medium text-slate-500">Program Pendidikan</div>
            <div className="font-mono-tabular text-sm font-bold text-slate-900">
              {spec.durationYears} Tahun ({spec.totalProgramJp.toLocaleString('id-ID')} JP)
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="text-[11px] font-medium text-slate-500">Beban Jam Mingguan</div>
            <div className="font-mono-tabular text-sm font-bold text-slate-900">
              X: {spec.weeklyTotals.X} · XI: {spec.weeklyTotals.XI} · XII: {spec.weeklyTotals.XII}
              {spec.weeklyTotals.XIII ? ` · XIII: ${spec.weeklyTotals.XIII}` : ''} JP
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="text-[11px] font-medium text-slate-500">Kelompok Mata Pelajaran</div>
            <div className="font-mono-tabular text-sm font-bold text-slate-900">
              {spec.subjects.length} Mapel (A, B, C1–C3)
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="text-[11px] font-medium text-slate-500">Progres Bab Kurikulum</div>
            <div className="font-mono-tabular text-sm font-bold text-blue-600">
              {completedChaptersCount} / {totalChaptersCount} Bab Selesai
            </div>
          </div>
        </div>
      </section>

      {/* Filter Toolbar: Search + Grade Tabs + Subject Group Tabs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari mata pelajaran atau bab (mis. Matematika, Bahasa Inggris, K3LH, PKK)..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
            {gradeOptions.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGradeFilter(g.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  gradeFilter === g.id
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {groupOptions.map((grp) => (
            <button
              key={grp.id}
              type="button"
              onClick={() => setGroupFilter(grp.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                groupFilter === grp.id
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {grp.label}
            </button>
          ))}
        </div>
      </section>

      {/* Ruangguru-Style Subject & Chapter Cards */}
      {filteredSubjects.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-800">
            Tidak ada bab atau mata pelajaran yang sesuai filter ini.
          </p>
          <button
            type="button"
            onClick={() => {
              setGradeFilter('ALL');
              setGroupFilter('ALL');
              setSearchQuery('');
            }}
            className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
          >
            Reset Filter Kurikulum
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSubjects.map((subject) => {
            const isExpanded =
              expandedSubjectIds.includes(subject.id) ||
              searchQuery.trim().length > 0 ||
              groupFilter !== 'ALL';
            const doneInSub = subject.chapters.filter((ch) =>
              profile.completedMaterialIds.includes(ch.id)
            ).length;
            const pct = Math.round((doneInSub / Math.max(1, subject.chapters.length)) * 100);
            const groupInfo = CURRICULUM_GROUP_META[subject.group];

            return (
              <div
                key={subject.id}
                className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleExpandSubject(subject.id)}
                  className="w-full px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span className="font-semibold text-blue-600">{groupInfo.label}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">Total {subject.totalJp} JP</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        X:{subject.jpPerGrade.X} / XI:{subject.jpPerGrade.XI} / XII:{subject.jpPerGrade.XII}
                        {subject.jpPerGrade.XIII !== undefined
                          ? ` / XIII:${subject.jpPerGrade.XIII}`
                          : ''}{' '}
                        JP/mgg
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {subject.name}
                    </h2>
                    {subject.note ? (
                      <p className="text-[11px] text-slate-500">{subject.note}</p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="w-32 space-y-1 text-right">
                      <div className="font-mono-tabular text-xs font-semibold text-slate-700">
                        {doneInSub}/{subject.chapters.length} Bab ({pct}%)
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-slate-400 shrink-0" />
                    )}
                  </div>
                </button>

                {isExpanded ? (
                  <div className="border-t border-slate-100 divide-y divide-slate-100">
                    {subject.chapters.map((chapter, idx) => {
                      const done = profile.completedMaterialIds.includes(chapter.id);
                      return (
                        <div
                          key={chapter.id}
                          className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/60"
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <span
                              className={`h-7 w-7 rounded-lg flex items-center justify-center font-mono-tabular text-xs font-bold shrink-0 ${
                                done
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                              }`}
                            >
                              {done ? '✓' : idx + 1}
                            </span>
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 font-mono-tabular">
                                <span className="font-semibold text-slate-700">
                                  Kelas {chapter.grade}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{chapter.durationMin} menit</span>
                                <span aria-hidden="true">·</span>
                                <span className="text-blue-600 font-semibold">
                                  +{chapter.xpReward} XP
                                </span>
                                {done ? (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-emerald-700 font-semibold">Selesai</span>
                                  </>
                                ) : null}
                              </div>
                              <h3 className="text-sm font-bold text-slate-900 leading-snug">
                                {chapter.title}
                              </h3>
                              <p className="text-xs text-slate-600 line-clamp-2">
                                {chapter.coreConcept}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {chapter.isLanguageGameLinked ? (
                              <button
                                type="button"
                                onClick={onOpenLanguageGame}
                                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer whitespace-nowrap"
                              >
                                <Gamepad2 className="h-3.5 w-3.5" />
                                <span>Game Bahasa</span>
                              </button>
                            ) : null}

                            <button
                              type="button"
                              onClick={() =>
                                onAddTargetTask(
                                  `Pelajari ${chapter.title}`,
                                  subject.name,
                                  subject.targetCategory,
                                  chapter.xpReward
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                            >
                              <Clock className="h-3.5 w-3.5 text-amber-600" />
                              <span>+ Timer 5 Jam</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setReflectionAnswer('');
                                setChapterVideoLink('');
                                setChapterQuizChoice(null);
                                setChapterQuizChecked(false);
                                setActiveChapterModal({ subject, chapter });
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                            >
                              <BookOpen className="h-3.5 w-3.5" />
                              <span>{done ? 'Review Bab' : 'Belajar Bab'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {/* Ruangguru-Style Interactive Bab / Chapter Lesson Modal */}
      {activeChapterModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-4">
              <div>
                <p className="text-xs font-semibold text-blue-600">
                  {activeChapterModal.subject.name} · Kelas {activeChapterModal.chapter.grade} ·{' '}
                  {activeChapterModal.chapter.durationMin} menit
                </p>
                <h2 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-slate-900">
                  {activeChapterModal.chapter.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveChapterModal(null)}
                aria-label="Tutup Bab"
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700">
                  <Layers className="h-4 w-4" />
                  <span>1. Konsep Inti Materi</span>
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {activeChapterModal.chapter.coreConcept}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  <Sparkles className="h-4 w-4" />
                  <span>2. Rangkuman Praktis & Penerapan</span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {activeChapterModal.chapter.practicalSummary}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">
                    3. Link Video Belajar &amp; Rangkum Cepat
                  </span>
                  {onOpenSummarizerWithLink ? (
                    <button
                      type="button"
                      onClick={() => {
                        const urlToPass = chapterVideoLink.trim();
                        setActiveChapterModal(null);
                        onOpenSummarizerWithLink(urlToPass);
                      }}
                      className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      Rangkum di Studio Multi-Format →
                    </button>
                  ) : null}
                </div>
                <input
                  type="url"
                  value={chapterVideoLink}
                  onChange={(e) => setChapterVideoLink(e.target.value)}
                  placeholder="Tempel link video YouTube / Google Drive untuk ditonton & dirangkum..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
                {chapterEmbed.embedUrl ? (
                  <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-950">
                    {chapterEmbed.kind === 'direct_video' ? (
                      <video src={chapterEmbed.embedUrl} controls className="w-full max-h-56" />
                    ) : (
                      <div className="aspect-video w-full">
                        <iframe
                          title={activeChapterModal.chapter.title}
                          src={chapterEmbed.embedUrl}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              {chapterQuickQuestion ? (
                <div className="border-t border-slate-100 pt-4 space-y-2.5">
                  <div className="text-xs font-bold text-slate-900">
                    4. Cek Pemahaman Cepat (Ada Pembahasan Jika Salah)
                  </div>
                  <p className="text-xs font-medium text-slate-800">
                    {chapterQuickQuestion.prompt}
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {chapterQuickQuestion.options.map((opt, idx) => {
                      const selected = chapterQuizChoice === idx;
                      const showCorrect = chapterQuizChecked && idx === chapterQuickQuestion.correctIndex;
                      const showWrong =
                        chapterQuizChecked && selected && idx !== chapterQuickQuestion.correctIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setChapterQuizChoice(idx);
                            setChapterQuizChecked(true);
                          }}
                          className={`text-left rounded-xl border px-3.5 py-2 text-xs font-medium cursor-pointer ${
                            showCorrect
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold'
                              : showWrong
                              ? 'border-rose-500 bg-rose-50 text-rose-900 font-semibold'
                              : selected
                              ? 'border-blue-600 bg-blue-50 text-blue-900'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="font-mono-tabular font-bold mr-1.5">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {chapterQuizChecked && chapterQuizChoice !== null ? (
                    <div
                      className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                        chapterQuizChoice === chapterQuickQuestion.correctIndex
                          ? 'border-emerald-200 bg-emerald-50/70 text-slate-800'
                          : 'border-rose-200 bg-rose-50/70 text-slate-800'
                      }`}
                    >
                      <div
                        className={`font-bold mb-0.5 ${
                          chapterQuizChoice === chapterQuickQuestion.correctIndex
                            ? 'text-emerald-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {chapterQuizChoice === chapterQuickQuestion.correctIndex
                          ? 'Tepat Sekali — Pembahasan'
                          : `Kurang Tepat — Pembahasan (Kunci: ${String.fromCharCode(
                              65 + chapterQuickQuestion.correctIndex
                            )})`}
                      </div>
                      <p>{chapterQuickQuestion.explanation}</p>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="border-t border-slate-100 pt-4 space-y-2">
                <div className="text-xs font-bold text-slate-900">
                  5. Catatan Refleksi Belajar
                </div>
                <p className="text-xs text-slate-600">
                  {activeChapterModal.chapter.reflectionPrompt}
                </p>
                <textarea
                  rows={2}
                  value={reflectionAnswer}
                  onChange={(e) => setReflectionAnswer(e.target.value)}
                  placeholder="Tulis catatan atau jawaban singkatmu di sini sebelum klaim XP..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  {activeChapterModal.chapter.linkedMaterialId ? (
                    <button
                      type="button"
                      onClick={() => {
                        const matId = activeChapterModal.chapter.linkedMaterialId!;
                        setActiveChapterModal(null);
                        onOpenLinkedMaterial(matId);
                      }}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Buka Video &amp; BSE Terkait
                    </button>
                  ) : null}
                  {activeChapterModal.chapter.isLanguageGameLinked ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveChapterModal(null);
                        onOpenLanguageGame();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                    >
                      <Gamepad2 className="h-3.5 w-3.5" />
                      <span>Latihan di Game Bahasa</span>
                    </button>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onCompleteChapter(
                      activeChapterModal.chapter.id,
                      activeChapterModal.chapter.title,
                      activeChapterModal.chapter.xpReward
                    );
                    setActiveChapterModal(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {profile.completedMaterialIds.includes(activeChapterModal.chapter.id)
                      ? 'Selesai Dipelajari'
                      : `Tandai Bab Selesai (+${activeChapterModal.chapter.xpReward} XP)`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Embedded Official Perdirjen 07/2018 PDF Viewer Modal (No window.open) */}
      {pdfModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4">
          <div className="w-full max-w-5xl h-[86vh] rounded-2xl border border-slate-200 bg-white shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Dokumen Resmi Kemdikbud — Perdirjen Dikdasmen No. 07/D.D5/KK/2018
                </h2>
                <p className="text-[11px] text-slate-500">
                  Struktur Kurikulum SMK/MAK (3 Tahun &amp; 4 Tahun) — 307 Halaman
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={PERDIRJEN_PDF_URL}
                  download="STRUKTUR_Perdirjen_07_2018.pdf"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-blue-600" />
                  <span>Unduh PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPdfModalOpen(false)}
                  aria-label="Tutup PDF"
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100">
              <iframe
                title="Struktur Kurikulum SMK Perdirjen 07/2018"
                src={PERDIRJEN_PDF_URL}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
