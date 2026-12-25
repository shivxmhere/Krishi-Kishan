import type { SupportedLanguage } from '@/types/auth';

export type MicStatus =
  | 'idle'
  | 'requesting'
  | 'listening'
  | 'processing'
  | 'completed'
  | 'permission_denied'
  | 'unsupported'
  | 'error';

export type MicErrorCode =
  | 'unsupported'
  | 'permission_denied'
  | 'no_speech'
  | 'recognition_failed';

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface BrowserSpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionResultList {
  length: number;
  [index: number]: BrowserSpeechRecognitionResult;
}

interface BrowserSpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: BrowserSpeechRecognitionResultList;
}

interface BrowserSpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((this: BrowserSpeechRecognition, ev: Event) => void) | null;
  onresult:
    | ((this: BrowserSpeechRecognition, ev: BrowserSpeechRecognitionEvent) => void)
    | null;
  onerror:
    | ((
        this: BrowserSpeechRecognition,
        ev: BrowserSpeechRecognitionErrorEvent
      ) => void)
    | null;
  onend: ((this: BrowserSpeechRecognition, ev: Event) => void) | null;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function getRecognitionLangTag(language: SupportedLanguage): string {
  return language === 'hi' ? 'hi-IN' : 'en-IN';
}

export interface SpeechRecognitionHandlers {
  language: SupportedLanguage;
  onStatusChange: (status: MicStatus) => void;
  onInterimTranscript?: (text: string) => void;
  onFinalTranscript: (text: string) => void;
  onError: (code: MicErrorCode) => void;
}

export interface SpeechRecognitionController {
  stop: () => void;
  abort: () => void;
}

export function startSpeechRecognitionSession(
  handlers: SpeechRecognitionHandlers
): SpeechRecognitionController | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    handlers.onStatusChange('unsupported');
    handlers.onError('unsupported');
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = getRecognitionLangTag(handlers.language);
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let finalizedText = '';
  let aborted = false;
  let hadError = false;

  handlers.onStatusChange('requesting');

  recognition.onstart = () => {
    if (!aborted) {
      handlers.onStatusChange('listening');
    }
  };

  recognition.onresult = (event) => {
    if (aborted) return;
    let interim = '';
    let finalSegment = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const transcript = result[0]?.transcript ?? '';
      if (result.isFinal) {
        finalSegment += transcript;
      } else {
        interim += transcript;
      }
    }
    if (finalSegment) {
      finalizedText = `${finalizedText} ${finalSegment}`.trim();
    }
    if (interim && handlers.onInterimTranscript) {
      handlers.onInterimTranscript(`${finalizedText} ${interim}`.trim());
    } else if (finalizedText && handlers.onInterimTranscript) {
      handlers.onInterimTranscript(finalizedText);
    }
  };

  recognition.onerror = (event) => {
    if (aborted) return;
    hadError = true;
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      handlers.onStatusChange('permission_denied');
      handlers.onError('permission_denied');
    } else if (event.error === 'no-speech') {
      handlers.onStatusChange('error');
      handlers.onError('no_speech');
    } else if (event.error === 'aborted') {
      handlers.onStatusChange('idle');
    } else {
      handlers.onStatusChange('error');
      handlers.onError('recognition_failed');
    }
  };

  recognition.onend = () => {
    if (aborted) {
      handlers.onStatusChange('idle');
      return;
    }
    if (!hadError && finalizedText.trim()) {
      handlers.onStatusChange('completed');
      handlers.onFinalTranscript(finalizedText.trim());
    } else if (!hadError) {
      handlers.onStatusChange('idle');
    }
  };

  try {
    recognition.start();
  } catch {
    handlers.onStatusChange('error');
    handlers.onError('recognition_failed');
    return null;
  }

  return {
    stop: () => {
      try {
        handlers.onStatusChange('processing');
        recognition.stop();
      } catch {
        handlers.onStatusChange('idle');
      }
    },
    abort: () => {
      aborted = true;
      try {
        recognition.abort();
      } catch {
        // Ignore abort errors
      }
      handlers.onStatusChange('idle');
    },
  };
}

// --- Browser Speech Synthesis (Soft Female Voice Selection) ---

export type SpeechPlaybackState = 'idle' | 'speaking' | 'paused';

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

const FEMALE_VOICE_HINTS = [
  'swara',
  'kalpana',
  'heera',
  'aditi',
  'raveena',
  'neerja',
  'zira',
  'aria',
  'jenny',
  'samantha',
  'victoria',
  'karen',
  'moira',
  'google हिन्दी',
  'google hindi',
  'google uk english female',
  'female',
  'natural',
];

const MALE_VOICE_HINTS = [
  'prabhat',
  'madhur',
  'hemant',
  'ravi',
  'david',
  'mark',
  'george',
  'daniel',
  'male',
];

function scoreVoice(
  voice: SpeechSynthesisVoice,
  language: SupportedLanguage
): number {
  const lang = (voice.lang || '').toLowerCase();
  const name = (voice.name || '').toLowerCase();
  let score = 0;

  if (language === 'hi') {
    if (lang === 'hi-in') score += 60;
    else if (lang.startsWith('hi')) score += 45;
    else return -100;
  } else {
    if (lang === 'en-in') score += 60;
    else if (lang === 'en-gb' || lang === 'en-us') score += 45;
    else if (lang.startsWith('en')) score += 30;
    else return -100;
  }

  for (const hint of FEMALE_VOICE_HINTS) {
    if (name.includes(hint)) score += 35;
  }
  for (const hint of MALE_VOICE_HINTS) {
    if (name.includes(hint)) score -= 50;
  }

  if (voice.localService) score += 5;
  return score;
}

export function selectBestFemaleVoice(
  language: SupportedLanguage
): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -999;

  for (const voice of voices) {
    const s = scoreVoice(voice, language);
    if (s > bestScore) {
      bestScore = s;
      best = voice;
    }
  }

  return bestScore > 0 ? best : null;
}

function splitIntoSpeakableChunks(text: string, maxLen = 210): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned.split(/(?<=[।.!?])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (!sentence) continue;
    if ((current + ' ' + sentence).trim().length <= maxLen) {
      current = `${current} ${sentence}`.trim();
    } else {
      if (current) chunks.push(current);
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        chunks.push(sentence.slice(0, maxLen));
        current = sentence.slice(maxLen);
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export interface SpeakCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

let activeSpeechToken = 0;

export function stopSpeech(): void {
  activeSpeechToken++;
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cancel errors
  }
}

export function pauseSpeech(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.pause();
  } catch {
    // Ignore pause errors
  }
}

export function resumeSpeech(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.resume();
  } catch {
    // Ignore resume errors
  }
}

export function speakText(
  text: string,
  language: SupportedLanguage,
  callbacks?: SpeakCallbacks
): boolean {
  if (!isSpeechSynthesisSupported()) {
    callbacks?.onError?.();
    return false;
  }

  const chunks = splitIntoSpeakableChunks(text);
  if (chunks.length === 0) return false;

  stopSpeech();
  const token = ++activeSpeechToken;
  const voice = selectBestFemaleVoice(language);
  const langTag = language === 'hi' ? 'hi-IN' : 'en-IN';

  let index = 0;
  let started = false;

  const speakNext = () => {
    if (token !== activeSpeechToken) return;
    if (index >= chunks.length) {
      callbacks?.onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    utterance.lang = voice?.lang || langTag;
    if (voice) utterance.voice = voice;

    // Conservative soft, warm, gentle female speaking cadence
    utterance.rate = 0.94;
    utterance.pitch = 1.12;
    utterance.volume = 1;

    utterance.onstart = () => {
      if (token !== activeSpeechToken) return;
      if (!started) {
        started = true;
        callbacks?.onStart?.();
      }
    };

    utterance.onend = () => {
      if (token !== activeSpeechToken) return;
      index++;
      speakNext();
    };

    utterance.onerror = () => {
      if (token !== activeSpeechToken) return;
      callbacks?.onError?.();
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      callbacks?.onError?.();
    }
  };

  speakNext();
  return true;
}
