export interface SpeechItem {
  id: string;
  text: string;
  label?: string;
}

export interface SpeechCallbacks {
  onStart?: (item: SpeechItem, index: number) => void;
  onWordBoundary?: (item: SpeechItem, charIndex: number, charLength: number) => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

let activeQueueToken = 0;
/** Tells the UI that the current speech was stopped by something else (another word, Stop, unmount). */
let interruptActive: (() => void) | null = null;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * True when the device has an Arabic voice, false when it has none,
 * null when the browser has not loaded its voice list yet.
 */
export function hasArabicVoice(): boolean | null {
  if (!isSpeechSupported()) return false;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  return voices.some((v) => v.lang.toLowerCase().startsWith('ar'));
}

function getArabicVoice(): SpeechSynthesisVoice | undefined {
  if (!isSpeechSupported()) return undefined;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith('ar-sa')) ??
    voices.find((v) => v.lang.toLowerCase().startsWith('ar'))
  );
}

/**
 * Clears previous speech before starting new speech.
 * In Chrome, cancel() does not clear a pause, so a later utterance stays silent
 * until resume() is called. Both are needed.
 */
function resetSynth(): void {
  const synth = window.speechSynthesis;
  synth.cancel();
  if (synth.paused) synth.resume();
}

function notifyInterrupted(): void {
  const notify = interruptActive;
  interruptActive = null;
  notify?.();
}

export function stopSpeaking(): void {
  activeQueueToken += 1;
  if (isSpeechSupported()) resetSynth();
  notifyInterrupted();
}

export function pauseSpeaking(): void {
  if (isSpeechSupported() && window.speechSynthesis.speaking) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeaking(): void {
  if (isSpeechSupported() && window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
}

export function speakArabic(
  text: string,
  rate = 0.85,
  callbacks?: { onStart?: () => void; onEnd?: () => void; onError?: (reason: string) => void }
): boolean {
  if (!isSpeechSupported()) {
    callbacks?.onError?.('unsupported');
    return false;
  }

  try {
    activeQueueToken += 1;
    const token = activeQueueToken;
    resetSynth();
    notifyInterrupted();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.rate = rate;
    const voice = getArabicVoice();
    if (voice) utterance.voice = voice;

    utterance.onstart = () => {
      if (token === activeQueueToken) callbacks?.onStart?.();
    };
    utterance.onend = () => {
      if (token !== activeQueueToken) return;
      interruptActive = null;
      callbacks?.onEnd?.();
    };
    utterance.onerror = (event) => {
      if (token !== activeQueueToken) return;
      interruptActive = null;
      const err = event.error || 'unknown';
      if (err === 'canceled' || err === 'interrupted') {
        callbacks?.onEnd?.();
        return;
      }
      callbacks?.onError?.(err);
    };

    interruptActive = () => callbacks?.onEnd?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    callbacks?.onError?.('failed');
    return false;
  }
}

/**
 * Plays a sequence of Arabic items continuously from startIndex until the last item finishes.
 * Fires onStart for each item so the UI can highlight the exact paragraph/sentence being read.
 */
export function speakQueue(
  items: SpeechItem[],
  startIndex = 0,
  rate = 0.85,
  callbacks?: SpeechCallbacks
): boolean {
  if (!isSpeechSupported() || items.length === 0) return false;

  activeQueueToken += 1;
  const token = activeQueueToken;
  resetSynth();
  notifyInterrupted();
  interruptActive = () => callbacks?.onEnd?.();

  const speakAt = (idx: number) => {
    if (token !== activeQueueToken) return;
    if (idx >= items.length) {
      interruptActive = null;
      callbacks?.onEnd?.();
      return;
    }

    const item = items[idx];
    const utterance = new SpeechSynthesisUtterance(item.text);
    utterance.lang = 'ar-SA';
    utterance.rate = rate;
    const voice = getArabicVoice();
    if (voice) utterance.voice = voice;

    // Trigger visual indicator immediately when queued item begins
    callbacks?.onStart?.(item, idx);

    utterance.onboundary = (event) => {
      if (token !== activeQueueToken) return;
      if (typeof event.charIndex === 'number') {
        callbacks?.onWordBoundary?.(item, event.charIndex, event.charLength ?? 0);
      }
    };

    utterance.onend = () => {
      if (token !== activeQueueToken) return;
      speakAt(idx + 1);
    };

    utterance.onerror = (event) => {
      if (token !== activeQueueToken) return;
      const err = event.error || 'unknown';
      if (err === 'canceled' || err === 'interrupted') return;
      interruptActive = null;
      callbacks?.onError?.(err);
    };

    window.speechSynthesis.speak(utterance);
  };

  try {
    speakAt(Math.max(0, startIndex));
    return true;
  } catch {
    interruptActive = null;
    callbacks?.onError?.('failed');
    return false;
  }
}

/**
 * Splits an Arabic paragraph into sentences so the UI can highlight the exact sentence being read.
 */
export function splitArabicSentences(text: string): string[] {
  const parts = text
    .split(/(?<=[.؟!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [text];
}
