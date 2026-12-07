import {
  CheckCircle2,
  Compass,
  Layers,
  MapPin,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  INDONESIA_PROVINCES,
  SMK_BIDANG_LIST,
  SMK_MAJORS,
} from '../data/smkMajorsData';
import type { SmkBidangId, SmkMajor } from '../types/pelajar';

export type SmkFastActionType = 'ringkasan' | 'ujian' | 'game' | 'peta';

interface SmkMajorsOverlayProps {
  open: boolean;
  selectedMajorId: string;
  studentProvince?: string;
  studentRegency?: string;
  pendingAction?: SmkFastActionType | null;
  onClose: () => void;
  onSelectMajor: (major: SmkMajor, actionToRun?: SmkFastActionType | null) => void;
}

const ACTION_LABELS: Record<SmkFastActionType, string> = {
  ringkasan: 'Ringkasan Praktik Jurusan',
  ujian: 'Soal Ujian Kejuruan',
  game: 'Game Simulasi Praktik',
  peta: 'Peta Pelajaran & 128 Jurusan',
};

const ISLAND_COORDS: Record<
  'Sumatera' | 'Jawa' | 'Kalimantan' | 'Sulawesi' | 'Bali & Nusa Tenggara' | 'Maluku & Papua',
  { x: number; y: number }
> = {
  Sumatera: { x: 118, y: 122 },
  Jawa: { x: 262, y: 204 },
  Kalimantan: { x: 332, y: 116 },
  Sulawesi: { x: 458, y: 146 },
  'Bali & Nusa Tenggara': { x: 388, y: 222 },
  'Maluku & Papua': { x: 610, y: 168 },
};

export function SmkMajorsOverlay({
  open,
  selectedMajorId,
  studentProvince,
  studentRegency,
  pendingAction,
  onClose,
  onSelectMajor,
}: SmkMajorsOverlayProps) {
  const [search, setSearch] = useState('');
  const [activeBidang, setActiveBidang] = useState<SmkBidangId | 'all'>('all');
  const [viewMode, setViewMode] = useState<'split' | 'map' | 'list'>('split');

  const studentIsland = useMemo(() => {
    if (!studentProvince) return null;
    const found = INDONESIA_PROVINCES.find(
      (p) => p.province.toLowerCase() === studentProvince.toLowerCase()
    );
    return found?.island || null;
  }, [studentProvince]);

  const bidangCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of SMK_MAJORS) {
      counts[m.bidangId] = (counts[m.bidangId] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredMajors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SMK_MAJORS.filter((m) => {
      if (activeBidang !== 'all' && m.bidangId !== activeBidang) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.program.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        m.bidangLabel.toLowerCase().includes(q) ||
        m.regionHub.toLowerCase().includes(q) ||
        m.practiceTools.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [search, activeBidang]);

  const currentMajor = useMemo(
    () => SMK_MAJORS.find((m) => m.id === selectedMajorId) || null,
    [selectedMajorId]
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Peta & Daftar 128 Kompetensi Keahlian SMK Indonesia"
    >
      <div className="w-full max-w-6xl max-h-[92vh] rounded-2xl border border-slate-200 bg-white shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 bg-white">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
              <Compass className="h-4 w-4 shrink-0" />
              <span>
                {pendingAction && pendingAction !== 'peta'
                  ? `Pilih Jurusan Apa? — Lanjut ke ${ACTION_LABELS[pendingAction]}`
                  : 'Eksplorasi 128 Kompetensi Keahlian SMK Indonesia'}
              </span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 mt-0.5 truncate">
              {pendingAction && pendingAction !== 'peta'
                ? 'Pilih Jurusan SMK untuk Bertindak Cepat'
                : 'Peta Interaktif & 128 Jurusan SMK Nusantara'}
            </h2>
            {studentProvince ? (
              <p className="text-xs text-slate-500 mt-0.5">
                Lokasi siswa: {studentRegency ? `${studentRegency}, ` : ''}
                {studentProvince} · {SMK_MAJORS.length} jurusan aktif
              </p>
            ) : null}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:inline-flex rounded-xl bg-slate-100 p-1">
              {(
                [
                  { id: 'split', label: 'Peta + Daftar' },
                  { id: 'map', label: 'Peta Nusantara' },
                  { id: 'list', label: '128 Jurusan' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    viewMode === tab.id
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup daftar jurusan SMK"
              className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search & Bidang Filters */}
        <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-3 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari dari 128 jurusan SMK, alat praktik (PLC, CNC, Blender, Lab), atau provinsi..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 shrink-0">
              <Layers className="h-3.5 w-3.5 text-blue-600" />
              <span className="font-mono-tabular font-semibold text-slate-900">
                {filteredMajors.length} / {SMK_MAJORS.length} jurusan
              </span>
              {currentMajor ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-blue-700 font-semibold truncate max-w-[200px]">
                    Aktif: {currentMajor.name}
                  </span>
                </>
              ) : null}
            </div>
          </div>

          {/* 9 Bidang Keahlian Filter Row */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveBidang('all')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeBidang === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              Semua ({SMK_MAJORS.length})
            </button>
            {SMK_BIDANG_LIST.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setActiveBidang(b.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  activeBidang === b.id
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {b.shortLabel} ({bidangCounts[b.id] || 0})
              </button>
            ))}
          </div>
        </div>

        {/* Main Scrollable Content: Interactive Map + 128 Majors Grid */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {viewMode === 'split' || viewMode === 'map' ? (
            <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Peta Sebaran Pusat Keunggulan 9 Bidang SMK Indonesia
                  </h3>
                  <p className="text-xs text-slate-500">
                    Klik salah satu titik bidang di peta Nusantara untuk menyaring jurusan praktik terkait.
                  </p>
                </div>
                {studentIsland ? (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>
                      Domisili Anda: {studentRegency ? `${studentRegency}, ` : ''}
                      {studentProvince} ({studentIsland})
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="relative w-full overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-b from-blue-50/70 to-slate-100/80">
                <svg
                  viewBox="0 0 740 270"
                  className="w-full h-auto max-h-[270px] select-none"
                  role="img"
                  aria-label="Peta Interaktif Indonesia untuk 9 Bidang Keahlian SMK"
                >
                  {/* Subtle ocean lat/long grid lines */}
                  <line x1="0" y1="90" x2="740" y2="90" stroke="#cbd5e1" strokeDasharray="4 4" strokeWidth="0.7" />
                  <line x1="0" y1="180" x2="740" y2="180" stroke="#cbd5e1" strokeDasharray="4 4" strokeWidth="0.7" />
                  <line x1="200" y1="0" x2="200" y2="270" stroke="#cbd5e1" strokeDasharray="4 4" strokeWidth="0.7" />
                  <line x1="420" y1="0" x2="420" y2="270" stroke="#cbd5e1" strokeDasharray="4 4" strokeWidth="0.7" />

                  {/* Stylized Nusantara Archipelago */}
                  {/* Sumatera */}
                  <path
                    d="M42 54 L88 66 L138 118 L178 164 L166 180 L122 146 L72 96 L36 68 Z"
                    fill="#dbeafe"
                    stroke="#93c5fd"
                    strokeWidth="1.5"
                  />
                  {/* Jawa */}
                  <path
                    d="M184 188 L268 192 L342 204 L336 218 L244 214 L182 202 Z"
                    fill="#dbeafe"
                    stroke="#93c5fd"
                    strokeWidth="1.5"
                  />
                  {/* Kalimantan */}
                  <path
                    d="M272 86 L342 64 L394 82 L386 144 L344 164 L286 154 L268 122 Z"
                    fill="#dbeafe"
                    stroke="#93c5fd"
                    strokeWidth="1.5"
                  />
                  {/* Sulawesi */}
                  <path
                    d="M428 96 L486 92 L502 110 L468 128 L494 156 L472 184 L452 158 L442 186 L424 174 L434 132 Z"
                    fill="#dbeafe"
                    stroke="#93c5fd"
                    strokeWidth="1.5"
                  />
                  {/* Bali & Nusa Tenggara */}
                  <path
                    d="M352 216 L390 218 L434 222 L478 218 L472 230 L422 232 L352 226 Z"
                    fill="#dbeafe"
                    stroke="#93c5fd"
                    strokeWidth="1.5"
                  />
                  {/* Maluku & Kepulauan */}
                  <path
                    d="M524 108 L544 102 L552 126 L532 138 Z M530 156 L556 152 L560 172 L532 174 Z"
                    fill="#dbeafe"
                    stroke="#93c5fd"
                    strokeWidth="1.5"
                  />
                  {/* Papua */}
                  <path
                    d="M566 124 L616 128 L698 148 L704 214 L646 210 L608 184 L574 168 L560 142 Z"
                    fill="#dbeafe"
                    stroke="#93c5fd"
                    strokeWidth="1.5"
                  />

                  {/* Island labels */}
                  <text x="95" y="135" fontSize="9" fill="#64748b" fontWeight="600">SUMATERA</text>
                  <text x="242" y="232" fontSize="9" fill="#64748b" fontWeight="600">JAWA</text>
                  <text x="312" y="114" fontSize="9" fill="#64748b" fontWeight="600">KALIMANTAN</text>
                  <text x="442" y="138" fontSize="9" fill="#64748b" fontWeight="600">SULAWESI</text>
                  <text x="380" y="246" fontSize="8" fill="#64748b" fontWeight="600">BALI &amp; NUSA TENGGARA</text>
                  <text x="615" y="176" fontSize="9" fill="#64748b" fontWeight="600">MALUKU &amp; PAPUA</text>

                  {/* Student home island pulse pin */}
                  {studentIsland && ISLAND_COORDS[studentIsland] ? (
                    <g
                      transform={`translate(${ISLAND_COORDS[studentIsland].x}, ${ISLAND_COORDS[studentIsland].y})`}
                    >
                      <circle cx="0" cy="0" r="14" fill="#10b981" opacity="0.22" />
                      <circle cx="0" cy="0" r="6" fill="#059669" stroke="#ffffff" strokeWidth="2" />
                    </g>
                  ) : null}

                  {/* 9 Bidang Keahlian Interactive Markers */}
                  {SMK_BIDANG_LIST.map((b) => {
                    const selected = activeBidang === b.id;
                    const count = bidangCounts[b.id] || 0;
                    return (
                      <g
                        key={b.id}
                        transform={`translate(${b.mapX}, ${b.mapY})`}
                        onClick={() => setActiveBidang(selected ? 'all' : b.id)}
                        className="cursor-pointer"
                      >
                        <circle
                          cx="0"
                          cy="0"
                          r={selected ? 12 : 9}
                          fill={selected ? '#1d4ed8' : '#2563eb'}
                          stroke="#ffffff"
                          strokeWidth="2.2"
                        />
                        <text
                          x="0"
                          y="3"
                          textAnchor="middle"
                          fontSize="8"
                          fontWeight="700"
                          fill="#ffffff"
                        >
                          {count}
                        </text>
                        <rect
                          x="-46"
                          y="12"
                          width="92"
                          height="16"
                          rx="5"
                          fill={selected ? '#1e3a8a' : '#ffffff'}
                          stroke={selected ? '#1e3a8a' : '#cbd5e1'}
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="23"
                          textAnchor="middle"
                          fontSize="7.5"
                          fontWeight="700"
                          fill={selected ? '#ffffff' : '#1e293b'}
                        >
                          {b.shortLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </section>
          ) : null}

          {viewMode === 'split' || viewMode === 'list' ? (
            <section className="space-y-3">
              {filteredMajors.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center space-y-2">
                  <p className="text-sm font-semibold text-slate-800">
                    Tidak ada jurusan yang cocok dengan kata kunci “{search}”.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setActiveBidang('all');
                    }}
                    className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    Tampilkan Semua 128 Jurusan
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredMajors.map((major) => {
                    const isSelected = major.id === selectedMajorId;
                    const matchesStudentProvince =
                      studentProvince &&
                      major.regionHub.toLowerCase() === studentProvince.toLowerCase();

                    return (
                      <div
                        key={major.id}
                        className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/50'
                            : 'border-slate-200 bg-white hover:border-blue-300'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                            <span className="font-mono-tabular font-semibold text-blue-700">
                              {major.code} · {major.program}
                            </span>
                            <span className="shrink-0 font-medium">
                              {matchesStudentProvince ? 'Provinsi Anda' : major.regionHub}
                            </span>
                          </div>

                          <h4 className="text-sm font-bold text-slate-900 leading-snug">
                            {major.name}
                          </h4>

                          <p className="text-xs text-slate-600 leading-relaxed">
                            {major.practiceFocus}
                          </p>

                          <div className="flex items-start gap-1.5 pt-1 text-[11px] text-slate-500">
                            <Wrench className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                            <span>Alat: {major.practiceTools.join(' · ')}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectMajor(major, pendingAction)}
                          className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>
                                {pendingAction && pendingAction !== 'peta'
                                  ? `Pakai Jurusan Ini → ${ACTION_LABELS[pendingAction]}`
                                  : 'Jurusan Aktif Saat Ini'}
                              </span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-3.5 w-3.5" />
                              <span>
                                {pendingAction && pendingAction !== 'peta'
                                  ? `Pilih & Buka ${pendingAction === 'ringkasan' ? 'Ringkasan' : pendingAction === 'ujian' ? 'Soal Ujian' : 'Game'}`
                                  : 'Pilih Kompetensi Ini'}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
