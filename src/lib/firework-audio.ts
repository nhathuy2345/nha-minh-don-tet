export type FireworkSoundType = 'launch' | 'explosion' | 'crackle' | 'full';

export const FIREWORK_MP3_PATH = '/firework.mp3';

const audioPool: HTMLAudioElement[] = [];
const MAX_CONCURRENT_AUDIO = 4;
const FIREWORK_PLAY_DURATION_MS = 7_000;
const stopTimers = new WeakMap<HTMLAudioElement, number>();

function getAudioPlayer() {
  const availablePlayer = audioPool.find((player) => player.paused || player.ended);
  if (availablePlayer) return availablePlayer;

  if (audioPool.length >= MAX_CONCURRENT_AUDIO) {
    return audioPool[0];
  }

  const player = new window.Audio(FIREWORK_MP3_PATH);
  player.preload = 'auto';
  audioPool.push(player);
  return player;
}

export function stopAllFireworkSounds() {
  for (const player of audioPool) {
    const existingTimer = stopTimers.get(player);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
      stopTimers.delete(player);
    }
    player.pause();
    player.currentTime = 0;
  }
}

function playMp3(enabled: boolean) {
  if (!enabled || typeof window === 'undefined') return;

  const player = getAudioPlayer();
  const existingTimer = stopTimers.get(player);
  if (existingTimer !== undefined) {
    window.clearTimeout(existingTimer);
  }

  player.currentTime = 0;
  player.volume = 0.9;
  void player.play().catch((error: unknown) => {
    console.error(`Không thể phát âm thanh pháo hoa tại ${FIREWORK_MP3_PATH}:`, error);
  });

  const stopTimer = window.setTimeout(() => {
    player.pause();
    player.currentTime = 0;
    stopTimers.delete(player);
  }, FIREWORK_PLAY_DURATION_MS);
  stopTimers.set(player, stopTimer);
}

export function playChiuBum(enabled = true) {
  playMp3(enabled);
}

export function playLaunch(enabled = true) {
  playMp3(enabled);
}

export function playExplosion(enabled = true) {
  playMp3(enabled);
}

export function playCrackle(enabled = true) {
  playMp3(enabled);
}

export function playFirework(_type: FireworkSoundType = 'full', enabled = true) {
  playMp3(enabled);
}
