import { CheckCircle2, Clock, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { pelajarVoice } from '../lib/voice';
import { Character2D } from './Character2D';

interface SchoolTutorialModalProps {
  studentName: string;
  dreamGoal: string;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onComplete: () => void;
}

interface DualTutorialStep {
  title: string;
  location: string;
  kikiLine: string;
  danielLine: string;
  highlights: Array<{ label: string; detail: string }>;
  choices: Array<{
    label: string;
    kikiReply: string;
    danielReply: string;
  }>;
}

export function SchoolTutorialModal({
  studentName,
  dreamGoal,
  voiceEnabled,
  onToggleVoice,
  onComplete,
}: SchoolTutorialModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [pickedChoice, setPickedChoice] = useState<number | null>(null);
  const [activeSpeaker, setActiveSpeaker] = useState<'kiki' | 'daniel' | null>('kiki');
  const [kikiChars, setKikiChars] = useState(0);
  const [danielChars, setDanielChars] = useState(0);

  const tokenRef = useRef(0);

  const steps: DualTutorialStep[] = [
    {
      title: 'Selamat Datang! Semua Dimulai dari Nol (0 XP · Level 0)',
      location: 'Ruang Kelas 2D PELAJAR AI',
      kikiLine: `Hai ${studentName}! Aku Kiki. Di sini semua progresmu dimulai bersih dari nol — nol XP, Level nol, buat ngejar cita-cita ${dreamGoal}!`,
      danielLine: `Dan aku Daniel! Santai aja, tinggal pilih satu tugas di TARGET+ lalu nyalain Timer 5 Jam untuk kumpulin XP pertamamu.`,
      highlights: [
        { label: 'Mulai dari Nol', detail: 'Semua skor, XP, lencana, dan target mingguan dimulai dari 0.' },
        { label: 'Dua Pemandu 2D', detail: 'Kiki & Daniel punya dua dialog dan siap diajak bicara kapan saja.' },
      ],
      choices: [
        {
          label: 'Halo Kiki & Daniel! Bagaimana cara cepat mendapatkan XP pertamaku?',
          kikiReply:
            'Gampang kok! Mulai aja dari tugas ringan 25 XP, atau baca satu materi di Learning Materials untuk langsung dapat XP pertamamu!',
          danielReply:
            'Terus aktifin Timer 5 Jam di tugasmu ya, selesain sebelum waktunya habis biar levelmu langsung naik.',
        },
        {
          label: 'Aku siap belajar dari nol! Apakah kalian berdua bisa kutanya terus nanti?',
          kikiReply:
            'Tentu dong! Di Dashboard ada Ruang Interaksi 2D, dan kami juga selalu ada di sudut layar buat kamu ajak ngobrol.',
          danielReply:
            'Kamu bisa ketik pertanyaan atau pilih topik cepat kapan aja, nanti kami berdua jawab langsung pakai suara!',
        },
      ],
    },
    {
      title: 'Aturan Khusus Timer 5 Jam TARGET+ Sekolah',
      location: 'Perpustakaan & Lab Sains 2D',
      kikiLine:
        'Setiap Tugas Belajar punya batas Timer 5 Jam. Kalau selesai tepat waktu, kamu dapat tambahan XP, Level naik, dan Lencana baru!',
      danielLine:
        'Kalau ternyata 5 jamnya keburu habis, statusnya jadi Kedaluwarsa dan progres balik nol persen — jadi kamu bisa ngulang dengan fokus baru!',
      highlights: [
        { label: 'Selesai < 5 Jam', detail: 'Berhasil -> +XP, Level naik, Streak bertambah & Badge terbuka.' },
        { label: 'Habis 5 Jam', detail: 'Kedaluwarsa -> Progres kembali ke 0% dan bisa diulang.' },
      ],
      choices: [
        {
          label: 'Paham! Kalau waktu 5 jam habis, progres kembali 0% lalu bisa kuulangi.',
          kikiReply:
            'Sip, betul banget! Latihan disiplin 5 jam ini bantu kamu tetap konsisten ngejar cita-cita.',
          danielReply:
            'Yuk masuk ke kelas sekarang dan mulai petualangan belajarmu dari nol!',
        },
        {
          label: 'Fitur apa saja yang bisa langsung kucoba setelah tutorial ini?',
          kikiReply:
            'Banyak! Kamu bisa baca buku digital & tonton video materi, ikut kuis, atau diskusi bareng Adapto AI.',
          danielReply:
            'Bisa juga masuk Online Classroom buat chat live sama guru, dan pantau progresmu di Rapor Digital!',
        },
      ],
    },
  ];

  const step = steps[stepIdx];
  const isLast = stepIdx === steps.length - 1;

  useEffect(() => {
    pelajarVoice.setMuted(!voiceEnabled);
  }, [voiceEnabled]);

  const playPair = (kikiText: string, danielText: string) => {
    const token = ++tokenRef.current;
    pelajarVoice.stop();
    setKikiChars(0);
    setDanielChars(0);
    setActiveSpeaker('kiki');

    pelajarVoice.speakText(kikiText, 'kiki', {
      emotion: 'happy',
      onProgress: (c) => {
        if (tokenRef.current !== token) return;
        setKikiChars(c);
      },
      onDone: () => {
        if (tokenRef.current !== token) return;
        setKikiChars(kikiText.length);
        setActiveSpeaker('daniel');
        pelajarVoice.speakText(danielText, 'daniel', {
          emotion: 'explaining',
          onProgress: (c) => {
            if (tokenRef.current !== token) return;
            setDanielChars(c);
          },
          onDone: () => {
            if (tokenRef.current !== token) return;
            setDanielChars(danielText.length);
            setActiveSpeaker(null);
          },
        });
      },
    });
  };

  useEffect(() => {
    playPair(step.kikiLine, step.danielLine);
    return () => {
      tokenRef.current += 1;
      pelajarVoice.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIdx]);

  const handlePickChoice = (idx: number) => {
    setPickedChoice(idx);
    const choice = step.choices[idx];
    playPair(choice.kikiReply, choice.danielReply);
  };

  const activeKikiText =
    pickedChoice !== null ? step.choices[pickedChoice].kikiReply : step.kikiLine;
  const activeDanielText =
    pickedChoice !== null ? step.choices[pickedChoice].danielReply : step.danielLine;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 px-6 py-4 text-white flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium text-blue-100">
              Tutorial Awal 2D · {step.location}
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold">{step.title}</h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleVoice}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-white cursor-pointer"
            >
              {voiceEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-blue-600" />
                  <span>Suara Aktif</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-slate-500" />
                  <span>Suara Mati</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                tokenRef.current += 1;
                pelajarVoice.stop();
                onComplete();
              }}
              aria-label="Tutup Tutorial"
              className="rounded-lg bg-white/95 p-1.5 text-slate-700 hover:bg-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto bg-slate-50/50">
          {/* Dual 2D Character Stage + Two Dialogues */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className={`rounded-2xl border bg-white p-4 flex items-center gap-3.5 transition-all ${
                activeSpeaker === 'kiki'
                  ? 'border-blue-600 ring-2 ring-blue-100'
                  : 'border-slate-200'
              }`}
            >
              <Character2D
                character="kiki"
                emotion="happy"
                isSpeaking={activeSpeaker === 'kiki'}
                facing="right"
                size="sm"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-xs font-bold text-blue-700">
                  Dialog 1 · Kiki {activeSpeaker === 'kiki' ? '(Berbicara)' : ''}
                </div>
                <p className="text-xs leading-relaxed text-slate-700">
                  “{activeKikiText.slice(0, kikiChars || activeKikiText.length)}”
                </p>
              </div>
            </div>

            <div
              className={`rounded-2xl border bg-white p-4 flex flex-row-reverse items-center gap-3.5 transition-all ${
                activeSpeaker === 'daniel'
                  ? 'border-blue-600 ring-2 ring-blue-100'
                  : 'border-slate-200'
              }`}
            >
              <Character2D
                character="daniel"
                emotion="explaining"
                isSpeaking={activeSpeaker === 'daniel'}
                facing="left"
                size="sm"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-xs font-bold text-slate-900">
                  Dialog 2 · Daniel {activeSpeaker === 'daniel' ? '(Berbicara)' : ''}
                </div>
                <p className="text-xs leading-relaxed text-slate-700">
                  “{activeDanielText.slice(0, danielChars || activeDanielText.length)}”
                </p>
              </div>
            </div>
          </div>

          {/* Key Mechanics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {step.highlights.map((h, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 bg-white p-3.5 flex items-start gap-2.5"
              >
                {i === 0 ? (
                  <Clock className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                ) : (
                  <Trophy className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-xs font-bold text-slate-900">{h.label}</div>
                  <div className="mt-0.5 text-xs text-slate-600">{h.detail}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Student Dialogue Choices */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">
              Berbicara dengan Kiki & Daniel (pilih respons pemain):
            </p>
            {step.choices.map((c, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handlePickChoice(idx)}
                className={`w-full rounded-xl border px-4 py-3 text-left text-xs font-semibold transition-colors cursor-pointer ${
                  pickedChoice === idx
                    ? 'border-blue-600 bg-blue-50 text-blue-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Footer Navigation */}
          <div className="flex items-center justify-between border-t border-slate-200 pt-4">
            <span className="font-mono-tabular text-xs text-slate-500">
              Langkah {stepIdx + 1} / {steps.length}
            </span>
            <div className="flex items-center gap-2">
              {stepIdx > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setStepIdx((s) => s - 1);
                    setPickedChoice(null);
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Kembali
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  tokenRef.current += 1;
                  pelajarVoice.stop();
                  if (!isLast) {
                    setStepIdx((s) => s + 1);
                    setPickedChoice(null);
                  } else {
                    onComplete();
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{isLast ? 'Mulai Belajar dari Nol!' : 'Lanjut ke Aturan 5 Jam'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
