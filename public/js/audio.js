// Som do The Secret Office: trilha natalina contínua (componente global, nunca reinicia entre telas)
// e efeitos delicados. A trilha começa na primeira interação, com volume inicial de 12%.
import { gerarTrilha } from './trilha.js';

const ler = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const gravar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
const lerPref = (k) => { try { const p = JSON.parse(ler(k)); if (p && typeof p.vol === 'number') return { vol: Math.max(0, Math.min(1, p.vol)), mudo: !!p.mudo }; } catch { /* inválida */ } return null; };

let ctx = null, mestre = null, musica = null, abafar = null, fade = null, fonte = null, inicioFonte = 0, posicao = 0, parar = null;
let trilha = null, gerando = null, liberado = false, iniciando = false, tocando = false;
let volume = Number(ler('so_volume') ?? 0.5); if (!Number.isFinite(volume)) volume = 0.5; // volume dos efeitos
let chave = 'so_som', pref = lerPref(chave) || { vol: 0.12, mudo: false }; // preferência da música (por pessoa)
const ouvintes = new Set(); const avisarMudanca = () => ouvintes.forEach((f) => f());
const salvar = () => gravar(chave, JSON.stringify(pref));

function contexto() {
  if (ctx) return ctx;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  mestre = ctx.createGain(); mestre.gain.value = volume; mestre.connect(ctx.destination);
  // música: volume escolhido → abafamento (sorteio) → entrada/saída suave → alto-falante
  musica = ctx.createGain(); musica.gain.value = pref.vol; abafar = ctx.createGain(); fade = ctx.createGain(); fade.gain.value = 0;
  musica.connect(abafar); abafar.connect(fade); fade.connect(ctx.destination);
  return ctx;
}
function rampa(param, valor, seg) { const t = ctx.currentTime; param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(valor, t + seg); }
const audivel = () => !pref.mudo && !document.hidden;

async function tocarTrilha() {
  if (!liberado || pref.mudo || fonte || iniciando) return;
  iniciando = true;
  try { trilha = trilha || await (gerando ||= gerarTrilha()); } catch (e) { console.warn('[som] trilha indisponível', e); iniciando = false; return; }
  iniciando = false;
  if (pref.mudo || fonte) return;
  fonte = ctx.createBufferSource(); fonte.buffer = trilha; fonte.loop = true; fonte.connect(musica);
  fade.gain.setValueAtTime(0, ctx.currentTime); fonte.start(0, posicao % trilha.duration); inicioFonte = ctx.currentTime - posicao;
  rampa(fade.gain, audivel() ? 1 : 0, 3.5); tocando = true; avisarMudanca();
}
function silenciarTrilha() {
  if (!fonte) return;
  rampa(fade.gain, 0, 0.9); const f = fonte; clearTimeout(parar);
  parar = setTimeout(() => { // depois do fade, para de verdade e guarda o ponto para retomar dali
    if (fonte !== f || !pref.mudo) return;
    posicao = (ctx.currentTime - inicioFonte) % trilha.duration; f.stop(); f.disconnect(); fonte = null; tocando = false; avisarMudanca();
  }, 1000);
}
const EVENTOS = ['pointerdown', 'pointerup', 'keydown', 'touchend', 'click'];
function marcarLiberado() { if (liberado) return; liberado = true; for (const ev of EVENTOS) removeEventListener(ev, liberar, true); tocarTrilha(); }
function liberar() { // o navegador só permite som depois de um gesto da pessoa
  if (!contexto()) return;
  if (ctx.state === 'running') return marcarLiberado();
  ctx.resume?.().then(() => { if (ctx.state === 'running') marcarLiberado(); }).catch(() => {});
}

function nota(freq, quando, dur, destino, tipo = 'sine', ganho = 0.2) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.value = freq;
  g.gain.setValueAtTime(0, quando); g.gain.linearRampToValueAtTime(ganho, quando + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, quando + dur);
  o.connect(g); g.connect(destino); o.start(quando); o.stop(quando + dur + 0.05);
}

export const som = {
  preparar() {
    for (const ev of EVENTOS) addEventListener(ev, liberar, true);
    document.addEventListener('visibilitychange', () => { if (ctx && fonte) rampa(fade.gain, audivel() ? 1 : 0, document.hidden ? 0.4 : 1.6); });
    // a trilha é gravada em segundo plano logo depois de a página abrir, para estar pronta no primeiro toque
    setTimeout(() => { (gerando ||= gerarTrilha()).then((b) => { trilha = b; if (liberado) tocarTrilha(); }).catch((e) => console.warn('[som]', e)); }, 400);
  },
  get volume() { return volume; },
  definirVolume(v) { volume = v; gravar('so_volume', String(v)); if (mestre) mestre.gain.value = v; },
  get volumeMusica() { return pref.vol; },
  definirVolumeMusica(v) { pref.vol = v; salvar(); if (musica) rampa(musica.gain, v, 0.12); if (pref.mudo && v > 0) som.alternarMusica(); else avisarMudanca(); },
  get musicaLigada() { return !pref.mudo; },
  alternarMusica() {
    pref.mudo = !pref.mudo; salvar(); liberar();
    if (ctx) { if (pref.mudo) silenciarTrilha(); else { clearTimeout(parar); if (fonte) rampa(fade.gain, audivel() ? 1 : 0, 1.5); else tocarTrilha(); } }
    avisarMudanca(); return !pref.mudo;
  },
  /** Abaixa a música durante a revelação do sorteio e devolve devagar depois. */
  abaixarMusica(sim) { if (abafar) rampa(abafar.gain, sim ? 0.22 : 1, sim ? 1.2 : 3); },
  /** Troca para a preferência sonora guardada da pessoa que entrou (neste aparelho). */
  usuario(id) {
    const k = 'so_som_' + id; if (k === chave) return; chave = k;
    const p = lerPref(k);
    if (!p) { salvar(); return; }
    const antes = pref.mudo; pref = p;
    if (musica) rampa(musica.gain, p.vol, 0.5);
    if (ctx && p.mudo && !antes) silenciarTrilha();
    else if (ctx && !p.mudo && antes) { clearTimeout(parar); if (fonte) rampa(fade.gain, audivel() ? 1 : 0, 1.5); else tocarTrilha(); }
    avisarMudanca();
  },
  efeito(nome) {
    if (volume <= 0 || !contexto() || ctx.state !== 'running') return; const t = ctx.currentTime;
    if (nome === 'clique') nota(880, t, 0.12, mestre, 'sine', 0.08);
    if (nome === 'troca') { nota(660, t, 0.18, mestre, 'triangle', 0.07); nota(990, t + 0.07, 0.25, mestre, 'sine', 0.06); }
    if (nome === 'sino') { for (const [f, g] of [[1318, 0.12], [1976, 0.06], [2637, 0.04]]) nota(f, t, 1.6, mestre, 'sine', g); }
    if (nome === 'magia') [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => nota(f, t + i * 0.09, 1.2, mestre, 'sine', 0.08));
    if (nome === 'papel') { const b = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = 2400; g.gain.value = 0.12; s.buffer = b; s.connect(f); f.connect(g); g.connect(mestre); s.start(); }
    if (nome === 'apito') { for (const [f, d, a] of [[784, 0.35, 0], [988, 0.5, 0.42]]) { const o = ctx.createOscillator(), g = ctx.createGain(), v = ctx.createOscillator(), vg = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; v.frequency.value = 6; vg.gain.value = 9; v.connect(vg).connect(o.frequency); g.gain.setValueAtTime(0, t + a); g.gain.linearRampToValueAtTime(0.07, t + a + 0.05); g.gain.setValueAtTime(0.07, t + a + d - 0.08); g.gain.linearRampToValueAtTime(0, t + a + d); o.connect(g).connect(mestre); o.start(t + a); v.start(t + a); o.stop(t + a + d + 0.05); v.stop(t + a + d + 0.05); } }
    if (nome === 'carimbo') { nota(140, t, 0.18, mestre, 'sine', 0.16); nota(70, t, 0.25, mestre, 'sine', 0.12); }
    if (nome === 'flash') { nota(2400, t, 0.08, mestre, 'square', 0.02); nota(1800, t + 0.05, 0.3, mestre, 'sine', 0.05); }
    if (nome === 'tambor') { for (let i = 0; i < 14; i++) nota(110 + i * 4, t + i * 0.11, 0.1, mestre, 'triangle', 0.05 + i * 0.006); }
  },
};

/** Botão pequeno e fixo para silenciar e ajustar a música; fica fora das telas, então nunca some na navegação. */
export function montarControleSom() {
  const el = document.createElement('div'); el.className = 'som-global';
  el.innerHTML = `<button type="button" class="som-botao"><span class="som-barras" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    <svg class="som-mudo" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path d="M3 3l18 18"/></svg></button>
    <label class="som-faixa"><span class="so-leitor">Volume da música</span><input type="range" min="0" max="1" step="0.01"></label>`;
  document.body.append(el);
  const botao = el.querySelector('button'), faixa = el.querySelector('input');
  let tipo = 'mouse';
  const atualizar = () => {
    el.classList.toggle('mudo', pref.mudo); el.classList.toggle('tocando', tocando && !pref.mudo);
    const rot = pref.mudo ? 'Solta o Jingle Bells! (ligar a música)' : 'Pausa nos sininhos (silenciar a música)'; botao.setAttribute('aria-label', rot); botao.title = rot; botao.setAttribute('aria-pressed', String(pref.mudo));
    if (document.activeElement !== faixa) faixa.value = String(pref.vol);
  };
  botao.addEventListener('pointerdown', (e) => { tipo = e.pointerType; });
  botao.addEventListener('click', () => { if (tipo === 'touch' && el.dataset.aberto !== 'true') { el.dataset.aberto = 'true'; return; } som.alternarMusica(); });
  faixa.addEventListener('input', () => som.definirVolumeMusica(Number(faixa.value)));
  document.addEventListener('pointerdown', (e) => { if (!el.contains(e.target)) el.dataset.aberto = 'false'; });
  ouvintes.add(atualizar); atualizar();
}
