// Acabamentos do teto: gesso liso, sanca com luz embutida, forro de placas, madeira e concreto.
import * as THREE from 'three';
import { imagem } from '../v7/sala.js';

export const TETO = '#f3f1ed'; // cor do forro de verdade
export const TETOS = [['', 'Gesso liso'], ['sanca', 'Sanca com luz'], ['placas', 'Forro de placas'], ['madeira', 'Madeira'], ['concreto', 'Concreto']];
const CLAROS = [TETO, '#ffffff', '#efe6d6', '#e3d8c8', '#dcd9d3', '#cdd6cf', '#cfd6dc', '#8b8985', '#3b3a38'];
const CORES = { madeira: ['#c99a62', '#e0c193', '#b07a45', '#8a5a36', '#5a3a26', '#f1ece2', '#33302d'], concreto: ['#d3d0ca', '#eceae6', '#b5b1aa', '#8f8c87', '#cbbfae'] };
export const coresDoTeto = (t) => CORES[t] || CLAROS;
/** Cor do acabamento novo: mantém a escolhida quando ela combina com ele. */
export const corAoTrocar = (de, para, cor) => (!!CORES[de] === !!CORES[para] && (de || '') === (para || '') || !CORES[de] && !CORES[para] ? cor : coresDoTeto(para)[0]);

export const DESCE = .12, BORDA = .42; // quanto a sanca desce e a largura dela
const FOTO = { madeira: 1.24, concreto: 1.2, placas: 1.14 }; // as fotos são cinza: devolve a claridade da cor
const PASSO = .625, GRADE = [1.35 + PASSO / 2, 1.25 + PASSO / 2]; // a modulação parte do painel de luz

/** Caixa sem tampa de cima, com a luz da sala no lugar em que está. tom = sombra de cada face. */
function caixas(lista, luzDe) {
  const P = [], N = [], C = [], L = [], I = [];
  const face = (q, n, tons) => { const b = P.length / 3; q.forEach((v, i) => { P.push(v[0], v[2], -v[1]); N.push(n[0], n[2], -n[1]); C.push(tons[i], tons[i], tons[i]); L.push(...luzDe(v[0], v[1])); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  for (const [x0, y0, x1, y1, z0, z1, baixo = 1, lado = .8] of lista) {
    const b = Array.isArray(baixo) ? baixo : [baixo, baixo, baixo, baixo], t = [lado, lado, lado * .8, lado * .8];
    face([[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]], [0, 0, -1], b);
    face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], t); face([[x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1]], [0, 1, 0], t);
    face([[x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]], [-1, 0, 0], t); face([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [1, 0, 0], t);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv1', new THREE.Float32BufferAttribute(L, 2)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); return g;
}
/** Acha, pela malha do teto, qual ponto do mapa de luz corresponde a cada lugar da sala. */
function mapaDoTeto(malha, M) {
  const P = malha.geometry.attributes.position, U = malha.geometry.attributes.uv1, v = new THREE.Vector3(), pt = (i) => { v.fromBufferAttribute(P, i).applyMatrix4(M); return [v.x, -v.z, U.getX(i), U.getY(i)]; }, T = Array.from({ length: P.count }, (_, i) => pt(i));
  const a = T.reduce((m, q) => (q[0] + q[1] < m[0] + m[1] ? q : m)), b = T.reduce((m, q) => (q[0] - q[1] > m[0] - m[1] ? q : m)), c = T.reduce((m, q) => (q[1] - q[0] > m[1] - m[0] ? q : m)), x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - a[0], y2 = c[1] - a[1], det = x1 * y2 - x2 * y1;
  return (x, y) => { const s = ((x - a[0]) * y2 - (y - a[1]) * x2) / det, t = (x1 * (y - a[1]) - y1 * (x - a[0])) / det; return [a[2] + s * (b[2] - a[2]) + t * (c[2] - a[2]), a[3] + s * (b[3] - a[3]) + t * (c[3] - a[3])]; };
}
/** Clarão da fita de LED no gesso: forte junto da borda da sanca e sumindo para o meio. */
function clarao(W, D, fraco) {
  const N = fraco ? 256 : 512, c = Object.assign(document.createElement('canvas'), { width: N, height: N }), x = c.getContext('2d'), im = x.createImageData(N, N), w = W / 2 - BORDA + .06, d = D / 2 - BORDA + .06;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = Math.max(0, w - Math.abs((i + .5) / N * W - W / 2)), b = Math.max(0, d - Math.abs((j + .5) / N * D - D / 2)), f = (q) => Math.exp(-q / .16) * .72 + Math.exp(-q / .5) * .2, k = Math.min(1, 1 - (1 - f(a)) * (1 - f(b))) * 255 + Math.random() - .5, o = (j * N + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = k; im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.repeat.set(1 / W, 1 / D); t.anisotropy = 4; return t;
}

/** parede = { m: material do teto }; malha = a face do teto; novo(m) prepara um material com a luz da sala. */
export function criarForro({ sala, parede, malha, M, W, D, ALT, novo, fraco, aoCarregar }) {
  const grupo = new THREE.Group(), lixo = [], feitos = {}, fotos = {}, mat = novo(parede.m), brilho = clarao(W, D, fraco), m = parede.m; mat.vertexColors = true; mat.side = THREE.DoubleSide; lixo.push(brilho); sala.add(grupo); let agora = null, vez = 0;
  const luzDe = mapaDoTeto(malha, M);
  const monta = {
    sanca() { const b = BORDA, z = ALT - DESCE, t = [.9, .9, 1, 1], lista = [[0, 0, b, D, z, ALT, 1, .94], [W - b, 0, W, D, z, ALT, 1, .94], [b, 0, W - b, b, z, ALT, 1, .94], [b, D - b, W - b, D, z, ALT, 1, .94]].map(([x0, y0, x1, y1, , , ...r]) => [x0, y0, x1, y1, z, ALT - .045, ...r]); return lista; },
    placas() { const l = .012, z = ALT - .007, r = []; for (let k = -5; k < 6; k++) { const x = GRADE[0] + k * PASSO, y = GRADE[1] + k * PASSO; if (x > .02 && x < W - .02) r.push([x - l, 0, x + l, D, z, ALT, 1, .6]); if (y > .02 && y < D - .02) r.push([0, y - l, W, y + l, z + .0004, ALT, 1, .6]); } r.push([0, 0, .022, D, z, ALT, .96, .6], [W - .022, 0, W, D, z, ALT, .96, .6], [0, 0, W, .022, z, ALT, .96, .6], [0, D - .022, W, D, z, ALT, .96, .6]); return r; },
  };
  { // moldura do painel de luz, inteira e sem emenda nos cantos
    const [cx, cy] = [1.35, 1.25], a = .290, b = .326, z = ALT - .0255, mm = novo(m), fora = (x, y) => { const dx = x - cx, dy = y - cy, k = .37 / Math.max(Math.abs(dx), Math.abs(dy)); return luzDe(cx + dx * k, cy + dy * k); }; mm.vertexColors = true; mm.side = THREE.DoubleSide; mm.color.set('#f4f3f0');
    const g = caixas([[cx - b, cy - b, cx - a, cy + b], [cx + a, cy - b, cx + b, cy + b], [cx - a, cy - b, cx + a, cy - a], [cx - a, cy + a, cx + a, cy + b]].map((q) => [...q, z, ALT, 1, .78]), fora), o = new THREE.Mesh(g, mm); o.raycast = () => {}; lixo.push(g); grupo.add(o);
  }
  const foto = (k) => (fotos[k] ??= imagem(`forro-${k === 'placas' ? 'placa' : k}.jpg`).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = fraco ? 4 : 8; if (k === 'placas') { t.repeat.setScalar(1 / PASSO); t.offset.set(-(GRADE[0] % PASSO) / PASSO, -((D - GRADE[1]) % PASSO) / PASSO); } else t.repeat.set(1 / W, 1 / D); lixo.push(t); return t; }).catch((e) => { delete fotos[k]; throw e; }));
  function vestir(p, t) {
    const k = p.papel || '', tem = [!!m.map, !!m.emissiveMap].join(); m.map = t || null; m.color.set(p.cor).multiplyScalar(t ? FOTO[k] : 1); m.emissiveMap = k === 'sanca' ? brilho : null; m.emissive.set(k === 'sanca' ? '#ffd7a1' : '#000000'); if ([!!m.map, !!m.emissiveMap].join() !== tem) m.needsUpdate = true;
    mat.color.set(k === 'placas' ? '#f4f3f0' : p.cor); for (const [n, o] of Object.entries(feitos)) o.visible = n === k; if (monta[k] && !feitos[k]) { const g = caixas(monta[k](), k === 'sanca' ? (x, y) => luzDe(.17 + x * (W - .34) / W, .15 + y * (D - .30) / D) : luzDe), o = new THREE.Mesh(g, mat); o.raycast = () => {}; lixo.push(g); feitos[k] = o; grupo.add(o); }
  }
  return {
    grupo,
    /** Troca o acabamento; enquanto a foto não chega, fica o que estava. */
    pintar(p) { const c = (p.papel || '') + p.cor; if (c === agora) return; agora = c; const n = ++vez; if (!FOTO[p.papel]) return vestir(p); foto(p.papel).then((t) => { if (n === vez) { vestir(p, t); aoCarregar?.(); } }, () => { if (n === vez) { agora = null; vestir({ cor: p.cor }); } }); },
    /** Força da luz embutida: some quando apagada. */
    clarear(v) { m.emissiveIntensity = v; },
    descartar() { for (const x of lixo) x.dispose(); },
  };
}
