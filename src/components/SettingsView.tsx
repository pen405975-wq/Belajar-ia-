import {
  CheckCircle2,
  Compass,
  HelpCircle,
  LogOut,
  RotateCcw,
  Save,
  ShieldCheck,
  Users,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { DREAM_GOALS } from '../data/pelajarData';
import { INDONESIA_PROVINCES } from '../data/smkMajorsData';
import type { EducationTrack, PelajarProfileState } from '../types/pelajar';

interface SettingsViewProps {
  profile: PelajarProfileState;
  cloudConnected: boolean;
  onSaveProfile: (patch: Partial<PelajarProfileState>) => void;
  onOpenMajorsOverlay: () => void;
  onOpenTutorial: () => void;
  onResetProgress: () => void;
  onSwitchRole: () => void;
  onSignOut: () => void;
}

export function SettingsView({
  profile,
  cloudConnected,
  onSaveProfile,
  onOpenMajorsOverlay,
  onOpenTutorial,
  onResetProgress,
  onSwitchRole,
  onSignOut,
}: SettingsViewProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [schoolName, setSchoolName] = useState(profile.schoolName);
  const [className, setClassName] = useState(profile.className);
  const [educationTrack, setEducationTrack] = useState<EducationTrack>(
    profile.educationTrack || 'SMK'
  );
  const [province, setProvince] = useState(profile.province || '');
  const [regency, setRegency] = useState(profile.regency || '');
  const [dreamGoal, setDreamGoal] = useState(profile.dreamGoal);
  const [weeklyTargetMinutes, setWeeklyTargetMinutes] = useState(profile.weeklyTargetMinutes);
  const [savedToast, setSavedToast] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const selectedProvMeta = useMemo(
    () => INDONESIA_PROVINCES.find((p) => p.province === province) || null,
    [province]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      fullName: fullName.trim() || profile.fullName,
      schoolName: schoolName.trim() || profile.schoolName,
      className: className.trim() || profile.className,
      educationTrack,
      province: province.trim(),
      regency: regency.trim(),
      dreamGoal,
      weeklyTargetMinutes: Math.max(60, Math.min(2000, Number(weeklyTargetMinutes) || 300)),
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Settings — Profil Sekolah &amp; Pengaturan Akun
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Kelola data siswa/guru, daerah &amp; kabupaten, jurusan keahlian SMK, target mingguan, serta
          opsi suara pemandu
        </p>
      </div>

      {/* Profile Settings Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
      >
        <h2 className="font-display text-lg font-bold text-slate-900">
          Identitas, Domisili Daerah &amp; Kompetensi Keahlian
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Sekolah
            </label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Daerah / Provinsi
            </label>
            <select
              value={province}
              onChange={(e) => {
                setProvince(e.target.value);
                setRegency('');
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            >
              <option value="">-- Pilih Provinsi --</option>
              {INDONESIA_PROVINCES.map((p) => (
                <option key={p.province} value={p.province}>
                  {p.province}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Kabupaten / Kota
            </label>
            <input
              type="text"
              list="settings-regency-list"
              value={regency}
              onChange={(e) => setRegency(e.target.value)}
              placeholder="Contoh: Kota Bandung / Kab. Sleman"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
            <datalist id="settings-regency-list">
              {(selectedProvMeta?.regencies || []).map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Jalur Pendidikan
            </label>
            <select
              value={educationTrack}
              onChange={(e) => setEducationTrack(e.target.value as EducationTrack)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            >
              <option value="SMK">SMK (Banyak Praktik · 128 Jurusan)</option>
              <option value="SMA">SMA / Sederajat</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Kelas / Rombel
            </label>
            <input
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Target Belajar Mingguan (Menit)
            </label>
            <input
              type="number"
              min={60}
              max={2000}
              step={15}
              value={weeklyTargetMinutes}
              onChange={(e) => setWeeklyTargetMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono-tabular text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Cita-Cita Utama Pelajar
            </label>
            <select
              value={dreamGoal}
              onChange={(e) => setDreamGoal(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            >
              {DREAM_GOALS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/50 px-4 py-3">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-blue-700">
                Kompetensi Keahlian SMK Aktif (128 Pilihan)
              </div>
              <div className="text-sm font-bold text-slate-900 truncate">
                {profile.smkMajorName || 'Belum memilih jurusan keahlian'}
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenMajorsOverlay}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Pilih / Ganti dari 128 Jurusan</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          {savedToast ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Perubahan profil berhasil disimpan!
            </span>
          ) : (
            <span className="text-xs text-slate-500">Email akun: {profile.email}</span>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </form>

      {/* Audio & Tutorial Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Pemandu Sekolah (Kiki & Daniel) & Suara
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-3">
            <Volume2 className="h-5 w-5 text-blue-600 shrink-0" />
            <div>
              <div className="text-sm font-bold text-slate-900">Suara Jernih Gemini HD TTS</div>
              <div className="text-xs text-slate-500">
                Aktifkan suara Kiki, Daniel, dan Adapto AI saat berbicara
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSaveProfile({ voiceEnabled: !profile.voiceEnabled })}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              profile.voiceEnabled
                ? 'bg-blue-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            {profile.voiceEnabled ? 'Suara Aktif' : 'Suara Nonaktif'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center gap-3">
            <HelpCircle className="h-5 w-5 text-blue-600 shrink-0" />
            <div>
              <div className="text-sm font-bold text-slate-900">Tutorial Awal Kiki & Daniel</div>
              <div className="text-xs text-slate-500">
                Putar kembali panduan lengkap cara kerja Program, Tugas & Timer 5 Jam
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenTutorial}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            Putar Ulang Tutorial Awal
          </button>
        </div>
      </div>

      {/* Cloud Save, Role Switching & Reset */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <ShieldCheck className="h-5 w-5 text-blue-600" />
          <span>Status Sinkronisasi & Manajemen Sesi</span>
        </div>
        <p className="text-xs text-slate-600">
          {cloudConnected
            ? 'Terhubung ke Firestore Cloud Save (akun Google terverifikasi).'
            : 'Saat ini menggunakan penyimpanan lokal perangkat. Masuk dengan Google di layar Login untuk sinkronisasi otomatis lintas perangkat melalui Firestore Cloud Save.'}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onSwitchRole}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Users className="h-3.5 w-3.5 text-blue-600" />
            <span>Beralih ke Mode {profile.role === 'student' ? 'Guru' : 'Siswa'}</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Progres Belajar dari Awal</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5">
              <span className="text-xs font-semibold text-red-700">Yakin reset ke awal?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-200 cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar ke Halaman Login</span>
          </button>
        </div>
      </div>
    </div>
  );
}
