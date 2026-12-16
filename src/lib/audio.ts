import { seasonForMonth, type Season } from './story';
import { asset } from './assets';

let context: AudioContext | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let track: HTMLAudioElement | null = null;
let trackSrc = '';
let musicPlaying = false;

/** Настоящие треки весны и лета; осень и зиму играет синтезаторная мелодия игры. */
const TRACKS: Partial<Record<Season, string>> = {
  spring: asset('music/spring.mp3'),
  summer: asset('music/summer.mp3'),
};

const melody = [
  523.25, 659.25, 783.99, 659.25, 587.33, 493.88, 440, 392,
  440, 523.25, 659.25, 523.25, 493.88, 392, 349.23, 392,
  523.25, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25,
  440, 523.25, 493.88, 392, 349.23, 392, 523.25, 0,
];

function playNote(frequency: number, when: number, duration = 1.5, volume = 0.035) {
  if (!context || !frequency) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(volume, when + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(when);
  oscillator.stop(when + duration);
}

async function startSynth() {
  if (!context) context = new AudioContext();
  await context.resume();
  if (timer) return;
  let step = 0;
  const tick = () => {
    if (!context || context.state !== 'running') return;
    playNote(melody[step % melody.length], context.currentTime, 1.7);
    if (step % 4 === 0) playNote(melody[step % melody.length] / 2, context.currentTime, 3, 0.025);
    step += 1;
  };
  tick();
  timer = setInterval(tick, 480);
}

function stopSynth() {
  if (timer) clearInterval(timer);
  timer = null;
  void context?.suspend();
}

function ensureTrack(src: string): HTMLAudioElement {
  if (!track) {
    track = new Audio();
    track.loop = true;
    track.volume = 0.35;
    track.preload = 'auto';
  }
  if (trackSrc !== src) {
    track.src = src;
    trackSrc = src;
  }
  return track;
}

/** Включить музыку сезона текущего месяца: трек или синтезаторную мелодию. */
export async function startMusic(month: number) {
  musicPlaying = true;
  const src = TRACKS[seasonForMonth(month)];
  stopSynth();
  if (src) {
    try { await ensureTrack(src).play(); } catch { /* автоплей может быть запрещён */ }
  } else {
    track?.pause();
    await startSynth();
  }
}

export function stopMusic() {
  musicPlaying = false;
  stopSynth();
  track?.pause();
}

/** Сменить сезонную музыку при переходе между месяцами (если музыка включена). */
export function setMusicSeason(month: number) {
  if (!musicPlaying) return;
  const src = TRACKS[seasonForMonth(month)];
  if (src) {
    stopSynth();
    void ensureTrack(src).play().catch(() => undefined);
  } else {
    track?.pause();
    void startSynth();
  }
}

export function playSuccess() {
  if (!context) context = new AudioContext();
  const ctx = context;
  void ctx.resume().then(() => {
    if (ctx.state !== 'running') return;
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
      playNote(frequency, ctx.currentTime + index * 0.13, 1.2, 0.055);
    });
  });
}
