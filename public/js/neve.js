// Neve global do The Secret Office: uma camada 2D entre o cenário 3D e a interface.
// É criada uma única vez e nunca reinicia entre telas; cada cena só ajusta densidade, tom de luz e máscara.
import { prefs } from './palco.js';

export function criarNeve(canvas) {
  const c = canvas.getContext('2d');
  const fraco = matchMedia('(max-width: 820px), (pointer: coarse)').matches || (navigator.hardwareConcurrency || 4) <= 4;
  const MAX = fraco ? 110 : 230, dpr = Math.min(devicePixelRatio || 1, fraco ? 1 : 1.5);
  const rand = (a, b) => a + Math.random() * (b - a);
  // Três profundidades: distantes (pequenos e suaves), médios (cristais e tufos) e próximos (grandes e desfocados).
  const CAMADAS = [
    { tam: [2, 3.8], vy: [16, 32], alfa: [0.5, 0.85], vento: 0.45, balanco: [4, 10], tipos: ['ponto'] },
    { tam: [6, 13], vy: [36, 66], alfa: [0.6, 0.95], vento: 0.8, balanco: [8, 20], tipos: ['tufo0', 'tufo1', 'tufo2', 'cristal0', 'cristal1'] },
    { tam: [20, 46], vy: [80, 140], alfa: [0.16, 0.34], vento: 1.3, balanco: [14, 30], tipos: ['bokeh0', 'bokeh1'] },
  ];
  let W = innerWidth, H = innerHeight;
  function preparar(f, noTopo) {
    const L = CAMADAS[f.camada];
    f.tipo = L.tipos[Math.floor(Math.random() * L.tipos.length)];
    f.tam = rand(...L.tam) * (f.tipo.startsWith('cristal') ? 1.45 : 1);
    f.vy = rand(...L.vy); f.alfa = rand(...L.alfa); f.amp = rand(...L.balanco);
    f.freq = rand(0.25, 0.9); f.fase = rand(0, 6.3); f.rot = rand(0, 6.3); f.vr = f.camada === 1 ? rand(-0.9, 0.9) : 0;
    f.x = rand(-40, W + 40); f.y = noTopo ? rand(-70, -12) : rand(-40, H);
  }
  const flocos = [];
  for (let i = 0; i < MAX; i++) { const r = Math.random(), f = { camada: r < 0.55 ? 0 : r < 0.88 ? 1 : 2, ordem: Math.random() }; preparar(f, false); flocos.push(f); }
  flocos.sort((a, b) => a.camada - b.camada); // os distantes são desenhados primeiro

  // ---------- desenhos dos flocos (refeitos quando a cor da luz da cena muda) ----------
  const tela = (n, desenhar) => { const s = document.createElement('canvas'); s.width = s.height = n; desenhar(s.getContext('2d'), n); return s; };
  function gerarSprites(rgb) {
    const [r, g, b] = rgb.map(Math.round), cor = (a) => `rgba(${r},${g},${b},${a})`, out = {};
    out.ponto = tela(16, (x, n) => { const gr = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); gr.addColorStop(0, cor(1)); gr.addColorStop(0.45, cor(0.6)); gr.addColorStop(1, cor(0)); x.fillStyle = gr; x.fillRect(0, 0, n, n); });
    for (let k = 0; k < 3; k++) out['tufo' + k] = tela(48, (x, n) => { // floco irregular, como neve de verdade vista de perto
      let s = k * 97 + 13; const rr = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 5 + k; i++) {
        const cx = n / 2 + (rr() - 0.5) * n * 0.32, cy = n / 2 + (rr() - 0.5) * n * 0.32, raio = n * (0.14 + rr() * 0.14), gr = x.createRadialGradient(cx, cy, 0, cx, cy, raio);
        gr.addColorStop(0, cor(0.95)); gr.addColorStop(0.6, cor(0.45)); gr.addColorStop(1, cor(0)); x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, raio, 0, 7); x.fill();
      }
    });
    for (let k = 0; k < 2; k++) out['cristal' + k] = tela(48, (x, n) => { // cristal de seis pontas
      x.translate(n / 2, n / 2); x.strokeStyle = cor(0.95); x.lineCap = 'round'; x.shadowColor = cor(0.8); x.shadowBlur = 3; x.lineWidth = n * 0.045;
      const R = n * 0.4;
      for (let a = 0; a < 6; a++) {
        x.save(); x.rotate(a * Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -R);
        for (const p of k ? [0.38, 0.66] : [0.45, 0.72]) { const l = R * (k ? 0.26 : 0.2) * (1.15 - p); x.moveTo(0, -R * p); x.lineTo(-l, -R * p - l * 0.9); x.moveTo(0, -R * p); x.lineTo(l, -R * p - l * 0.9); }
        x.stroke(); x.restore();
      }
      x.fillStyle = cor(1); x.beginPath(); x.arc(0, 0, n * 0.06, 0, 7); x.fill();
    });
    for (let k = 0; k < 2; k++) out['bokeh' + k] = tela(96, (x, n) => { // floco perto da câmera, fora de foco
      const gr = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
      if (k === 0) { gr.addColorStop(0, cor(0.55)); gr.addColorStop(0.55, cor(0.38)); gr.addColorStop(0.82, cor(0.48)); gr.addColorStop(1, cor(0)); }
      else { gr.addColorStop(0, cor(0.7)); gr.addColorStop(0.4, cor(0.35)); gr.addColorStop(1, cor(0)); }
      x.fillStyle = gr; x.fillRect(0, 0, n, n);
    });
    return out;
  }

  // ---------- ambiente (cada cena ajusta; as mudanças acontecem suavemente) ----------
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const atual = { densidade: 0.6, mascara: 0.6, brilho: 1, tom: [255, 244, 230] }, alvo = { ...atual, tom: [...atual.tom] };
  let sprites = gerarSprites(atual.tom), tomSprites = [...atual.tom], ultimoSprite = 0;
  function ambiente(o = {}, instantaneo = false) {
    for (const k of ['densidade', 'mascara', 'brilho']) if (typeof o[k] === 'number') alvo[k] = o[k];
    if (o.tom) alvo.tom = hex(o.tom);
    if (instantaneo) { Object.assign(atual, { ...alvo, tom: [...alvo.tom] }); sprites = gerarSprites(atual.tom); tomSprites = [...atual.tom]; }
  }

  function ajustar() {
    const nw = innerWidth, nh = innerHeight;
    for (const f of flocos) { f.x *= nw / W; f.y *= nh / H; }
    W = nw; H = nh; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  }
  addEventListener('resize', ajustar); ajustar();

  let antes = performance.now(), t = 0, reduzido = prefs.reduzido, ultimoPref = 0, vazio = false;
  function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min((agora - antes) / 1000, 0.05); antes = agora; t += dt;
    if (agora - ultimoPref > 1000) { reduzido = prefs.reduzido; ultimoPref = agora; }
    const k = Math.min(1, dt * 1.4);
    for (const p of ['densidade', 'mascara', 'brilho']) atual[p] += (alvo[p] - atual[p]) * k;
    for (let i = 0; i < 3; i++) atual.tom[i] += (alvo.tom[i] - atual.tom[i]) * k;
    if (agora - ultimoSprite > 120 && atual.tom.some((v, i) => Math.abs(v - tomSprites[i]) > 1.5)) { sprites = gerarSprites(atual.tom); tomSprites = [...atual.tom]; ultimoSprite = agora; }

    const dens = atual.densidade * (reduzido ? 0.45 : 1);
    if (dens < 0.005) { if (!vazio) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); vazio = true; } return; }
    vazio = false;
    const vel = reduzido ? 0.22 : 1, bal = reduzido ? 0.25 : 1;
    // vento: brisa que varia devagar, com rajadas de vez em quando
    const vento = (14 + 11 * Math.sin(t * 0.11) + 7 * Math.sin(t * 0.37 + 1.7) + 26 * Math.pow(Math.max(0, Math.sin(t * 0.06 + 0.5)), 8)) * vel;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
    for (const f of flocos) {
      const L = CAMADAS[f.camada], m = f.tam;
      f.y += f.vy * vel * (1 + 0.18 * Math.sin(t * f.freq * 1.3 + f.fase)) * dt;
      f.x += vento * L.vento * dt; f.rot += f.vr * dt * vel;
      const sx = f.x + Math.sin(t * f.freq + f.fase) * f.amp * bal;
      if (f.y > H + m) preparar(f, true);
      if (sx > W + m + 40) f.x -= W + 2 * m + 80; else if (sx < -m - 40) f.x += W + 2 * m + 80;
      const w = Math.min(1, Math.max(0, (dens - f.ordem) * 10)); if (w <= 0) continue;
      const cintila = f.camada === 1 ? 0.85 + 0.15 * Math.sin(t * 2.2 + f.fase) : 1;
      c.globalAlpha = f.alfa * w * atual.brilho * cintila;
      const cs = Math.cos(f.rot) * dpr, sn = Math.sin(f.rot) * dpr;
      c.setTransform(cs, sn, -sn, cs, sx * dpr, f.y * dpr);
      c.drawImage(sprites[f.tipo], -m / 2, -m / 2, m, m);
    }
    // máscara: em cenas internas a neve fica nas bordas (o "lado de fora") e quase some sobre o ambiente
    if (atual.mascara > 0.01) {
      c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1;
      c.setTransform(W * dpr * 0.5, 0, 0, H * dpr * 0.55, W * dpr * 0.5, H * dpr * 0.5);
      const gr = c.createRadialGradient(0, 0, 0, 0, 0, 1), ms = atual.mascara;
      gr.addColorStop(0, `rgba(0,0,0,${ms})`); gr.addColorStop(0.6, `rgba(0,0,0,${ms * 0.8})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gr; c.fillRect(-1.2, -1.2, 2.4, 2.4);
      c.globalCompositeOperation = 'source-over';
    }
    c.globalAlpha = 1;
  }
  requestAnimationFrame(quadro);
  return { ambiente };
}
