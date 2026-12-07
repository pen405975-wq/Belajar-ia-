import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileAudio,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HelpCircle,
  Link2,
  Loader2,
  PlayCircle,
  Presentation,
  RotateCcw,
  Save,
  Sparkles,
  Upload,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { resolveMediaEmbed } from '../lib/mediaEmbed';
import { pelajarVoice } from '../lib/voice';
import type {
  LearningMaterial,
  QuizQuestion,
  TargetCategory,
} from '../types/pelajar';

export type SummarizerSourceMode =
  | 'video_link'
  | 'google_drive'
  | 'pdf'
  | 'word'
  | 'powerpoint'
  | 'm4_media';

interface VideoScene {
  timestamp: string;
  heading: string;
  content: string;
}

interface FlashConcept {
  term: string;
  definition: string;
}

interface SummarizedQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface StudySummaryResponse {
  title: string;
  sourceKindLabel: string;
  warningNote?: string;
  easySummary: string;
  keyPoints: string[];
  flashConcepts: FlashConcept[];
  videoScenes: VideoScene[];
  questions: SummarizedQuestion[];
}

interface SmartMediaSummarizerProps {
  voiceEnabled?: boolean;
  initialVideoUrl?: string;
  onAwardXp?: (xp: number, label: string) => void;
  onSaveAsMaterial?: (material: LearningMaterial) => void;
  onAddTargetTask?: (title: string, subject: string, category: TargetCategory, xp: number) => void;
}

const SOURCE_MODES: Array<{
  id: SummarizerSourceMode;
  label: string;
  hint: string;
  accept?: string;
  icon: typeof Link2;
}> = [
  {
    id: 'video_link',
    label: 'Link Video',
    hint: 'Tempel link YouTube, MP4, atau video pembelajaran online',
    icon: Link2,
  },
  {
    id: 'google_drive',
    label: 'Google Drive',
    hint: 'Tempel tautan Google Drive, Google Docs, atau Google Slides',
    icon: FolderOpen,
  },
  {
    id: 'pdf',
    label: 'File PDF',
    hint: 'Unggah dokumen modul, buku digital, atau LKS (.pdf)',
    accept: '.pdf,application/pdf',
    icon: FileText,
  },
  {
    id: 'word',
    label: 'File Word',
    hint: 'Unggah catatan, makalah, atau tugas (.docx / .doc)',
    accept: '.docx,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword',
    icon: FileSpreadsheet,
  },
  {
    id: 'powerpoint',
    label: 'PowerPoint',
    hint: 'Unggah slide presentasi kelas (.pptx / .ppt)',
    accept: '.pptx,.ppt,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint',
    icon: Presentation,
  },
  {
    id: 'm4_media',
    label: 'M4 (MP4 / M4A)',
    hint: 'Unggah rekaman video (.mp4 / .m4v) atau audio pelajaran (.m4a)',
    accept: '.mp4,.m4a,.m4v,video/mp4,audio/mp4',
    icon: FileAudio,
  },
];

const CURATED_VIDEO_EXAMPLES = [
  {
    label: 'Matematika: Fungsi Kuadrat',
    subject: 'Matematika',
    url: 'https://www.youtube.com/watch?v=xJ3sV3m3i2E',
  },
  {
    label: 'Fisika: Hukum Newton',
    subject: 'Fisika',
    url: 'https://www.youtube.com/watch?v=kKKM8Y-u7ds',
  },
  {
    label: 'Informatika: Algoritma & Logika',
    subject: 'Informatika',
    url: 'https://www.youtube.com/watch?v=k0XGucbo6fI',
  },
];

const MAX_FILE_BYTES = 14 * 1024 * 1024; // 14 MB safe JSON base64 limit

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = res.indexOf(',');
      resolve(commaIdx >= 0 ? res.slice(commaIdx + 1) : res);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file dari perangkat.'));
    reader.readAsDataURL(file);
  });
}

function normalizeUploadMime(file: File): string {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.m4a')) return 'audio/mp4';
  if (lower.endsWith('.mp4') || lower.endsWith('.m4v')) return 'video/mp4';
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.docx')) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  if (lower.endsWith('.pptx')) {
    return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  }
  return file.type || 'application/octet-stream';
}

export function SmartMediaSummarizer({
  voiceEnabled = true,
  initialVideoUrl = '',
  onAwardXp,
  onSaveAsMaterial,
  onAddTargetTask,
}: SmartMediaSummarizerProps) {
  const [sourceMode, setSourceMode] = useState<SummarizerSourceMode>('video_link');
  const [urlInput, setUrlInput] = useState(initialVideoUrl);
  const [titleInput, setTitleInput] = useState('');
  const [subjectInput, setSubjectInput] = useState('Umum Sekolah');
  const [notesInput, setNotesInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<StudySummaryResponse | null>(null);
  const [resultTab, setResultTab] = useState<'preview' | 'summary' | 'quiz'>('summary');

  // Interactive Quiz State (shows detailed explanation when wrong)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState(false);
  const [xpClaimedForResult, setXpClaimedForResult] = useState(false);
  const [savedToLibrary, setSavedToLibrary] = useState(false);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const activeSourceMeta = SOURCE_MODES.find((m) => m.id === sourceMode) || SOURCE_MODES[0];

  const embedInfo = useMemo(() => {
    if (sourceMode === 'video_link' || sourceMode === 'google_drive') {
      return resolveMediaEmbed(urlInput);
    }
    return resolveMediaEmbed('');
  }, [sourceMode, urlInput]);

  const handleModeSwitch = (next: SummarizerSourceMode) => {
    setSourceMode(next);
    setErrorMsg(null);
    if (next === 'video_link' || next === 'google_drive') {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
        setLocalPreviewUrl(null);
      }
      setSelectedFile(null);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setErrorMsg(null);
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg(
        `Ukuran file ${(file.size / (1024 * 1024)).toFixed(1)} MB melebihi batas 14 MB. Kompres file atau gunakan link Google Drive.`
      );
      return;
    }

    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    const nextObjectUrl =
      sourceMode === 'm4_media' || file.type.startsWith('video/') || file.type.startsWith('audio/')
        ? URL.createObjectURL(file)
        : null;

    setLocalPreviewUrl(nextObjectUrl);
    setSelectedFile(file);
    if (!titleInput.trim()) {
      setTitleInput(file.name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleSummarize = async () => {
    setErrorMsg(null);

    const isUrlMode = sourceMode === 'video_link' || sourceMode === 'google_drive';
    if (isUrlMode && !urlInput.trim() && !notesInput.trim()) {
      setErrorMsg('Tempel tautan video atau Google Drive terlebih dahulu.');
      return;
    }
    if (!isUrlMode && !selectedFile && !notesInput.trim()) {
      setErrorMsg(`Pilih file ${activeSourceMeta.label} untuk dirangkum.`);
      return;
    }

    setLoading(true);
    setQuizChecked(false);
    setSelectedAnswers({});
    setXpClaimedForResult(false);
    setSavedToLibrary(false);

    try {
      let fileBase64 = '';
      let mimeType = '';
      let fileName = '';

      if (selectedFile && !isUrlMode) {
        fileBase64 = await fileToBase64(selectedFile);
        mimeType = normalizeUploadMime(selectedFile);
        fileName = selectedFile.name;
      }

      const resp = await fetch('/api/ai/summarize-study-source', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceType: sourceMode,
          title: titleInput.trim(),
          subject: subjectInput.trim() || 'Umum Sekolah',
          url: isUrlMode ? urlInput.trim() : '',
          fileName,
          mimeType,
          fileBase64,
          notes: notesInput.trim(),
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Gagal merangkum materi.');
      }

      setResult(data as StudySummaryResponse);
      setResultTab(isUrlMode || localPreviewUrl ? 'preview' : 'summary');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan saat merangkum.');
    } finally {
      setLoading(false);
    }
  };

  const quizScore = useMemo(() => {
    if (!result || !result.questions.length) return { correct: 0, total: 0, pct: 0 };
    const correct = result.questions.filter(
      (q) => selectedAnswers[q.id] === q.correctIndex
    ).length;
    return {
      correct,
      total: result.questions.length,
      pct: Math.round((correct / result.questions.length) * 100),
    };
  }, [result, selectedAnswers]);

  const allQuestionsAnswered =
    Boolean(result?.questions.length) &&
    result!.questions.every((q) => typeof selectedAnswers[q.id] === 'number');

  const handleSaveResultToLibrary = () => {
    if (!result || !onSaveAsMaterial || savedToLibrary) return;

    const kindMap: Record<SummarizerSourceMode, NonNullable<LearningMaterial['sourceKind']>> = {
      video_link: 'video_link',
      google_drive: 'google_drive',
      pdf: 'pdf',
      word: 'word',
      powerpoint: 'powerpoint',
      m4_media: 'm4_media',
    };

    const convertedQuestions: QuizQuestion[] = result.questions.map((q) => ({
      id: q.id,
      subject: subjectInput.trim() || 'Umum Sekolah',
      category: 'teknologi',
      difficulty: 'Menengah',
      prompt: q.prompt,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    }));

    const newMaterial: LearningMaterial = {
      id: `custom_ai_${Date.now()}`,
      title: result.title,
      subject: subjectInput.trim() || 'Umum Sekolah',
      category: 'akademik',
      type: sourceMode === 'video_link' || sourceMode === 'm4_media' ? 'video' : 'ai_summary',
      gradeLevel: 'Rangkuman Pintar',
      durationLabel: `${result.sourceKindLabel} · Mudah Belajar`,
      xpReward: 40,
      videoUrl:
        sourceMode === 'video_link' || sourceMode === 'google_drive'
          ? urlInput.trim() || undefined
          : undefined,
      sourceKind: kindMap[sourceMode],
      description: result.easySummary,
      videoKeyPoints: result.keyPoints,
      bseChapters: result.videoScenes.map((sc) => ({
        title: `${sc.timestamp} — ${sc.heading}`,
        content: sc.content,
      })),
      aiSummary: result.easySummary,
      flashConcepts: result.flashConcepts,
      practiceQuestions: convertedQuestions,
    };

    onSaveAsMaterial(newMaterial);
    setSavedToLibrary(true);
  };

  return (
    <div className="space-y-6">
      {/* Input & Format Selector Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Rangkum Mudah Belajar Multi-Format</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Ubah Link Video &amp; Berkas Menjadi Ringkasan + Soal Pembahasan
            </h1>
            <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
              Tempel tautan video pembelajaran atau Google Drive, maupun unggah file PDF, Word (.docx), PowerPoint (.pptx), dan rekaman M4 (.mp4 / .m4a). AI menyusun ringkasan cepat beserta pertanyaan latihan lengkap dengan pembahasan jika jawabanmu masih salah.
            </p>
          </div>
        </div>

        {/* Interactive Format Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {SOURCE_MODES.map((m) => {
            const Icon = m.icon;
            const active = sourceMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeSwitch(m.id)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Form Inputs Based on Selected Source */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-4">
          <div className="text-xs font-semibold text-slate-700">{activeSourceMeta.hint}</div>

          {sourceMode === 'video_link' || sourceMode === 'google_drive' ? (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {sourceMode === 'video_link'
                    ? 'Tautan Video (YouTube / Link MP4 / Video Edukasi)'
                    : 'Tautan Google Drive / Google Docs / Google Slides'}
                </label>
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder={
                    sourceMode === 'video_link'
                      ? 'https://www.youtube.com/watch?v=... atau https://.../materi.mp4'
                      : 'https://drive.google.com/file/d/.../view atau https://docs.google.com/document/d/...'
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              {sourceMode === 'video_link' ? (
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="text-slate-500 font-medium">Contoh cepat:</span>
                  {CURATED_VIDEO_EXAMPLES.map((ex) => (
                    <button
                      key={ex.url}
                      type="button"
                      onClick={() => {
                        setUrlInput(ex.url);
                        setSubjectInput(ex.subject);
                        setTitleInput(ex.label);
                      }}
                      className="rounded-lg border border-blue-200 bg-white px-2.5 py-1 font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer"
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
              ) : null}

              {/* Live instant embed preview while composing */}
              {embedInfo.embedUrl ? (
                <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-100 text-[11px] text-slate-600">
                    <span className="font-semibold text-blue-700">{embedInfo.label}</span>
                    {embedInfo.openUrl ? (
                      <a
                        href={embedInfo.openUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-blue-700"
                      >
                        <span>Buka Tautan Asli</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : null}
                  </div>
                  {embedInfo.kind === 'direct_video' ? (
                    <video
                      src={embedInfo.embedUrl}
                      controls
                      className="w-full max-h-64 bg-slate-950"
                    />
                  ) : (
                    <div className="aspect-video w-full bg-slate-950">
                      <iframe
                        title="Pratinjau Media Belajar"
                        src={embedInfo.embedUrl}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="space-y-3">
              <label className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-dashed border-blue-300 bg-white p-4 cursor-pointer hover:bg-blue-50/40 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
                    <Upload className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      {selectedFile ? selectedFile.name : `Pilih berkas ${activeSourceMeta.label}`}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {selectedFile
                        ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · Siap dirangkum`
                        : `Maksimal 14 MB (${activeSourceMeta.accept})`}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shrink-0">
                  {selectedFile ? 'Ganti Berkas' : 'Pilih Berkas'}
                </span>
                <input
                  type="file"
                  accept={activeSourceMeta.accept}
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {localPreviewUrl && selectedFile ? (
                <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                  <div className="text-[11px] font-semibold text-blue-700">
                    Pemutar Lokal: {selectedFile.name}
                  </div>
                  {selectedFile.name.toLowerCase().endsWith('.m4a') ||
                  selectedFile.type.startsWith('audio/') ? (
                    <audio src={localPreviewUrl} controls className="w-full" />
                  ) : (
                    <video
                      src={localPreviewUrl}
                      controls
                      className="w-full max-h-64 rounded-lg bg-slate-950"
                    />
                  )}
                </div>
              ) : null}
            </div>
          )}

          {/* Subject, Optional Title & Focus Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Mata Pelajaran / Jurusan
              </label>
              <input
                type="text"
                value={subjectInput}
                onChange={(e) => setSubjectInput(e.target.value)}
                placeholder="mis. Matematika, Bahasa Inggris, TKJ, Akuntansi..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Judul Materi (Opsional)
              </label>
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="Biarkan kosong agar dideteksi otomatis oleh AI"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Catatan / Transkrip / Bagian yang Ingin Difokuskan (Opsional)
            </label>
            <textarea
              rows={2}
              value={notesInput}
              onChange={(e) => setNotesInput(e.target.value)}
              placeholder="Tempel catatan kelas, transkrip video, atau minta fokus ke rumus/bagian tertentu..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          {errorMsg ? (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-slate-500">
              Mendukung PDF, Word (.docx), PowerPoint (.pptx), M4 (.mp4/.m4a), Link Video &amp; Google Drive.
            </span>
            <button
              type="button"
              disabled={loading}
              onClick={handleSummarize}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Menganalisis &amp; Menyusun Soal...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Rangkum &amp; Buat Latihan Pembahasan</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* AI Generated Result Study Studio */}
      {result ? (
        <section className="rounded-2xl border border-blue-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-blue-600">
                <span>{result.sourceKindLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{subjectInput || 'Umum Sekolah'}</span>
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900">{result.title}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onSaveAsMaterial ? (
                <button
                  type="button"
                  disabled={savedToLibrary}
                  onClick={handleSaveResultToLibrary}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5 text-blue-600" />
                  <span>{savedToLibrary ? 'Tersimpan di Materi' : 'Simpan ke Materi Belajar'}</span>
                </button>
              ) : null}

              {onAddTargetTask ? (
                <button
                  type="button"
                  onClick={() =>
                    onAddTargetTask(
                      `Kuasai ${result.title}`,
                      subjectInput || 'Umum Sekolah',
                      'akademik',
                      40
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  <span>+ Timer 5 Jam TARGET+</span>
                </button>
              ) : null}
            </div>
          </div>

          {result.warningNote ? (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{result.warningNote}</span>
            </div>
          ) : null}

          {/* Result Navigation Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setResultTab('preview')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold cursor-pointer ${
                resultTab === 'preview'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PlayCircle className="h-3.5 w-3.5" />
              <span>Pratinjau &amp; Alur</span>
            </button>
            <button
              type="button"
              onClick={() => setResultTab('summary')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold cursor-pointer ${
                resultTab === 'summary'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Ringkasan Mudah Belajar</span>
            </button>
            <button
              type="button"
              onClick={() => setResultTab('quiz')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold cursor-pointer ${
                resultTab === 'quiz'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Pertanyaan &amp; Pembahasan ({result.questions.length})</span>
            </button>
          </div>

          {/* Tab 1: Video / Media Embed Preview + Scene Timeline */}
          {resultTab === 'preview' ? (
            <div className="space-y-4">
              {embedInfo.embedUrl ? (
                <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-950">
                  {embedInfo.kind === 'direct_video' ? (
                    <video src={embedInfo.embedUrl} controls className="w-full max-h-80" />
                  ) : (
                    <div className="aspect-video w-full">
                      <iframe
                        title={result.title}
                        src={embedInfo.embedUrl}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>
              ) : localPreviewUrl ? (
                <div className="rounded-xl border border-slate-200 bg-slate-950 p-3">
                  {selectedFile?.name.toLowerCase().endsWith('.m4a') ||
                  selectedFile?.type.startsWith('audio/') ? (
                    <audio src={localPreviewUrl} controls className="w-full" />
                  ) : (
                    <video src={localPreviewUrl} controls className="w-full max-h-80" />
                  )}
                </div>
              ) : null}

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-slate-900">
                  Alur Materi / Timeline Pembahasan
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.videoScenes.map((scene, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5"
                    >
                      <div className="font-mono-tabular text-[11px] font-bold text-blue-700">
                        {scene.timestamp}
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">{scene.heading}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{scene.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {/* Tab 2: Easy Summary + Key Points + Konsep Kilat */}
          {resultTab === 'summary' ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-blue-900">
                    Ringkasan Mudah Belajar
                  </span>
                  {voiceEnabled ? (
                    <button
                      type="button"
                      onClick={() =>
                        pelajarVoice.speakText(
                          `${result.title}. ${result.easySummary}`,
                          'kiki',
                          { emotion: 'explaining' }
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Dengarkan Suara Kiki</span>
                    </button>
                  ) : null}
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">{result.easySummary}</p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-900">Poin Inti Wajib Ingat:</h3>
                <ul className="space-y-2">
                  {result.keyPoints.map((kp, i) => (
                    <li
                      key={i}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-800"
                    >
                      <span className="font-mono-tabular font-bold text-blue-700 mr-1.5">
                        {i + 1}.
                      </span>
                      {kp}
                    </li>
                  ))}
                </ul>
              </div>

              {result.flashConcepts.length > 0 ? (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-900">Konsep Kilat (Flashcards):</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {result.flashConcepts.map((fc, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1"
                      >
                        <div className="text-xs font-bold text-blue-700">{fc.term}</div>
                        <p className="text-xs text-slate-600 leading-relaxed">{fc.definition}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Tab 3: Interactive Quiz with Wrong-Answer Pembahasan */}
          {resultTab === 'quiz' ? (
            <div className="space-y-4">
              {quizChecked ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
                  <div>
                    <div className="font-mono-tabular text-sm font-bold text-slate-900">
                      Skor Latihan: {quizScore.pct}% ({quizScore.correct}/{quizScore.total} Benar)
                    </div>
                    <p className="text-xs text-slate-600">
                      {quizScore.correct < quizScore.total
                        ? 'Pelajari kotak Pembahasan Jawaban di setiap nomor yang masih salah, lalu coba ulang.'
                        : 'Mantap! Kamu menguasai seluruh materi dari sumber belajar ini.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAnswers({});
                        setQuizChecked(false);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Coba Ulang</span>
                    </button>
                    {onAwardXp && !xpClaimedForResult && quizScore.correct > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          const earned = Math.max(15, Math.round((quizScore.pct / 100) * 35));
                          onAwardXp(earned, result.title);
                          setXpClaimedForResult(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Klaim +{Math.max(15, Math.round((quizScore.pct / 100) * 35))} XP</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <div className="space-y-4">
                {result.questions.map((q, qIdx) => {
                  const chosen = selectedAnswers[q.id];
                  const isCorrect = quizChecked && chosen === q.correctIndex;
                  const isWrong = quizChecked && typeof chosen === 'number' && chosen !== q.correctIndex;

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
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-bold text-slate-900">
                          <span className="font-mono-tabular text-blue-700 mr-1.5">
                            {qIdx + 1}.
                          </span>
                          {q.prompt}
                        </h4>
                        {quizChecked ? (
                          <span
                            className={`text-[11px] font-bold shrink-0 ${
                              isCorrect ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {isCorrect ? 'Benar' : 'Kurang Tepat'}
                          </span>
                        ) : null}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const letter = String.fromCharCode(65 + oIdx);
                          const isSelected = chosen === oIdx;
                          const showAsCorrectKey = quizChecked && oIdx === q.correctIndex;
                          const showAsWrongPick =
                            quizChecked && isSelected && oIdx !== q.correctIndex;

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={quizChecked}
                              onClick={() =>
                                setSelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                              }
                              className={`text-left rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors cursor-pointer disabled:cursor-default ${
                                showAsCorrectKey
                                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold'
                                  : showAsWrongPick
                                  ? 'border-rose-500 bg-rose-50 text-rose-900 font-semibold'
                                  : isSelected
                                  ? 'border-blue-600 bg-blue-50 text-blue-900 font-semibold'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <span className="font-mono-tabular font-bold mr-2">{letter}.</span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Always reveal Pembahasan when wrong, and also show as reference once checked */}
                      {quizChecked ? (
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
                              ? `Pembahasan (Mengapa Salah & Kunci Jawaban: ${String.fromCharCode(
                                  65 + q.correctIndex
                                )})`
                              : 'Pembahasan Jawaban Benar'}
                          </div>
                          <p>{q.explanation}</p>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {!quizChecked ? (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!allQuestionsAnswered}
                    onClick={() => setQuizChecked(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Periksa Jawaban &amp; Lihat Pembahasan</span>
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
