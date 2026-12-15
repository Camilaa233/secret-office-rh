// Materiais dos personagens novos (v7): pele, fios, tecidos e estampas. Não usa o materiais.js antigo.
import * as THREE from 'three';

export const TEX = {}; // texturas compartilhadas, preenchidas no carregamento
export const cor = (c) => new THREE.Color(c);
const M = (o) => new THREE.MeshStandardMaterial(o);

// ---------- estampas (canvas, por padrão e cores) ----------
const MOTIVO = {
  listras: (c, n, a, b) => { c.fillStyle = a; c.fillRect(0, n * .10, n, n * .16); c.fillStyle = b; c.fillRect(0, n * .56, n, n * .10); },
  nordico: (c, n, a, b) => {
    const u = n / 16; c.fillStyle = a;
    for (let i = 0; i < 16; i += 2) { c.fillRect(i * u, 0, u, u); c.fillRect((i + 1) * u, u, u, u); }
    for (let i = 0; i < 16; i++) { const d = Math.abs((i % 8) - 4); c.fillRect(i * u, (4 + d) * u, u, u); c.fillRect(i * u, (12 - d) * u, u, u); }
    c.fillStyle = b; for (const x of [4, 12]) c.fillRect((x - .5) * u, 7 * u, u * 2, u * 2); for (let i = 0; i < 16; i += 4) c.fillRect(i * u, 14 * u, 2 * u, u);
  },
  flocos: (c, n, a) => {
    c.strokeStyle = a; c.lineWidth = n * .028;
    for (const [x, y, r] of [[.27, .27, .17], [.75, .74, .17]]) for (let k = 0; k < 6; k++) {
      const g = k * Math.PI / 3, px = x + Math.cos(g) * r * .6, py = y + Math.sin(g) * r * .6; c.beginPath(); c.moveTo(x * n, y * n); c.lineTo((x + Math.cos(g) * r) * n, (y + Math.sin(g) * r) * n);
      for (const s of [-.8, .8]) { c.moveTo(px * n, py * n); c.lineTo((px + Math.cos(g + s) * r * .32) * n, (py + Math.sin(g + s) * r * .32) * n); } c.stroke();
    }
  },
  losangos: (c, n, a, b) => { c.fillStyle = a; c.beginPath(); c.moveTo(n / 2, n * .04); c.lineTo(n * .96, n / 2); c.lineTo(n / 2, n * .96); c.lineTo(n * .04, n / 2); c.fill(); c.strokeStyle = b; c.lineWidth = n * .018; c.setLineDash([n * .05, n * .03]); c.beginPath(); c.moveTo(0, 0); c.lineTo(n, n); c.moveTo(n, 0); c.lineTo(0, n); c.stroke(); c.setLineDash([]); },
  pinheiros: (c, n, a, b) => {
    for (const [x, y] of [[.28, .08], [.77, .55]]) {
      c.fillStyle = a; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x * n, (y + k * .09) * n); c.lineTo((x + .09 + k * .035) * n, (y + .14 + k * .09) * n); c.lineTo((x - .09 - k * .035) * n, (y + .14 + k * .09) * n); c.fill(); }
      c.fillStyle = b; for (const [i, j, r] of [[0, 0, .022], [-.05, .17, .016], [.05, .23, .016], [-.03, .28, .016]]) { c.beginPath(); c.arc((x + i) * n, (y + j) * n, n * r, 0, 7); c.fill(); }
    }
  },
  xadrez: (c, n, a, b) => { c.globalAlpha = .55; c.fillStyle = a; c.fillRect(0, n * .18, n, n * .26); c.fillRect(n * .18, 0, n * .26, n); c.globalAlpha = .9; c.fillStyle = b; c.fillRect(0, n * .72, n, n * .03); c.fillRect(n * .72, 0, n * .03, n); c.globalAlpha = 1; },
  estrelas: (c, n, a) => { c.fillStyle = a; for (const [x, y, r] of [[.25, .25, .11], [.72, .62, .13], [.75, .13, .05], [.25, .78, .06]]) { c.beginPath(); for (let i = 0; i < 10; i++) { const g = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; c.lineTo((x + Math.cos(g) * q) * n, (y + Math.sin(g) * q) * n); } c.fill(); } },
  bolinhas: (c, n, a) => { c.fillStyle = a; for (const [x, y] of [[.25, .25], [.75, .75]]) { c.beginPath(); c.arc(x * n, y * n, n * .11, 0, 7); c.fill(); } },
  meia: (c, n, a) => { c.fillStyle = a; for (let i = 0; i < 4; i++) c.fillRect(0, i * n / 4, n, n / 8); },
};
const feitas = new Map();
export function estampa(tipo, base, a, b, trico) {
  const k = [tipo, base, a, b, trico].join(); if (feitas.has(k)) return feitas.get(k);
  const n = 256, el = document.createElement('canvas'); el.width = el.height = n; const c = el.getContext('2d'); c.fillStyle = base; c.fillRect(0, 0, n, n); MOTIVO[tipo]?.(c, n, a, b);
  if (trico) { c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 2; const u = n / 16; for (let y = -1; y < 17; y++) for (let x = 0; x < 16; x++) { c.beginPath(); c.moveTo(x * u, y * u); c.lineTo((x + .5) * u, (y + .8) * u); c.lineTo((x + 1) * u, y * u); c.stroke(); } }
  const t = new THREE.CanvasTexture(el); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 6; t.flipY = false; feitas.set(k, t); return t;
}
const iris = new Map();
export function texOlho(c) { // troca só a cor da íris na textura do olho
  if (!c) return TEX.olho; if (iris.has(c)) return iris.get(c);
  const im = TEX.olho.image, el = document.createElement('canvas'); el.width = im.width; el.height = im.height; const x = el.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, el.width, el.height), p = d.data, k = cor(c).convertLinearToSRGB(), q = [k.r * 255, k.g * 255, k.b * 255];
  for (let i = 0; i < p.length; i += 4) { const a = Math.max(p[i], p[i + 1], p[i + 2]), m = Math.min(p[i], p[i + 1], p[i + 2]), s = a ? Math.min(1, (a - m) / a * 2.2) : 0, l = (p[i] + p[i + 1] + p[i + 2]) / 3 / 92; for (let j = 0; j < 3; j++) p[i + j] += (Math.min(255, q[j] * l) - p[i + j]) * s; }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(el); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; iris.set(c, t); return t;
}

// ---------- materiais simples ----------
export const tecido = (c, { rug = .88, normal = 'algodao_normal', forca = .5, mapa = TEX.sarja_cor, metal = 0 } = {}) => M({ color: c, roughness: rug, metalness: metal, map: mapa, normalMap: TEX[normal], normalScale: new THREE.Vector2(forca, forca), side: THREE.DoubleSide });
export const solido = (c, rug = .5, metal = 0, o = {}) => M({ color: c, roughness: rug, metalness: metal, ...o });
export const verniz = (c, rug = .3, k = .5) => new THREE.MeshPhysicalMaterial({ color: c, roughness: rug, clearcoat: k, clearcoatRoughness: .25 });

// ---------- pele: pintura do modelo + tom escolhido, sardas, bochechas e batom (em função da posição no rosto) ----------
export function matPele(tomModelo, tom, a) {
  const m = M({ vertexColors: true, roughness: .5, side: THREE.DoubleSide, shadowSide: THREE.BackSide }), alvo = cor(tom), o = cor(tomModelo);
  const u = { uSardas: { value: a.sardas ? 1 : 0 }, uSemBlush: { value: a.blush === false ? 1 : 0 }, uBatom: { value: a.batom ? 1 : 0 }, uPele: { value: o }, uCorte: { value: a.corte || -9 }, uR: { value: new THREE.Matrix4() } };
  m.color.setRGB(alvo.r / o.r, alvo.g / o.g, alvo.b / o.b); m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR; uniform mat4 uR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = (uR * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vR; uniform float uSardas, uSemBlush, uBatom, uCorte; uniform vec3 uPele;
      float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`).replace('#include <color_fragment>', `
      if (vR.y < uCorte && abs(vR.x) < .24) discard;
      vec3 vc = vColor.rgb, q = vec3(abs(vR.x), vR.y, vR.z); float face = step(.09, vR.z);
      float lab = face * smoothstep(1.35, 1.75, (vc.r / max(vc.g, .001)) / (uPele.r / uPele.g)) * smoothstep(1.10, 1.115, q.y) * (1. - smoothstep(1.185, 1.195, q.y)) * (1. - smoothstep(.062, .075, q.x)) * step(.08, vc.r);
      vec3 dq = (q - vec3(.105, 1.205, .13)) / vec3(.05, .04, .1); float bo = face * exp(-dot(dq, dq));
      vc = mix(vc, uPele, uSemBlush * bo * .9); vc = mix(vc, vec3(.52, .035, .04) / diffuse, uBatom * lab * .8);
      vec2 g = vR.xy * 170., ce = floor(g); vec2 dd = fract(g) - .5 - (vec2(h21(ce + 3.), h21(ce + 7.)) - .5) * .5;
      float zona = face * smoothstep(1.17, 1.195, q.y) * (1. - smoothstep(1.225, 1.25, q.y)) * (1. - smoothstep(.10, .13, q.x));
      vc *= 1. - uSardas * zona * step(.45, h21(ce)) * (1. - smoothstep(.12, .26, length(dd))) * vec3(.28, .42, .5);
      diffuseColor.rgb *= vc;`);
  };
  m.customProgramCacheKey = () => 'pele-v7'; return m;
}

// ---------- fios: cor do modelo ou tingidos; com gorro, o volume do alto da cabeça assenta ----------
export function matFios(corNova, mechas, media, gorro, forma = [1, 1, 1]) { // forma = volume no alto, comprimento, largura
  const m = M({ vertexColors: true, roughness: .42, map: TEX.fios_cor, normalMap: TEX.fios_normal, normalScale: new THREE.Vector2(.8, .8), side: THREE.DoubleSide });
  const u = { uCor: { value: cor(corNova || '#ffffff') }, uTinge: { value: corNova ? 1 : 0 }, uMed: { value: media }, uMecha: { value: mechas ? 3.2 : 1.35 }, uG: { value: gorro ? 1 : 0 }, uF: { value: new THREE.Vector3(...forma) }, uR: { value: new THREE.Matrix4() }, uRi: { value: new THREE.Matrix4() } };
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uR, uRi; uniform float uG; uniform vec3 uF;').replace('#include <begin_vertex>', `#include <begin_vertex>
      if (uG > .5 || uF != vec3(1.)) {
        vec3 c = vec3(0., 1.315, -.005), p = (uR * vec4(position, 1.)).xyz - c; float r = length(p); vec3 d = p / r; float k = smoothstep(-.05, .16, d.y - mix(.14, .46, d.z * .5 + .5));
        r = mix(r, min(r, .172 + (r - .172) * (uG > .5 ? .12 : 1.)), k); if (uG < .5 && r > .165) r = .165 + (r - .165) * mix(1., uF.x, smoothstep(-.1, .3, d.y)); p = d * r;
        float b = smoothstep(-.02, -.16, p.y), h = length(p.xz); if (h > .13) p.xz *= mix(1., (.13 + (h - .13) * uF.z) / h, b); if (p.y < -.10) p.y = -.10 + (p.y + .10) * uF.y; transformed = (uRi * vec4(c + p, 1.)).xyz; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uCor; uniform float uTinge, uMed, uMecha;').replace('#include <color_fragment>', `
      float lum = dot(vColor.rgb, vec3(.35, .5, .15)) / uMed; diffuseColor.rgb *= uTinge > .5 ? uCor * mix(1., clamp(lum, .45, uMecha), .75) : vColor.rgb;`);
  };
  m.customProgramCacheKey = () => 'fios-v7'; return m;
}

// peças coladas na roupa (gola, punho, avental) avançam alguns milímetros para a câmera, e não somem dentro do tecido
// corte: a parte do tecido que ficaria dentro da saia ou do cano da bota não é desenhada (altura em repouso)
export function acima(m, d, corte) {
  const u = m.userData.u = { uR: { value: new THREE.Matrix4() }, uCorte: { value: corte || -9 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\nmvPosition.z += ${d.toFixed(4)}; gl_Position = projectionMatrix * mvPosition;`);
    if (corte) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR; uniform mat4 uR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = (uR * vec4(position, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR; uniform float uCorte;').replace('#include <color_fragment>', '#include <color_fragment>\nif (vR.y < uCorte && abs(vR.x) < .24) discard;'); }
  };
  m.customProgramCacheKey = () => 'acima' + d + (corte ? 'c' : ''); return m;
}
