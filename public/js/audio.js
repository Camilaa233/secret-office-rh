// Som: caixinha de música (melodia tradicional em domínio público, tocada por código) e efeitos delicados.
let ctx = null, mestre = null, musica = null, tocando = false, temporizador = null;
const ler = (k, p) => { try { const v = localStorage.getItem(k); return v === null ? p : Number(v); } catch { return p; } };
let volume = ler('so_volume', 0.5);
function iniciar() {
  if (ctx) return true;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return false; }
  mestre = ctx.createGain(); mestre.gain.value = volume; mestre.connect(ctx.destination);
  musica = ctx.createGain(); musica.gain.value = 0.5;
  const eco = ctx.createDelay(); eco.delayTime.value = 0.28; const realim = ctx.createGain(); realim.gain.value = 0.25;
  musica.connect(mestre); musica.connect(eco); eco.connect(realim); realim.connect(eco); realim.connect(mestre);
  return true;
}
function nota(freq, quando, dur, destino, tipo = 'sine', ganho = 0.2) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.value = freq;
  g.gain.setValueAtTime(0, quando); g.gain.linearRampToValueAtTime(ganho, quando + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, quando + dur);
  o.connect(g); g.connect(destino); o.start(quando); o.stop(quando + dur + 0.05);
}
const N = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
// "Jingle Bells" (James Pierpont, 1857 — domínio público): [nota, duração em tempos]
const MELODIA = [['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5], ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2],
  ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5], ['E5', 4],
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5], ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4]];
function agendar() {
  const tempo = 0.36; let t = ctx.currentTime + 0.1;
  for (const [n, d] of MELODIA) { nota(N[n] * 2, t, 1.4, musica, 'sine', 0.1); nota(N[n], t, 0.9, musica, 'triangle', 0.05); t += d * tempo; }
  temporizador = setTimeout(() => { if (tocando) agendar(); }, (t - ctx.currentTime + 1.5) * 1000);
}
export const som = {
  get volume() { return volume; },
  definirVolume(v) { volume = v; try { localStorage.setItem('so_volume', String(v)); } catch { /* sem armazenamento */ } if (mestre) mestre.gain.value = v; },
  get musicaLigada() { return tocando; },
  alternarMusica() { if (!iniciar()) return false; ctx.resume(); tocando = !tocando; clearTimeout(temporizador); if (tocando) { musica.gain.setTargetAtTime(0.5, ctx.currentTime, 0.2); agendar(); } else musica.gain.setTargetAtTime(0, ctx.currentTime, 0.1); return tocando; },
  efeito(nome) {
    if (volume <= 0 || !iniciar()) return; ctx.resume(); const t = ctx.currentTime;
    if (nome === 'clique') nota(880, t, 0.12, mestre, 'sine', 0.08);
    if (nome === 'troca') { nota(660, t, 0.18, mestre, 'triangle', 0.07); nota(990, t + 0.07, 0.25, mestre, 'sine', 0.06); }
    if (nome === 'sino') { for (const [f, g] of [[1318, 0.12], [1976, 0.06], [2637, 0.04]]) nota(f, t, 1.6, mestre, 'sine', g); }
    if (nome === 'magia') [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => nota(f, t + i * 0.09, 1.2, mestre, 'sine', 0.08));
    if (nome === 'papel') { const b = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = 2400; g.gain.value = 0.12; s.buffer = b; s.connect(f); f.connect(g); g.connect(mestre); s.start(); }
    if (nome === 'tambor') { for (let i = 0; i < 14; i++) nota(110 + i * 4, t + i * 0.11, 0.1, mestre, 'triangle', 0.05 + i * 0.006); }
  },
};
