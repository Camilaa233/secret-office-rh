// Trilha sonora própria do The Secret Office: arranjo instrumental de "Jingle Bells"
// (James Lord Pierpont, 1857, domínio público), conhecida no Brasil como "Bate o sino pequenino".
// Piano, caixinha de música, sinos, cordas e guizos são sintetizados aqui e gravados uma única vez
// num buffer de áudio. O fim é dobrado sobre o começo, então o loop não tem emenda audível.
const BPM = 84, T = 60 / BPM, TAXA = 32000, CAUDA = 4;
const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const m = (n) => { const r = /^([A-G]#?)(\d)$/.exec(n); return 12 * (Number(r[2]) + 1) + SEMI[r[1]]; };
const hz = (k) => 440 * Math.pow(2, (k - 69) / 12);

// Refrão, compasso a compasso: [nota, tempos]
const CORO = [
  [['E5', 1], ['E5', 1], ['E5', 2]], [['E5', 1], ['E5', 1], ['E5', 2]], [['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5]], [['E5', 4]],
  [['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', 0.5]], [['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5]], [['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1]], [['D5', 2], ['G5', 2]],
  [['E5', 1], ['E5', 1], ['E5', 2]], [['E5', 1], ['E5', 1], ['E5', 2]], [['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', 0.5]], [['E5', 4]],
  [['F5', 1], ['F5', 1], ['F5', 1], ['F5', 1]], [['F5', 1], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5]], [['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1]], [['C5', 4]],
];
const HARMONIA = ['C', 'C', 'C', 'C', 'F', 'C', 'D7', 'G7', 'C', 'C', 'C', 'C', 'F', 'C', 'G7', 'C'];
const ACORDES = { C: ['C3', 'G3', 'C4', 'E4'], F: ['F2', 'A3', 'C4', 'F4'], D7: ['D3', 'F#3', 'A3', 'C4'], G7: ['G2', 'B3', 'D4', 'F4'] }; // baixo + 3 vozes
const BRILHO = { C: ['E6', 'G6'], F: ['F6', 'A6'], D7: ['F#6', 'A6'], G7: ['D6', 'G6'] };
const INTRO = 2, COMPASSOS = INTRO + 32;
export const DURACAO = COMPASSOS * 4 * T; // cerca de 97 segundos

function impulso(o, seg, sorte) { // reverberação de sala pequena e aconchegante
  const n = Math.round(seg * TAXA), b = o.createBuffer(2, n, TAXA), pre = Math.round(0.018 * TAXA);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c); let y = 0;
    for (let i = pre; i < n; i++) { const p = i / n; y += (0.55 - 0.42 * p) * ((sorte() * 2 - 1) - y); d[i] = y * Math.pow(1 - p, 2.4); }
  }
  return b;
}

export async function gerarTrilha() {
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!Off) throw new Error('Este navegador não gera áudio.');
  const o = new Off(2, Math.ceil((DURACAO + CAUDA) * TAXA), TAXA);
  let semente = 20261225; const sorte = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);

  // ---------- mixagem ----------
  const comp = o.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 2.5; comp.attack.value = 0.02; comp.release.value = 0.3; comp.connect(o.destination);
  const limpa = o.createBiquadFilter(); limpa.type = 'highpass'; limpa.frequency.value = 85; limpa.Q.value = 0.6; limpa.connect(comp); // tira o grave embolado
  const reverb = o.createConvolver(); reverb.buffer = impulso(o, 3.0, sorte); const retorno = o.createGain(); retorno.gain.value = 0.38; reverb.connect(retorno); retorno.connect(limpa);
  const canal = (pan, envio, tipo, freq) => {
    const entrada = o.createGain(); let ultimo = entrada;
    if (tipo) { const f = o.createBiquadFilter(); f.type = tipo; f.frequency.value = freq; ultimo.connect(f); ultimo = f; }
    const p = o.createStereoPanner(); p.pan.value = pan; ultimo.connect(p); p.connect(limpa);
    const e = o.createGain(); e.gain.value = envio; p.connect(e); e.connect(reverb);
    return entrada;
  };
  const cPiano = canal(-0.12, 0.5, 'lowpass', 3600), cCaixa = canal(0.3, 0.75, 'lowpass', 7500), cSino = canal(0.2, 0.9);
  const cCordas = canal(0, 0.7, 'lowpass', 1050), cGuizo = canal(0.4, 0.45, 'highpass', 5000);
  const humano = () => 0.9 + sorte() * 0.2;
  const atraso = (t) => (t > 0.05 ? t + (sorte() - 0.5) * 0.014 : t);

  // ---------- instrumentos ----------
  const ondaPiano = o.createPeriodicWave(new Float32Array([0, 1, 0.5, 0.28, 0.16, 0.09, 0.05, 0.03, 0.02]), new Float32Array(9));
  function piano(t, k, vel, dur) {
    t = atraso(t); const os = o.createOscillator(), g = o.createGain(); os.setPeriodicWave(ondaPiano); os.frequency.value = hz(k);
    const tau = Math.min(1.1, Math.max(0.3, 1.5 - (k - 48) * 0.03));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * humano(), t + 0.005); g.gain.setTargetAtTime(0, t + 0.005, tau); g.gain.setTargetAtTime(0, t + dur, 0.14);
    os.connect(g); g.connect(cPiano); os.start(t); os.stop(t + dur + 1);
  }
  function soar(t, k, vel, parciais, destino) {
    for (const [razao, ganho, tau] of parciais) {
      const os = o.createOscillator(), g = o.createGain(); os.frequency.value = hz(k) * razao;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * ganho, t + 0.003); g.gain.setTargetAtTime(0, t + 0.003, tau);
      os.connect(g); g.connect(destino); os.start(t); os.stop(t + tau * 7 + 0.05);
    }
  }
  const caixinha = (t, k, vel) => soar(atraso(t), k, vel * humano(), [[1, 1, 0.75], [4.95, 0.18, 0.05], [2, 0.12, 0.25]], cCaixa);
  const sino = (t, k, vel) => soar(t, k, vel, [[1, 1, 1.3], [2.76, 0.42, 0.55], [5.4, 0.2, 0.28], [8.93, 0.08, 0.14]], cSino);
  const lfo = o.createOscillator(), prof = o.createGain(); lfo.frequency.value = 4.6; prof.gain.value = 4; lfo.connect(prof); lfo.start(0); // vibrato das cordas
  function cordas(t0, t1, notas, vel) {
    for (const n of notas) for (const d of [-7, 6]) {
      const os = o.createOscillator(), g = o.createGain(); os.type = 'sawtooth'; os.frequency.value = hz(m(n)); os.detune.value = d; prof.connect(os.detune);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vel, t0 + 1.3); g.gain.setTargetAtTime(0, t1, 0.55);
      os.connect(g); g.connect(cCordas); os.start(t0); os.stop(t1 + 3.5);
    }
  }
  const ruido = o.createBuffer(1, TAXA, TAXA); { const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = sorte() * 2 - 1; }
  function guizo(t, vel) {
    t = atraso(t);
    for (const [dt, f] of [[0, 1], [0.022, 0.55], [0.05, 0.3]]) {
      const s = o.createBufferSource(), g = o.createGain(); s.buffer = ruido; s.playbackRate.value = 0.8 + sorte() * 0.4;
      g.gain.setValueAtTime(vel * f * humano(), t + dt); g.gain.setTargetAtTime(0, t + dt, 0.03);
      s.connect(g); g.connect(cGuizo); s.start(t + dt, sorte() * 0.7, 0.2);
    }
  }

  // ---------- arranjo ----------
  const C = (b) => b * 4 * T; // início de cada compasso
  const harmonia = ['C', 'C', ...HARMONIA, ...HARMONIA];
  for (const [ini, fim] of [[0, INTRO], [INTRO, INTRO + 16], [INTRO + 16, COMPASSOS]]) { // cordas: um acorde longo enquanto a harmonia não muda
    const vel = ini === INTRO + 16 ? 0.028 : 0.02; let b = ini;
    while (b < fim) { let e = b + 1; while (e < fim && harmonia[e] === harmonia[b]) e++; cordas(C(b), C(e), ACORDES[harmonia[b]].slice(1), vel); b = e; }
  }
  // introdução: a caixinha de música abre a melodia
  [['G5', 0], ['C6', 0.5], ['E6', 1], ['G6', 1.5], ['C7', 2]].forEach(([n, b]) => caixinha(C(0) + b * T, m(n), 0.26));
  [['E6', 0], ['E6', 1], ['E6', 2]].forEach(([n, b]) => caixinha(C(1) + b * T, m(n), 0.22));
  piano(C(0), m('C3'), 0.11, 6 * T); sino(C(1) + 3 * T, m('C6'), 0.1); guizo(C(1) + 3 * T, 0.05); guizo(C(1) + 3.5 * T, 0.07);
  for (let s = 0; s < 2; s++) for (let i = 0; i < 16; i++) {
    const t0 = C(INTRO + s * 16 + i), ac = ACORDES[HARMONIA[i]];
    let batida = 0;
    for (const [n, d] of CORO[i]) {
      const t = t0 + batida * T;
      if (s === 0) caixinha(t, m(n) + 12, 0.3); // 1ª volta: melodia na caixinha de música
      else { piano(t, m(n), 0.4, d * T * 0.95); if (d >= 2) caixinha(t, m(n) + 12, 0.07); } // 2ª volta: melodia no piano
      batida += d;
    }
    if (s === 0) {
      piano(t0, m(ac[0]), 0.13, 2.6 * T);
      [[1, 1], [1.5, 2], [2, 3], [3, 2], [3.5, 1]].forEach(([bt, v]) => piano(t0 + bt * T, m(ac[v]), 0.11, 1.4 * T));
      if (i >= 8) { guizo(t0 + T, 0.06); guizo(t0 + 3 * T, 0.06); }
    } else {
      piano(t0, m(ac[0]), 0.14, 1.9 * T);
      for (const bt of [1, 3]) for (let v = 1; v < 4; v++) piano(t0 + bt * T, m(ac[v]), 0.09, 0.85 * T);
      [[0, 0.1], [1, 0.06], [2, 0.09], [3, 0.06], [3.5, 0.045]].forEach(([bt, v]) => guizo(t0 + bt * T, v));
      if (i % 2 === 1 && i % 4 !== 3) caixinha(t0 + 3.5 * T, m(BRILHO[HARMONIA[i]][0]), 0.08);
    }
    if (i % 4 === 3) BRILHO[HARMONIA[i]].forEach((n, j) => sino(t0 + (2 + j * 0.5) * T, m(n), 0.09 - j * 0.02)); // sinos no fim de cada frase
    if (s === 1 && i === 15) ['C6', 'E6', 'G6', 'C7'].forEach((n, j) => caixinha(t0 + (1 + j * 0.25) * T, m(n), 0.09));
  }

  // ---------- grava, dobra a cauda sobre o começo e normaliza ----------
  const r = await o.startRendering();
  const N = Math.round(DURACAO * TAXA);
  const canais = [0, 1].map((c) => { const src = r.getChannelData(c), d = new Float32Array(N); d.set(src.subarray(0, N)); for (let i = N; i < src.length; i++) d[i - N] += src[i]; return d; });
  let pico = 1e-6; for (const d of canais) for (let i = 0; i < N; i++) { const a = Math.abs(d[i]); if (a > pico) pico = a; }
  const k = 0.89 / pico, saida = new AudioBuffer({ length: N, numberOfChannels: 2, sampleRate: TAXA });
  canais.forEach((d, c) => { for (let i = 0; i < N; i++) d[i] *= k; saida.copyToChannel(d, c); });
  return saida;
}
