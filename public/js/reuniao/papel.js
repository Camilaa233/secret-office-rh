// Papel de parede com a marca: desenha a estampa num canvas, na cor da parede e na cor de tinta escolhidas.
import * as THREE from 'three';

export const PAPEIS = [['', 'Liso'], ['emblema', 'Emblema'], ['nome', 'Nome'], ['misto', 'Emblema e nome'], ['grande', 'Logo grande']];
export const TINTAS = [['suave', 'Suave, tom sobre tom'], ['#643719', 'Marrom'], ['#d3ad6b', 'Dourado'], ['#f07d32', 'Laranja'], ['#fffcf8', 'Branco'], ['#2e5b46', 'Verde']];
const LADRILHO = { emblema: [.40, .40], nome: [.56, .30], misto: [.60, .46] }; // metros que a estampa ocupa antes de repetir

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), claro = (h) => { const [r, g, b] = rgb(h); return (r * .299 + g * .587 + b * .114) / 255; };
/** Sem escolha, usa a cor da marca que aparece bem sobre a parede. */
export const tintaDe = (p) => p.tinta || (claro(p.cor) > .5 ? '#643719' : '#f5ebdd');
function cor(p) { const t = tintaDe(p); if (t !== 'suave') return t; const alvo = claro(p.cor) > .42 ? 0 : 255, k = alvo ? .2 : .13; return `rgb(${rgb(p.cor).map((v) => Math.round(v + (alvo - v) * k))})`; }

const abrir = (url) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error(url)); i.src = url; });
const tela = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
let artes = null, prontas = null;
/** Carrega a marca como máscaras (só o traço), para pintar de qualquer cor. */
export const carregarMarca = () => (artes ??= Promise.all([abrir('/marca/emblema.png'), abrir('/marca/logotipo-positivo.svg')]).then(([e, n]) => {
  const N = 768, c = tela(N, N), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(e, 0, 0, N, N); const d = x.getImageData(0, 0, N, N), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const k = i / 4, r = Math.hypot(k % N - N / 2, (k / N | 0) - N / 2) / N, l = (p[i] * .299 + p[i + 1] * .587 + p[i + 2] * .114) / 255, a = r > .445 ? 0 : THREE.MathUtils.smoothstep(.72 - l, 0, .22); p[i] = p[i + 1] = p[i + 2] = 0; p[i + 3] = a * p[i + 3]; } // fica o retrato, sem o aro
  x.putImageData(d, 0, 0); const m = tela(1208, 218); m.getContext('2d').drawImage(n, 0, 0, 1208, 218); return (prontas = { emblema: c, nome: m });
}).catch((e) => { artes = null; throw e; }));

/** Pinta em x a estampa p; w e h são o tamanho da tela em pixels e m quantos metros ela representa. */
function estampar(x, p, w, h, [mw, mh], centro = .5) {
  const e = w / mw, v = h / mh, por = (arte, cx, cy, larg) => { const a = prontas[arte], l = larg * e, t = larg * a.height / a.width * v; x.drawImage(a, cx * e - l / 2, cy * v - t / 2, l, t); };
  const volta = (arte, cx, cy, larg) => { for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) por(arte, cx + i * mw, cy + j * mh, larg); }; // o que sai por um lado entra pelo outro
  if (p.papel === 'emblema') { volta('emblema', mw * .25, mh * .25, .165); volta('emblema', mw * .75, mh * .75, .165); }
  if (p.papel === 'nome') { volta('nome', mw * .25, mh * .25, .23); volta('nome', mw * .75, mh * .75, .23); }
  if (p.papel === 'misto') { volta('emblema', mw * .25, mh * .25, .175); volta('nome', mw * .75, mh * .25, .235); volta('nome', mw * .25, mh * .75, .235); volta('emblema', mw * .75, mh * .75, .175); }
  if (p.papel === 'grande') { const l = Math.min(1.4, (Math.min(centro, 1 - centro) * mw - .12) * 2); por('emblema', centro * mw, mh - 1.6, l * .62); por('nome', centro * mw, mh - 1.6 + l * .35, l); } // abaixo da mangueira e acima dos notebooks
  x.globalCompositeOperation = 'source-in'; x.fillStyle = cor(p); x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-over'; x.fillStyle = p.cor; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
}
/** Textura da parede. larg/alt em metros; centro = onde fica a logo grande (0 a 1). As coordenadas da parede estão em metros. */
export function papelDeParede(p, larg, alt, centro, fraco) {
  const m = LADRILHO[p.papel] || [larg, alt], N = p.papel === 'grande' ? (fraco ? 1024 : 2048) : fraco ? 512 : 1024, c = tela(N, N); estampar(c.getContext('2d'), p, N, N, m, centro);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / m[0], 1 / m[1]); t.anisotropy = fraco ? 4 : 8; return t;
}
/** Amostra para o painel. */
export function amostra(p) {
  const c = tela(192, 144), x = c.getContext('2d'); if (p.papel && prontas) estampar(x, p, 192, 144, p.papel === 'grande' ? [3.2, 2.4] : [.64, .48].map((v) => v * (p.papel === 'emblema' ? .85 : 1))); else { x.fillStyle = p.cor; x.fillRect(0, 0, 192, 144); } return c.toDataURL('image/jpeg', .9);
}
