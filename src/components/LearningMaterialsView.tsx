import {
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  HardDriveDownload,
  HelpCircle,
  Layers,
  Link2,
  PlayCircle,
  RotateCcw,
  Search,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { QUESTION_BANK, TARGET_CATEGORY_META } from '../data/pelajarData';
import { resolveMediaEmbed } from '../lib/mediaEmbed';
import type {
  LearningMaterial,
  MaterialType,
  PelajarProfileState,
  QuizQuestion,
  TargetCategory,
} from '../types/pelajar';
import { RuangguruCurriculumView } from './RuangguruCurriculumView';
import { SmartMediaSummarizer } from './SmartMediaSummarizer';

interface LearningMaterialsViewProps {
  profile: PelajarProfileState;
  materials: LearningMaterial[];
  completedMaterialIds: string[];
  initialSelectedMaterialId?: string | null;
  onCompleteMaterial: (material: LearningMaterial) => void;
  onCompleteChapter: (chapterId: string, chapterTitle: string, xpReward: number) => void;
  onAddTargetTask: (title: string, subject: string, category: TargetCategory, xp: number) => void;
  onSaveCustomMaterial?: (material: LearningMaterial) => void;
  onAwardStudyXp?: (xp: number, label: string) => void;
  onOpenMajorsOverlay: () => void;
  onOpenLanguageGame: () => void;
}

export function LearningMaterialsView({
  profile,
  materials,
  completedMaterialIds,
  initialSelectedMaterialId,
  onCompleteMaterial,
  onCompleteChapter,
  onAddTargetTask,
  onSaveCustomMaterial,
  onAwardStudyXp,
  onOpenMajorsOverlay,
  onOpenLanguageGame,
}: LearningMaterialsViewProps) {
  const [viewMode, setViewMode] = useState<'curriculum' | 'library' | 'summarizer'>(
    initialSelectedMaterialId ? 'library' : 'curriculum'
  );
  const [summarizerPresetUrl, setSummarizerPresetUrl] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TargetCategory>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | MaterialType>('all');
  const [openedMaterial, setOpenedMaterial] = useState<LearningMaterial | null>(null);
  const [readerTab, setReaderTab] = useState<'video' | 'bse' | 'ai' | 'practice'>('video');

  // Dynamic AI Summary & Video Link inside modal
  const [customTopic, setCustomTopic] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiOutput, setAiOutput] = useState<{
    summary: string;
    keyPoints: string[];
    questions?: QuizQuestion[];
  } | null>(null);
  const [modalVideoLinkInput, setModalVideoLinkInput] = useState('');

  // Modal Practice Quiz state (shows Pembahasan on wrong answer)
  const [modalAnswers, setModalAnswers] = useState<Record<string, number>>({});
  const [modalQuizChecked, setModalQuizChecked] = useState(false);

  // Real Mode Offline Cache (persisted in localStorage)
  const [offlineModeActive, setOfflineModeActive] = useState<boolean>(() => {
    try {
      return localStorage.getItem('pelajar_ai_offline_mode_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [offlineMaterialsMap, setOfflineMaterialsMap] = useState<Record<string, LearningMaterial>>(() => {
    try {
      const raw = localStorage.getItem('pelajar_ai_offline_materials_v1');
      return raw ? (JSON.parse(raw) as Record<string, LearningMaterial>) : {};
    } catch {
      return {};
    }
  });

  const toggleOfflineMode = () => {
    setOfflineModeActive((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('pelajar_ai_offline_mode_v1', String(next));
      } catch {
        // ignore quota
      }
      return next;
    });
  };

  const toggleSaveOfflineMaterial = (mat: LearningMaterial) => {
    setOfflineMaterialsMap((prev) => {
      const next = { ...prev };
      if (next[mat.id]) {
        delete next[mat.id];
      } else {
        next[mat.id] = mat;
      }
      try {
        localStorage.setItem('pelajar_ai_offline_materials_v1', JSON.stringify(next));
      } catch {
        // ignore quota
      }
      return next;
    });
  };

  useEffect(() => {
    if (initialSelectedMaterialId) {
      const found = materials.find((m) => m.id === initialSelectedMaterialId);
      if (found) {
        setViewMode('library');
        setOpenedMaterial(found);
        setModalVideoLinkInput(found.videoUrl || '');
        setModalAnswers({});
        setModalQuizChecked(false);
        setReaderTab(found.type === 'bse' ? 'bse' : found.type === 'ai_summary' ? 'ai' : 'video');
      }
    }
  }, [initialSelectedMaterialId, materials]);

  const offlineSavedIds = Object.keys(offlineMaterialsMap);
  const completedLibraryCount = materials.filter((m) =>
    completedMaterialIds.includes(m.id)
  ).length;

  const sourceListForLibrary = useMemo(() => {
    if (!offlineModeActive) return materials;
    return offlineSavedIds.map((id) => offlineMaterialsMap[id]).filter(Boolean);
  }, [offlineModeActive, materials, offlineSavedIds, offlineMaterialsMap]);

  const filtered = sourceListForLibrary.filter((m) => {
    const matchSearch =
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.subject.toLowerCase().includes(search.toLowerCase()) ||
      m.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'all' || m.category === categoryFilter;
    const matchType = typeFilter === 'all' || m.type === typeFilter;
    return matchSearch && matchCat && matchType;
  });

  const modalEmbed = useMemo(() => {
    const activeUrl = modalVideoLinkInput.trim() || openedMaterial?.videoUrl || '';
    return resolveMediaEmbed(activeUrl);
  }, [modalVideoLinkInput, openedMaterial]);

  const modalQuestions: QuizQuestion[] = useMemo(() => {
    if (aiOutput?.questions && aiOutput.questions.length > 0) {
      return aiOutput.questions;
    }
    if (openedMaterial?.practiceQuestions && openedMaterial.practiceQuestions.length > 0) {
      return openedMaterial.practiceQuestions;
    }
    if (!openedMaterial) return [];
    const matched = QUESTION_BANK.filter(
      (q) => q.subject.toLowerCase() === openedMaterial.subject.toLowerCase()
    );
    return (matched.length > 0 ? matched : QUESTION_BANK).slice(0, 2);
  }, [aiOutput, openedMaterial]);

  const handleOpenMaterialCard = (mat: LearningMaterial) => {
    setOpenedMaterial(mat);
    setAiOutput(null);
    setModalVideoLinkInput(mat.videoUrl || '');
    setModalAnswers({});
    setModalQuizChecked(false);
    setReaderTab(mat.type === 'bse' ? 'bse' : mat.type === 'ai_summary' ? 'ai' : 'video');
  };

  const handleGenerateAiSummary = async (title: string, subject: string, content: string) => {
    setAiGenerating(true);
    setAiOutput(null);
    try {
      const resp = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, subject, content }),
      });
      const data = await resp.json();
      if (resp.ok && data.summary) {
        setAiOutput({
          summary: data.summary,
          keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints : [],
        });
      }
    } catch {
      setAiOutput({
        summary: `Ringkasan cepat untuk ${title}: fokus pada definisi utama, contoh soal penerapan sekolah, dan latihan mandiri 5 jam.`,
        keyPoints: ['Catat konsep kunci', 'Uji dengan 3 soal latihan', 'Review di Rapor Digital'],
      });
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSummarizeModalVideoLink = async () => {
    if (!openedMaterial) return;
    const targetUrl = modalVideoLinkInput.trim() || openedMaterial.videoUrl || '';
    if (!targetUrl) return;

    setAiGenerating(true);
    try {
      const resp = await fetch('/api/ai/summarize-study-source', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceType: /drive\.google\.com|docs\.google\.com/i.test(targetUrl)
            ? 'google_drive'
            : 'video_link',
          title: openedMaterial.title,
          subject: openedMaterial.subject,
          url: targetUrl,
          notes: openedMaterial.description,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.easySummary) {
        const mappedQuestions: QuizQuestion[] = Array.isArray(data.questions)
          ? data.questions.map(
              (q: {
                id?: string;
                prompt: string;
                options: string[];
                correctIndex: number;
                explanation: string;
              }, idx: number) => ({
                id: q.id || `modal_ai_q_${idx}`,
                subject: openedMaterial.subject,
                category: openedMaterial.category,
                difficulty: 'Menengah',
                prompt: q.prompt,
                options: q.options,
                correctIndex: q.correctIndex,
                explanation: q.explanation,
              })
            )
          : [];
        setAiOutput({
          summary: data.easySummary,
          keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints : [],
          questions: mappedQuestions,
        });
        setModalAnswers({});
        setModalQuizChecked(false);
        setReaderTab('ai');
      }
    } finally {
      setAiGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher: Ruangguru Perdirjen Structure vs Video/BSE/AI Library vs Multi-Format Summarizer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setViewMode('curriculum')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'curriculum'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Struktur Kurikulum (Ruangguru)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('library')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'library'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Perpustakaan Video, BSE &amp; AI</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('summarizer')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'summarizer'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Rangkum Link Video &amp; File (PDF/Word/PPT/M4/Drive)</span>
          </button>
        </div>

        <span className="font-mono-tabular text-xs font-semibold text-blue-600">
          {completedLibraryCount}/{materials.length} Modul Umum · {completedMaterialIds.length} Total Selesai
        </span>
      </div>

      {viewMode === 'curriculum' ? (
        <RuangguruCurriculumView
          profile={profile}
          onOpenMajorsOverlay={onOpenMajorsOverlay}
          onCompleteChapter={onCompleteChapter}
          onAddTargetTask={onAddTargetTask}
          onOpenLinkedMaterial={(matId) => {
            const found = materials.find((m) => m.id === matId);
            setViewMode('library');
            if (found) {
              handleOpenMaterialCard(found);
            }
          }}
          onOpenSummarizerWithLink={(url) => {
            setSummarizerPresetUrl(url || '');
            setViewMode('summarizer');
          }}
          onOpenLanguageGame={onOpenLanguageGame}
        />
      ) : viewMode === 'summarizer' ? (
        <SmartMediaSummarizer
          key={summarizerPresetUrl || 'default'}
          voiceEnabled={profile.voiceEnabled}
          initialVideoUrl={summarizerPresetUrl}
          onAwardXp={onAwardStudyXp}
          onSaveAsMaterial={onSaveCustomMaterial}
          onAddTargetTask={onAddTargetTask}
        />
      ) : (
        <>
          {/* Header & Search/Filters */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-slate-900">
                  Learning Materials Sekolah
                </h1>
                <p className="text-xs text-slate-500">
                  Video versi link, Buku Sekolah Elektronik (BSE), dan ringkasan mudah belajar + pembahasan soal
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleOfflineMode}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                    offlineModeActive
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <WifiOff className="h-3.5 w-3.5" />
                  <span>
                    {offlineModeActive
                      ? `Mode Offline Aktif (${offlineSavedIds.length})`
                      : `Mode Offline (${offlineSavedIds.length} Tersimpan)`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('summarizer')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Rangkum Link Video / PDF / Word / PPT / M4 / Drive</span>
                </button>
                <div className="font-mono-tabular text-xs font-semibold text-blue-600">
                  {completedLibraryCount} / {materials.length} Materi Selesai
                </div>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari mata pelajaran atau topik (mis. Matematika, Fisika, BSE, AI)..."
                  className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
                {[
                  { id: 'all' as const, label: 'Semua Format' },
                  { id: 'video' as const, label: 'Link Video' },
                  { id: 'bse' as const, label: 'Buku BSE' },
                  { id: 'ai_summary' as const, label: 'Ringkasan AI' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTypeFilter(t.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      typeFilter === t.id
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  categoryFilter === 'all'
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                Semua Kategori
              </button>
              {(Object.keys(TARGET_CATEGORY_META) as TargetCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    categoryFilter === cat
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {TARGET_CATEGORY_META[cat].shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Custom AI Summary Tool */}
          <div className="rounded-2xl border border-blue-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <span>Buat Ringkasan AI Instan untuk Topik Pelajaran Apa Saja</span>
              </div>
              <button
                type="button"
                onClick={() => setViewMode('summarizer')}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Punya Link Video / PDF / Word / PPT / M4 / Google Drive? Buka Studio Lengkap →
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Ketik topik pelajaran sekolah (mis. Stoikiometri Kimia Kelas X, Proklamasi 1945)..."
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
              />
              <button
                type="button"
                disabled={aiGenerating || !customTopic.trim()}
                onClick={() =>
                  handleGenerateAiSummary(customTopic.trim(), 'Kurikulum Sekolah', customTopic.trim())
                }
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {aiGenerating ? 'Merangkum...' : 'Generate Ringkasan AI'}
              </button>
            </div>
            {aiOutput && !openedMaterial ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs text-slate-700">
                <p className="font-semibold text-slate-900">{aiOutput.summary}</p>
                {aiOutput.keyPoints.length > 0 ? (
                  <ul className="list-disc pl-5 space-y-1">
                    {aiOutput.keyPoints.map((kp, i) => (
                      <li key={i}>{kp}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Material Grid */}
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800">
                {offlineModeActive
                  ? 'Belum ada materi yang diunduh untuk Mode Offline.'
                  : 'Tidak ada materi yang cocok dengan pencarianmu.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (offlineModeActive) {
                    toggleOfflineMode();
                  } else {
                    setSearch('');
                    setCategoryFilter('all');
                    setTypeFilter('all');
                  }
                }}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                {offlineModeActive ? 'Tampilkan Semua Materi Online' : 'Reset Filter Materi'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((mat) => {
                const done = completedMaterialIds.includes(mat.id);
                return (
                  <div
                    key={mat.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold text-blue-600">
                          {mat.subject} · {mat.gradeLevel}
                        </span>
                        <span className="font-mono-tabular font-semibold text-slate-700">
                          +{mat.xpReward} XP
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                        {mat.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{mat.description}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          {mat.type === 'video' ? (
                            <PlayCircle className="h-3.5 w-3.5 text-blue-600" />
                          ) : mat.type === 'bse' ? (
                            <BookOpen className="h-3.5 w-3.5 text-blue-600" />
                          ) : (
                            <FileText className="h-3.5 w-3.5 text-blue-600" />
                          )}
                          {mat.durationLabel}
                        </span>
                        {done ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Selesai
                          </span>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenMaterialCard(mat)}
                          className="flex-1 rounded-xl bg-blue-600 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
                        >
                          Buka Materi ({mat.videoUrl ? 'Link Video + Soal' : mat.type === 'bse' ? 'BSE + Soal' : 'AI Summary'})
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaveOfflineMaterial(mat)}
                          title={
                            offlineMaterialsMap[mat.id]
                              ? 'Hapus dari penyimpanan offline'
                              : 'Simpan materi untuk dibaca offline'
                          }
                          className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                            offlineMaterialsMap[mat.id]
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {offlineMaterialsMap[mat.id] ? (
                            <>
                              <HardDriveDownload className="h-3.5 w-3.5" />
                              <span>Offline</span>
                            </>
                          ) : (
                            <>
                              <Download className="h-3.5 w-3.5" />
                              <span>Unduh</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Interactive Material Reader Modal with Video Link Embed + AI Summary + Wrong-Answer Pembahasan */}
      {openedMaterial ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-4">
              <div>
                <p className="text-xs font-semibold text-blue-600">
                  {openedMaterial.subject} · {openedMaterial.gradeLevel}
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900">
                  {openedMaterial.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpenedMaterial(null)}
                aria-label="Tutup Materi"
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto">
              {/* 4 Tabs inside material reader */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setReaderTab('video')}
                  className={`rounded-lg py-2 text-xs font-semibold cursor-pointer ${
                    readerTab === 'video' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Link Video
                </button>
                <button
                  type="button"
                  onClick={() => setReaderTab('bse')}
                  className={`rounded-lg py-2 text-xs font-semibold cursor-pointer ${
                    readerTab === 'bse' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Buku Digital (BSE)
                </button>
                <button
                  type="button"
                  onClick={() => setReaderTab('ai')}
                  className={`rounded-lg py-2 text-xs font-semibold cursor-pointer ${
                    readerTab === 'ai' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Ringkasan Mudah
                </button>
                <button
                  type="button"
                  onClick={() => setReaderTab('practice')}
                  className={`inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold cursor-pointer ${
                    readerTab === 'practice'
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Latihan &amp; Pembahasan</span>
                </button>
              </div>

              {readerTab === 'video' ? (
                <div className="space-y-4">
                  {/* Link Video Input & Instant Summarize Action */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-slate-800">
                        Tautan Video Pembelajaran (YouTube / Google Drive / MP4)
                      </span>
                      {modalEmbed.openUrl ? (
                        <a
                          href={modalEmbed.openUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                        >
                          <span>Buka Link Video</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : null}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="url"
                        value={modalVideoLinkInput}
                        onChange={(e) => setModalVideoLinkInput(e.target.value)}
                        placeholder="Tempel link video YouTube atau Google Drive untuk dirangkum..."
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={aiGenerating || !(modalVideoLinkInput.trim() || openedMaterial.videoUrl)}
                        onClick={handleSummarizeModalVideoLink}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{aiGenerating ? 'Merangkum Link...' : 'Rangkum Link Video Ini'}</span>
                      </button>
                    </div>
                  </div>

                  {modalEmbed.embedUrl ? (
                    <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-950">
                      {modalEmbed.kind === 'direct_video' ? (
                        <video src={modalEmbed.embedUrl} controls className="w-full max-h-72" />
                      ) : (
                        <div className="aspect-video w-full">
                          <iframe
                            title={openedMaterial.title}
                            src={modalEmbed.embedUrl}
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-slate-900 text-white p-5 space-y-2">
                      <div className="flex items-center justify-between text-xs text-blue-300">
                        <span>Ringkasan Materi Video</span>
                        <span className="font-mono-tabular">{openedMaterial.durationLabel}</span>
                      </div>
                      <h3 className="font-display text-base font-bold">{openedMaterial.title}</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {openedMaterial.description}
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-900">Poin Penting Video:</h4>
                    <ul className="space-y-2">
                      {openedMaterial.videoKeyPoints.map((pt, i) => (
                        <li
                          key={i}
                          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700"
                        >
                          {i + 1}. {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}

              {readerTab === 'bse' ? (
                <div className="space-y-3">
                  {openedMaterial.bseChapters.map((ch, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5"
                    >
                      <h4 className="text-sm font-bold text-slate-900">{ch.title}</h4>
                      <p className="text-xs leading-relaxed text-slate-700">{ch.content}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              {readerTab === 'ai' ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
                      <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                      <span>Ringkasan Mudah Belajar — Adapto AI</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-800">
                      {aiOutput ? aiOutput.summary : openedMaterial.aiSummary}
                    </p>
                    {aiOutput?.keyPoints?.length ? (
                      <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1 pt-1">
                        {aiOutput.keyPoints.map((kp, i) => (
                          <li key={i}>{kp}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>

                  {openedMaterial.flashConcepts && openedMaterial.flashConcepts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {openedMaterial.flashConcepts.map((fc, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1"
                        >
                          <div className="text-xs font-bold text-blue-700">{fc.term}</div>
                          <p className="text-xs text-slate-600">{fc.definition}</p>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  <button
                    type="button"
                    disabled={aiGenerating}
                    onClick={() =>
                      handleGenerateAiSummary(
                        openedMaterial.title,
                        openedMaterial.subject,
                        openedMaterial.description
                      )
                    }
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {aiGenerating ? 'Memperbarui Ringkasan AI...' : 'Perbarui Ringkasan dengan Gemini AI'}
                  </button>
                </div>
              ) : null}

              {readerTab === 'practice' ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
                    <span className="font-semibold text-slate-800">
                      Jawab pertanyaan berikut. Jika salah menjawab, Pembahasan Jawaban otomatis muncul.
                    </span>
                    {modalQuizChecked ? (
                      <button
                        type="button"
                        onClick={() => {
                          setModalAnswers({});
                          setModalQuizChecked(false);
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Coba Ulang</span>
                      </button>
                    ) : null}
                  </div>

                  {modalQuestions.map((q, qIdx) => {
                    const chosen = modalAnswers[q.id];
                    const isWrong =
                      modalQuizChecked && typeof chosen === 'number' && chosen !== q.correctIndex;
                    const isCorrect = modalQuizChecked && chosen === q.correctIndex;

                    return (
                      <div
                        key={q.id}
                        className={`rounded-xl border p-4 space-y-3 ${
                          isWrong
                            ? 'border-rose-300 bg-rose-50/40'
                            : isCorrect
                            ? 'border-emerald-300 bg-emerald-50/40'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-900">
                          <span className="font-mono-tabular text-blue-700 mr-1.5">
                            {qIdx + 1}.
                          </span>
                          {q.prompt}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => {
                            const selected = chosen === oIdx;
                            const showKey = modalQuizChecked && oIdx === q.correctIndex;
                            const showWrong =
                              modalQuizChecked && selected && oIdx !== q.correctIndex;

                            return (
                              <button
                                key={oIdx}
                                type="button"
                                disabled={modalQuizChecked}
                                onClick={() =>
                                  setModalAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                }
                                className={`text-left rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer disabled:cursor-default ${
                                  showKey
                                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold'
                                    : showWrong
                                    ? 'border-rose-500 bg-rose-50 text-rose-900 font-semibold'
                                    : selected
                                    ? 'border-blue-600 bg-blue-50 text-blue-900 font-semibold'
                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <span className="font-mono-tabular font-bold mr-1.5">
                                  {String.fromCharCode(65 + oIdx)}.
                                </span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {modalQuizChecked ? (
                          <div
                            className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                              isWrong
                                ? 'border-rose-200 bg-white text-slate-800'
                                : 'border-emerald-200 bg-white text-slate-800'
                            }`}
                          >
                            <div
                              className={`font-bold mb-0.5 ${
                                isWrong ? 'text-rose-700' : 'text-emerald-700'
                              }`}
                            >
                              {isWrong
                                ? `Kurang Tepat — Pembahasan (Kunci: ${String.fromCharCode(
                                    65 + q.correctIndex
                                  )})`
                                : 'Benar — Pembahasan'}
                            </div>
                            <p>{q.explanation}</p>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}

                  {!modalQuizChecked ? (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={!modalQuestions.every((q) => typeof modalAnswers[q.id] === 'number')}
                        onClick={() => setModalQuizChecked(true)}
                        className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                      >
                        Periksa Jawaban &amp; Lihat Pembahasan
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                <span className="text-xs text-slate-500">
                  {completedMaterialIds.includes(openedMaterial.id)
                    ? 'Materi ini sudah selesai dipelajari.'
                    : `Selesaikan untuk klaim +${openedMaterial.xpReward} XP`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onCompleteMaterial(openedMaterial);
                    setOpenedMaterial(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {completedMaterialIds.includes(openedMaterial.id)
                      ? 'Tutup Materi'
                      : `Tandai Selesai (+${openedMaterial.xpReward} XP)`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
