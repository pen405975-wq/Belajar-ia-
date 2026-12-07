import {
  CheckCircle2,
  Clock,
  Gamepad2,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import {
  LANGUAGE_GAME_TRACKS,
  type LanguageChallenge,
  type LanguageGameTrack,
} from '../data/smkCurriculumData';
import { pelajarVoice } from '../lib/voice';
import type { TargetCategory } from '../types/pelajar';

interface LanguageGameArenaProps {
  voiceEnabled: boolean;
  onCompleteLanguageRound: (trackTitle: string, xpEarned: number) => void;
  onAddTargetTask: (title: string, subject: string, category: TargetCategory, xp: number) => void;
}

export function LanguageGameArena({
  voiceEnabled,
  onCompleteLanguageRound,
  onAddTargetTask,
}: LanguageGameArenaProps) {
  const [selectedTrack, setSelectedTrack] = useState<LanguageGameTrack>(LANGUAGE_GAME_TRACKS[0]);
  const [stepIdx, setStepIdx] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correctTotal, setCorrectTotal] = useState(0);
  const [roundDone, setRoundDone] = useState(false);

  // Sentence builder state
  const [pickedTokens, setPickedTokens] = useState<number[]>([]);
  // Listening choice state
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  // Pair match state
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [pairWrongFlash, setPairWrongFlash] = useState<string | null>(null);

  // Feedback state per step
  const [stepStatus, setStepStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [speaking, setSpeaking] = useState(false);

  const currentChallenge: LanguageChallenge | undefined = selectedTrack.challenges[stepIdx];

  const resetChallengeLocalState = () => {
    setPickedTokens([]);
    setSelectedChoice(null);
    setSelectedLeftId(null);
    setMatchedPairIds([]);
    setPairWrongFlash(null);
    setStepStatus('idle');
  };

  const selectTrack = (track: LanguageGameTrack) => {
    pelajarVoice.stop();
    setSelectedTrack(track);
    setStepIdx(0);
    setCombo(0);
    setCorrectTotal(0);
    setRoundDone(false);
    resetChallengeLocalState();
  };

  const handlePlayVoice = (text: string) => {
    if (!voiceEnabled) return;
    pelajarVoice.speakText(text, 'kiki', {
      emotion: 'explaining',
      onSpeakingChange: (s) => setSpeaking(s),
    });
  };

  const handleCheckSentence = () => {
    if (!currentChallenge || currentChallenge.type !== 'sentence_builder') return;
    const built = pickedTokens.map((idx) => currentChallenge.tokens[idx]);
    const isExact =
      built.length === currentChallenge.correctTokens.length &&
      built.every((word, i) => word === currentChallenge.correctTokens[i]);

    if (isExact) {
      setStepStatus('correct');
      setCombo((c) => c + 1);
      setCorrectTotal((t) => t + 1);
      if (voiceEnabled) handlePlayVoice(currentChallenge.voiceText);
    } else {
      setStepStatus('wrong');
      setCombo(0);
    }
  };

  const handleCheckListening = (choiceIdx: number) => {
    if (!currentChallenge || currentChallenge.type !== 'listening_choice' || stepStatus !== 'idle')
      return;
    setSelectedChoice(choiceIdx);
    if (choiceIdx === currentChallenge.correctIndex) {
      setStepStatus('correct');
      setCombo((c) => c + 1);
      setCorrectTotal((t) => t + 1);
    } else {
      setStepStatus('wrong');
      setCombo(0);
    }
  };

  const handleSelectRightPair = (rightPairId: string) => {
    if (!currentChallenge || currentChallenge.type !== 'pair_match' || !selectedLeftId) return;
    if (selectedLeftId === rightPairId) {
      const nextMatched = [...matchedPairIds, rightPairId];
      setMatchedPairIds(nextMatched);
      setSelectedLeftId(null);
      setPairWrongFlash(null);
      if (nextMatched.length === currentChallenge.pairs.length) {
        setStepStatus('correct');
        setCombo((c) => c + 1);
        setCorrectTotal((t) => t + 1);
      }
    } else {
      setPairWrongFlash(rightPairId);
      setCombo(0);
    }
  };

  const handleNextStep = () => {
    if (stepIdx + 1 < selectedTrack.challenges.length) {
      setStepIdx((i) => i + 1);
      resetChallengeLocalState();
    } else {
      setRoundDone(true);
      const earned = Math.max(20, selectedTrack.xpReward + combo * 5);
      onCompleteLanguageRound(selectedTrack.title, earned);
    }
  };

  return (
    <div className="space-y-6">
      {/* Track Selector Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {LANGUAGE_GAME_TRACKS.map((track) => {
          const active = track.id === selectedTrack.id;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => selectTrack(track)}
              className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer space-y-1.5 ${
                active
                  ? 'border-blue-600 bg-blue-50/70 shadow-xs'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                <span className="text-blue-600 truncate">{track.gradeTag}</span>
                <span className="font-mono-tabular text-slate-600 shrink-0">
                  +{track.xpReward} XP
                </span>
              </div>
              <h3 className="font-display text-sm font-bold text-slate-900 leading-snug">
                {track.title}
              </h3>
              <p className="text-[11px] text-slate-500 line-clamp-2">{track.description}</p>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Language Game Stage */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 text-xs font-semibold text-blue-600">
              <span>{selectedTrack.subjectTag}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedTrack.jpNote}</span>
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
              {selectedTrack.title}
            </h2>
          </div>

          <div className="flex items-center gap-4 font-mono-tabular text-xs font-bold">
            <span className="text-amber-600">Kombo: {combo}x</span>
            <span className="text-slate-600">
              Misi {Math.min(stepIdx + 1, selectedTrack.challenges.length)} /{' '}
              {selectedTrack.challenges.length}
            </span>
          </div>
        </div>

        {roundDone ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-emerald-800">
              <Gamepad2 className="h-6 w-6" />
              <h3 className="font-display text-xl font-bold">
                Misi Game Bahasa Selesai!
              </h3>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Skor ketepatan: <strong className="font-mono-tabular">{correctTotal}/{selectedTrack.challenges.length}</strong> misi tepat. Poin pengalaman (+XP) telah ditambahkan ke level Pelajar Nusantara milikmu!
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => selectTrack(selectedTrack)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Main Lagi</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onAddTargetTask(
                    `Latihan Bahasa: ${selectedTrack.title}`,
                    selectedTrack.subjectTag,
                    'cita_cita',
                    selectedTrack.xpReward
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Clock className="h-3.5 w-3.5 text-amber-600" />
                <span>Jadwalkan di Timer 5 Jam TARGET+</span>
              </button>
            </div>
          </div>
        ) : currentChallenge ? (
          <div className="space-y-5">
            {/* Mechanic 1: Word-Tile Sentence Builder */}
            {currentChallenge.type === 'sentence_builder' ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-blue-600">
                      Mode 1 · Susun Kalimat Cepat
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">
                      {currentChallenge.prompt}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Arti sasaran: &ldquo;{currentChallenge.indonesianMeaning}&rdquo;
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePlayVoice(currentChallenge.voiceText)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>{speaking ? 'Memutar...' : 'Dengar Pelafalan'}</span>
                  </button>
                </div>

                {/* Answer Tray */}
                <div className="min-h-16 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 flex flex-wrap gap-2 items-center">
                  {pickedTokens.length === 0 ? (
                    <span className="text-xs text-slate-400">
                      Ketuk potongan kata di bawah secara berurutan untuk menyusun kalimat...
                    </span>
                  ) : (
                    pickedTokens.map((tokIdx, pos) => (
                      <button
                        key={`${tokIdx}-${pos}`}
                        type="button"
                        disabled={stepStatus !== 'idle'}
                        onClick={() =>
                          setPickedTokens((prev) => prev.filter((_, pIdx) => pIdx !== pos))
                        }
                        className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold text-blue-800 shadow-xs hover:bg-red-50 hover:border-red-200 hover:text-red-700 cursor-pointer"
                      >
                        {currentChallenge.tokens[tokIdx]}
                      </button>
                    ))
                  )}
                </div>

                {/* Word Token Bank */}
                <div className="flex flex-wrap gap-2">
                  {currentChallenge.tokens.map((tok, idx) => {
                    const used = pickedTokens.includes(idx);
                    return (
                      <button
                        key={`${tok}-${idx}`}
                        type="button"
                        disabled={used || stepStatus !== 'idle'}
                        onClick={() => setPickedTokens((prev) => [...prev, idx])}
                        className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          used
                            ? 'border-slate-100 bg-slate-100 text-slate-300 cursor-default'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-blue-500 hover:text-blue-700'
                        }`}
                      >
                        {tok}
                      </button>
                    );
                  })}
                </div>

                {stepStatus === 'idle' ? (
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={pickedTokens.length === 0}
                      onClick={handleCheckSentence}
                      className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
                    >
                      Periksa Susunan Kalimat
                    </button>
                    <button
                      type="button"
                      onClick={() => setPickedTokens([])}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      Bersihkan
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Mechanic 2: Listening & Natural Voice Choice */}
            {currentChallenge.type === 'listening_choice' ? (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-semibold text-blue-600">
                    Mode 2 · Dengar &amp; Pilih Jawaban Tepat
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {currentChallenge.prompt}
                  </h3>
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-slate-900">
                      Audio Pemandu Alami (Kiki / Daniel)
                    </div>
                    <p className="text-xs text-slate-600">{currentChallenge.spokenSubtitle}</p>
                    {stepStatus !== 'idle' ? (
                      <p className="text-xs font-mono text-blue-800 pt-1">
                        Transkrip: &ldquo;{currentChallenge.spokenAudioText}&rdquo;
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePlayVoice(currentChallenge.spokenAudioText)}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer shrink-0"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>{speaking ? 'Sedang Bicara...' : 'Putar Suara Soal'}</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {currentChallenge.options.map((opt, idx) => {
                    const isPicked = selectedChoice === idx;
                    const isRight = idx === currentChallenge.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={stepStatus !== 'idle'}
                        onClick={() => handleCheckListening(idx)}
                        className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                          stepStatus !== 'idle' && isRight
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                            : stepStatus !== 'idle' && isPicked && !isRight
                            ? 'border-red-400 bg-red-50 text-red-900'
                            : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}. {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Mechanic 3: Quick Pair Matching */}
            {currentChallenge.type === 'pair_match' ? (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-semibold text-blue-600">
                    Mode 3 · Pasangkan Istilah &amp; Makna ({matchedPairIds.length}/
                    {currentChallenge.pairs.length} Cocok)
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {currentChallenge.prompt}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-500">Istilah</div>
                    {currentChallenge.pairs.map((p) => {
                      const done = matchedPairIds.includes(p.id);
                      const picked = selectedLeftId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={done}
                          onClick={() => {
                            setSelectedLeftId(p.id);
                            setPairWrongFlash(null);
                          }}
                          className={`w-full rounded-xl border px-4 py-3 text-left text-xs font-bold transition-colors cursor-pointer ${
                            done
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              : picked
                              ? 'border-blue-600 bg-blue-50 text-blue-800'
                              : 'border-slate-200 bg-white text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          {p.left}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-500">Arti / Padanan</div>
                    {[...currentChallenge.pairs]
                      .reverse()
                      .map((p) => {
                        const done = matchedPairIds.includes(p.id);
                        const wrong = pairWrongFlash === p.id;
                        return (
                          <button
                            key={`r-${p.id}`}
                            type="button"
                            disabled={done || !selectedLeftId}
                            onClick={() => handleSelectRightPair(p.id)}
                            className={`w-full rounded-xl border px-4 py-3 text-left text-xs font-semibold transition-colors cursor-pointer ${
                              done
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                : wrong
                                ? 'border-red-400 bg-red-50 text-red-800'
                                : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-65'
                            }`}
                          >
                            {p.right}
                          </button>
                        );
                      })}
                  </div>
                </div>
              </div>
            ) : null}

            {/* Step Feedback Banner & Next Action */}
            {stepStatus !== 'idle' ? (
              <div
                className={`rounded-xl border p-4 space-y-3 ${
                  stepStatus === 'correct'
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-amber-200 bg-amber-50/70'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {stepStatus === 'correct' ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-900">
                      {stepStatus === 'correct'
                        ? 'Tepat sekali! Kiki & Ana bangga dengan ketelitianmu.'
                        : 'Hampir tepat! Perhatikan catatan mentor di bawah ini.'}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      <Sparkles className="h-3.5 w-3.5 inline mr-1 text-blue-600" />
                      {currentChallenge.mentorNote}
                    </p>
                    {stepStatus === 'wrong' && currentChallenge.type === 'sentence_builder' ? (
                      <p className="text-xs font-semibold text-slate-900">
                        Susunan benar: {currentChallenge.correctTokens.join(' ')}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {stepStatus === 'wrong' && currentChallenge.type !== 'pair_match' ? (
                    <button
                      type="button"
                      onClick={resetChallengeLocalState}
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Coba Ulangi Soal Ini
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                  >
                    {stepIdx + 1 < selectedTrack.challenges.length
                      ? 'Lanjut ke Misi Berikutnya'
                      : 'Selesaikan Ronde & Klaim XP'}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
