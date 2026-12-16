// Papel de parede e acabamento do teto: desenha a estampa num canvas, na cor do fundo e na cor de tinta escolhidas.
import * as THREE from 'three';

export const PAPEIS = [['', 'Liso'], ['emblema', 'Emblema'], ['nome', 'Nome'], ['misto', 'Emblema e nome'], ['grande', 'Logo grande'], ['listras', 'Listras'], ['xadrez', 'Xadrez'], ['bolinhas', 'Bolinhas'], ['folhas', 'Folhagem'], ['tijolo', 'Tijolinho'], ['ripado', 'Ripado'], ['ceu', 'Céu'], ['estrelas', 'Noite estrelada']];
export const TINTAS = [['suave', 'Suave, tom sobre tom'], ['#643719', 'Marrom'], ['#d3ad6b', 'Dourado'], ['#f07d32', 'Laranja'], ['#fffcf8', 'Branco'], ['#2e5b46', 'Verde']];
const LADRILHO = { emblema: [.40, .40], nome: [.56, .30], misto: [.60, .46], listras: [.24, .24], xadrez: [.36, .36], bolinhas: [.24, .24], folhas: [.48, .48], tijolo: [.48, .28], ripado: [.40, .40], ceu: [2.7, 2.7], estrelas: [1.4, 1.4] }; // metros que a estampa ocupa antes de repetir
const DA_MARCA = new Set(['emblema', 'nome', 'misto', 'grande']), SEM_TINTA = new Set(['ripado', 'ceu', 'estrelas']);
export const temTinta = (papel) => !!papel && !SEM_TINTA.has(papel);

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), claro = (h) => { const [r, g, b] = rgb(h); return (r * .299 + g * .587 + b * .114) / 255; };
/** Sem escolha, a marca usa a cor que aparece bem sobre a parede; as outras estampas ficam no tom da parede. */
export const tintaDe = (p) => p.tinta || (p.papel && !DA_MARCA.has(p.papel) ? 'suave' : claro(p.cor) > .5 ? '#643719' : '#f5ebdd');
const tom = (h, k) => `rgb(${rgb(h).map((v) => Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k))))})`;
function cor(p) { const t = tintaDe(p); return t !== 'suave' ? t : claro(p.cor) > .42 ? tom(p.cor, -.2) : tom(p.cor, .13); }

const abrir = (url) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error(url)); i.src = url; });
const tela = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
let artes = null, prontas = null;
/** Carrega a marca como máscaras (só o traço), para pintar de qualquer cor. */
export const carregarMarca = () => (artes ??= Promise.all([abrir('/marca/emblema.png'), abrir('/marca/logotipo-positivo.svg')]).then(([e, n]) => {
  const N = 768, c = tela(N, N), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(e, 0, 0, N, N); const d = x.getImageData(0, 0, N, N), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const k = i / 4, r = Math.hypot(k % N - N / 2, (k / N | 0) - N / 2) / N, l = (p[i] * .299 + p[i + 1] * .587 + p[i + 2] * .114) / 255, a = r > .445 ? 0 : THREE.MathUtils.smoothstep(.72 - l, 0, .22); p[i] = p[i + 1] = p[i + 2] = 0; p[i + 3] = a * p[i + 3]; } // fica o retrato, sem o aro
  x.putImageData(d, 0, 0); const m = tela(1208, 218); m.getContext('2d').drawImage(n, 0, 0, 1208, 218); return (prontas = { emblema: c, nome: m });
}).catch((e) => { artes = null; throw e; }));

const sorteio = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; // sempre a mesma estampa
/** Estampas que usam só a cor de tinta, desenhadas em metros. */
const FORMAS = {
  listras(x, mw, mh) { for (let k = 0; k < 2; k++) x.fillRect(k * .12, 0, .06, mh); },
  xadrez(x, mw, mh) { x.globalAlpha = .55; x.fillRect(0, 0, mw / 2, mh); x.fillRect(0, 0, mw, mh / 2); x.globalAlpha = 1; },
  bolinhas(x, mw, mh) { for (const [a, b] of [[.25, .25], [.75, .75]]) { x.beginPath(); x.arc(mw * a, mh * b, .019, 0, 7); x.fill(); } },
  tijolo(x, mw, mh) { const g = .009; for (let l = 0; l < 4; l++) { x.fillRect(0, l * mh / 4, mw, g); for (let k = 0; k < 2; k++) x.fillRect(k * mw / 2 + (l % 2) * mw / 4, l * mh / 4, g, mh / 4); } },
  folhas(x, mw, mh) {
    const folha = (a, b, g, t) => { x.save(); x.translate(a, b); x.rotate(g); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(t * .5, -t * .34, t, 0); x.quadraticCurveTo(t * .5, t * .34, 0, 0); x.fill(); x.restore(); };
    for (const [a, b, g] of [[.25, .28, -1.9], [.75, .78, -1.2]]) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { x.save(); x.translate((a + i) * mw, (b + j) * mh); x.rotate(g + 1.57); x.fillRect(-.002, -.16, .004, .30); for (let k = 0; k < 5; k++) for (const s of [1, -1]) folha(0, .10 - k * .055, s > 0 ? -.55 : Math.PI + .55, .085 - k * .009); folha(0, -.15, -1.57, .06); x.restore(); }
  },
};
/** Acabamentos completos, com cores próprias. */
const CENAS = {
  ripado(x, mw, mh, p) { x.fillStyle = tom(p.cor, -.62); x.fillRect(0, 0, mw, mh); for (let k = 0; k < 10; k++) { const a = k * .04 + .004, g = x.createLinearGradient(a, 0, a + .030, 0); g.addColorStop(0, tom(p.cor, -.22)); g.addColorStop(.2, p.cor); g.addColorStop(.85, p.cor); g.addColorStop(1, tom(p.cor, -.3)); x.fillStyle = g; x.fillRect(a, 0, .030, mh); } },
  ceu(x, mw, mh) { const g = x.createLinearGradient(0, 0, 0, mh); g.addColorStop(0, '#7fb9e6'); g.addColorStop(.5, '#a5d0ef'); g.addColorStop(1, '#7fb9e6'); x.fillStyle = g; x.fillRect(0, 0, mw, mh); const r = sorteio(11); for (let n = 0; n < 9; n++) { const a = r() * mw, b = r() * mh, t = .14 + r() * .20; for (let k = 0; k < 16; k++) { const i = a + (r() - .5) * t * 2.6, j = b + (r() - .5) * t * .8, q = t * (.25 + r() * .4); for (const dx of [-mw, 0, mw]) for (const dy of [-mh, 0, mh]) { if (i + dx < -q || i + dx > mw + q || j + dy < -q || j + dy > mh + q) continue; const s = x.createRadialGradient(i + dx, j + dy, 0, i + dx, j + dy, q); s.addColorStop(0, 'rgba(255,255,255,.55)'); s.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = s; x.beginPath(); x.arc(i + dx, j + dy, q, 0, 7); x.fill(); } } } },
  estrelas(x, mw, mh) { x.fillStyle = '#1c2850'; x.fillRect(0, 0, mw, mh); const r = sorteio(5); for (let n = 0; n < 130; n++) { const a = r() * mw, b = r() * mh, t = .0016 + r() ** 5 * .006; x.fillStyle = r() < .3 ? '#ffe6ae' : '#e8eeff'; x.beginPath(); x.arc(a, b, t, 0, 7); x.fill(); } x.fillStyle = '#ffe6ae'; for (const [a, b, t] of [[.3, .35, .030], [1.0, .9, .038], [.62, 1.15, .024], [1.12, .25, .026]]) { x.beginPath(); for (let k = 0; k < 10; k++) { const g = k * Math.PI / 5 - Math.PI / 2, q = k % 2 ? t * .42 : t; x.lineTo(a + Math.cos(g) * q, b + Math.sin(g) * q); } x.fill(); } },
};

/** Pinta em x a estampa p; w e h são o tamanho da tela em pixels e m quantos metros ela representa. */
function estampar(x, p, w, h, [mw, mh], centro = .5) {
  const L = LADRILHO[p.papel], rep = L && (mw > L[0] + .01 || mh > L[1] + .01), todos = (f) => { x.save(); x.scale(w / mw, h / mh); for (let i = 0; i < (rep ? Math.ceil(mw / L[0]) : 1); i++) for (let j = 0; j < (rep ? Math.ceil(mh / L[1]) : 1); j++) { x.save(); x.translate(i * L[0], j * L[1]); x.beginPath(); x.rect(0, 0, L[0], L[1]); x.clip(); f(L[0], L[1]); x.restore(); } x.restore(); };
  if (CENAS[p.papel]) return todos((a, b) => CENAS[p.papel](x, a, b, p));
  const e = w / mw, v = h / mh, por = (arte, cx, cy, larg) => { const a = prontas[arte], l = larg * e, t = larg * a.height / a.width * v; x.drawImage(a, cx * e - l / 2, cy * v - t / 2, l, t); };
  const volta = (arte, cx, cy, larg) => { for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) por(arte, cx + i * mw, cy + j * mh, larg); }; // o que sai por um lado entra pelo outro
  if (FORMAS[p.papel]) todos((a, b) => { x.fillStyle = '#000'; FORMAS[p.papel](x, a, b); });
  if (p.papel === 'emblema') { volta('emblema', mw * .25, mh * .25, .165); volta('emblema', mw * .75, mh * .75, .165); }
  if (p.papel === 'nome') { volta('nome', mw * .25, mh * .25, .23); volta('nome', mw * .75, mh * .75, .23); }
  if (p.papel === 'misto') { volta('emblema', mw * .25, mh * .25, .175); volta('nome', mw * .75, mh * .25, .235); volta('nome', mw * .25, mh * .75, .235); volta('emblema', mw * .75, mh * .75, .175); }
  if (p.papel === 'grande') { const l = Math.min(1.4, (Math.min(centro, 1 - centro) * mw - .12) * 2); por('emblema', centro * mw, mh - 1.6, l * .62); por('nome', centro * mw, mh - 1.6 + l * .35, l); } // abaixo da mangueira e acima dos notebooks
  x.globalCompositeOperation = 'source-in'; x.fillStyle = cor(p); x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-over'; x.fillStyle = p.cor; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
}
/** Textura da parede. larg/alt em metros; centro = onde fica a logo grande (0 a 1). As coordenadas da parede estão em metros. */
export function papelDeParede(p, larg, alt, centro, fraco) {
  const m = LADRILHO[p.papel] || [larg, alt], N = ['grande', 'ceu'].includes(p.papel) ? (fraco ? 1024 : 2048) : fraco ? 512 : 1024, c = tela(N, N); estampar(c.getContext('2d'), p, N, N, m, centro);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / m[0], 1 / m[1]); t.anisotropy = fraco ? 4 : 8; return t;
}
/** Amostra para o painel. */
export function amostra(p) {
  const c = tela(192, 144), x = c.getContext('2d'), m = { grande: [3.2, 2.4], emblema: [.544, .408], listras: [.6, .45], xadrez: [.72, .54], bolinhas: [.48, .36], folhas: [.64, .48], tijolo: [.8, .6], ripado: [.4, .3], ceu: [2.7, 2.025], estrelas: [1.4, 1.05] }[p.papel] || [.64, .48];
  if (p.papel && (prontas || !DA_MARCA.has(p.papel))) estampar(x, p, 192, 144, m); else { x.fillStyle = p.cor; x.fillRect(0, 0, 192, 144); } return c.toDataURL('image/jpeg', .9);
}
