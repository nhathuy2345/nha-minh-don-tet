export type GameSound = 'tap' | 'reward' | 'level-up' | 'firework';

const MUSIC_NOTES = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];

let audioContext: AudioContext | null = null;
let musicTimer: number | null = null;
let musicNote = 0;
let cancelPendingSpeech: (() => void) | null = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!window.AudioContext) {
    console.error('Trình duyệt không hỗ trợ Web Audio API.');
    return null;
  }

  audioContext ??= new window.AudioContext();
  if (audioContext.state === 'suspended') {
    void audioContext.resume().catch((error: unknown) => {
      console.error('Không thể bật âm thanh game:', error);
    });
  }
  return audioContext;
}

function playTone(
  context: AudioContext,
  frequency: number,
  startAt: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine'
) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.02);
}

export function startTetMusic() {
  const context = getAudioContext();
  if (!context || musicTimer !== null) return;

  const playNextNote = () => {
    if (context.state !== 'running') return;
    playTone(
      context,
      MUSIC_NOTES[musicNote],
      context.currentTime,
      0.42,
      0.012
    );
    musicNote = (musicNote + 1) % MUSIC_NOTES.length;
  };

  playNextNote();
  musicTimer = window.setInterval(playNextNote, 900);
}

export function stopTetMusic() {
  if (musicTimer === null) return;
  window.clearInterval(musicTimer);
  musicTimer = null;
}

export function playGameSound(sound: GameSound, enabled: boolean) {
  if (!enabled) return;
  const context = getAudioContext();
  if (!context) return;

  const notes: Record<GameSound, number[]> = {
    tap: [783.99],
    reward: [659.25, 880],
    'level-up': [523.25, 659.25, 783.99, 1046.5],
    firework: [440, 587.33, 783.99, 1174.66],
  };
  const duration = sound === 'tap' ? 0.09 : 0.16;
  notes[sound].forEach((frequency, index) => {
    playTone(
      context,
      frequency,
      context.currentTime + index * duration,
      duration,
      sound === 'tap' ? 0.025 : 0.04,
      sound === 'firework' ? 'triangle' : 'sine'
    );
  });
}

export function stopVietnameseSpeech() {
  cancelPendingSpeech?.();
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
}

export function speakVietnamese(text: string, enabled: boolean) {
  stopVietnameseSpeech();
  if (!enabled || !text.trim()) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const synthesis = window.speechSynthesis;
  const speakIfVoiceAvailable = () => {
    const vietnameseVoices = synthesis.getVoices().filter((voice) => /^vi(?:-|$)/i.test(voice.lang));
    // Web Speech exposes no gender field. Prefer voices identifiable by name.
    const voice = vietnameseVoices.find(({ name }) => /hoai\s*my|\bfemale\b/i.test(name))
      ?? vietnameseVoices[0];
    if (!voice) return false;

    cancelPendingSpeech?.();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice.lang;
    utterance.voice = voice;
    utterance.rate = 0.98;
    utterance.pitch = 1.02;
    synthesis.speak(utterance);
    return true;
  };

  if (speakIfVoiceAvailable()) return;

  // Some browsers populate the voice list asynchronously on the first request.
  const timeout = window.setTimeout(() => cancelPendingSpeech?.(), 2000);
  cancelPendingSpeech = () => {
    synthesis.removeEventListener('voiceschanged', speakIfVoiceAvailable);
    window.clearTimeout(timeout);
    cancelPendingSpeech = null;
  };
  synthesis.addEventListener('voiceschanged', speakIfVoiceAvailable);
}
