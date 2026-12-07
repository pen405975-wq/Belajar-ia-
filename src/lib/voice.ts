export type GuideSpeakerId = 'kiki' | 'daniel' | 'randy' | 'ana' | 'adapto' | 'teacher';
export type GuideVoiceEmotion = 'happy' | 'explaining' | 'encouraging' | 'thinking';

interface PhraseChunk {
  spoken: string;
  startIndex: number;
  endIndex: number;
  pauseAfterMs: number;
  intonation: 'question' | 'excited' | 'calm' | 'normal';
}

function normalizeForNaturalSpeech(raw: string): string {
  return raw
    .replace(/\[|\]|<[^>]+>/g, '')
    .replace(/TARGET\+/gi, 'Target Plus')
    .replace(/\bLv\.?\s*(\d+)/gi, 'Level $1')
    .replace(/\bXP\b/g, 'eks pi')
    .replace(/\bSMK\b/g, 'S M K')
    .replace(/\bBSE\b/g, 'buku digital')
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\s*&\s*/g, ' dan ')
    .replace(/\s*·\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitConversationalPhrases(originalText: string): PhraseChunk[] {
  const chunks: PhraseChunk[] = [];
  // Match natural clause boundaries: sentence endings or comma/dash pauses on longer lines
  const regex = /[^.!?]+(?:[.!?]+|$)/g;
  let sentenceMatch: RegExpExecArray | null;

  while ((sentenceMatch = regex.exec(originalText)) !== null) {
    const sentenceRaw = sentenceMatch[0];
    const sentenceStart = sentenceMatch.index;
    const trimmedSentence = sentenceRaw.trim();
    if (!trimmedSentence) continue;

    // Further split long sentences (> 70 chars) at commas for natural breathing pauses
    if (trimmedSentence.length > 68 && trimmedSentence.includes(',')) {
      const subRegex = /[^,]+(?:,+|$)/g;
      let subMatch: RegExpExecArray | null;
      while ((subMatch = subRegex.exec(sentenceRaw)) !== null) {
        const subRaw = subMatch[0];
        const cleanSpoken = normalizeForNaturalSpeech(subRaw);
        if (!cleanSpoken) continue;
        const absStart = sentenceStart + subMatch.index;
        const absEnd = absStart + subRaw.length;
        const endsWithPunct = /[.!?]\s*$/.test(subRaw);
        const isQuestion = /\?\s*$/.test(subRaw);
        const isExcited = /!\s*$/.test(subRaw);
        chunks.push({
          spoken: cleanSpoken,
          startIndex: absStart,
          endIndex: absEnd,
          pauseAfterMs: endsWithPunct ? 190 : 105,
          intonation: isQuestion ? 'question' : isExcited ? 'excited' : 'normal',
        });
      }
    } else {
      const cleanSpoken = normalizeForNaturalSpeech(sentenceRaw);
      if (!cleanSpoken) continue;
      const isQuestion = /\?\s*$/.test(sentenceRaw);
      const isExcited = /!\s*$/.test(sentenceRaw);
      chunks.push({
        spoken: cleanSpoken,
        startIndex: sentenceStart,
        endIndex: sentenceStart + sentenceRaw.length,
        pauseAfterMs: 185,
        intonation: isQuestion ? 'question' : isExcited ? 'excited' : 'normal',
      });
    }
  }

  return chunks;
}

function scoreVoiceForSpeaker(voice: SpeechSynthesisVoice, speakerId: GuideSpeakerId): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  let score = 0;

  if (lang === 'id-id') score += 120;
  else if (lang.startsWith('id')) score += 95;
  else if (lang.startsWith('ms')) score += 30;
  else return -1000; // avoid pronouncing Indonesian with an English robotic accent

  // Strongly prefer natural/neural voices over mechanical OS engines
  if (name.includes('natural')) score += 80;
  if (name.includes('online')) score += 60;
  if (name.includes('google')) score += 55;
  if (name.includes('neural') || name.includes('wavenet')) score += 60;
  if (name.includes('damayanti')) score += 45;
  if (name.includes('gadis') || name.includes('ardi')) score += 50;

  // Penalize robotic/legacy synthesizers
  if (name.includes('espeak') || name.includes('compact') || name.includes('pico')) {
    score -= 90;
  }

  const isFemaleHint =
    name.includes('gadis') ||
    name.includes('female') ||
    name.includes('damayanti') ||
    name.includes('siti') ||
    name.includes('wanita') ||
    name.includes('putri');
  const isMaleHint =
    name.includes('ardi') ||
    name.includes('male') ||
    name.includes('pria') ||
    name.includes('budi') ||
    name.includes('andika');

  if (speakerId === 'kiki' || speakerId === 'ana' || speakerId === 'adapto') {
    if (isFemaleHint) score += 35;
    if (isMaleHint) score -= 20;
  } else {
    if (isMaleHint) score += 35;
    if (isFemaleHint) score -= 20;
  }

  return score;
}

class PelajarVoiceEngine {
  private muted = false;
  private activeAudio: HTMLAudioElement | null = null;
  private activeCancel: (() => void) | null = null;
  private cache = new Map<string, string>();
  private ttsCooldownUntil = 0;
  private voicesLoaded = false;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list.length > 0) this.voicesLoaded = true;
        window.speechSynthesis.addEventListener?.('voiceschanged', () => {
          this.voicesLoaded = true;
        });
      } catch {
        // ignore
      }
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) this.stop();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public stop() {
    if (this.activeCancel) {
      const fn = this.activeCancel;
      this.activeCancel = null;
      fn();
    }
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.src = '';
      } catch {
        // ignore stop errors
      }
      this.activeAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  private async ensureVoicesReady(): Promise<SpeechSynthesisVoice[]> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    const current = window.speechSynthesis.getVoices();
    if (current.length > 0 || this.voicesLoaded) return current;

    return new Promise((resolve) => {
      const done = () => {
        this.voicesLoaded = true;
        resolve(window.speechSynthesis.getVoices());
      };
      const timer = window.setTimeout(done, 240);
      try {
        window.speechSynthesis.addEventListener(
          'voiceschanged',
          () => {
            window.clearTimeout(timer);
            done();
          },
          { once: true }
        );
      } catch {
        window.clearTimeout(timer);
        done();
      }
    });
  }

  private pickNaturalVoice(
    voices: SpeechSynthesisVoice[],
    speakerId: GuideSpeakerId
  ): SpeechSynthesisVoice | null {
    let best: SpeechSynthesisVoice | null = null;
    let bestScore = -999;

    for (const v of voices) {
      const s = scoreVoiceForSpeaker(v, speakerId);
      if (s > bestScore) {
        bestScore = s;
        best = v;
      }
    }
    return bestScore > -500 ? best : null;
  }

  private async fetchTtsWav(
    text: string,
    speakerId: GuideSpeakerId,
    emotion?: GuideVoiceEmotion,
    signal?: AbortSignal
  ): Promise<string | null> {
    const clean = normalizeForNaturalSpeech(text);
    if (!clean) return null;

    const key = `${speakerId}|${emotion || 'default'}|${clean}`;
    const cached = this.cache.get(key);
    if (cached) return cached;

    if (Date.now() < this.ttsCooldownUntil) {
      return null;
    }

    try {
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 5500);
      if (signal) {
        signal.addEventListener('abort', () => ctrl.abort(), { once: true });
      }
      const resp = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({ text: clean, speakerId, emotion }),
      });
      window.clearTimeout(timer);
      if (resp.status === 429) {
        // Avoid spamming 429 requests and immediately use natural local voice for 60s
        this.ttsCooldownUntil = Date.now() + 60_000;
        return null;
      }
      if (!resp.ok) return null;
      const data = await resp.json();
      if (!data?.audioBase64) return null;
      const url = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
      if (this.cache.size >= 80) {
        const first = this.cache.keys().next().value;
        if (first) this.cache.delete(first);
      }
      this.cache.set(key, url);
      return url;
    } catch {
      return null;
    }
  }

  private startConversationalWebSpeech(
    originalText: string,
    speakerId: GuideSpeakerId,
    emotion: GuideVoiceEmotion | undefined,
    onCharProgress: (chars: number) => void,
    onDone: () => void
  ): (() => void) | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return null;
    }

    const phrases = splitConversationalPhrases(originalText);
    if (phrases.length === 0) return null;

    let cancelled = false;
    let phraseTimerId: number | null = null;
    let tickId: number | null = null;
    let safetyId: number | null = null;

    const cleanup = () => {
      cancelled = true;
      if (phraseTimerId !== null) window.clearTimeout(phraseTimerId);
      if (tickId !== null) window.clearInterval(tickId);
      if (safetyId !== null) window.clearTimeout(safetyId);
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    };

    this.ensureVoicesReady().then((voices) => {
      if (cancelled) return;

      const selectedVoice = this.pickNaturalVoice(voices, speakerId);
      const idCount = voices.filter((v) => v.lang.toLowerCase().startsWith('id')).length;
      const sharingSingleVoice = idCount <= 1;

      // Keep pitch very natural (subtle warmth, zero robotic chipmunk/bass distortion)
      const isFemaleSpeaker = speakerId === 'kiki' || speakerId === 'ana';
      const isMaleSpeaker = speakerId === 'daniel' || speakerId === 'randy';
      const basePitch = isFemaleSpeaker
        ? sharingSingleVoice
          ? 1.04
          : 1.01
        : isMaleSpeaker
        ? sharingSingleVoice
          ? 0.94
          : 0.97
        : 1.0;

      const baseRate = isFemaleSpeaker
        ? emotion === 'happy'
          ? 1.02
          : 1.0
        : isMaleSpeaker
        ? emotion === 'explaining'
          ? 0.97
          : 0.98
        : 1.0;

      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }

      let idx = 0;

      const speakNextPhrase = () => {
        if (cancelled) return;
        if (idx >= phrases.length) {
          onDone();
          return;
        }

        const chunk = phrases[idx];
        idx += 1;

        const utter = new SpeechSynthesisUtterance(chunk.spoken);
        utter.lang = 'id-ID';
        if (selectedVoice) utter.voice = selectedVoice;

        // Subtle phrase-level expressive inflection so it sounds alive
        let pitchDelta = 0;
        let rateMult = 1.0;
        if (chunk.intonation === 'question') {
          pitchDelta = 0.035;
          rateMult = 0.99;
        } else if (chunk.intonation === 'excited') {
          pitchDelta = 0.025;
          rateMult = 1.02;
        } else if (idx === 1) {
          pitchDelta = 0.015;
        }

        utter.pitch = Math.min(1.12, Math.max(0.88, basePitch + pitchDelta));
        utter.rate = Math.min(1.12, Math.max(0.9, baseRate * rateMult));
        utter.volume = 1.0;

        let phraseDone = false;
        let pos = chunk.startIndex;
        onCharProgress(Math.max(1, pos));

        if (tickId !== null) window.clearInterval(tickId);
        tickId = window.setInterval(() => {
          if (cancelled || phraseDone) return;
          pos = Math.min(chunk.endIndex - 1, pos + 2);
          onCharProgress(pos);
        }, 42);

        const advance = () => {
          if (cancelled || phraseDone) return;
          phraseDone = true;
          if (tickId !== null) {
            window.clearInterval(tickId);
            tickId = null;
          }
          if (safetyId !== null) {
            window.clearTimeout(safetyId);
            safetyId = null;
          }
          onCharProgress(chunk.endIndex);

          if (idx >= phrases.length) {
            onDone();
          } else {
            phraseTimerId = window.setTimeout(speakNextPhrase, chunk.pauseAfterMs);
          }
        };

        const safetyMs = Math.max(1800, Math.min(14000, chunk.spoken.length * 85));
        safetyId = window.setTimeout(advance, safetyMs);

        utter.onend = advance;
        utter.onerror = advance;

        try {
          window.speechSynthesis.speak(utter);
        } catch {
          advance();
        }
      };

      speakNextPhrase();
    });

    return cleanup;
  }

  public speakText(
    text: string,
    speakerId: GuideSpeakerId,
    callbacks?: {
      emotion?: GuideVoiceEmotion;
      onProgress?: (chars: number) => void;
      onSpeakingChange?: (speaking: boolean) => void;
      onDone?: () => void;
    }
  ): () => void {
    this.stop();

    const totalLen = text.length;
    if (totalLen === 0) {
      callbacks?.onProgress?.(0);
      callbacks?.onDone?.();
      return () => {};
    }

    let cancelled = false;
    let finished = false;
    let timerId: number | null = null;
    let rafId: number | null = null;
    let speechCleanup: (() => void) | null = null;
    const abortCtrl = new AbortController();

    const finish = () => {
      if (cancelled || finished) return;
      finished = true;
      if (timerId !== null) window.clearTimeout(timerId);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (speechCleanup) {
        speechCleanup();
        speechCleanup = null;
      }
      callbacks?.onProgress?.(totalLen);
      callbacks?.onSpeakingChange?.(false);
      callbacks?.onDone?.();
    };

    const runTypewriterFallback = () => {
      if (cancelled || finished) return;
      if (!this.muted) {
        const cleanup = this.startConversationalWebSpeech(
          text,
          speakerId,
          callbacks?.emotion,
          (c) => callbacks?.onProgress?.(c),
          finish
        );
        if (cleanup) {
          speechCleanup = cleanup;
          return;
        }
      }

      let pos = 0;
      const step = () => {
        if (cancelled || finished) return;
        pos = Math.min(totalLen, pos + 2);
        callbacks?.onProgress?.(pos);
        if (pos >= totalLen) {
          finish();
          return;
        }
        timerId = window.setTimeout(step, 26);
      };
      timerId = window.setTimeout(step, 20);
    };

    if (this.muted) {
      callbacks?.onSpeakingChange?.(false);
      runTypewriterFallback();
    } else {
      callbacks?.onSpeakingChange?.(true);
      this.fetchTtsWav(text, speakerId, callbacks?.emotion, abortCtrl.signal).then(async (url) => {
        if (cancelled || finished) return;
        if (!url) {
          runTypewriterFallback();
          return;
        }
        try {
          const audio = new Audio(url);
          audio.volume = 1.0;
          this.activeAudio = audio;
          const tickFrame = () => {
            if (cancelled || finished) return;
            const dur =
              audio.duration && isFinite(audio.duration)
                ? audio.duration
                : Math.max(1.6, totalLen * 0.055);
            const ratio = Math.min(1, Math.max(0, audio.currentTime / dur));
            callbacks?.onProgress?.(Math.min(totalLen, Math.max(1, Math.round(ratio * totalLen))));
            if (!audio.ended && !audio.paused) {
              rafId = requestAnimationFrame(tickFrame);
            }
          };
          audio.onplay = () => {
            if (!cancelled && !finished) rafId = requestAnimationFrame(tickFrame);
          };
          audio.onended = () => {
            if (this.activeAudio === audio) this.activeAudio = null;
            finish();
          };
          audio.onerror = () => {
            if (this.activeAudio === audio) this.activeAudio = null;
            runTypewriterFallback();
          };
          await audio.play();
        } catch {
          runTypewriterFallback();
        }
      });
    }

    const cancel = () => {
      if (cancelled) return;
      cancelled = true;
      abortCtrl.abort();
      if (timerId !== null) window.clearTimeout(timerId);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (speechCleanup) {
        speechCleanup();
        speechCleanup = null;
      }
      if (this.activeAudio) {
        try {
          this.activeAudio.pause();
          this.activeAudio.src = '';
        } catch {
          // ignore
        }
        this.activeAudio = null;
      }
      callbacks?.onSpeakingChange?.(false);
    };

    this.activeCancel = cancel;
    return cancel;
  }
}

export const pelajarVoice = new PelajarVoiceEngine();
