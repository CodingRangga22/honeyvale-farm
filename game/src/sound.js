// Tiny synthesized sound effects with Web Audio; M toggles mute. No audio files are loaded.

let audioCtx = null;
let soundMuted = false;

function unlockAudio() {
  if (audioCtx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try { audioCtx = new AC(); } catch (e) { audioCtx = null; }
}

function tone(freq, dur, type, vol, slide) {
  if (!audioCtx || soundMuted) return;
  const t = audioCtx.currentTime;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = type || 'square';
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
  g.gain.setValueAtTime(vol || 0.08, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

const SOUND_TABLE = {
  hoe: function () { tone(140, 0.12, 'square', 0.07, 0.6); },
  water: function () { tone(900, 0.18, 'sine', 0.06, 0.5); },
  plant: function () { tone(520, 0.08, 'triangle', 0.08, 1.3); },
  harvest: function () { tone(660, 0.08, 'square', 0.06); setTimeout(function () { tone(990, 0.12, 'square', 0.06); }, 70); },
  bees: function () { tone(240, 0.25, 'sawtooth', 0.03, 1.15); setTimeout(function () { tone(260, 0.2, 'sawtooth', 0.03, 0.9); }, 120); },
  deny: function () { tone(160, 0.15, 'square', 0.05, 0.8); },
  coins: function () { tone(1200, 0.07, 'square', 0.05); setTimeout(function () { tone(1600, 0.1, 'square', 0.05); }, 60); },
  buy: function () { tone(780, 0.1, 'triangle', 0.08, 1.2); },
  click: function () { tone(600, 0.05, 'square', 0.04); },
  boom: function () { tone(90, 0.6, 'sawtooth', 0.12, 0.3); },
  sleep: function () { tone(440, 0.2, 'sine', 0.06, 0.7); setTimeout(function () { tone(330, 0.3, 'sine', 0.06, 0.7); }, 160); },
  fanfare: function () { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { tone(f, 0.18, 'square', 0.06); }, i * 120); }); },
};

function playSound(name) {
  const fn = SOUND_TABLE[name];
  if (fn) fn();
}

function toggleMute(S) {
  soundMuted = !soundMuted;
  S.muted = soundMuted;
  showToast(S, soundMuted ? 'Sound OFF (M)' : 'Sound ON (M)', PAL.textDim);
}
