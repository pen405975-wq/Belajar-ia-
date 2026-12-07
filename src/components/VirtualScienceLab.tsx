import {
  Atom,
  CheckCircle2,
  Clock,
  Droplets,
  FlaskConical,
  HeartPulse,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { TargetCategory } from '../types/pelajar';

interface VirtualScienceLabProps {
  onAwardXp?: (xp: number, label: string) => void;
  onAddTargetTask?: (title: string, subject: string, category: TargetCategory, xp: number) => void;
}

type LabExperimentId = 'physics_newton' | 'chemistry_ph' | 'biology_bohr';

export function VirtualScienceLab({ onAwardXp, onAddTargetTask }: VirtualScienceLabProps) {
  const [activeLab, setActiveLab] = useState<LabExperimentId>('physics_newton');

  // --- LAB 1: Fisika Hukum II Newton (F = m * a) ---
  const [forceN, setForceN] = useState(24);
  const [massKg, setMassKg] = useState(4);
  const [frictionMu, setFrictionMu] = useState(0.1);
  const [simRunning, setSimRunning] = useState(false);
  const [cartPosM, setCartPosM] = useState(0);
  const [velocityMs, setVelocityMs] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  const normalForce = massKg * 9.8;
  const frictionForce = Math.min(forceN, Number((frictionMu * normalForce).toFixed(2)));
  const netForce = Math.max(0, Number((forceN - frictionForce).toFixed(2)));
  const acceleration = Number((netForce / Math.max(0.5, massKg)).toFixed(2));

  useEffect(() => {
    if (!simRunning || activeLab !== 'physics_newton') {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastFrameRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      setElapsedSec((prev) => prev + dt);
      setVelocityMs((vPrev) => {
        const vNext = vPrev + acceleration * dt;
        setCartPosM((xPrev) => {
          const xNext = xPrev + vNext * dt;
          if (xNext >= 100) {
            setSimRunning(false);
            return 100;
          }
          return xNext;
        });
        return vNext;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [simRunning, activeLab, acceleration]);

  const resetPhysics = () => {
    setSimRunning(false);
    setCartPosM(0);
    setVelocityMs(0);
    setElapsedSec(0);
  };

  // --- LAB 2: Kimia Skala pH & Titrasi Asam-Basa ---
  const [phLevel, setPhLevel] = useState(7.0);
  const phMeta = useMemo(() => {
    if (phLevel < 3.5) {
      return {
        label: 'Asam Kuat',
        color: '#ef4444',
        lakmus: 'Merah tetap merah · Biru menjadi merah',
        pp: 'Tak berwarna',
        note: 'Konsentrasi ion H+ sangat tinggi (mis. HCl, H2SO4). Gunakan sarung tangan & kacamata lab.',
      };
    }
    if (phLevel < 6.8) {
      return {
        label: 'Asam Lemah',
        color: '#f97316',
        lakmus: 'Biru menjadi merah perlahan',
        pp: 'Tak berwarna',
        note: 'Terionisasi sebagian dalam air (mis. asam asetat CH3COOH pada cuka dapur).',
      };
    }
    if (phLevel <= 7.2) {
      return {
        label: 'Netral (pH ~7.0)',
        color: '#10b981',
        lakmus: 'Lakmus merah & biru tidak berubah warna',
        pp: 'Tak berwarna',
        note: 'Kesetimbangan [H+] = [OH-] = 10^-7 M seperti air murni pada suhu 25°C.',
      };
    }
    if (phLevel <= 10.5) {
      return {
        label: 'Basa Lemah',
        color: '#0ea5e9',
        lakmus: 'Merah menjadi biru',
        pp: 'Merah muda samar',
        note: 'Menghasilkan ion OH- sebagian (mis. larutan amonia NH4OH atau antasida lambung).',
      };
    }
    return {
      label: 'Basa Kuat',
      color: '#6366f1',
      lakmus: 'Merah menjadi biru pekat · Biru tetap biru',
      pp: 'Merah muda keunguan pekat',
      note: 'Konsentrasi ion OH- tinggi (mis. NaOH, KOH). Bersifat kaustik terhadap kulit.',
    };
  }, [phLevel]);

  const hPlusExp = (-phLevel).toFixed(1);
  const pOhLevel = Number((14 - phLevel).toFixed(1));

  // --- LAB 3: Biologi Efek Bohr (Afinitas Hemoglobin Oksigen) ---
  const [bloodPh, setBloodPh] = useState(7.4);
  const [pCo2, setPCo2] = useState(40);

  // Compute P50 shift based on pH and CO2 (standard Bohr shift approximation)
  const p50Value = useMemo(() => {
    const deltaPh = 7.4 - bloodPh;
    const deltaCo2 = (pCo2 - 40) * 0.12;
    return Math.max(16, Math.min(44, Number((26.8 + deltaPh * 22 + deltaCo2).toFixed(1))));
  }, [bloodPh, pCo2]);

  const curvePoints = useMemo(() => {
    const pts: string[] = [];
    for (let po2 = 0; po2 <= 100; po2 += 5) {
      const n = 2.7; // Hill coefficient
      const sat = (Math.pow(po2, n) / (Math.pow(po2, n) + Math.pow(p50Value, n))) * 100;
      const x = 36 + (po2 / 100) * 280;
      const y = 175 - (sat / 100) * 140;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [p50Value]);

  const tissueOxygenDeliveryPct = useMemo(() => {
    // Compare arterial (100 mmHg) vs venous/tissue (40 mmHg) saturation
    const n = 2.7;
    const satArt = (Math.pow(100, n) / (Math.pow(100, n) + Math.pow(p50Value, n))) * 100;
    const satVen = (Math.pow(40, n) / (Math.pow(40, n) + Math.pow(p50Value, n))) * 100;
    return Math.max(10, Math.round(satArt - satVen));
  }, [p50Value]);

  // --- Quick Experiment Check with Pembahasan ---
  const [labQuizChoice, setLabQuizChoice] = useState<number | null>(null);
  const [completedLabs, setCompletedLabs] = useState<string[]>([]);

  const labQuiz = useMemo(() => {
    if (activeLab === 'physics_newton') {
      return {
        subject: 'Fisika',
        title: 'Hukum II Newton & Gesekan',
        prompt:
          'Jika gaya dorong F tetap sama tetapi massa kereta diperbesar 2 kali lipat, apa yang terjadi pada percepatan a?',
        options: [
          'Percepatan menjadi setengahnya (berbanding terbalik dengan massa)',
          'Percepatan menjadi dua kali lebih besar',
          'Percepatan selalu tetap konstan tidak tergantung massa',
          'Gaya gesek otomatis menjadi nol',
        ],
        correctIndex: 0,
        explanation:
          'Sesuai Hukum II Newton (a = ΣF / m), percepatan berbanding terbalik dengan massa benda. Bila massa digandakan dengan gaya total tetap, percepatan turun menjadi 1/2 kali semula.',
      };
    }
    if (activeLab === 'chemistry_ph') {
      return {
        subject: 'Kimia',
        title: 'Skala pH & Indikator Asam-Basa',
        prompt:
          'Sebuah larutan uji mengubah kertas lakmus merah menjadi biru dan memiliki pH = 11. Sifat larutan tersebut adalah...',
        options: [
          'Asam kuat dengan ion H+ dominan',
          'Netral seperti air suling',
          'Basa kuat dengan konsentrasi ion OH- tinggi',
          'Garam asam terhidrolisis',
        ],
        correctIndex: 2,
        explanation:
          'Larutan dengan pH > 7 bersifat basa dan mengubah lakmus merah menjadi biru. Pada pH 11, konsentrasi ion OH- jauh melebihi H+ sehingga tergolong basa kuat.',
      };
    }
    return {
      subject: 'Biologi',
      title: 'Efek Bohr pada Hemoglobin',
      prompt:
        'Saat otot berolahraga berat, kadar CO2 meningkat dan pH darah sedikit turun. Pergeseran Efek Bohr menyebabkan...',
        options: [
          'Hemoglobin mengikat oksigen lebih kuat dan tidak melepaskannya ke otot',
          'Kurva bergeser ke kanan sehingga lebih banyak O2 dilepaskan ke jaringan otot aktif',
          'Kapasitas paru-paru berhenti menyerap oksigen',
          'Nilai P50 turun menjadi nol',
        ],
        correctIndex: 1,
        explanation:
          'Penurunan pH dan kenaikan CO2 menggeser kurva disosiasi O2-Hb ke kanan (P50 naik). Afinitas Hb terhadap O2 menurun di jaringan sehingga pelepasan oksigen ke otot meningkat.',
      };
  }, [activeLab]);

  const handleClaimLabXp = () => {
    if (completedLabs.includes(activeLab)) return;
    setCompletedLabs((prev) => [...prev, activeLab]);
    onAwardXp?.(25, `Lab Virtual ${labQuiz.subject}`);
  };

  return (
    <div className="space-y-6">
      {/* Header & Experiment Selector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600">
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Laboratorium Virtual Sains Interaktif</span>
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Eksperimen Fisika, Kimia &amp; Biologi Real-Time
            </h2>
            <p className="text-xs text-slate-500">
              Ubah parameter percobaan, amati respon grafik/alat secara langsung, lalu uji pemahamanmu dengan pembahasan instan.
            </p>
          </div>

          <div className="font-mono-tabular text-xs font-semibold text-blue-600">
            {completedLabs.length} / 3 Eksperimen Selesai
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveLab('physics_newton');
              setLabQuizChoice(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              activeLab === 'physics_newton'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Atom className="h-3.5 w-3.5" />
            <span>Fisika: Hukum II Newton</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveLab('chemistry_ph');
              setLabQuizChoice(null);
              setSimRunning(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              activeLab === 'chemistry_ph'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Droplets className="h-3.5 w-3.5" />
            <span>Kimia: Titrasi &amp; Skala pH</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveLab('biology_bohr');
              setLabQuizChoice(null);
              setSimRunning(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              activeLab === 'biology_bohr'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <HeartPulse className="h-3.5 w-3.5" />
            <span>Biologi: Efek Bohr Oksigen</span>
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive Visual Stage */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-4">
          {activeLab === 'physics_newton' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Lintasan Kereta Dinamika (0 – 100 m)
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    F_total = F_dorong ({forceN} N) − f_gesek ({frictionForce} N) = {netForce} N
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-bold text-blue-700">
                  {acceleration > 0 ? 'NOMINAL · BERGERAK' : 'DIAM · ΣF = 0'}
                </span>
              </div>

              {/* SVG Physics Track */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <svg viewBox="0 0 460 150" className="w-full h-40">
                  {/* Track & distance markers */}
                  <line x1="20" y1="115" x2="440" y2="115" stroke="#94a3b8" strokeWidth="3" />
                  {[0, 25, 50, 75, 100].map((m) => {
                    const x = 35 + (m / 100) * 380;
                    return (
                      <g key={m}>
                        <line x1={x} y1="115" x2={x} y2="122" stroke="#64748b" strokeWidth="1.5" />
                        <text
                          x={x}
                          y="136"
                          textAnchor="middle"
                          fontSize="10"
                          fill="#64748b"
                          fontFamily="monospace"
                        >
                          {m}m
                        </text>
                      </g>
                    );
                  })}

                  {/* Moving Cart */}
                  {(() => {
                    const cartX = 35 + (cartPosM / 100) * 365;
                    return (
                      <g transform={`translate(${cartX}, 62)`}>
                        <rect
                          x="-24"
                          y="0"
                          width="56"
                          height="34"
                          rx="6"
                          fill="#2563eb"
                          stroke="#1d4ed8"
                          strokeWidth="2"
                        />
                        <text
                          x="4"
                          y="21"
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="bold"
                          fill="#ffffff"
                          fontFamily="monospace"
                        >
                          {massKg} kg
                        </text>
                        <circle cx="-12" cy="41" r="7" fill="#1e293b" />
                        <circle cx="20" cy="41" r="7" fill="#1e293b" />
                        {/* Force Arrow */}
                        {forceN > 0 ? (
                          <g>
                            <line
                              x1="34"
                              y1="17"
                              x2={34 + Math.min(52, forceN * 0.55)}
                              y2="17"
                              stroke="#059669"
                              strokeWidth="3"
                            />
                            <text
                              x={38 + Math.min(52, forceN * 0.55)}
                              y="20"
                              fontSize="10"
                              fontWeight="bold"
                              fill="#059669"
                              fontFamily="monospace"
                            >
                              {forceN}N
                            </text>
                          </g>
                        ) : null}
                      </g>
                    );
                  })()}
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Percepatan (a)</div>
                  <div className="font-mono-tabular text-base font-bold text-blue-700">
                    {acceleration} m/s²
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Kecepatan (v)</div>
                  <div className="font-mono-tabular text-base font-bold text-slate-900">
                    {velocityMs.toFixed(1)} m/s
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Jarak &amp; Waktu</div>
                  <div className="font-mono-tabular text-sm font-bold text-slate-900">
                    {cartPosM.toFixed(1)} m · {elapsedSec.toFixed(1)} s
                  </div>
                </div>
              </div>
            </>
          ) : activeLab === 'chemistry_ph' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Gelas Kimia &amp; Uji Indikator pH
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    pH = −log[H+] · pH + pOH = 14
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-bold text-slate-800">
                  {phMeta.label} (pH {phLevel.toFixed(1)})
                </span>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 flex flex-col sm:flex-row items-center gap-6">
                {/* Interactive Beaker SVG */}
                <svg viewBox="0 0 160 170" className="w-36 h-40 shrink-0">
                  <path
                    d="M36 22 L124 22 L120 148 Q120 156 112 156 L48 156 Q40 156 40 148 Z"
                    fill="#ffffff"
                    stroke="#64748b"
                    strokeWidth="3"
                  />
                  <path
                    d="M42 74 L118 74 L117 146 Q117 152 111 152 L49 152 Q43 152 43 146 Z"
                    fill={phMeta.color}
                    fillOpacity="0.82"
                  />
                  {/* Calibration ticks */}
                  {[45, 75, 105, 135].map((y) => (
                    <line key={y} x1="46" y1={y} x2="60" y2={y} stroke="#475569" strokeWidth="1.5" />
                  ))}
                  <text
                    x="80"
                    y="120"
                    textAnchor="middle"
                    fontSize="16"
                    fontWeight="bold"
                    fill="#ffffff"
                    fontFamily="monospace"
                  >
                    pH {phLevel.toFixed(1)}
                  </text>
                </svg>

                <div className="flex-1 space-y-2.5 text-xs w-full">
                  <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
                    <div className="text-[11px] text-slate-500">Uji Kertas Lakmus</div>
                    <div className="font-semibold text-slate-900">{phMeta.lakmus}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
                    <div className="text-[11px] text-slate-500">Indikator Fenolftalein (PP)</div>
                    <div className="font-semibold text-slate-900">{phMeta.pp}</div>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{phMeta.note}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Nilai pH</div>
                  <div className="font-mono-tabular text-base font-bold text-blue-700">
                    {phLevel.toFixed(1)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">Nilai pOH</div>
                  <div className="font-mono-tabular text-base font-bold text-slate-900">
                    {pOhLevel.toFixed(1)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">[H+] (Molar)</div>
                  <div className="font-mono-tabular text-sm font-bold text-slate-900">
                    10^({hPlusExp}) M
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Kurva Disosiasi Oksigen–Hemoglobin (Efek Bohr)
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    Hb(O2)4 + H+ ⇌ HbH+ + 4O2 · P50 = {p50Value} mmHg
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-bold text-blue-700">
                  {p50Value > 30 ? '▲ PERGESERAN KANAN (OLAHRAGA)' : '● KONDISI NORMAL'}
                </span>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <svg viewBox="0 0 340 205" className="w-full h-48">
                  {/* Grid & Axes */}
                  <line x1="36" y1="25" x2="36" y2="175" stroke="#64748b" strokeWidth="2" />
                  <line x1="36" y1="175" x2="320" y2="175" stroke="#64748b" strokeWidth="2" />
                  {[0, 50, 100].map((val) => {
                    const y = 175 - (val / 100) * 140;
                    return (
                      <g key={val}>
                        <line x1="36" y1={y} x2="316" y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                        <text x="28" y={y + 3} textAnchor="end" fontSize="9" fill="#64748b">
                          {val}%
                        </text>
                      </g>
                    );
                  })}
                  <text x="175" y="196" textAnchor="middle" fontSize="10" fill="#475569">
                    Tekanan Parsial O2 (pO2 mmHg: 0 → 100)
                  </text>
                  {/* Dissociation Polyline */}
                  <polyline
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={curvePoints}
                  />
                  {/* P50 Marker */}
                  <circle
                    cx={36 + (p50Value / 100) * 280}
                    cy={175 - 0.5 * 140}
                    r="5"
                    fill="#dc2626"
                  />
                  <text
                    x={36 + (p50Value / 100) * 280 + 8}
                    y={175 - 0.5 * 140 + 3}
                    fontSize="10"
                    fontWeight="bold"
                    fill="#dc2626"
                    fontFamily="monospace"
                  >
                    P50={p50Value}
                  </text>
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">pH Darah</div>
                  <div className="font-mono-tabular text-base font-bold text-slate-900">
                    {bloodPh.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">pCO2 Darah</div>
                  <div className="font-mono-tabular text-base font-bold text-slate-900">
                    {pCo2} mmHg
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[11px] text-slate-500">O2 Dilepas ke Otot</div>
                  <div className="font-mono-tabular text-base font-bold text-emerald-700">
                    {tissueOxygenDeliveryPct}%
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right: Parameter Controls + Quick Verification Check */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h3 className="font-display text-base font-bold text-slate-900">
              Panel Kendali Eksperimen
            </h3>

            {activeLab === 'physics_newton' ? (
              <div className="space-y-3.5 text-xs">
                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Gaya Dorong (F)</span>
                    <span className="font-mono-tabular text-blue-700">{forceN} N</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={forceN}
                    onChange={(e) => setForceN(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Massa Kereta (m)</span>
                    <span className="font-mono-tabular text-blue-700">{massKg} kg</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={20}
                    value={massKg}
                    onChange={(e) => setMassKg(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Koefisien Gesek Lantai (μ)</span>
                    <span className="font-mono-tabular text-blue-700">{frictionMu.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.4}
                    step={0.05}
                    value={frictionMu}
                    onChange={(e) => setFrictionMu(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSimRunning((r) => !r)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                  >
                    {simRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{simRunning ? 'Jeda Simulasi' : 'Jalankan Kereta'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetPhysics}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            ) : activeLab === 'chemistry_ph' ? (
              <div className="space-y-3.5 text-xs">
                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Skala pH Larutan</span>
                    <span className="font-mono-tabular text-blue-700">{phLevel.toFixed(1)} pH</span>
                  </div>
                  <input
                    type="range"
                    min={1.0}
                    max={14.0}
                    step={0.5}
                    value={phLevel}
                    onChange={(e) => setPhLevel(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'HCl (pH 1.5)', val: 1.5 },
                    { label: 'Cuka (pH 3.0)', val: 3.0 },
                    { label: 'Air Murni (pH 7.0)', val: 7.0 },
                    { label: 'NaOH (pH 13.0)', val: 13.0 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setPhLevel(preset.val)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3.5 text-xs">
                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Tingkat pH Darah</span>
                    <span className="font-mono-tabular text-blue-700">{bloodPh.toFixed(2)} pH</span>
                  </div>
                  <input
                    type="range"
                    min={7.0}
                    max={7.6}
                    step={0.05}
                    value={bloodPh}
                    onChange={(e) => setBloodPh(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Tekanan Parsial CO2 (pCO2)</span>
                    <span className="font-mono-tabular text-blue-700">{pCo2} mmHg</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={80}
                    step={5}
                    value={pCo2}
                    onChange={(e) => setPCo2(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBloodPh(7.4);
                      setPCo2(40);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-blue-50 cursor-pointer"
                  >
                    Istirahat Normal (pH 7.4)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBloodPh(7.15);
                      setPCo2(65);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-blue-50 cursor-pointer"
                  >
                    Aktivitas Sprint (Asam Laktat)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Quick Lab Verification Quiz + Pembahasan */}
          <div className="border-t border-slate-100 pt-4 space-y-2.5">
            <div className="text-xs font-bold text-slate-900">
              Uji Pemahaman Eksperimen ({labQuiz.subject})
            </div>
            <p className="text-xs text-slate-700">{labQuiz.prompt}</p>
            <div className="space-y-1.5">
              {labQuiz.options.map((opt, idx) => {
                const chosen = labQuizChoice === idx;
                const isKey = labQuizChoice !== null && idx === labQuiz.correctIndex;
                const isWrong = labQuizChoice !== null && chosen && idx !== labQuiz.correctIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLabQuizChoice(idx)}
                    className={`w-full text-left rounded-lg border px-3 py-2 text-xs cursor-pointer ${
                      isKey
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold'
                        : isWrong
                        ? 'border-rose-500 bg-rose-50 text-rose-900 font-semibold'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}. {opt}
                  </button>
                );
              })}
            </div>

            {labQuizChoice !== null ? (
              <div
                className={`rounded-xl border px-3 py-2 text-xs ${
                  labQuizChoice === labQuiz.correctIndex
                    ? 'border-emerald-200 bg-emerald-50/70 text-slate-800'
                    : 'border-rose-200 bg-rose-50/70 text-slate-800'
                }`}
              >
                <div
                  className={`font-bold ${
                    labQuizChoice === labQuiz.correctIndex ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {labQuizChoice === labQuiz.correctIndex
                    ? 'Benar — Pembahasan'
                    : `Kurang Tepat — Pembahasan (Kunci ${String.fromCharCode(
                        65 + labQuiz.correctIndex
                      )})`}
                </div>
                <p className="mt-0.5">{labQuiz.explanation}</p>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {onAddTargetTask ? (
                <button
                  type="button"
                  onClick={() =>
                    onAddTargetTask(
                      `Praktikum Lab Virtual: ${labQuiz.title}`,
                      labQuiz.subject,
                      'praktikum',
                      30
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  <span>+ Timer 5 Jam</span>
                </button>
              ) : null}
              <button
                type="button"
                disabled={completedLabs.includes(activeLab)}
                onClick={handleClaimLabXp}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  {completedLabs.includes(activeLab)
                    ? 'Eksperimen Tercatat (+25 XP)'
                    : 'Selesaikan Eksperimen (+25 XP)'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
