// Personagem 3D feito em código: corpo articulado (ombros, cotovelos, quadril, joelhos, pescoço), rosto pintado
// como boneco de vinil, cabelo em mechas e roupas modulares presas às mesmas articulações (acompanham os movimentos).
import * as THREE from 'three';
import { mat, ESTAMPAS_TRICO } from './materiais.js';

export const PADRAO = {
  pele: '#e8b796', rosto: 'redondo', olhos: 'redondo', corOlhos: '#5a3a22', sobrancelha: 'suave', nariz: 'pequeno', boca: 'sorriso',
  sardas: false, blush: true, batom: false, barba: 'nenhuma', corpo: 'medio', altura: 'media',
  cabelo: 'curto', corCabelo: '#6b4226', mechas: false,
  cima: 'sueter', corCima: '#A33D3D', estampaCima: 'nordico', baixo: 'jeans', corBaixo: '#2b3445', estampaBaixo: 'liso',
  pes: 'botas', corPes: '#9a6638', oculos: 'nenhum', cabeca: 'nenhum', pescoco: 'nenhum', brincos: false, pose: 'parado',
};

export const OPCOES = {
  pele: ['#f6d7c3', '#f0c7a8', '#e8b796', '#d9a07a', '#c68a5f', '#a86e47', '#84512f', '#5e3a22'],
  rosto: { redondo: 'Redondo', oval: 'Oval', coracao: 'Coração', quadrado: 'Marcante' },
  olhos: { redondo: 'Redondos', amendoado: 'Amendoados', sonolento: 'Serenos', cilios: 'Com cílios' },
  corOlhos: ['#3b2616', '#5a3a22', '#8a5a2b', '#4f6b3a', '#3f6a8a', '#6d7f8c', '#2b2b2b'],
  sobrancelha: { suave: 'Suave', reta: 'Reta', arqueada: 'Arqueada', grossa: 'Marcada' },
  nariz: { pequeno: 'Delicado', medio: 'Médio', largo: 'Largo' },
  boca: { sorriso: 'Sorriso', sorrisao: 'Sorrisão', neutra: 'Serena', biquinho: 'Biquinho' },
  barba: { nenhuma: 'Sem barba', bigode: 'Bigode', cavanhaque: 'Cavanhaque', barba: 'Barba cheia' },
  corpo: { esguio: 'Esguio', medio: 'Médio', amplo: 'Amplo' },
  altura: { baixa: 'Baixa', media: 'Média', alta: 'Alta' },
  cabelo: { curto: 'Curto com topete', ondulado: 'Curto ondulado', medio: 'Médio liso', longo: 'Longo liso', longoOndulado: 'Longo ondulado', cacheado: 'Cacheado', crespo: 'Crespo', coque: 'Coque', rabo: 'Rabo de cavalo', trancas: 'Tranças', careca: 'Careca' },
  corCabelo: ['#1d1512', '#3a2418', '#6b4226', '#8f5a32', '#b5793f', '#d9b36a', '#c8502e', '#8c8c8c', '#e9e2d6', '#7d4a8c'],
  cima: { camiseta: 'Camiseta', polo: 'Polo', camisa: 'Camisa social', blazer: 'Blazer', sueter: 'Suéter natalino', cardiga: 'Cardigã', moletom: 'Moletom', vestido: 'Vestido', pijama: 'Pijama natalino', uniforme: 'Uniforme Dona Deôla' },
  baixo: { jeans: 'Calça jeans', social: 'Calça social', saia: 'Saia' },
  pes: { tenis: 'Tênis', botas: 'Botas', sapatilha: 'Sapatilha', social: 'Sapato social', salto: 'Salto', pantufa: 'Pantufa natalina' },
  oculos: { nenhum: 'Sem óculos', grau: 'Óculos de grau', redondo: 'Óculos redondos', sol: 'Óculos de sol' },
  cabeca: { nenhum: 'Nada', gorro: 'Gorro natalino', rena: 'Chifres de rena', laco: 'Laço', tiara: 'Tiara' },
  pescoco: { nenhum: 'Nada', cachecol: 'Cachecol', colar: 'Colar' },
  cores: ['#A33D3D', '#7d2a2e', '#34483C', '#87936E', '#F5EBDD', '#D8BD8B', '#86674F', '#2b3445', '#22252b', '#5b7fa6', '#c98aa0', '#e3a548', '#ffffff', '#6d5a8c'],
  pose: { parado: 'Natural', acenando: 'Acenando', cintura: 'Mãos na cintura', comemorando: 'Comemorando', pensando: 'Pensando' },
};
const TRICOS = ['sueter', 'cardiga'];
export function estampasPara(peca) {
  if (TRICOS.includes(peca)) return ESTAMPAS_TRICO;
  if (['camisa', 'vestido', 'saia'].includes(peca)) return ['liso', 'xadrez'];
  if (peca === 'pijama') return ['estrelas', 'bolinhas', 'listras'];
  return ['liso'];
}
export const NOME_ESTAMPA = { liso: 'Liso', listras: 'Listras', nordico: 'Nórdico', flocos: 'Flocos de neve', losangos: 'Losangos', pinheiros: 'Pinheiros', xadrez: 'Xadrez', estrelas: 'Estrelas', bolinhas: 'Bolinhas' };

const R = 0.33; // raio da cabeça
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const noCranio = (az, el, r = R) => V(r * Math.cos(el) * Math.sin(az), r * Math.sin(el), r * Math.cos(el) * Math.cos(az));
const escurecer = (c, f) => '#' + new THREE.Color(c).multiplyScalar(f).getHexString();
const clarear = (c, f) => '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), f).getHexString();

// ---------- rosto: formato da cabeça ----------
const ROSTOS = { redondo: [0.05, 0.05, 1], oval: [0.1, 0.02, 1.06], coracao: [0.17, 0.05, 1.02], quadrado: [-0.01, 0.0, 1] };
function moldar(geo, forma) {
  const [queixo, bochecha, alto] = ROSTOS[forma] || ROSTOS.redondo, p = geo.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const r = v.length(), d = v.clone().divideScalar(r);
    let s = 1;
    if (d.y < 0) s -= queixo * Math.pow(-d.y, 1.4) * (0.55 + 0.45 * Math.abs(d.x)) * (d.z > -0.2 ? 1 : 0.4);
    s += bochecha * Math.exp(-((d.y + 0.32) ** 2) / 0.05) * Math.exp(-((Math.abs(d.x) - 0.62) ** 2) / 0.09) * (d.z > 0 ? 1 : 0);
    v.copy(d).multiplyScalar(r * s); v.y *= d.y > 0 ? alto : 1;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
// "Adesivo" curvo que acompanha a cabeça (olhos, boca, sobrancelhas...).
function adesivo(forma, az, el, larg, alt, material, folga = 1.006) {
  const g = new THREE.SphereGeometry(R * folga, 14, 10, Math.PI / 2 + az - larg / 2, larg, Math.PI / 2 - el - alt / 2, alt);
  return new THREE.Mesh(moldar(g, forma), material);
}

// ---------- rosto: pinturas ----------
const texCache = new Map();
function pintura(chave, n, desenhar) {
  if (!texCache.has(chave)) {
    const c = document.createElement('canvas'); c.width = c.height = n; desenhar(c.getContext('2d'), n);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(chave, t);
  }
  return texCache.get(chave);
}
function texOlho(tipo, cor, fechado) {
  return pintura(`olho|${tipo}|${cor}|${fechado}`, 160, (c, n) => {
    const m = n / 2; c.lineCap = 'round';
    if (fechado) { c.strokeStyle = '#2a1a12'; c.lineWidth = n * 0.05; c.beginPath(); c.arc(m, m * 0.72, m * 0.62, Math.PI * 0.18, Math.PI * 0.82); c.stroke(); return; }
    const rx = tipo === 'amendoado' ? 0.74 : 0.62, ry = tipo === 'amendoado' ? 0.6 : 0.78;
    c.save(); c.beginPath(); c.ellipse(m, m, m * rx, m * ry, 0, 0, 7); c.clip();
    c.fillStyle = '#fbf6f0'; c.fillRect(0, 0, n, n);
    const g = c.createRadialGradient(m, m * 1.1, m * 0.08, m, m * 1.02, m * 0.62);
    g.addColorStop(0, clarear(cor, 0.28)); g.addColorStop(0.55, cor); g.addColorStop(1, escurecer(cor, 0.35));
    c.fillStyle = g; c.beginPath(); c.arc(m, m * 1.04, m * 0.6, 0, 7); c.fill();
    c.fillStyle = '#140c08'; c.beginPath(); c.arc(m, m * 1.04, m * 0.3, 0, 7); c.fill();
    const s = c.createLinearGradient(0, m * 0.2, 0, m * 0.95); s.addColorStop(0, 'rgba(30,15,10,.55)'); s.addColorStop(1, 'rgba(30,15,10,0)'); c.fillStyle = s; c.fillRect(0, 0, n, n); // sombra da pálpebra
    if (tipo === 'sonolento') { c.fillStyle = '#2a1a12'; c.fillRect(0, 0, n, m * 0.72); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(m * 0.74, m * 0.76, m * 0.15, 0, 7); c.fill(); c.beginPath(); c.arc(m * 1.24, m * 1.26, m * 0.07, 0, 7); c.fill();
    c.restore();
    c.strokeStyle = '#2a1a12'; c.lineWidth = n * 0.045; c.beginPath(); c.ellipse(m, m, m * rx, m * ry, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    if (tipo === 'cilios') { c.lineWidth = n * 0.03; for (const [a, l] of [[1.12, 0.2], [1.25, 0.24], [1.4, 0.22]]) { const x = m + Math.cos(Math.PI * a) * m * rx, y = m + Math.sin(Math.PI * a) * m * ry; c.beginPath(); c.moveTo(x, y); c.lineTo(x - m * l * 0.6, y - m * l); c.stroke(); } }
  });
}
function texSobrancelha(tipo, cor) {
  return pintura(`sob|${tipo}|${cor}`, 128, (c, n) => {
    c.strokeStyle = cor; c.lineCap = 'round'; c.lineWidth = n * (tipo === 'grossa' ? 0.16 : 0.1); c.beginPath();
    if (tipo === 'reta') { c.moveTo(n * 0.15, n * 0.52); c.lineTo(n * 0.85, n * 0.48); }
    else if (tipo === 'arqueada') { c.moveTo(n * 0.14, n * 0.66); c.quadraticCurveTo(n * 0.5, n * 0.12, n * 0.86, n * 0.56); }
    else { c.moveTo(n * 0.15, n * 0.6); c.quadraticCurveTo(n * 0.5, n * 0.34, n * 0.85, n * 0.56); }
    c.stroke();
  });
}
function texBoca(tipo, batom) {
  return pintura(`boca|${tipo}|${batom}`, 192, (c, n) => {
    const m = n / 2, labio = batom ? '#b23a48' : '#8a4a3c'; c.lineCap = 'round'; c.strokeStyle = labio; c.lineWidth = n * (batom ? 0.075 : 0.05);
    if (tipo === 'sorrisao') {
      c.fillStyle = '#5a1f1f'; c.beginPath(); c.moveTo(n * 0.2, n * 0.38); c.quadraticCurveTo(m, n * 1.02, n * 0.8, n * 0.38); c.closePath(); c.fill();
      c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(0, n * 0.36, n, n * 0.12); c.fillStyle = '#e07a7a'; c.beginPath(); c.ellipse(m, n * 0.74, n * 0.16, n * 0.1, 0, 0, 7); c.fill(); c.restore();
      c.stroke();
    } else if (tipo === 'neutra') { c.beginPath(); c.moveTo(n * 0.3, n * 0.5); c.quadraticCurveTo(m, n * 0.56, n * 0.7, n * 0.5); c.stroke(); }
    else if (tipo === 'biquinho') { c.fillStyle = labio; c.beginPath(); c.ellipse(m, m, n * 0.1, n * 0.085, 0, 0, 7); c.fill(); }
    else { c.beginPath(); c.moveTo(n * 0.22, n * 0.4); c.quadraticCurveTo(m, n * 0.76, n * 0.78, n * 0.4); c.stroke(); }
  });
}
const texBlush = () => pintura('blush', 64, (c, n) => { const g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(236,120,110,.55)'); g.addColorStop(1, 'rgba(236,120,110,0)'); c.fillStyle = g; c.fillRect(0, 0, n, n); });
const texSardas = () => pintura('sardas', 128, (c, n) => { c.fillStyle = 'rgba(140,80,50,.6)'; let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const x = r(); if (Math.abs(x - 0.5) < 0.1) continue; c.beginPath(); c.arc(x * n, (0.25 + r() * 0.5) * n, n * 0.012 + r() * n * 0.008, 0, 7); c.fill(); } });
const pintado = (map, brilho) => brilho
  ? new THREE.MeshPhysicalMaterial({ map, transparent: true, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false })
  : new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.7, depthWrite: false });

// ---------- geometria auxiliar ----------
// Mecha: tubo afinado e achatado ao longo de uma curva.
function mecha(pontos, r0, r1, achat = 0.62, seg = 14) {
  const curva = new THREE.CatmullRomCurve3(pontos), g = new THREE.TubeGeometry(curva, seg, 1, 7, false), p = g.attributes.position, c = V(), v = V();
  for (let i = 0; i < p.count; i++) {
    const s = Math.floor(i / 8), t = s / seg; curva.getPointAt(Math.min(1, t), c); v.fromBufferAttribute(p, i).sub(c);
    const raio = (r0 + (r1 - r0) * t) * (0.55 + 0.45 * Math.sin(Math.min(1, t * 4) * Math.PI / 2));
    const rad = c.clone().setY(0).normalize(), fora = v.dot(rad); // achata na direção de fora da cabeça
    v.addScaledVector(rad, fora * (achat - 1)).multiplyScalar(raio).add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
function juntar(geos) { // une várias geometrias simples em uma só (menos chamadas de desenho)
  let n = 0, ni = 0; for (const g of geos) { n += g.attributes.position.count; ni += g.index.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = new Uint32Array(ni); let o = 0, oi = 0;
  for (const g of geos) {
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2);
    for (let i = 0; i < g.index.count; i++) idx[oi + i] = g.index.array[i] + o;
    o += g.attributes.position.count; oi += g.index.count; g.dispose();
  }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(pos, 3)); r.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); r.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); r.setIndex(new THREE.BufferAttribute(idx, 1));
  return r;
}
const bola = (r, pos, esc) => { const g = new THREE.SphereGeometry(r, 12, 9); if (esc) g.scale(...esc); g.translate(pos.x, pos.y, pos.z); return g; };
const membro = (r, comp) => new THREE.CapsuleGeometry(r, comp, 6, 16).translate(0, -comp / 2, 0);
function torno(perfil, escZ = 0.8, seg = 40, de = 0, ang = Math.PI * 2) { // sólido de revolução a partir de [raio, altura]; de/ang recortam uma faixa (0 = frente)
  const g = new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), seg, de, ang); g.scale(1, 1, escZ); g.computeVertexNormals(); return g;
}
function malha(geo, material, pai, pos) { const m = new THREE.Mesh(geo, material); m.castShadow = true; m.receiveShadow = true; if (pos) m.position.copy(pos); pai?.add(m); return m; }

// ---------- cabelo ----------
function cabelo(a, sobChapeu) {
  const g = new THREE.Group(), tipo = a.cabelo;
  if (tipo === 'careca') return g;
  const fios = pintura('fios', 128, (c, n) => { c.fillStyle = '#fff'; c.fillRect(0, 0, n, n); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.09})`; c.fillRect(0, r() * n, n, 1 + r() * 2); } });
  fios.wrapS = fios.wrapT = THREE.RepeatWrapping;
  const fazMat = (cor) => new THREE.MeshPhysicalMaterial({ color: cor, map: fios, roughness: 0.5, sheen: 0.7, sheenRoughness: 0.4, sheenColor: new THREE.Color(clarear(cor, 0.5)) });
  const m1 = fazMat(a.corCabelo), m2 = a.mechas ? fazMat(clarear(a.corCabelo, 0.38)) : m1;
  const base = [], luzes = [];
  const add = (geo, i = 0) => (a.mechas && i % 3 === 1 ? luzes : base).push(geo);
  // casquete: esfera deslocada para trás e para cima; onde ela cruza o crânio nasce a linha do cabelo
  add(new THREE.SphereGeometry(R * 1.065, 36, 26).translate(0, R * 0.12, -R * 0.14));
  const cortina = (yFim, onda, de = 0.95, ate = Math.PI * 2 - 0.95, qtd = 15, raio = 0.085) => {
    for (let i = 0; i < qtd; i++) {
      const az = de + (ate - de) * (i / (qtd - 1)), fase = i * 1.7, pts = [noCranio(az, 0.95, R * 1.05)];
      const lado = Math.sin(az), tras = Math.cos(az);
      for (let k = 1; k <= 5; k++) {
        const t = k / 5, y = R * 0.75 + (yFim - R * 0.75) * t, abre = 1.07 + 0.05 * Math.sin(t * Math.PI) - (y < -R ? 0.1 * Math.min(1, (-R - y) / R) : 0);
        const o = onda * Math.sin(t * 7 + fase) * t;
        pts.push(V(lado * R * abre + o * tras, y, tras * R * abre * 0.98 - o * lado - (y < -R * 0.8 ? 0.02 : 0)));
      }
      add(mecha(pts, raio, raio * 0.55, 0.5), i);
    }
  };
  const franja = (tipoF) => {
    if (tipoF === 'lado') for (let i = 0; i < 6; i++) { const az = -0.75 + i * 0.26; add(mecha([noCranio(0.2, 1.25, R * 1.06), noCranio(az * 0.7, 0.92, R * 1.09), noCranio(az, 0.52 - Math.abs(az) * 0.08, R * 1.08), noCranio(az + 0.1, 0.36, R * 1.05)], 0.075, 0.03, 0.5, 10), i); }
    if (tipoF === 'reta') for (let i = 0; i < 7; i++) { const az = -0.72 + i * 0.24; add(mecha([noCranio(az * 0.3, 1.2, R * 1.05), noCranio(az * 0.8, 0.85, R * 1.09), noCranio(az, 0.42, R * 1.07)], 0.07, 0.045, 0.5, 8), i); }
    if (tipoF === 'meio') for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const az = s * (0.18 + i * 0.3); add(mecha([noCranio(0, 1.3, R * 1.05), noCranio(az * 0.7, 0.95, R * 1.09), noCranio(az + s * 0.18, 0.5, R * 1.08), noCranio(az + s * 0.42, 0.2, R * 1.07)], 0.075, 0.04, 0.5, 10), i); }
  };
  if (tipo === 'curto') {
    franja('lado');
    if (!sobChapeu) for (let i = 0; i < 7; i++) { const az = -0.6 + i * 0.22, el = 1.05 - Math.abs(az) * 0.2; add(mecha([noCranio(az + 0.5, 1.2, R * 1.02), noCranio(az + 0.2, el, R * 1.16), noCranio(az - 0.1, el - 0.25, R * 1.2), noCranio(az - 0.28, el - 0.3, R * 1.1)], 0.085, 0.035, 0.7, 10), i); }
  } else if (tipo === 'ondulado') {
    const top = sobChapeu ? 0.45 : 1.45;
    for (let i = 0; i < 46; i++) { const az = ((i * 0.5698) % 1) * Math.PI * 2, el = 0.2 + ((i * 0.7548) % 1) * (top - 0.2); if (Math.abs(az > Math.PI ? az - Math.PI * 2 : az) < 0.8 && el < 0.55) continue; add(bola(R * 0.26, noCranio(az, el, R * 1.02), [1, 0.8, 1]), i); }
    franja('lado');
  } else if (tipo === 'medio') { cortina(-R * 1.05, 0.004); franja('lado'); }
  else if (tipo === 'longo') { cortina(-R * 2.0, 0.006, 0.9, Math.PI * 2 - 0.9, 17); franja('meio'); }
  else if (tipo === 'longoOndulado') { cortina(-R * 1.9, 0.035, 0.9, Math.PI * 2 - 0.9, 17, 0.095); franja('meio'); }
  else if (tipo === 'cacheado') {
    for (let i = 0; i < 16; i++) { const az = 0.85 + (Math.PI * 2 - 1.7) * (i / 15); for (let k = 0; k < 7; k++) { const y = R * 0.75 - k * R * 0.3, ab = 1.12 + 0.05 * Math.sin(k * 2 + i); add(bola(R * 0.17, V(Math.sin(az + Math.sin(k * 1.9 + i) * 0.12) * R * ab, y, Math.cos(az) * R * ab)), i + k); } }
    if (!sobChapeu) for (let i = 0; i < 26; i++) add(bola(R * 0.19, noCranio(((i * 0.5698) % 1) * Math.PI * 2, 0.75 + ((i * 0.7548) % 1) * 0.75, R * 1.08)), i);
    for (let i = 0; i < 7; i++) add(bola(R * 0.15, noCranio(-0.72 + i * 0.24, 0.62 + (i % 2) * 0.08, R * 1.07)), i);
  } else if (tipo === 'crespo') {
    const top = sobChapeu ? 0.4 : 1.55, vol = sobChapeu ? 1.1 : 1.2;
    for (let i = 0; i < 170; i++) { const az = ((i * 0.5698) % 1) * Math.PI * 2, el = -0.3 + ((i * 0.7548) % 1) * (top + 0.3), fr = Math.abs(az > Math.PI ? az - Math.PI * 2 : az); if (fr < 1.05 && el < 0.6) continue; add(bola(R * 0.23, noCranio(az, el, R * vol).add(V(0, R * 0.08, -R * 0.08))), i); }
  } else if (tipo === 'coque') {
    franja('lado');
    const pos = sobChapeu ? noCranio(Math.PI, -0.1, R * 1.25) : noCranio(Math.PI, 1.05, R * 1.3);
    add(bola(R * 0.42, pos, [1, 0.9, 1])); add(new THREE.TorusGeometry(R * 0.3, R * 0.07, 8, 20).rotateX(Math.PI / 2).translate(pos.x, pos.y - R * 0.22, pos.z));
  } else if (tipo === 'rabo') {
    franja('reta');
    const p0 = noCranio(Math.PI, 0.6, R * 1.12);
    add(mecha([p0, p0.clone().add(V(0, 0.04, -0.12)), p0.clone().add(V(0, -0.16, -0.2)), p0.clone().add(V(0, -0.42, -0.14)), p0.clone().add(V(0, -0.6, -0.08))], 0.16, 0.05, 0.85, 16));
  } else if (tipo === 'trancas') {
    franja('meio');
    for (const s of [-1, 1]) for (let k = 0; k < 8; k++) add(bola(R * (0.2 - k * 0.008), V(s * R * (1.02 + (k % 2) * 0.05), -R * 0.25 - k * R * 0.21, R * 0.28 + (k % 2 ? 0.02 : -0.02)), [1, 0.8, 1]), k);
  }
  if (base.length) malha(juntar(base), m1, g);
  if (luzes.length) malha(juntar(luzes), m2, g);
  if (tipo === 'trancas') for (const s of [-1, 1]) g.add(laco('#A33D3D', 0.5).translateX(s * R * 1.05).translateY(-R * 0.3).translateZ(R * 0.36));
  if (tipo === 'rabo') malha(new THREE.TorusGeometry(R * 0.2, R * 0.06, 8, 16).rotateX(1.1), mat.tecido('veludo', '#A33D3D', 1, 1), g, noCranio(Math.PI, 0.6, R * 1.2));
  return g;
}
function laco(cor, s = 1) {
  const g = new THREE.Group(), m = mat.tecido('cetim', cor, 1, 1);
  for (const lado of [-1, 1]) { const asa = new THREE.SphereGeometry(0.09 * s, 14, 10); asa.scale(1, 0.62, 0.4); const p = asa.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (0.09 * s); p.setY(i, p.getY(i) * (0.45 + 0.55 * Math.abs(x))); } asa.computeVertexNormals(); malha(asa, m, g, V(lado * 0.075 * s, 0, 0)).rotation.z = lado * -0.2; }
  malha(new THREE.SphereGeometry(0.035 * s, 10, 8), m, g);
  return g;
}

// ---------- roupas ----------
function materialRoupa(peca, cor, estampa, rx = 2, ry = 2) {
  if (TRICOS.includes(peca)) return mat.trico(cor, estampa, estampa === 'liso' ? cor : (cor === '#F5EBDD' || cor === '#ffffff' ? '#A33D3D' : '#F5EBDD'), cor === '#34483C' ? '#A33D3D' : '#34483C', rx * 1.5, ry * 0.8);
  if (estampa === 'xadrez') return mat.xadrez(cor, cor === '#34483C' ? '#A33D3D' : '#34483C', '#D5B47B', rx * 1.4, ry * 1.4);
  if (peca === 'pijama') return mat.papel(estampa === 'liso' ? 'estrelas' : estampa, cor, '#F5EBDD', rx * 1.5, ry * 1.5);
  const tecido = { blazer: 'la', moletom: 'la', jeans: 'jeans', social: 'la', vestido: 'veludo', saia: 'veludo' }[peca] || 'algodao';
  return mat.tecido(tecido, cor, rx * 2, ry * 2);
}

export function criarBoneco(dados = {}, { sombra = true } = {}) {
  const a = { ...PADRAO, ...dados };
  for (const k of ['rosto', 'olhos', 'sobrancelha', 'nariz', 'boca', 'barba', 'corpo', 'altura', 'cabelo', 'cima', 'baixo', 'pes', 'oculos', 'cabeca', 'pescoco', 'pose']) if (!(a[k] in OPCOES[k])) a[k] = PADRAO[k];
  if (!estampasPara(a.cima).includes(a.estampaCima)) a.estampaCima = estampasPara(a.cima)[0];
  const raiz = new THREE.Group(), L = { esguio: 0.9, medio: 1, amplo: 1.16 }[a.corpo], H = { baixa: 0.93, media: 1, alta: 1.07 }[a.altura];
  const pele = new THREE.MeshPhysicalMaterial({ color: a.pele, roughness: 0.6, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color(clarear(a.pele, 0.5)) });
  const corpo = new THREE.Group(); corpo.scale.set(1, H, 1); raiz.add(corpo);
  const quadril = new THREE.Group(); quadril.position.y = 0.5; corpo.add(quadril);
  const tronco = new THREE.Group(); quadril.add(tronco);

  // --- parte de cima ---
  const vestido = a.cima === 'vestido', pijama = a.cima === 'pijama', saia = !vestido && !pijama && a.baixo === 'saia';
  const mCima = materialRoupa(a.cima, a.cima === 'uniforme' ? '#653818' : a.corCima, a.estampaCima);
  const aberto = ['blazer', 'cardiga'].includes(a.cima), mangaCurta = ['camiseta', 'polo', 'vestido', 'uniforme'].includes(a.cima);
  const barra = vestido ? -0.02 : ['blazer', 'cardiga', 'moletom', 'sueter'].includes(a.cima) ? -0.05 : 0.0;
  const perfil = [[0.001, barra], [0.168 * L, barra], [0.176 * L, barra + 0.03], [0.17 * L, 0.14], [0.166 * L, 0.3], [0.158 * L, 0.38], [0.125 * L, 0.455], [0.075, 0.5], [0.07, 0.53], [0.001, 0.53]];
  malha(torno(perfil), mCima, tronco);
  if (['sueter', 'moletom', 'cardiga'].includes(a.cima)) malha(new THREE.TorusGeometry(0.17 * L, 0.02, 8, 40).rotateX(Math.PI / 2).scale(1, 1, 0.8), mCima, tronco, V(0, barra + 0.012, 0)); // barra canelada
  const gola = V(0, 0.515, 0);
  const mTrim = mat.tecido('algodao', a.cima === 'uniforme' ? '#FF7E32' : clarear(a.corCima, 0.75), 2, 2);
  if (['sueter', 'camiseta', 'moletom', 'pijama', 'vestido'].includes(a.cima)) malha(new THREE.TorusGeometry(0.082, 0.02, 8, 28).rotateX(Math.PI / 2), a.cima === 'pijama' ? mTrim : mCima, tronco, gola);
  if (['camisa', 'polo', 'uniforme', 'blazer', 'cardiga'].includes(a.cima)) { // colarinho em duas pontas
    const mGola = aberto ? mat.tecido('algodao', '#f4efe6', 2, 2) : a.cima === 'uniforme' ? mTrim : mCima;
    for (const s of [-1, 1]) { const c = new THREE.ConeGeometry(0.06, 0.1, 4, 1); c.scale(1, 1, 0.35); const m = malha(c, mGola, tronco, V(s * 0.05, 0.49, 0.075)); m.rotation.set(0.5, 0, s * 2.2); }
    malha(new THREE.TorusGeometry(0.08, 0.016, 6, 24, Math.PI * 1.1).rotateX(Math.PI / 2).rotateY(Math.PI * 0.95), mGola, tronco, gola);
  }
  if (aberto) { // frente aberta mostrando a camisa de dentro
    const faixa = perfil.slice(1, 8).map(([r, y]) => [r * 1.012, y]);
    malha(torno(faixa, 0.8, 10, -0.3, 0.6), mat.tecido('algodao', '#f4efe6', 2, 2), tronco);
  }
  const mBotao = a.cima === 'blazer' ? mat.ouro() : mat.plastico('#f4efe6', 0.4);
  if (['camisa', 'cardiga', 'pijama'].includes(a.cima)) for (let i = 0; i < 4; i++) malha(new THREE.CylinderGeometry(0.011, 0.011, 0.006, 12).rotateX(Math.PI / 2), mBotao, tronco, V(aberto ? 0.045 : 0, 0.1 + i * 0.09, 0.136 * L + (i > 2 ? -0.012 : 0)));
  if (a.cima === 'polo' || a.cima === 'uniforme') for (let i = 0; i < 2; i++) malha(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 12).rotateX(Math.PI / 2), mBotao, tronco, V(0, 0.37 + i * 0.055, 0.126 * L - i * 0.016));
  if (a.cima === 'blazer') for (let i = 0; i < 2; i++) malha(new THREE.CylinderGeometry(0.013, 0.013, 0.008, 12).rotateX(Math.PI / 2), mBotao, tronco, V(0.03, 0.08 + i * 0.08, 0.139 * L));
  if (a.cima === 'moletom') {
    malha(new THREE.SphereGeometry(0.15, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62).scale(1, 0.75, 0.85).rotateX(-1.25), mCima, tronco, V(0, 0.5, -0.1)); // capuz
    malha(new THREE.BoxGeometry(0.17 * L, 0.085, 0.02, 6, 3, 1), mCima, tronco, V(0, 0.09, 0.132 * L)).rotation.x = -0.05; // bolso canguru
    for (const s of [-1, 1]) malha(membro(0.006, 0.1), mat.plastico('#f4efe6'), tronco, V(s * 0.035, 0.46, 0.095));
  }
  if (a.cima === 'uniforme') { // avental com crachá
    const linhoAv = mat.tecido('linho', '#F8F5ED', 3, 3);
    malha(torno([[0.19 * L, -0.12], [0.18 * L, 0.03], [0.174 * L, 0.14], [0.17 * L, 0.26]], 0.8, 14, -0.75, 1.5), linhoAv, tronco);
    malha(torno([[0.17 * L, 0.26], [0.166 * L, 0.3], [0.158 * L, 0.38], [0.14 * L, 0.42]].map(([r, y]) => [r * 1.02, y]), 0.8, 8, -0.4, 0.8), linhoAv, tronco);
    malha(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 20).rotateX(Math.PI / 2), mat.plastico('#FF7E32', 0.35), tronco, V(0.055, 0.34, 0.136 * L));
  }
  if (vestido) malha(torno([[0.001, -0.25], [0.27 * L, -0.27], [0.262 * L, -0.25], [0.215 * L, -0.1], [0.17 * L, 0.03]], 0.9), mCima, tronco);

  // --- cabeça ---
  const pescoco = malha(new THREE.CylinderGeometry(0.058, 0.066, 0.09, 18), pele, tronco, V(0, 0.55, 0));
  const cabeca = new THREE.Group(); cabeca.position.set(0, 0.575, 0); tronco.add(cabeca);
  const cranio = new THREE.Group(); cranio.position.y = R * 0.9; cranio.scale.set(1.03, 0.96, 0.97); cabeca.add(cranio);
  malha(moldar(new THREE.SphereGeometry(R, 56, 44), a.rosto), pele, cranio);
  for (const s of [-1, 1]) malha(new THREE.SphereGeometry(0.06, 14, 12).scale(0.5, 1, 0.75), pele, cranio, V(s * R * 0.97, -0.035, 0.03));
  const nz = { pequeno: 0.03, medio: 0.038, largo: 0.042 }[a.nariz];
  malha(new THREE.SphereGeometry(nz, 14, 12).scale(a.nariz === 'largo' ? 1.35 : 1, 0.85, 0.8), new THREE.MeshPhysicalMaterial({ color: escurecer(a.pele, 0.93), roughness: 0.55, sheen: 0.3 }), cranio, noCranio(0, -0.17, R * 0.985));
  const olhoAberto = pintado(texOlho(a.olhos, a.corOlhos, false), true), olhoFechado = pintado(texOlho(a.olhos, a.corOlhos, true), false), olhos = [];
  for (const s of [-1, 1]) {
    const o = adesivo(a.rosto, s * 0.33, -0.04, 0.48, 0.52, olhoAberto); cranio.add(o); olhos.push(o);
    const sb = adesivo(a.rosto, s * 0.34, 0.31, 0.42, 0.2, pintado(texSobrancelha(a.sobrancelha, escurecer(a.cabelo === 'careca' ? '#3a2418' : a.corCabelo, 0.7)))); cranio.add(sb);
    if (s > 0) { // espelha a pintura do lado direito
      for (const m of [sb]) { const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }
    }
    if (a.blush) cranio.add(adesivo(a.rosto, s * 0.62, -0.3, 0.42, 0.34, pintado(texBlush()), 1.004));
  }
  const boca = adesivo(a.rosto, 0, -0.42, 0.42, 0.3, pintado(texBoca(a.boca, a.batom))); cranio.add(boca);
  if (a.sardas) cranio.add(adesivo(a.rosto, 0, -0.14, 1.2, 0.3, pintado(texSardas()), 1.003));
  if (a.barba !== 'nenhuma') {
    const mBarba = new THREE.MeshStandardMaterial({ color: a.cabelo === 'careca' ? '#3a2418' : a.corCabelo, roughness: 0.95 });
    if (a.barba !== 'cavanhaque') { const bg = adesivo(a.rosto, 0, -0.275, 0.34, 0.075, mBarba, 1.012); bg.castShadow = false; cranio.add(bg); }
    if (a.barba === 'cavanhaque') cranio.add(adesivo(a.rosto, 0, -0.72, 0.5, 0.42, mBarba, 1.014));
    if (a.barba === 'barba') { cranio.add(adesivo(a.rosto, 0, -0.95, 2.3, 0.62, mBarba, 1.016)); for (const s of [-1, 1]) cranio.add(adesivo(a.rosto, s * 1.08, -0.45, 0.3, 0.5, mBarba, 1.014)); }
  }
  const chapeu = a.cabeca === 'gorro';
  cranio.add(cabelo(a, chapeu));

  // --- acessórios da cabeça ---
  if (a.oculos !== 'nenhum') {
    const sol = a.oculos === 'sol', mAro = sol ? mat.plastico('#1b1b1f', 0.25) : a.oculos === 'redondo' ? mat.ouro() : mat.plastico('#3a2418', 0.3), go = new THREE.Group();
    for (const s of [-1, 1]) {
      const c = noCranio(s * 0.33, -0.04, R * 1.05), aro = malha(new THREE.TorusGeometry(0.07, a.oculos === 'grau' ? 0.011 : 0.008, 8, 28).scale(a.oculos === 'grau' ? 1.12 : 1, a.oculos === 'grau' ? 0.86 : 1, 1), mAro, go, c); aro.lookAt(c.clone().multiplyScalar(2));
      if (sol) { const lente = malha(new THREE.CircleGeometry(0.066, 24), new THREE.MeshStandardMaterial({ color: '#15171c', roughness: 0.2, metalness: 0.5 }), go, c); lente.lookAt(c.clone().multiplyScalar(2)); lente.castShadow = false; }
      malha(membro(0.006, 0.3).rotateX(Math.PI / 2), mAro, go, V(s * R * 1.0, -0.005, 0.26));
    }
    malha(membro(0.007, 0.07).rotateZ(Math.PI / 2).translate(0.035, 0, 0), mAro, go, noCranio(0, -0.02, R * 1.075));
    cranio.add(go);
  }
  if (chapeu) {
    const gh = new THREE.Group(), verm = mat.tecido('veludo', '#A33D3D', 2, 2), pelo = mat.tecido('la', '#fbf7ef', 3, 1);
    const cone = new THREE.ConeGeometry(R * 0.96, R * 1.7, 28, 12, true), p = cone.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + R * 0.85) / (R * 1.7); p.setX(i, p.getX(i) + t * t * R * 0.95); p.setY(i, p.getY(i) - t * t * R * 0.6); }
    cone.computeVertexNormals(); malha(cone, verm, gh, V(0, R * 0.85, 0));
    malha(new THREE.TorusGeometry(R * 0.97, R * 0.17, 12, 36).rotateX(Math.PI / 2), pelo, gh);
    malha(new THREE.SphereGeometry(R * 0.2, 14, 12), pelo, gh, V(R * 0.96, R * 1.0, 0));
    gh.position.set(0, R * 0.56, -R * 0.1); gh.rotation.set(-0.3, 0, -0.08); cranio.add(gh);
  }
  if (a.cabeca === 'rena' || a.cabeca === 'tiara') {
    const mT = a.cabeca === 'rena' ? mat.tecido('veludo', '#7d2a2e', 2, 1) : mat.ouro();
    malha(new THREE.TorusGeometry(R * 1.1, 0.012, 8, 30, Math.PI).translate(0, R * 0.1, 0), mT, cranio);
    if (a.cabeca === 'rena') for (const s of [-1, 1]) { const mC = mat.tecido('la', '#9a6b43', 1, 2), b = noCranio(s * 0.6, 1.0, R * 1.08); malha(juntar([mecha([b, b.clone().add(V(s * 0.03, 0.1, 0)), b.clone().add(V(s * 0.09, 0.2, 0))], 0.022, 0.014, 1, 6), mecha([b.clone().add(V(s * 0.03, 0.09, 0)), b.clone().add(V(s * 0.1, 0.11, 0.01)), b.clone().add(V(s * 0.14, 0.17, 0.01))], 0.016, 0.01, 1, 5), mecha([b.clone().add(V(s * 0.05, 0.15, 0)), b.clone().add(V(s * 0.02, 0.2, -0.01)), b.clone().add(V(0, 0.25, -0.01))], 0.015, 0.009, 1, 5)]), mC, cranio); }
    else for (let i = 0; i < 5; i++) malha(new THREE.SphereGeometry(0.016 - Math.abs(i - 2) * 0.003, 10, 8), mat.ceramica('#f8f1e4'), cranio, noCranio((i - 2) * 0.22, Math.PI / 2 - Math.abs(i - 2) * 0.22, R * 1.13).add(V(0, R * 0.1, 0)));
  }
  if (a.cabeca === 'laco') { const l = laco('#A33D3D', 1.25); l.position.copy(noCranio(0.5, 1.02, R * 1.17)); l.rotation.set(-0.3, 0.3, -0.3); cranio.add(l); }
  if (a.brincos) for (const s of [-1, 1]) malha(new THREE.SphereGeometry(0.017, 10, 8), mat.ouro(), cranio, V(s * R * 1.0, -0.1, 0.03));
  if (a.pescoco === 'cachecol') {
    const mC = mat.trico('#34483C', 'listras', '#F5EBDD', '#A33D3D', 3, 0.4);
    malha(new THREE.TorusGeometry(0.095, 0.045, 12, 30).rotateX(Math.PI / 2).scale(1, 1.1, 1), mC, tronco, V(0, 0.535, 0.005));
    malha(new THREE.BoxGeometry(0.075, 0.2, 0.03, 4, 6, 1), mC, tronco, V(0.07, 0.42, 0.12)).rotation.set(-0.12, 0, -0.1);
  }
  if (a.pescoco === 'colar') { malha(new THREE.TorusGeometry(0.085, 0.004, 6, 40).rotateX(1.1).scale(1, 1, 1), mat.ouro(), tronco, V(0, 0.475, 0.04)); malha(new THREE.SphereGeometry(0.014, 10, 8), mat.enfeite('#A33D3D'), tronco, V(0, 0.44, 0.118)); }

  // --- braços ---
  const fazBraco = (s) => {
    const ombro = new THREE.Group(); ombro.position.set(s * 0.158 * L, 0.425, 0); tronco.add(ombro);
    const rM = 0.058, cot = new THREE.Group(); cot.position.y = -0.17; ombro.add(cot);
    const mManga = materialRoupa(a.cima, a.cima === 'uniforme' ? '#653818' : a.corCima, TRICOS.includes(a.cima) && a.estampaCima === 'nordico' ? 'listras' : a.estampaCima, 1, 1);
    if (mangaCurta) { malha(membro(0.047, 0.17), pele, ombro); malha(membro(rM + 0.006, 0.075), mManga, ombro); malha(membro(0.043, 0.15), pele, cot); }
    else { malha(membro(rM, 0.17), mManga, ombro); malha(membro(rM - 0.004, 0.14), mManga, cot); malha(new THREE.TorusGeometry(rM - 0.006, 0.013, 8, 18).rotateX(Math.PI / 2), mManga, cot, V(0, -0.155, 0)); }
    const mao = new THREE.Group(); mao.position.y = mangaCurta ? -0.185 : -0.195; cot.add(mao);
    malha(new THREE.SphereGeometry(0.05, 16, 14).scale(0.82, 1.05, 0.95), pele, mao);
    malha(new THREE.SphereGeometry(0.02, 10, 8).scale(1, 1.5, 1), pele, mao, V(-s * 0.012, 0.0, 0.044)).rotation.x = 0.5; // polegar
    for (let i = 0; i < 3; i++) malha(new THREE.SphereGeometry(0.014, 8, 6).scale(1, 1.3, 1), pele, mao, V(s * 0.012, -0.046, -0.022 + i * 0.022)); // dedos
    return { ombro, cot };
  };
  const bD = fazBraco(-1), bE = fazBraco(1);

  // --- pernas e pés ---
  const mBaixo = pijama ? materialRoupa('pijama', a.corCima, a.estampaCima, 1, 1) : materialRoupa(a.baixo, a.corBaixo, a.baixo === 'saia' ? a.estampaBaixo : 'liso', 1, 1.5);
  const pernasNuas = vestido || saia, meia = mat.tecido('algodao', '#f4efe6', 1, 1);
  if (saia) malha(torno([[0.001, -0.23], [0.255 * L, -0.25], [0.245 * L, -0.23], [0.21 * L, -0.1], [0.176 * L, 0.03], [0.168 * L, 0.07]], 0.9), mBaixo, quadril);
  else if (!vestido) malha(new THREE.SphereGeometry(0.168 * L, 24, 16).scale(1, 0.62, 0.8), mBaixo, quadril, V(0, 0.01, 0));
  const mSap = a.pes === 'pantufa' ? mat.tecido('la', '#A33D3D', 1, 1) : a.pes === 'tenis' ? mat.tecido('algodao', a.corPes, 2, 2) : mat.tecido('couro', a.corPes, 2, 2);
  const sola = mat.plastico(a.pes === 'tenis' ? '#f4efe6' : '#3a2a20', 0.8);
  const fazPerna = (s) => {
    const coxa = new THREE.Group(); coxa.position.set(s * 0.078 * L, -0.02, 0); quadril.add(coxa);
    const joelho = new THREE.Group(); joelho.position.y = -0.2; coxa.add(joelho);
    if (pernasNuas) { malha(membro(0.06, 0.2), pele, coxa); malha(membro(0.052, 0.17), pele, joelho); if (a.pes !== 'salto' && a.pes !== 'sapatilha') malha(membro(0.055, 0.08).translate(0, -0.1, 0), meia, joelho); }
    else { malha(membro(0.074, 0.2), mBaixo, coxa); malha(membro(a.baixo === 'jeans' ? 0.068 : 0.064, 0.19), mBaixo, joelho); }
    const pe = new THREE.Group(); pe.position.y = -0.235; joelho.add(pe);
    const forma = new THREE.SphereGeometry(0.075, 18, 14).scale(0.92, a.pes === 'botas' ? 0.78 : 0.62, 1.5).translate(0, 0, 0.045);
    malha(forma, mSap, pe);
    if (a.pes !== 'pantufa' && a.pes !== 'sapatilha') malha(new THREE.CylinderGeometry(0.072, 0.074, 0.022, 20).scale(0.94, 1, 1.52).translate(0, -0.036, 0.045), sola, pe);
    if (a.pes === 'botas') { malha(new THREE.CylinderGeometry(0.073, 0.07, 0.12, 18), mSap, pe, V(0, 0.07, 0)); malha(new THREE.TorusGeometry(0.073, 0.012, 8, 18).rotateX(Math.PI / 2), mSap, pe, V(0, 0.13, 0)); }
    if (a.pes === 'tenis') { malha(new THREE.SphereGeometry(0.05, 12, 10).scale(1, 0.5, 0.9), mat.plastico('#f4efe6', 0.7), pe, V(0, 0.02, 0.13)); for (let i = 0; i < 3; i++) malha(membro(0.004, 0.06).rotateZ(Math.PI / 2).translate(0.03, 0, 0), mat.plastico('#f4efe6'), pe, V(0, 0.046 - i * 0.003, 0.03 + i * 0.03)); }
    if (a.pes === 'salto') malha(new THREE.CylinderGeometry(0.018, 0.012, 0.05, 10), mSap, pe, V(0, -0.04, -0.03));
    if (a.pes === 'pantufa') malha(new THREE.SphereGeometry(0.03, 10, 8), mat.tecido('la', '#fbf7ef', 1, 1), pe, V(0, 0.05, 0.1));
    if (a.pes === 'social') malha(new THREE.BoxGeometry(0.1, 0.012, 0.03), sola, pe, V(0, 0.046, 0.04));
    return { coxa, joelho };
  };
  const pD = fazPerna(-1), pE = fazPerna(1);
  raiz.traverse((o) => { if (o.isMesh && !sombra) o.castShadow = false; });

  // ---------- animação ----------
  const fase = Math.random() * 10;
  let acao = null, tAcao = 0, proximaPiscada = 2 + Math.random() * 3, olhar = 0;
  const POSES = {
    parado: { dz: 0.13, ez: 0.13 }, acenando: { dz: 2.55, dcz: 0.5, ez: 0.16 }, cintura: { dz: 0.75, dcz: -1.9, ez: 0.75, ecz: -1.9 },
    comemorando: { dz: 2.7, ez: 2.7 }, pensando: { dx: -0.5, dcx: -2.2, dz: 0.25, ez: 0.16, cab: 0.18 },
  };
  const aplicar = (p, k = 1) => { // p: ângulos do braço direito (d) e esquerdo (e); c = cotovelo
    bD.ombro.rotation.set((p.dx || 0) * k, 0, -(p.dz ?? 0.16) * k); bD.cot.rotation.set((p.dcx || 0) * k, 0, -(p.dcz || 0) * k);
    bE.ombro.rotation.set((p.ex || 0) * k, 0, (p.ez ?? 0.16) * k); bE.cot.rotation.set((p.ecx || 0) * k, 0, (p.ecz || 0) * k);
  };
  const DUR = { acenar: 2.2, comemorar: 2.4, espreguicar: 3, cafe: 2.6, girar: 1.2 };
  function atualizar(t, dt, { reduzido = false } = {}) {
    const tt = t + fase, base = POSES[a.pose] || POSES.parado;
    aplicar(base);
    corpo.position.y = 0; raiz.rotation.z = 0; quadril.rotation.set(0, 0, 0); cabeca.rotation.set(0, 0, base.cab || 0);
    for (const p of [pD, pE]) { p.coxa.rotation.set(0, 0, 0); p.joelho.rotation.set(0, 0, 0); }
    if (!reduzido) {
      tronco.scale.y = 1 + Math.sin(tt * 1.7) * 0.012; // respiração
      cabeca.rotation.y = Math.sin(tt * 0.45) * 0.12 + olhar; cabeca.rotation.x = Math.sin(tt * 0.6) * 0.03;
      bD.ombro.rotation.z -= Math.sin(tt * 1.7) * 0.012; bE.ombro.rotation.z += Math.sin(tt * 1.7) * 0.012;
    }
    proximaPiscada -= dt;
    const fechado = proximaPiscada < 0.13;
    for (const o of olhos) o.material = fechado ? olhoFechado : olhoAberto;
    if (proximaPiscada < 0) proximaPiscada = 2.2 + Math.random() * 3.5;
    const andar = api.andando;
    if (andar) {
      const w = Math.sin(tt * 9); pD.coxa.rotation.x = w * 0.6; pE.coxa.rotation.x = -w * 0.6; pD.joelho.rotation.x = Math.max(0, -w) * 0.7; pE.joelho.rotation.x = Math.max(0, w) * 0.7;
      bD.ombro.rotation.x = -w * 0.5; bE.ombro.rotation.x = w * 0.5; corpo.position.y = Math.abs(Math.cos(tt * 9)) * 0.02;
    }
    if (api.loop === 'danca') {
      const w = Math.sin(tt * 5); quadril.rotation.z = w * 0.1; corpo.position.y = Math.abs(w) * 0.03; cabeca.rotation.z = -w * 0.12;
      aplicar({ dz: 1.3 + w * 0.5, dcz: 1.2, ez: 1.3 - w * 0.5, ecz: 1.2 });
    } else if (api.loop === 'digitar') {
      aplicar({ dx: -1.05, dcx: -0.5 + Math.sin(tt * 14) * 0.08, dz: 0.1, ex: -1.05, ecx: -0.5 + Math.cos(tt * 12) * 0.08, ez: 0.1 }); cabeca.rotation.x = 0.16;
    } else if (api.loop === 'sentado') { for (const p of [pD, pE]) { p.coxa.rotation.x = -1.45; p.joelho.rotation.x = 1.4; } }
    if (acao) {
      tAcao += dt; const d = DUR[acao], u = Math.min(1, tAcao / d), env = Math.sin(Math.min(1, Math.min(u, 1 - u) * 5) * Math.PI / 2);
      if (acao === 'acenar') { aplicar({ ...base, dz: 0.16 + 2.4 * env, dcz: (0.5 + Math.sin(tAcao * 11) * 0.45) * env }); cabeca.rotation.z = 0.1 * env; }
      if (acao === 'comemorar') { aplicar({ dz: 0.16 + 2.6 * env, ez: 0.16 + 2.6 * env, dcz: Math.sin(tAcao * 9) * 0.2 * env, ecz: Math.sin(tAcao * 9) * 0.2 * env }); corpo.position.y = Math.abs(Math.sin(tAcao * 6.5)) * 0.12 * env; for (const p of [pD, pE]) p.joelho.rotation.x = (1 - Math.abs(Math.sin(tAcao * 6.5))) * 0.3 * env; }
      if (acao === 'espreguicar') { aplicar({ dz: 0.16 + 2.7 * env, ez: 0.16 + 2.7 * env, dx: 0.3 * env, ex: 0.3 * env }); cabeca.rotation.x = -0.3 * env; tronco.scale.y = 1 + 0.03 * env; }
      if (acao === 'cafe') { aplicar({ ...base, dx: -0.9 * env, dcx: -2.0 * env, dz: 0.16 }); cabeca.rotation.x = -0.12 * env; }
      if (acao === 'girar') raiz.rotation.y = (api.rotBase || 0) + u * u * (3 - 2 * u) * Math.PI * 2;
      if (u >= 1) { if (acao === 'girar') raiz.rotation.y = api.rotBase || 0; acao = null; }
    }
  }
  const api = {
    grupo: raiz, dados: a, atualizar, andando: false, loop: null, altura: (0.5 + 0.575 + R * 1.9) * H,
    tocar(nome) { if (DUR[nome]) { if (nome === 'girar') api.rotBase = raiz.rotation.y; acao = nome; tAcao = 0; } },
    olharPara(v) { olhar = v; },
    get ocupado() { return !!acao; },
    descartar() { raiz.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) m.dispose(); } }); },
  };
  return api;
}

export function aleatorio() {
  const r = (o) => { const k = Array.isArray(o) ? o : Object.keys(o); return k[Math.floor(Math.random() * k.length)]; };
  const cima = r(OPCOES.cima);
  return { ...PADRAO, pele: r(OPCOES.pele), rosto: r(OPCOES.rosto), olhos: r(OPCOES.olhos), corOlhos: r(OPCOES.corOlhos), sobrancelha: r(OPCOES.sobrancelha), boca: r(OPCOES.boca), sardas: Math.random() < 0.25,
    cabelo: r(OPCOES.cabelo), corCabelo: r(OPCOES.corCabelo), mechas: Math.random() < 0.25, cima, corCima: r(OPCOES.cores), estampaCima: r(estampasPara(cima)), baixo: r(OPCOES.baixo), corBaixo: r(OPCOES.cores),
    estampaBaixo: r(['liso', 'xadrez']), pes: r(OPCOES.pes), oculos: Math.random() < 0.3 ? r(OPCOES.oculos) : 'nenhum', cabeca: Math.random() < 0.5 ? r(OPCOES.cabeca) : 'nenhum', pescoco: Math.random() < 0.3 ? r(OPCOES.pescoco) : 'nenhum' };
}
