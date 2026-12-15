// Catálogo central dos modelos 3D enviados (GLB comprimidos com meshopt e texturas WebP).
// Cada modelo é baixado uma vez e reaproveitado (clones compartilham geometria e materiais).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export const MODELOS = {
  presente: '/assets/models/christmas/presente.glb', // caixinha "Merry Christmas" (Sketchfab), tampa separada no código
  kenney: '/assets/models/christmas/natal_kenney.glb', // Holiday Kit da Kenney (CC0)
  arvorePoly: '/assets/models/christmas/arvore_poly.glb', // árvore estilizada com presentes
  arvore: '/assets/models/christmas/arvore.glb', // árvore principal do escritório
  cadeira: '/assets/models/office/cadeira.glb', // cadeira ergonômica (materiais aplicados no Blender)
  computador: '/assets/models/office/computador.glb', // torre + monitor + mouse (tela trocada no Blender)
  notebook: '/assets/models/office/notebook.glb',
};

const carregador = new GLTFLoader(); carregador.setMeshoptDecoder(MeshoptDecoder);
const cache = new Map();
export function carregar(chave) {
  if (!cache.has(chave)) cache.set(chave, new Promise((ok, erro) => carregador.load(MODELOS[chave], ok, undefined, erro)));
  return cache.get(chave);
}
const prontos = {};
const sombras = (o, lanca = true) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = lanca; m.receiveShadow = true; } }); return o; };

// ---------- caixinha de presente ----------
// O modelo original é uma malha só para caixa+tampa. Separamos a tampa pelos triângulos acima da linha y = 0,5
// (a tampa é um pouco mais larga que a caixa), para que ela possa abrir de verdade.
const ALTURA_TAMPA = 0.5;
function separarTampa(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), p = g.attributes.position, nTri = p.count / 3;
  const corpo = [], tampa = [];
  for (let t = 0; t < nTri; t++) {
    let minY = Infinity, maxLarg = 0;
    for (let k = 0; k < 3; k++) { const i = t * 3 + k; minY = Math.min(minY, p.getY(i)); maxLarg = Math.max(maxLarg, Math.abs(p.getX(i)), Math.abs(p.getZ(i))); }
    (minY >= ALTURA_TAMPA - 0.002 && (maxLarg > 0.36 || minY > ALTURA_TAMPA + 0.01) ? tampa : corpo).push(t);
  }
  const extrair = (lista) => {
    const n = new THREE.BufferGeometry();
    for (const nome of Object.keys(g.attributes)) {
      const a = g.attributes[nome], arr = new Float32Array(lista.length * 3 * a.itemSize);
      lista.forEach((t, j) => { for (let k = 0; k < 3; k++) for (let c = 0; c < a.itemSize; c++) arr[(j * 3 + k) * a.itemSize + c] = a.getComponent(t * 3 + k, c); });
      n.setAttribute(nome, new THREE.BufferAttribute(arr, a.itemSize));
    }
    return n;
  };
  return { corpo: extrair(corpo), tampa: extrair(tampa) };
}

// Atributos comprimidos (inteiros normalizados) viram Float32 antes de mexer na geometria.
function paraFloat(geo) {
  const n = new THREE.BufferGeometry(); if (geo.index) n.setIndex(geo.index.clone());
  for (const [nome, a] of Object.entries(geo.attributes)) {
    const arr = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) arr[i * a.itemSize + c] = a.getComponent(i, c);
    n.setAttribute(nome, new THREE.BufferAttribute(arr, a.itemSize));
  }
  return n;
}
async function prepararPresente() {
  const gltf = await carregar('presente'); gltf.scene.updateMatrixWorld(true);
  const partes = { laco: [] }; let material = null;
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const geo = paraFloat(o.geometry).applyMatrix4(o.matrixWorld); material = o.material;
    if (/Box/i.test(o.name)) Object.assign(partes, separarTampa(geo)); else partes.laco.push(geo);
  });
  // Papel um pouco menos saturado para conversar com as cores da Dona Deôla, mantendo o desenho original.
  material = material.clone(); material.color = new THREE.Color('#f1e4dc'); material.envMapIntensity = 0.9;
  prontos.presente = { ...partes, material };
  return prontos.presente;
}
export const presenteCarregado = () => prepararPresente.p || (prepararPresente.p = prepararPresente());
export const presentePronto = () => !!prontos.presente;

/**
 * Caixinha de presente com partes animáveis.
 * Devolve um Group com userData { corpo, tampa, laco, alturaTampa, altura } (mesma ideia do presente feito em código).
 * `tamanho` é a altura total aproximada (com o laço), em metros da cena.
 */
export function caixinha(tamanho = 0.8, { sombra = true } = {}) {
  const d = prontos.presente; if (!d) return null;
  const s = tamanho / 0.795, g = new THREE.Group();
  const corpo = new THREE.Mesh(d.corpo, d.material); g.add(corpo);
  const tampa = new THREE.Group(); tampa.position.y = ALTURA_TAMPA; g.add(tampa);
  const mt = new THREE.Mesh(d.tampa, d.material); mt.position.y = -ALTURA_TAMPA; tampa.add(mt);
  const laco = new THREE.Group(); laco.position.y = 0.696 - ALTURA_TAMPA; tampa.add(laco);
  for (const geo of d.laco) { const m = new THREE.Mesh(geo, d.material); m.position.y = -0.696; laco.add(m); }
  g.scale.setScalar(s); sombras(g, sombra);
  g.userData = { corpo, tampa, laco, alturaTampa: ALTURA_TAMPA, escala: s };
  return g;
}

// ---------- kit natalino da Kenney ----------
async function prepararKenney() {
  const gltf = await carregar('kenney'), pecas = {};
  for (const n of gltf.scene.children) {
    n.traverse((m) => { if (m.isMesh) { m.material.roughness = 0.72; m.material.metalness = 0; m.material.map && (m.material.map.anisotropy = 4); } });
    pecas[n.name] = n;
  }
  prontos.kenney = pecas; return pecas;
}
export const kenneyCarregado = () => prepararKenney.p || (prepararKenney.p = prepararKenney());
/** Clone de uma peça do kit (ex.: 'wreath-decorated'), já com sombra. */
export function kenney(nome, escala = 1, sombra = true) {
  const p = prontos.kenney?.[nome]; if (!p) return null;
  const c = p.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(escala); return sombras(c, sombra);
}

// ---------- modelos genéricos (móveis e equipamentos): clone já centralizado, apoiado no chão e na altura pedida ----------
const medidas = {};
export async function modeloCarregado(chave) {
  const gltf = await carregar(chave);
  if (!medidas[chave]) { gltf.scene.updateMatrixWorld(true); gltf.scene.traverse((m) => { if (m.isMesh && m.material) m.material.envMapIntensity = 0.85; }); medidas[chave] = { caixa: new THREE.Box3().setFromObject(gltf.scene), cena: gltf.scene }; }
  return medidas[chave];
}
export function modelo(chave, altura, sombra = true) {
  const d = medidas[chave]; if (!d) return null;
  const t = d.caixa.getSize(new THREE.Vector3()), c = d.caixa.getCenter(new THREE.Vector3()), o = d.cena.clone(true), e = new THREE.Group(), g = new THREE.Group();
  o.position.set(-c.x, -d.caixa.min.y, -c.z); e.add(o); e.scale.setScalar(altura / t.y); g.add(e); return sombras(g, sombra);
}
