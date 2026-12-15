// Carrega tudo o que é 3D (escritório, cenas especiais e personagens). A luz das salas foi calculada no Blender (Cycles) e vem em texturas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { PASTA, REV } from './config.js';
import { carregarPersonagens, TOTAL_PASSOS } from './boneco.js';

const GRUPOS = ['piso', 'casca', 'fundo', 'esquerda', 'direita', 'entrada', 'plantas', 'natal'];

// A luz da sala já está nas texturas: o material ignora as lâmpadas em tempo real (elas só iluminam as pessoas).
// No escritório, o reflexo usa o panorama da própria sala, corrigido para as paredes (reflexo no lugar certo do piso).
const num = (v) => v.toFixed(3);
const RH = { a: [5.5, 2.62, 1.6], b: [0, 0, -8.2], c: [3.2, 1.25, -3.9] }; // caixa da sala e ponto de onde o panorama foi tirado
function assado(m, daSala) {
  m.onBeforeCompile = (s) => {
    let frag = s.fragmentShader.replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\nreflectedLight.directDiffuse = vec3(0.); reflectedLight.directSpecular = vec3(0.); irradiance = vec3(0.);')
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        iblIrradiance = vec3(0.);
        #ifdef USE_LIGHTMAP
          radiance *= mix(smoothstep(0., .5, dot(lightMapIrradiance, vec3(.106))), 1., step(.5, metalnessFactor)); // metal não tem luz difusa no mapa
        #endif`);
    if (daSala) {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSala;').replace('#include <project_vertex>', '#include <project_vertex>\nvSala = (modelMatrix * vec4(transformed, 1.)).xyz;');
      const refl = THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );', `
        vec3 a = (vec3(${daSala.a.map(num)}) - vSala) / reflectVec, b = (vec3(${daSala.b.map(num)}) - vSala) / reflectVec, c = max(a, b);
        vec3 dir = vSala + reflectVec * max(min(min(c.x, c.y), c.z), 0.) - vec3(${daSala.c.map(num)});
        vec4 envMapColor = textureLod(envMap, envMapRotation * normalize(dir), roughnessToMip(roughness));`);
      frag = frag.replace('#include <common>', '#include <common>\nvarying vec3 vSala;').replace('#include <envmap_physical_pars_fragment>', refl);
    }
    s.fragmentShader = frag;
  };
  m.customProgramCacheKey = () => (daSala ? 'sala-v7' + daSala.a + daSala.b : 'cena-v7');
}

export const recursos = {};
export async function carregarTudo(palco, aoAndar = () => {}) {
  const TOTAL = TOTAL_PASSOS + GRUPOS.length + 4; let n = 0; const marcar = () => aoAndar(Math.min(1, ++n / TOTAL)), passo = (p) => p.then((r) => (marcar(), r));
  const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), tl = new THREE.TextureLoader(), jpg = (a) => passo(tl.loadAsync(PASTA + a + REV));
  const [modelo, cenas, reflexo, luzCamarim, ...luzes] = await Promise.all([passo(gltf.loadAsync(PASTA + 'escritorio-v7.glb' + REV)), passo(gltf.loadAsync(PASTA + 'cenas-v7.glb' + REV)), jpg('reflexo-v7.jpg'), jpg('luz-camarim-v7.jpg'), ...GRUPOS.map((g) => jpg(`luz-${g}-v7.jpg`)), carregarPersonagens(gltf, palco.fraco, marcar)]);
  reflexo.mapping = THREE.EquirectangularReflectionMapping; reflexo.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(palco.renderer), ambiente = pm.fromEquirectangular(reflexo).texture; pm.dispose(); reflexo.dispose();
  const max = palco.renderer.capabilities.getMaxAnisotropy(), mapa = (t) => { t.flipY = false; t.channel = 1; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const luz = Object.fromEntries(GRUPOS.map((g, i) => [g, mapa(luzes[i])])); mapa(luzCamarim);
  const prontos = new Map(), materiais = [];
  function trocar(o, g, textura, daSala) {
    const chave = o.material.uuid + g;
    if (!prontos.has(chave)) {
      const m = o.material.clone(); m.lightMap = textura; m.lightMapIntensity = 2 * Math.PI; m.envMapIntensity = 1; // o mapa guarda metade da luz, para não estourar
      if (m.map) m.map.anisotropy = Math.min(palco.fraco ? 2 : 8, max);
      if (m.name === 'Fora') m.emissiveIntensity = 6; // claridade do dia entre as lâminas da persiana
      if (m.name === 'Aletas') { m.metalness = 0; m.emissive.set('#ffefd6'); m.emissiveIntensity = .62; } // grade iluminada pelas lâmpadas
      if (m.name === 'Espelho') { m.roughness = .08; m.envMapIntensity = 1.6; }
      assado(m, daSala); m.userData = { luz: m.lightMapIntensity, brilho: m.emissiveIntensity, cor: m.color.clone(), emissiva: m.emissive.clone() }; prontos.set(chave, m); if (daSala) materiais.push(m);
    }
    o.material = prontos.get(chave); o.raycast = () => {}; o.matrixAutoUpdate = false; o.updateMatrix();
  }
  modelo.scene.traverse((o) => { if (!o.isMesh) return; let p = o, g = null; while (p && !g) { g = GRUPOS.find((k) => p.name.startsWith('esc_' + k)); p = p.parent; } trocar(o, g, luz[g], RH); });
  const pecas = {};
  for (const o of [...cenas.scene.children]) {
    const g = new THREE.Group(); g.name = o.name; g.add(o); pecas[o.name] = g;
    o.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.raycast = () => {}; if (m.material.name === 'Emblema') { m.material.alphaTest = .5; m.material.transparent = false; } } });
  }
  pecas.camarim.traverse((o) => { if (o.isMesh) { trocar(o, 'camarim', luzCamarim, false); o.castShadow = false; } });
  Object.assign(recursos, { sala: modelo.scene, ambiente, materiais, pecas });
}
/** Uma das outras salas: modelo, mapa de luz e reflexo próprios, carregados quando a porta é aberta. */
export async function carregarAmbiente(palco, nome, W, D) {
  const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), tl = new THREE.TextureLoader(), [m, luz, reflexo] = await Promise.all([gltf.loadAsync(`${PASTA}sala-${nome}-v7.glb${REV}`), tl.loadAsync(`${PASTA}luz-${nome}-v7.jpg${REV}`), tl.loadAsync(`${PASTA}reflexo-${nome}-v7.jpg${REV}`)]);
  luz.flipY = false; luz.channel = 1; luz.colorSpace = THREE.SRGBColorSpace; luz.anisotropy = 4; reflexo.mapping = THREE.EquirectangularReflectionMapping; reflexo.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(palco.renderer), alvo = pm.fromEquirectangular(reflexo); pm.dispose(); reflexo.dispose();
  const caixa = { a: [W, 2.62, 0], b: [0, 0, -D], c: [W / 2, 1.25, -D / 2] }, prontos = new Map(), materiais = []; let achado = null; const lixo = [luz, alvo];
  m.scene.traverse((o) => {
    if (!o.isMesh) return; o.raycast = () => {}; lixo.push(o.geometry); if (o.material.map) lixo.push(o.material.map); if (o.material.emissiveMap) lixo.push(o.material.emissiveMap);
    if (o.material.name === 'Achado') { achado = o; o.castShadow = false; lixo.push(o.material); return; }
    if (!prontos.has(o.material.uuid)) {
      const n = o.material.clone(); n.lightMap = luz; n.lightMapIntensity = 2 * Math.PI; n.envMapIntensity = 1; for (const t of [n.map, n.emissiveMap]) if (t) t.anisotropy = palco.fraco ? 2 : 8;
      if (n.name === 'Fora') n.emissiveIntensity = 3.2; if (n.name === 'Aletas') { n.metalness = 0; n.emissive.set('#ffefd6'); n.emissiveIntensity = .62; }
      assado(n, caixa); n.userData = { brilho: n.emissiveIntensity }; prontos.set(o.material.uuid, n); materiais.push(n); lixo.push(n);
    }
    o.material = prontos.get(o.material.uuid); o.matrixAutoUpdate = false; o.updateMatrix();
  });
  return { modelo: m.scene, ambiente: alvo.texture, materiais, achado, descartar() { for (const x of lixo) x.dispose(); } };
}
/** Plano que só recebe a sombra das pessoas (o piso já tem a própria luz assada). */
export function aparaSombra(w, d, opacidade = .3) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.ShadowMaterial({ opacity: opacidade, color: '#2a1608' })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.raycast = () => {}; return m; }
