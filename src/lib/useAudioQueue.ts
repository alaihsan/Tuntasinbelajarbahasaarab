import { useEffect, useState } from 'react';
import {
  isSpeechSupported,
  pauseSpeaking,
  resumeSpeaking,
  speakQueue,
  speechErrorMessage,
  stopSpeaking,
  type SpeechItem,
} from '@/lib/speech';

export type PlaybackState = 'idle' | 'playing' | 'paused';

/**
 * Reads a list of Arabic lines one after another and tells the page which one is being read.
 * Starts by itself when the page opens and stops when the page closes. A page that can show
 * different texts must be remounted (key) per text, so each text gets its own queue.
 */
export function useAudioQueue(items: SpeechItem[], onItem?: (item: SpeechItem) => void) {
  const [state, setState] = useState<PlaybackState>('idle');
  const [active, setActive] = useState<SpeechItem | null>(null);
  const [rate, setRate] = useState(0.85);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setState('idle');
    setActive(null);
  };

  const start = (index: number, speed: number) => {
    if (!isSpeechSupported() || index < 0) return;
    setError(null);
    speakQueue(items, index, speed, {
      onStart: (item) => {
        setState('playing');
        setActive(item);
        onItem?.(item);
      },
      onEnd: reset,
      onError: (reason) => {
        setError(speechErrorMessage(reason));
        reset();
      },
    });
  };

  useEffect(() => {
    start(0, rate);
    return stopSpeaking;
    // Only when the page opens and closes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    state,
    active,
    rate,
    error,
    /** Continues when paused, otherwise starts from the first line. */
    play: () => {
      if (state === 'paused') {
        resumeSpeaking();
        setState('playing');
      } else {
        start(0, rate);
      }
    },
    /** Starts from the first line whose id matches, and reads on to the end. */
    playFrom: (matches: (id: string) => boolean) =>
      start(items.findIndex((item) => matches(item.id)), rate),
    pause: () => {
      pauseSpeaking();
      setState('paused');
    },
    stop: () => {
      stopSpeaking();
      reset();
    },
    changeRate: (speed: number) => {
      setRate(speed);
      if (state === 'playing' && active) start(items.indexOf(active), speed);
    },
  };
}

export type AudioQueue = ReturnType<typeof useAudioQueue>;
