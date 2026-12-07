import { Mic, MicOff, RotateCcw, Send, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { pelajarVoice } from '../lib/voice';
import { Character2D, type CharacterEmotion } from './Character2D';

interface DualDialogueStageProps {
  studentName: string;
  dreamGoal: string;
  xp: number;
  level: number;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
}

interface DualExchange {
  kikiLine: string;
  kikiEmotion: CharacterEmotion;
  danielLine: string;
  danielEmotion: CharacterEmotion;
}

export function DualDialogueStage({
  studentName,
  dreamGoal,
  xp,
  level,
  voiceEnabled,
  onToggleVoice,
}: DualDialogueStageProps) {
  const [exchange, setExchange] = useState<DualExchange>(() => ({
    kikiLine: `Hai ${studentName}! Sekarang progresmu masih di angka nol, baru Level ${level}. Aku Kiki, yuk kita mulai langkah pertama buat ngejar cita-cita ${dreamGoal}!`,
    kikiEmotion: 'happy',
    danielLine: `Bener kata Kiki! Aku Daniel siap nemenin. Coba pilih satu tugas di TARGET+, terus nyalain Timer 5 Jam buat ngumpulin XP pertamamu.`,
    danielEmotion: 'explaining',
  }));

  const [activeSpeaker, setActiveSpeaker] = useState<'kiki' | 'daniel' | null>(null);
  const [kikiChars, setKikiChars] = useState(0);
  const [danielChars, setDanielChars] = useState(0);
  const [playerInput, setPlayerInput] = useState('');
  const [lastPlayerLine, setLastPlayerLine] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [listeningMic, setListeningMic] = useState(false);

  const sequenceTokenRef = useRef(0);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    pelajarVoice.setMuted(!voiceEnabled);
  }, [voiceEnabled]);

  const playDualSequence = (next: DualExchange) => {
    const token = ++sequenceTokenRef.current;
    pelajarVoice.stop();
    setKikiChars(0);
    setDanielChars(0);
    setActiveSpeaker('kiki');

    pelajarVoice.speakText(next.kikiLine, 'kiki', {
      emotion: next.kikiEmotion,
      onProgress: (c) => {
        if (sequenceTokenRef.current !== token) return;
        setKikiChars(c);
      },
      onDone: () => {
        if (sequenceTokenRef.current !== token) return;
        setKikiChars(next.kikiLine.length);
        setActiveSpeaker('daniel');
        pelajarVoice.speakText(next.danielLine, 'daniel', {
          emotion: next.danielEmotion,
          onProgress: (c) => {
            if (sequenceTokenRef.current !== token) return;
            setDanielChars(c);
          },
          onDone: () => {
            if (sequenceTokenRef.current !== token) return;
            setDanielChars(next.danielLine.length);
            setActiveSpeaker(null);
          },
        });
      },
    });
  };

  useEffect(() => {
    playDualSequence(exchange);
    return () => {
      sequenceTokenRef.current += 1;
      pelajarVoice.stop();
    };
    // Play opening dual dialogue once when stage mounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitPlayerSpeech = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setLastPlayerLine(trimmed);
    setPlayerInput('');
    setLoading(true);

    try {
      const resp = await fetch('/api/ai/dual-dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          dreamGoal,
          xp,
          level,
          question: trimmed,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.kikiLine && data.danielLine) {
        const next: DualExchange = {
          kikiLine: data.kikiLine,
          kikiEmotion: (data.kikiEmotion as CharacterEmotion) || 'happy',
          danielLine: data.danielLine,
          danielEmotion: (data.danielEmotion as CharacterEmotion) || 'explaining',
        };
        setExchange(next);
        playDualSequence(next);
        return;
      }
      throw new Error('Fallback');
    } catch {
      const fallback: DualExchange = {
        kikiLine: `Pertanyaan bagus, ${studentName}! Kita mulai perlahan dari 0 XP dengan memilih satu materi atau tugas ringan yang paling kamu sukai untuk cita-cita ${dreamGoal}.`,
        kikiEmotion: 'encouraging',
        danielLine: `Betul sekali. Nyalakan Timer 5 Jam pada tugas itu, selesaikan tepat waktu agar XP langsung masuk, atau jika waktu habis ulangi lagi dari 0% tanpa ragu!`,
        danielEmotion: 'explaining',
      };
      setExchange(fallback);
      playDualSequence(fallback);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMic = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
    };

    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) return;

    if (listeningMic && recognitionRef.current) {
      recognitionRef.current.stop();
      setListeningMic(false);
      return;
    }

    const rec = new SR();
    rec.lang = 'id-ID';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript.trim()) {
        submitPlayerSpeech(transcript.trim());
      }
    };
    rec.onend = () => setListeningMic(false);
    rec.onerror = () => setListeningMic(false);
    recognitionRef.current = rec;
    setListeningMic(true);
    rec.start();
  };

  const supportsSpeechRec =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const quickTopics = [
    'Bagaimana cara mulai belajar dari nol?',
    'Jelaskan cara kerja Timer 5 Jam!',
    `Beri kami tips menuju cita-cita ${dreamGoal}!`,
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4 bg-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Ruang Interaksi 2D — Dua Dialog Bersama Kiki & Daniel
            </h2>
            <p className="text-xs text-slate-500">
              Dua karakter 2D berbicara langsung dengan pemain melalui suara & teks sinkron
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => playDualSequence(exchange)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-blue-600" />
            <span>Putar Ulang Suara</span>
          </button>
          <button
            type="button"
            onClick={onToggleVoice}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              voiceEnabled
                ? 'border-blue-200 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            {voiceEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                <span>Suara Aktif</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5" />
                <span>Suara Mati</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2D School Classroom Stage with Dual Characters & Two Dialogues */}
      <div className="relative bg-gradient-to-b from-blue-50/70 via-slate-50 to-white px-4 sm:px-6 pt-5 pb-6 space-y-5">
        {/* Subtle 2D School Chalkboard & Classroom Decor */}
        <div className="mx-auto max-w-2xl rounded-xl border-4 border-amber-800/30 bg-emerald-900 px-5 py-3 text-center text-white shadow-inner">
          <p className="text-[11px] font-medium text-emerald-200">
            Papan Kelas 2D · Mulai Perjalanan Belajar dari Nol
          </p>
          <p className="font-display text-sm font-bold tracking-wide">
            Level {level} · {xp} XP · Cita-Cita: {dreamGoal}
          </p>
        </div>

        {/* Two 2D Characters + Two Dialogue Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {/* Dialog 1: Kiki (Left 2D Character) */}
          <div
            className={`rounded-2xl border p-4 bg-white transition-all flex flex-col sm:flex-row items-center sm:items-stretch gap-4 ${
              activeSpeaker === 'kiki'
                ? 'border-blue-600 ring-2 ring-blue-100 shadow-sm'
                : 'border-slate-200'
            }`}
          >
            <div className="shrink-0 flex flex-col items-center justify-end rounded-xl bg-blue-50/60 px-3 pt-2 pb-1 border border-blue-100">
              <Character2D
                character="kiki"
                emotion={exchange.kikiEmotion}
                isSpeaking={activeSpeaker === 'kiki'}
                facing="right"
                size="md"
              />
            </div>

            <div className="flex-1 flex flex-col justify-between space-y-3 min-w-0">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-blue-700">
                    Dialog 1 · Kiki (Pemandu Sekolah)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      sequenceTokenRef.current += 1;
                      setActiveSpeaker('kiki');
                      pelajarVoice.speakText(exchange.kikiLine, 'kiki', {
                        onProgress: (c) => setKikiChars(c),
                        onDone: () => setActiveSpeaker(null),
                      });
                    }}
                    title="Dengarkan suara Kiki"
                    className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-blue-600 hover:bg-blue-50 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-slate-800">
                  “{exchange.kikiLine.slice(0, kikiChars || exchange.kikiLine.length)}”
                </p>
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                {activeSpeaker === 'kiki'
                  ? 'Kiki sedang berbicara denganmu...'
                  : 'Fokus: Strategi belajar & cita-cita'}
              </div>
            </div>
          </div>

          {/* Dialog 2: Daniel (Right 2D Character) */}
          <div
            className={`rounded-2xl border p-4 bg-white transition-all flex flex-col sm:flex-row-reverse items-center sm:items-stretch gap-4 ${
              activeSpeaker === 'daniel'
                ? 'border-blue-600 ring-2 ring-blue-100 shadow-sm'
                : 'border-slate-200'
            }`}
          >
            <div className="shrink-0 flex flex-col items-center justify-end rounded-xl bg-slate-100/80 px-3 pt-2 pb-1 border border-slate-200">
              <Character2D
                character="daniel"
                emotion={exchange.danielEmotion}
                isSpeaking={activeSpeaker === 'daniel'}
                facing="left"
                size="md"
              />
            </div>

            <div className="flex-1 flex flex-col justify-between space-y-3 min-w-0">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">
                    Dialog 2 · Daniel (Pemandu Sains & Timer)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      sequenceTokenRef.current += 1;
                      setActiveSpeaker('daniel');
                      pelajarVoice.speakText(exchange.danielLine, 'daniel', {
                        onProgress: (c) => setDanielChars(c),
                        onDone: () => setActiveSpeaker(null),
                      });
                    }}
                    title="Dengarkan suara Daniel"
                    className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-blue-600 hover:bg-blue-50 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-slate-800">
                  “{exchange.danielLine.slice(0, danielChars || exchange.danielLine.length)}”
                </p>
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                {activeSpeaker === 'daniel'
                  ? 'Daniel sedang berbicara denganmu...'
                  : 'Fokus: Matematika, Sains & Target 5 Jam'}
              </div>
            </div>
          </div>
        </div>

        {/* Player Interaction Bar: Quick Topics + Free Voice/Text Talk */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
          {lastPlayerLine ? (
            <div className="flex items-center gap-3 rounded-xl bg-blue-50/60 border border-blue-100 px-3.5 py-2 text-xs text-slate-700">
              <Character2D character="player" size="sm" className="w-8 h-10 shrink-0" />
              <div>
                <span className="font-bold text-blue-700">{studentName} (Kamu):</span>{' '}
                <span>“{lastPlayerLine}”</span>
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {quickTopics.map((topic, idx) => (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={() => submitPlayerSpeech(topic)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors cursor-pointer"
              >
                {topic}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitPlayerSpeech(playerInput);
            }}
            className="flex gap-2"
          >
            {supportsSpeechRec ? (
              <button
                type="button"
                onClick={handleToggleMic}
                title="Bicara langsung menggunakan mikrofon"
                className={`inline-flex items-center justify-center rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  listeningMic
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {listeningMic ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
            ) : null}

            <input
              type="text"
              value={playerInput}
              onChange={(e) => setPlayerInput(e.target.value)}
              placeholder={`Bicara dengan Kiki & Daniel sebagai ${studentName}...`}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !playerInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{loading ? 'Menjawab...' : 'Bicara'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
