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

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function getArabicVoice(): SpeechSynthesisVoice | undefined {
  if (!isSpeechSupported()) return undefined;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith('ar-sa')) ??
    voices.find((v) => v.lang.toLowerCase().startsWith('ar'))
  );
}

export function stopSpeaking(): void {
  activeQueueToken += 1;
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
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
  callbacks?: { onStart?: () => void; onEnd?: () => void; onError?: () => void }
): boolean {
  if (!isSpeechSupported()) return false;

  try {
    activeQueueToken += 1;
    const token = activeQueueToken;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.rate = rate;
    const voice = getArabicVoice();
    if (voice) utterance.voice = voice;

    utterance.onstart = () => {
      if (token === activeQueueToken) callbacks?.onStart?.();
    };
    utterance.onend = () => {
      if (token === activeQueueToken) callbacks?.onEnd?.();
    };
    utterance.onerror = () => {
      if (token === activeQueueToken) callbacks?.onError?.();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    callbacks?.onError?.();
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
  window.speechSynthesis.cancel();

  const speakAt = (idx: number) => {
    if (token !== activeQueueToken) return;
    if (idx >= items.length) {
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
      callbacks?.onError?.(err);
    };

    window.speechSynthesis.speak(utterance);
  };

  try {
    speakAt(Math.max(0, startIndex));
    return true;
  } catch {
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
