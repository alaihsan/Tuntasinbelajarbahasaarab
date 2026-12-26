import audioManifest from '@/data/audioManifest.json';

export interface SpeechItem {
  id: string;
  text: string;
  label?: string;
  /** Recording path under public/audio, for text that is not in the manifest (dictionary). */
  file?: string;
}

export interface SpeechCallbacks {
  onStart?: (item: SpeechItem, index: number) => void;
  onEnd?: () => void;
  onError?: (reason: string) => void;
}

/** Arabic text (with harakat) -> recording in public/audio. Built by scripts/generate_audio.py. */
const RECORDINGS = audioManifest as Record<string, string>;

/** Changes whenever playback starts or stops, so late events from older audio are ignored. */
let activeToken = 0;
/** One shared element: only one sound at a time, and iOS keeps it unlocked after the first tap. */
let player: HTMLAudioElement | null = null;
/** Which engine is currently in use; pause and resume must address the same one. */
let engine: 'recording' | 'device' | null = null;
/** Resets the UI of whatever was playing when something else stops it. */
let interruptActive: (() => void) | null = null;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'Audio' in window;
}

export function speechErrorMessage(reason: string): string {
  switch (reason) {
    case 'not-allowed':
      return 'Browser menahan suara. Tekan tombol putar sekali lagi.';
    case 'load-failed':
      return 'Berkas suara gagal dimuat. Periksa koneksi internet, lalu coba lagi.';
    case 'no-voice':
      return 'Rekaman untuk teks ini belum tersedia.';
    default:
      return 'Suara gagal diputar. Coba lagi.';
  }
}

function getPlayer(): HTMLAudioElement {
  if (!player) {
    player = new Audio();
    player.preload = 'auto';
  }
  return player;
}

function silence(): void {
  if (player) {
    player.onended = null;
    player.onerror = null;
    player.pause();
  }
  if (engine === 'device') {
    window.speechSynthesis.cancel();
    // Chrome keeps a pause across cancel(), which would mute the next utterance.
    window.speechSynthesis.resume();
  }
  engine = null;
}

/** Stops the current sound, resets its UI, and returns the token for the next one. */
function takeOver(): number {
  activeToken += 1;
  silence();
  const notify = interruptActive;
  interruptActive = null;
  notify?.();
  return activeToken;
}

export function stopSpeaking(): void {
  takeOver();
}

export function pauseSpeaking(): void {
  if (engine === 'recording') player?.pause();
  if (engine === 'device') window.speechSynthesis.pause();
}

export function resumeSpeaking(): void {
  if (engine === 'recording') void player?.play().catch(() => undefined);
  if (engine === 'device') window.speechSynthesis.resume();
}

function playRecording(
  file: string,
  rate: number,
  onEnd: () => void,
  onError: (reason: string) => void
): void {
  const audio = getPlayer();
  engine = 'recording';
  audio.onended = onEnd;
  audio.onerror = () => onError('load-failed');
  audio.src = `/audio/${file}`;
  // Loading a new source resets playbackRate to defaultPlaybackRate, so set both.
  audio.defaultPlaybackRate = rate;
  audio.playbackRate = rate;
  audio.play().catch((error: unknown) => {
    // Load failures are reported by onerror; AbortError only means it was paused or replaced.
    if (error instanceof DOMException && error.name === 'NotAllowedError') {
      onError('not-allowed');
    }
  });
}

/** Fallback for text that has no recording yet: the device's own Arabic voice, if any. */
function playWithDeviceVoice(
  text: string,
  rate: number,
  onEnd: () => void,
  onError: (reason: string) => void
): void {
  const voice =
    'speechSynthesis' in window
      ? window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('ar'))
      : undefined;
  if (!voice) {
    // Without an Arabic voice, browsers often "finish" in silence, so say so instead.
    onError('no-voice');
    return;
  }
  engine = 'device';
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voice.lang;
  utterance.voice = voice;
  utterance.rate = rate;
  utterance.onend = onEnd;
  utterance.onerror = (event) => onError(event.error);
  window.speechSynthesis.speak(utterance);
}

/**
 * Plays a sequence of Arabic items continuously from startIndex until the last item finishes.
 * Fires onStart for each item so the UI can highlight the exact paragraph/sentence being read.
 * onEnd also fires when something else (another word, Stop, a page change) interrupts it.
 */
export function speakQueue(
  items: SpeechItem[],
  startIndex = 0,
  rate = 0.85,
  callbacks?: SpeechCallbacks
): void {
  if (!isSpeechSupported() || items.length === 0) return;

  const token = takeOver();
  interruptActive = () => callbacks?.onEnd?.();

  const playAt = (index: number) => {
    if (index >= items.length) {
      takeOver();
      return;
    }
    const item = items[index];
    callbacks?.onStart?.(item, index);

    const onEnd = () => {
      if (token === activeToken) playAt(index + 1);
    };
    const onError = (reason: string) => {
      if (token !== activeToken) return;
      takeOver();
      callbacks?.onError?.(reason);
    };

    const file = item.file ?? RECORDINGS[item.text];
    if (file) playRecording(file, rate, onEnd, onError);
    else playWithDeviceVoice(item.text, rate, onEnd, onError);
  };

  playAt(Math.max(0, startIndex));
}

export function speakArabic(
  text: string,
  rate = 0.85,
  callbacks?: Pick<SpeechCallbacks, 'onEnd' | 'onError'>,
  file?: string
): void {
  speakQueue([{ id: text, text, file }], 0, rate, callbacks);
}

/**
 * Splits an Arabic paragraph into sentences so the UI can highlight the exact sentence being read.
 * scripts/generate_audio.py uses the same rule; change both together.
 */
export function splitArabicSentences(text: string): string[] {
  const parts = text
    .split(/(?<=[.؟!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [text];
}
