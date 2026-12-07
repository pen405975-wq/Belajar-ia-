import { BookOpen, GraduationCap, Lock, Mail, MapPin, Sparkles, User, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import schoolBannerImg from '../assets/images/school_hero_banner_1794745188959.jpg';
import { DREAM_GOALS } from '../data/pelajarData';
import { INDONESIA_PROVINCES } from '../data/smkMajorsData';
import type { EducationTrack, UserRole } from '../types/pelajar';
import { Character2D } from './Character2D';

interface AuthScreenProps {
  authLoading: boolean;
  errorMessage: string | null;
  onLogin: (payload: { email: string; password: string; role: UserRole }) => void;
  onRegister: (payload: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    dreamGoal: string;
    educationTrack: EducationTrack;
    province: string;
    regency: string;
  }) => void;
  onGoogleLogin: (role: UserRole) => void;
  onQuickDemo: (role: UserRole) => void;
}

export function AuthScreen({
  authLoading,
  errorMessage,
  onLogin,
  onRegister,
  onGoogleLogin,
  onQuickDemo,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<UserRole>('student');
  const [educationTrack, setEducationTrack] = useState<EducationTrack>('SMK');
  const [fullName, setFullName] = useState('Bima Pratama');
  const [email, setEmail] = useState('bima@pelajar.sch.id');
  const [password, setPassword] = useState('pelajar2026');
  const [dreamGoal, setDreamGoal] = useState('');
  const [province, setProvince] = useState('');
  const [regency, setRegency] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const selectedProvinceMeta = useMemo(
    () => INDONESIA_PROVINCES.find((p) => p.province === province) || null,
    [province]
  );

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setLocalError(null);
    if (nextMode === 'register') {
      // Awal pendaftaran wajib kosong agar siswa mengisi data diri, daerah, dan kabupaten sendiri
      setFullName('');
      setEmail('');
      setPassword('');
      setDreamGoal('');
      setProvince('');
      setRegency('');
    } else {
      setEmail(role === 'teacher' ? 'ratna.guru@pelajar.sch.id' : 'bima@pelajar.sch.id');
      setPassword('pelajar2026');
      setFullName(role === 'teacher' ? 'Ibu Ratna Kusuma, M.Pd.' : 'Bima Pratama');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!email.trim() || !email.includes('@')) {
      setLocalError('Masukkan alamat email sekolah atau pribadi yang valid.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (mode === 'register') {
      if (!fullName.trim()) {
        setLocalError('Masukkan nama lengkap terlebih dahulu.');
        return;
      }
      if (!province.trim()) {
        setLocalError('Pilih daerah / provinsi tempat tinggal terlebih dahulu.');
        return;
      }
      if (!regency.trim()) {
        setLocalError('Masukkan atau pilih kabupaten / kota tempat tinggal.');
        return;
      }
      if (role === 'student' && !dreamGoal.trim()) {
        setLocalError('Pilih cita-cita utama terlebih dahulu.');
        return;
      }
      onRegister({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
        dreamGoal: role === 'teacher' ? 'Pendidik & Pembimbing Sekolah' : dreamGoal.trim(),
        educationTrack,
        province: province.trim(),
        regency: regency.trim(),
      });
    } else {
      onLogin({ email: email.trim(), password, role });
    }
  };

  const displayError = localError || errorMessage;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col justify-center px-4 py-8 sm:px-8">
      <div className="mx-auto w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: School Hero & Kiki/Daniel + Randy/Ana SMK Introduction */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <div className="relative h-64 sm:h-72 w-full bg-blue-50 overflow-hidden">
            <img
              src={schoolBannerImg}
              alt="Lingkungan Sekolah Smart Kelas Digital PELAJAR AI"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/25 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 text-white">
              <p className="text-xs font-medium text-blue-200">
                Platform Belajar Sekolah Indonesia · 128 Jurusan SMK &amp; TARGET+
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                Belajar Lebih Cerdas, Berkembang Tanpa Batas.
              </h2>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-5 flex-1 flex flex-col justify-between">
            <div className="space-y-2">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Pemandu Sekolah &amp; Praktik SMK: Randy, Ana, Kiki &amp; Daniel
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Lengkapi pendaftaran sesuai <strong className="text-slate-900">daerah &amp; kabupaten</strong>{' '}
                tempat tinggalmu. Untuk siswa <strong className="text-slate-900">SMK</strong> tersedia 128
                kompetensi keahlian lengkap dengan pemandu praktik{' '}
                <strong className="text-slate-900">Randy &amp; Ana</strong> dan sistem{' '}
                <strong className="text-slate-900">TARGET+ 5 Jam</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="rounded-xl bg-blue-50 border border-blue-100 p-1 shrink-0">
                  <Character2D character="randy" emotion="happy" size="sm" className="w-12 h-14" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">Randy (Pemandu SMK)</p>
                  <p className="text-[11px] text-slate-600">
                    Bengkel Kerja, APD K3 &amp; Praktik 128 Jurusan
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="rounded-xl bg-teal-50 border border-teal-100 p-1 shrink-0">
                  <Character2D
                    character="ana"
                    emotion="explaining"
                    facing="left"
                    size="sm"
                    className="w-12 h-14"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">Ana (Pemandu SMK)</p>
                  <p className="text-[11px] text-slate-600">
                    Lab Kejuruan, Ringkasan &amp; Ujian Kompetensi
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-1 shrink-0">
                  <Character2D character="kiki" emotion="happy" size="sm" className="w-12 h-14" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">Kiki (Pemandu Sekolah)</p>
                  <p className="text-[11px] text-slate-600">
                    Strategi Belajar, Literasi &amp; Motivasi Cita-Cita
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="rounded-xl bg-slate-100 border border-slate-200 p-1 shrink-0">
                  <Character2D
                    character="daniel"
                    emotion="explaining"
                    facing="left"
                    size="sm"
                    className="w-12 h-14"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">Daniel (Pemandu Sekolah)</p>
                  <p className="text-[11px] text-slate-600">
                    Sains, Logika &amp; Disiplin Timer 5 Jam
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200 pt-4 text-xs text-slate-500">
              <span>128 Jurusan SMK</span>
              <span aria-hidden="true">·</span>
              <span>Target 5 Jam + XP &amp; Level</span>
              <span aria-hidden="true">·</span>
              <span>Adapto AI</span>
              <span aria-hidden="true">·</span>
              <span>Kelas Online Real-Time</span>
            </div>
          </div>
        </div>

        {/* Right: Login & Registration Card */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col justify-between">
          <div>
            {/* PELAJAR AI Logo */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900">
                  PELAJAR AI
                </h1>
                <p className="text-xs font-medium text-blue-600">
                  Belajar Lebih Cerdas, Berkembang Tanpa Batas.
                </p>
              </div>
            </div>

            {/* Mode Switch: Login / Registration */}
            <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Masuk Akun
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Daftar Baru
              </button>
            </div>

            {/* Role Selection: Student or Teacher */}
            <div className="mt-4 space-y-2">
              <span className="block text-xs font-semibold text-slate-700">
                Pilih Peran Pengguna
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setRole('student');
                    if (mode === 'login' && email === 'ratna.guru@pelajar.sch.id') {
                      setEmail('bima@pelajar.sch.id');
                      setFullName('Bima Pratama');
                    }
                  }}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    role === 'student'
                      ? 'border-blue-600 bg-blue-50 text-blue-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <BookOpen
                    className={`h-4 w-4 shrink-0 ${
                      role === 'student' ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  <div>
                    <div className="text-xs font-bold">Siswa</div>
                    <div className="text-[11px] text-slate-500">SMK / SMA</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRole('teacher');
                    if (mode === 'login' && email === 'bima@pelajar.sch.id') {
                      setEmail('ratna.guru@pelajar.sch.id');
                      setFullName('Ibu Ratna Kusuma, M.Pd.');
                    }
                  }}
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    role === 'teacher'
                      ? 'border-blue-600 bg-blue-50 text-blue-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Users
                    className={`h-4 w-4 shrink-0 ${
                      role === 'teacher' ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  <div>
                    <div className="text-xs font-bold">Guru</div>
                    <div className="text-[11px] text-slate-500">Pengajar &amp; Wali</div>
                  </div>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              {mode === 'register' ? (
                <>
                  <div>
                    <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700 mb-1">
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <User className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="auth-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Masukkan nama lengkap siswa/guru"
                        className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Jalur Sekolah: SMK / SMA */}
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1">
                      Jalur Sekolah
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setEducationTrack('SMK')}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          educationTrack === 'SMK'
                            ? 'border-blue-600 bg-blue-50 text-blue-800'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        SMK (Praktik · 128 Jurusan)
                      </button>
                      <button
                        type="button"
                        onClick={() => setEducationTrack('SMA')}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          educationTrack === 'SMA'
                            ? 'border-blue-600 bg-blue-50 text-blue-800'
                            : 'border-slate-200 bg-white text-slate-600'
                        }`}
                      >
                        SMA / Sederajat
                      </button>
                    </div>
                  </div>

                  {/* Daerah (Provinsi) & Kabupaten / Kota */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="auth-province" className="block text-xs font-semibold text-slate-700 mb-1">
                        Daerah / Provinsi
                      </label>
                      <select
                        id="auth-province"
                        value={province}
                        onChange={(e) => {
                          setProvince(e.target.value);
                          setRegency('');
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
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
                      <label htmlFor="auth-regency" className="block text-xs font-semibold text-slate-700 mb-1">
                        Kabupaten / Kota
                      </label>
                      <div className="relative">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="auth-regency"
                          type="text"
                          list="regency-datalist"
                          value={regency}
                          onChange={(e) => setRegency(e.target.value)}
                          placeholder="Pilih / ketik Kab/Kota"
                          className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                        <datalist id="regency-datalist">
                          {(selectedProvinceMeta?.regencies || []).map((r) => (
                            <option key={r} value={r} />
                          ))}
                        </datalist>
                      </div>
                    </div>
                  </div>

                  {role === 'student' ? (
                    <div>
                      <label htmlFor="auth-dream" className="block text-xs font-semibold text-slate-700 mb-1">
                        Cita-Cita Utama
                      </label>
                      <select
                        id="auth-dream"
                        value={dreamGoal}
                        onChange={(e) => setDreamGoal(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      >
                        <option value="">-- Pilih Cita-Cita --</option>
                        {DREAM_GOALS.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}
                </>
              ) : null}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@sekolah.sch.id"
                    className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-pass" className="block text-xs font-semibold text-slate-700 mb-1">
                  Kata Sandi
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-pass"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              {displayError ? (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
                  {displayError}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {authLoading
                  ? 'Memproses...'
                  : mode === 'login'
                  ? `Masuk sebagai ${role === 'teacher' ? 'Guru' : 'Siswa'}`
                  : `Daftar & Masuk sebagai ${role === 'teacher' ? 'Guru' : 'Siswa'}`}
              </button>
            </form>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => onGoogleLogin(role)}
                disabled={authLoading}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Masuk dengan Google (Cloud Save Firestore)
              </button>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onQuickDemo('student')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/60 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100/70 transition-colors cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Coba Demo Siswa</span>
                </button>
                <button
                  type="button"
                  onClick={() => onQuickDemo('teacher')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Coba Demo Guru</span>
                </button>
              </div>
            </div>
          </div>

          <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
            Data tersimpan di penyimpanan lokal &amp; Firestore Cloud Save saat masuk dengan akun Google
            terverifikasi.
          </p>
        </div>
      </div>
    </div>
  );
}
