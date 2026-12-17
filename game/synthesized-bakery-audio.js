// Synthesized bakery sound, no assets: oven-bell clang, rolling
// pin taps, flour-puff hush, lamp-chain creak. Every sound also
// has an on-screen label, so silent play loses nothing.
let actx = null;
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, actx.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(
      Math.max(40, freq + slide), actx.currentTime + dur);
    g.gain.setValueAtTime(gain, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination);
    o.start(); o.stop(actx.currentTime + dur);
  } catch { /* silent play is a first-class mode */ }
}
export const bakeryAudio = {
  bell: () => { tone(1180, 0.7, 'triangle', 0.1); tone(1770, 0.5, 'sine', 0.05); },
  pinTap: () => { tone(340, 0.07, 'square', 0.05); setTimeout(() => tone(340, 0.07, 'square', 0.05), 130); },
  flourPuff: () => tone(520, 0.25, 'sine', 0.04, -260),
  lampCreak: () => tone(190, 0.4, 'sawtooth', 0.02, 90),
  wary: () => tone(880, 0.18, 'triangle', 0.07, 220),
  caught: () => tone(220, 0.6, 'sawtooth', 0.09, -140),
  loaf: () => { tone(660, 0.2, 'triangle', 0.08); setTimeout(() => tone(990, 0.35, 'triangle', 0.08), 150); },
};
