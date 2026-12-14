// Catálogo de materiais PBR reutilizáveis. As texturas (cor, relevo/normal e rugosidade) são desenhadas uma vez,
// guardadas em cache e recoloridas pelo material: a mesma trama serve para qualquer cor, sem duplicar modelos.
import * as THREE from 'three';

export const qualidade = { tex: 512, aniso: 4 };
const cache = new Map();

// ---------- ruído que se repete nas bordas (para texturas sem emenda) ----------
function semente(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function grade(n, s) { const r = semente(s), g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = r(); return g; }
function ruido(g, n, x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = g[((yi % n + n) % n) * n + ((xi % n + n) % n)], b = g[((yi % n + n) % n) * n + (((xi + 1) % n + n) % n)];
  const c = g[(((yi + 1) % n + n) % n) * n + ((xi % n + n) % n)], d = g[(((yi + 1) % n + n) % n) * n + (((xi + 1) % n + n) % n)];
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

const tela = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
const cinza = (v) => { const k = Math.max(0, Math.min(255, Math.round(v * 255))); return `rgb(${k},${k},${k})`; };

// Converte um mapa de altura (tons de cinza) em normal map, respeitando a repetição nas bordas.
function normalDe(altura, forca = 2) {
  const n = altura.width, src = altura.getContext('2d').getImageData(0, 0, n, n).data;
  const out = tela(n), ctx = out.getContext('2d'), img = ctx.createImageData(n, n), d = img.data;
  const h = (x, y) => src[(((y + n) % n) * n + ((x + n) % n)) * 4] / 255;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (h(x + 1, y) - h(x - 1, y)) * forca, dy = (h(x, y + 1) - h(x, y - 1)) * forca;
    const l = 1 / Math.hypot(dx, dy, 1), i = (y * n + x) * 4;
    d[i] = (-dx * l * 0.5 + 0.5) * 255; d[i + 1] = (dy * l * 0.5 + 0.5) * 255; d[i + 2] = (l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return out;
}
function tex(canvas, cor = false) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = qualidade.aniso;
  if (cor) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// Devolve cópias leves (mesma imagem na placa de vídeo) com a repetição pedida.
function repetir(conj, rx, ry) {
  const o = {};
  for (const k in conj) { o[k] = conj[k].clone(); o[k].repeat.set(rx, ry); o[k].needsUpdate = true; }
  return o;
}
function conjunto(chave, fazer) {
  if (!cache.has(chave)) {
    const { cor, altura, forca, rug } = fazer(qualidade.tex);
    const c = { map: tex(cor, true), normalMap: tex(normalDe(altura, forca)) };
    if (rug) c.roughnessMap = tex(rug);
    cache.set(chave, c);
  }
  return cache.get(chave);
}

// ---------- tramas ----------
// Motivos do tricô: função (coluna, linha) -> 0 cor base, 1 cor do desenho, 2 cor de destaque. Grade de 32 x 32 pontos.
const FLOCO = ['...1...', '.1.1.1.', '..111..', '1111111', '..111..', '.1.1.1.', '...1...'];
const PINHEIRO = ['...1...', '..111..', '.11111.', '..111..', '.11111.', '1111111', '...2...'];
const MOTIVOS = {
  liso: () => 0,
  listras: (c, l) => (l % 8 < 2 ? 1 : l % 8 === 4 ? 2 : 0),
  nordico: (c, l) => {
    if (l === 1 || l === 30 || l === 11 || l === 20) return 1;
    if (l >= 3 && l <= 9) return FLOCO[l - 3][c % 8] === '1' ? 1 : 0;
    if (l >= 13 && l <= 19) { const v = PINHEIRO[l - 13][c % 8]; return v === '1' ? 2 : v === '2' ? 1 : 0; }
    if (l >= 22 && l <= 28) { const k = Math.abs((c % 8) - 3.5) + Math.abs(l - 25); return k < 1.6 ? 1 : k > 3.4 && k < 4.6 ? 1 : 0; }
    return 0;
  },
  flocos: (c, l) => { const cc = (c + (Math.floor(l / 8) % 2) * 4) % 8, ll = l % 8; return ll < 7 && cc < 7 && FLOCO[ll][cc] === '1' ? 1 : 0; },
  losangos: (c, l) => { const k = Math.abs((c % 8) - 3.5) + Math.abs((l % 8) - 3.5); return k < 2 ? 1 : (c + l) % 8 === 0 || (c - l + 64) % 8 === 0 ? 2 : 0; },
  pinheiros: (c, l) => { const cc = (c + (Math.floor(l / 8) % 2) * 4) % 8, ll = l % 8; const v = ll < 7 && cc < 7 ? PINHEIRO[ll][cc] : '.'; return v === '1' ? 1 : v === '2' ? 2 : 0; },
};
export const ESTAMPAS_TRICO = Object.keys(MOTIVOS);

function tricoTex(motivo, c0, c1, c2) {
  return conjunto(`trico|${motivo}|${c0}|${c1}|${c2}`, (n) => {
    const cor = tela(n), alt = tela(n), a = cor.getContext('2d'), b = alt.getContext('2d');
    const N = 32, p = n / N, f = MOTIVOS[motivo] || MOTIVOS.liso, r = semente(7);
    const cores = [new THREE.Color(c0), new THREE.Color(c1), new THREE.Color(c2)];
    a.fillStyle = '#' + cores[0].clone().multiplyScalar(0.4).getHexString(); a.fillRect(0, 0, n, n);
    b.fillStyle = cinza(0.12); b.fillRect(0, 0, n, n);
    a.lineCap = b.lineCap = 'round';
    for (let l = -1; l <= N; l++) for (let c = 0; c < N; c++) {
      const k = cores[f(c, ((l % N) + N) % N)].clone().multiplyScalar(0.8 + r() * 0.2);
      const x = c * p, y = n - (l + 1) * p; // linha 0 embaixo (barra da blusa)
      for (const lado of [0, 1]) { // cada ponto é um "V": duas laçadas inclinadas
        const x0 = x + p * 0.5, y0 = y + p * 1.25, x1 = x + (lado ? p * 0.88 : p * 0.12), y1 = y + p * 0.1;
        a.strokeStyle = '#' + k.getHexString(); a.lineWidth = p * 0.42; a.beginPath(); a.moveTo(x0, y0); a.lineTo(x1, y1); a.stroke();
        a.strokeStyle = 'rgba(255,255,255,.07)'; a.lineWidth = p * 0.12; a.beginPath(); a.moveTo(x0 + (lado ? 1 : -1), y0 - 2); a.lineTo(x1, y1 + 1); a.stroke();
        b.strokeStyle = cinza(0.55); b.lineWidth = p * 0.46; b.beginPath(); b.moveTo(x0, y0); b.lineTo(x1, y1); b.stroke();
        b.strokeStyle = cinza(0.95); b.lineWidth = p * 0.2; b.beginPath(); b.moveTo(x0, y0); b.lineTo(x1, y1); b.stroke();
      }
    }
    return { cor, altura: alt, forca: 2.6 };
  });
}

// Tecidos de uma cor só: a textura é clara e o material aplica a cor (uma textura serve para todas as cores).
const TECIDOS = {
  algodao: { fio: 1.2, densidade: 110, relevo: 1.1, mancha: 0.05 },
  linho: { fio: 2.4, densidade: 46, relevo: 2.4, mancha: 0.12 },
  jeans: { fio: 1.6, densidade: 80, relevo: 1.8, mancha: 0.1, sarja: true },
  la: { fio: 0, densidade: 0, relevo: 1.6, mancha: 0.16, feltro: true },
  veludo: { fio: 0, densidade: 0, relevo: 0.9, mancha: 0.1, feltro: true, fino: true },
  cetim: { fio: 0.6, densidade: 150, relevo: 0.35, mancha: 0.03 },
  couro: { fio: 0, densidade: 0, relevo: 2.2, mancha: 0.08, grao: true },
};
function tecidoTex(tipo) {
  const o = TECIDOS[tipo];
  return conjunto('tecido|' + tipo, (n) => {
    const cor = tela(n), alt = tela(n), a = cor.getContext('2d'), b = alt.getContext('2d');
    const ia = a.createImageData(n, n), ib = b.createImageData(n, n), g1 = grade(64, 11), g2 = grade(64, 23), g3 = grade(128, 5);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n, v = y / n; let h = 0.5, m = ruido(g1, 8, u * 8, v * 8) - 0.5;
      if (o.densidade) {
        const d = o.densidade, fu = o.sarja ? u * d + v * d : u * d, fv = v * d;
        const urd = Math.sin(fu * Math.PI * 2) * 0.5 + 0.5, tra = Math.sin(fv * Math.PI * 2) * 0.5 + 0.5;
        const cima = (Math.floor(u * d) + Math.floor(v * d)) % 2 === 0;
        h = o.sarja ? urd * 0.8 + 0.1 : (cima ? urd : tra) * 0.7 + 0.15;
        h += (ruido(g3, 128, u * 128, v * (o.sarja ? 40 : 128)) - 0.5) * 0.25;
      } else if (o.grao) {
        h = Math.abs(ruido(g2, 64, u * 64, v * 64) - 0.5) * 2; h = 1 - Math.pow(h, 0.5) * 0.9 + (ruido(g3, 128, u * 128, v * 128) - 0.5) * 0.2;
      } else {
        const e = o.fino ? 128 : 64; h = ruido(g3, 128, u * e, v * e) * 0.6 + ruido(g2, 64, u * e * 0.5, v * e * 0.5) * 0.4;
      }
      const luz = 0.86 + (h - 0.5) * 0.22 + m * o.mancha, i = (y * n + x) * 4, k = Math.max(0, Math.min(255, luz * 255));
      ia.data[i] = ia.data[i + 1] = ia.data[i + 2] = k; ia.data[i + 3] = 255;
      ib.data[i] = ib.data[i + 1] = ib.data[i + 2] = Math.max(0, Math.min(255, h * 255)); ib.data[i + 3] = 255;
    }
    a.putImageData(ia, 0, 0); b.putImageData(ib, 0, 0);
    return { cor, altura: alt, forca: o.relevo };
  });
}

function xadrezTex(c1, c2, c3) {
  return conjunto(`xadrez|${c1}|${c2}|${c3}`, (n) => {
    const cor = tela(n), alt = tela(n), a = cor.getContext('2d'), b = alt.getContext('2d');
    a.fillStyle = c1; a.fillRect(0, 0, n, n);
    const faixas = [[0.0, 0.22, c2, 0.55], [0.5, 0.22, c2, 0.55], [0.3, 0.035, c3, 0.9], [0.8, 0.035, c3, 0.9], [0.11, 0.012, '#f3e7c9', 0.8], [0.61, 0.012, '#f3e7c9', 0.8]];
    for (const dir of [0, 1]) for (const [p, w, c, al] of faixas) { a.globalAlpha = al; a.fillStyle = c; dir ? a.fillRect(0, p * n, n, w * n) : a.fillRect(p * n, 0, w * n, n); }
    a.globalAlpha = 0.16; a.strokeStyle = '#000'; a.lineWidth = 1; // sarja diagonal do tecido
    for (let i = -n; i < n * 2; i += 4) { a.beginPath(); a.moveTo(i, 0); a.lineTo(i - n, n); a.stroke(); }
    a.globalAlpha = 1;
    b.fillStyle = cinza(0.5); b.fillRect(0, 0, n, n); b.strokeStyle = cinza(0.8); b.lineWidth = 1.5;
    for (let i = -n; i < n * 2; i += 4) { b.beginPath(); b.moveTo(i, 0); b.lineTo(i - n, n); b.stroke(); }
    return { cor, altura: alt, forca: 1.6 };
  });
}

function madeiraTex(tom, tabuas) {
  return conjunto(`madeira|${tom}|${tabuas}`, (n) => {
    const cor = tela(n), alt = tela(n), rug = tela(n), a = cor.getContext('2d'), b = alt.getContext('2d'), c = rug.getContext('2d');
    const ia = a.createImageData(n, n), ib = b.createImageData(n, n), ic = c.createImageData(n, n), g1 = grade(64, 3), g2 = grade(64, 9), base = new THREE.Color(tom);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n, v = y / n, tab = tabuas ? Math.floor(v * tabuas) : 0;
      const du = u + tab * 0.37, dist = ruido(g1, 4, du * 4, v * 3 + tab * 1.7) * 2.2;
      const veio = Math.sin((v * (tabuas ? 26 : 34) + dist * 5 + ruido(g2, 64, du * 2, v * 64) * 0.9) * Math.PI) * 0.5 + 0.5;
      const fibra = ruido(g2, 64, du * 64, v * 3 + tab);
      let luz = 0.74 + veio * 0.2 + (fibra - 0.5) * 0.16 + (tabuas ? ((tab * 7919) % 5) * 0.022 : 0), h = 0.6 + (fibra - 0.5) * 0.3 - veio * 0.08;
      if (tabuas) { const borda = Math.min(v * tabuas - tab, tab + 1 - v * tabuas); const junta = (u * 3 + tab * 0.43) % 1; if (borda < 0.02 || junta < 0.006) { luz *= 0.45; h = 0.1; } }
      const i = (y * n + x) * 4;
      ia.data[i] = Math.min(255, base.r * luz * 255 * 1.25); ia.data[i + 1] = Math.min(255, base.g * luz * 255 * 1.25); ia.data[i + 2] = Math.min(255, base.b * luz * 255 * 1.25); ia.data[i + 3] = 255;
      ib.data[i] = ib.data[i + 1] = ib.data[i + 2] = h * 255; ib.data[i + 3] = 255;
      ic.data[i] = ic.data[i + 1] = ic.data[i + 2] = (0.42 + veio * 0.22) * 255; ic.data[i + 3] = 255;
    }
    // as cores acima estão em sRGB "linear aproximado": converte para o canvas
    for (let i = 0; i < ia.data.length; i += 4) for (let k = 0; k < 3; k++) ia.data[i + k] = Math.pow(ia.data[i + k] / 255, 1 / 2.2) * 255;
    a.putImageData(ia, 0, 0); b.putImageData(ib, 0, 0); c.putImageData(ic, 0, 0);
    return { cor, altura: alt, forca: 1.5, rug };
  });
}

// Papel de parede adamascado, como o da referência do escritório.
function damascoTex(fundo, desenho) {
  return conjunto(`damasco|${fundo}|${desenho}`, (n) => {
    const cor = tela(n), alt = tela(n), a = cor.getContext('2d'), b = alt.getContext('2d');
    a.fillStyle = fundo; a.fillRect(0, 0, n, n); b.fillStyle = cinza(0.5); b.fillRect(0, 0, n, n);
    const g = grade(64, 31), ia = a.getImageData(0, 0, n, n);
    for (let i = 0; i < n * n; i++) { const k = (ruido(g, 64, (i % n) / n * 64, Math.floor(i / n) / n * 64) - 0.5) * 14; ia.data[i * 4] += k; ia.data[i * 4 + 1] += k; ia.data[i * 4 + 2] += k; }
    a.putImageData(ia, 0, 0);
    const flor = (ctx, x, y, s) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      for (const e of [1, -1]) { // metades espelhadas
        ctx.save(); ctx.scale(e, 1); ctx.beginPath();
        ctx.moveTo(0, -46); ctx.bezierCurveTo(14, -34, 16, -16, 0, -4); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(2, -6); ctx.bezierCurveTo(30, -30, 46, -12, 30, 8); ctx.bezierCurveTo(22, 2, 12, 2, 2, 6); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(2, 8); ctx.bezierCurveTo(26, 10, 34, 30, 16, 40); ctx.bezierCurveTo(14, 28, 8, 20, 0, 18); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, 20); ctx.bezierCurveTo(10, 32, 8, 46, 0, 54); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(30, -40, 5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(40, 34, 4, 0, 7); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };
    const s = n / 256;
    for (const [x, y] of [[0.25, 0.25], [0.75, 0.75], [0.25, 1.25], [0.75, -0.25]]) {
      a.fillStyle = desenho; a.globalAlpha = 0.85; flor(a, x * n, y * n, s); a.globalAlpha = 1;
      b.fillStyle = cinza(0.68); flor(b, x * n, y * n, s);
    }
    return { cor, altura: alt, forca: 1.2 };
  });
}

function papelTex(tipo, c1, c2) {
  return conjunto(`papel|${tipo}|${c1}|${c2}`, (n) => {
    const cor = tela(n), alt = tela(n), a = cor.getContext('2d'), b = alt.getContext('2d');
    a.fillStyle = c1; a.fillRect(0, 0, n, n); b.fillStyle = cinza(0.5); b.fillRect(0, 0, n, n);
    a.fillStyle = a.strokeStyle = c2; b.fillStyle = b.strokeStyle = cinza(0.62);
    if (tipo === 'listras') for (let i = 0; i < 8; i++) { a.fillRect(i * n / 8, 0, n / 20, n); b.fillRect(i * n / 8, 0, n / 20, n); }
    else if (tipo === 'bolinhas') for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) for (const ctx of [a, b]) { ctx.beginPath(); ctx.arc((x + (y % 2) * 0.5 + 0.25) * n / 8, (y + 0.5) * n / 8, n / 44, 0, 7); ctx.fill(); }
    else if (tipo === 'estrelas') for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) for (const ctx of [a, b]) {
      ctx.save(); ctx.translate((x + (y % 2) * 0.5 + 0.25) * n / 4, (y + 0.5) * n / 4); ctx.beginPath();
      for (let k = 0; k < 16; k++) { const r = (k % 2 ? 0.2 : 0.5) * n / 9, t = k * Math.PI / 8; ctx.lineTo(Math.cos(t) * r, Math.sin(t) * r); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    const g = grade(64, 77), ia = a.getImageData(0, 0, n, n); // fibra do papel
    for (let i = 0; i < n * n; i++) { const k = (ruido(g, 64, (i % n) / n * 90, Math.floor(i / n) / n * 90) - 0.5) * 10; ia.data[i * 4] += k; ia.data[i * 4 + 1] += k; ia.data[i * 4 + 2] += k; }
    a.putImageData(ia, 0, 0);
    return { cor, altura: alt, forca: 0.8 };
  });
}

// ---------- materiais prontos ----------
const F = (cls, p) => new cls(p);
export const mat = {
  /** Tricô de lã. motivo: liso | listras | nordico | flocos | losangos | pinheiros */
  trico(c0 = '#A33D3D', motivo = 'liso', c1 = '#F5EBDD', c2 = '#34483C', rx = 3, ry = 1) {
    return F(THREE.MeshPhysicalMaterial, { ...repetir(tricoTex(motivo, c0, c1, c2), rx, ry), roughness: 0.95, sheen: 0.25, sheenRoughness: 0.8, sheenColor: new THREE.Color(c0).lerp(new THREE.Color('#fff'), 0.25), normalScale: new THREE.Vector2(1.1, 1.1) });
  },
  /** Tecido de uma cor: algodao | linho | jeans | la | veludo | cetim | couro */
  tecido(tipo, cor, rx = 2, ry = 2) {
    const base = { ...repetir(tecidoTex(tipo), rx, ry), color: cor };
    if (tipo === 'veludo') return F(THREE.MeshPhysicalMaterial, { ...base, roughness: 1, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(cor).lerp(new THREE.Color('#fff'), 0.45) });
    if (tipo === 'cetim') return F(THREE.MeshPhysicalMaterial, { ...base, roughness: 0.28, sheen: 0.8, sheenRoughness: 0.25, sheenColor: new THREE.Color('#fff'), clearcoat: 0.25, clearcoatRoughness: 0.4 });
    if (tipo === 'couro') return F(THREE.MeshPhysicalMaterial, { ...base, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.5 });
    if (tipo === 'la') return F(THREE.MeshPhysicalMaterial, { ...base, roughness: 1, sheen: 0.5, sheenRoughness: 0.8, sheenColor: new THREE.Color(cor).lerp(new THREE.Color('#fff'), 0.4) });
    return F(THREE.MeshStandardMaterial, { ...base, roughness: tipo === 'jeans' ? 0.85 : 0.9 });
  },
  xadrez(c1 = '#7d2a2e', c2 = '#34483C', c3 = '#D5B47B', rx = 2, ry = 2) { return F(THREE.MeshStandardMaterial, { ...repetir(xadrezTex(c1, c2, c3), rx, ry), roughness: 0.92 }); },
  madeira(tom = '#b98a5e', rx = 1, ry = 1, tabuas = 0) { return F(THREE.MeshStandardMaterial, { ...repetir(madeiraTex(tom, tabuas), rx, ry), roughness: 1, metalness: 0 }); },
  damasco(fundo = '#e7dccb', desenho = '#d3c3a8', rx = 4, ry = 3) { return F(THREE.MeshStandardMaterial, { ...repetir(damascoTex(fundo, desenho), rx, ry), roughness: 0.96 }); },
  papel(tipo = 'estrelas', c1 = '#A33D3D', c2 = '#D5B47B', rx = 1, ry = 1) { return F(THREE.MeshStandardMaterial, { ...repetir(papelTex(tipo, c1, c2), rx, ry), roughness: 0.62 }); },
  metal(cor = '#c9ccd1', rug = 0.32) { return F(THREE.MeshStandardMaterial, { color: cor, metalness: 1, roughness: rug }); },
  ouro() { return F(THREE.MeshStandardMaterial, { color: '#D5B47B', metalness: 1, roughness: 0.28 }); },
  plastico(cor, rug = 0.5) { return F(THREE.MeshStandardMaterial, { color: cor, roughness: rug }); },
  ceramica(cor) { return F(THREE.MeshPhysicalMaterial, { color: cor, roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.15 }); },
  vidro() { return F(THREE.MeshStandardMaterial, { color: '#eaf2f5', roughness: 0.15, transparent: true, opacity: 0.14, envMapIntensity: 0.4, depthWrite: false }); },
  enfeite(cor) { return F(THREE.MeshPhysicalMaterial, { color: cor, metalness: 0.85, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 }); },
  luz(cor, i = 2) { return F(THREE.MeshStandardMaterial, { color: cor, emissive: cor, emissiveIntensity: i, roughness: 0.4 }); },
};
export const TIPOS_TECIDO = Object.keys(TECIDOS);
