// Carrega os ambientes 3D. A luz de cada sala foi calculada no Blender (Cycles) e vem em texturas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { PASTA, REV } from './config.js';

const GRUPOS = ['piso', 'casca', 'fundo', 'esquerda', 'direita', 'entrada', 'plantas', 'natal']; // mapas de luz do RH
const RH = { a: [5.5, 2.62, 1.6], b: [0, 0, -8.2], c: [3.2, 1.25, -3.9] }; // caixa da sala e ponto de onde o panorama foi tirado
const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), tl = new THREE.TextureLoader();
export const modelo = (a) => gltf.loadAsync(PASTA + a + REV);
export const imagem = (a) => tl.loadAsync(PASTA + a + REV);
export const mapaDeLuz = (t) => { t.flipY = false; t.channel = 1; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// A luz já está nas texturas: o material ignora as lâmpadas em tempo real, e o reflexo é corrigido para as paredes da sala.
const num = (v) => v.toFixed(3);
/** luzes (opcional) = { amb, n, p, c } em uniforms: claridade da sala e até oito lâmpadas acesas, somadas à luz calculada. */
export function assado(m, caixa, inversa, luzes = null) {
  m.onBeforeCompile = (s) => {
    if (luzes) Object.assign(s.uniforms, { salaAmb: luzes.amb, lampN: luzes.n, lampP: luzes.p, lampC: luzes.c });
    s.uniforms.salaInv = { value: inversa }; // a sala pode estar deslocada, vista pelo vão de outra
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSala; uniform mat4 salaInv;').replace('#include <project_vertex>', '#include <project_vertex>\nvSala = (salaInv * modelMatrix * vec4(transformed, 1.)).xyz;');
    const refl = THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );', `
        reflectVec = mat3(salaInv) * reflectVec;
        vec3 a = (vec3(${caixa.a.map(num)}) - vSala) / reflectVec, b = (vec3(${caixa.b.map(num)}) - vSala) / reflectVec, c = max(a, b);
        vec3 dir = vSala + reflectVec * max(min(min(c.x, c.y), c.z), 0.) - vec3(${caixa.c.map(num)});
        vec4 envMapColor = textureLod(envMap, envMapRotation * normalize(dir), roughnessToMip(roughness));`);
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\nreflectedLight.directDiffuse = vec3(0.); reflectedLight.directSpecular = vec3(0.); irradiance = vec3(0.);')
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        iblIrradiance = vec3(0.);
        #ifdef USE_LIGHTMAP
          radiance *= mix(smoothstep(0., .5, dot(lightMapIrradiance, vec3(.106))), 1., step(.5, metalnessFactor)); // metal não tem luz difusa no mapa
        #endif${luzes ? `
        irradiance *= salaAmb; radiance *= max(salaAmb, vec3(.22));
        vec3 nSala = normalize(mat3(salaInv) * inverseTransformDirection(normal, viewMatrix));
        for (int i = 0; i < 8; i++) { if (i >= lampN) break; vec3 L = lampP[i] - vSala; float d2 = dot(L, L); irradiance += lampC[i] * max(dot(nSala, L * inversesqrt(d2)) * .82 + .18, 0.) / (d2 + .14); }` : ''}`)
      .replace('#include <common>', `#include <common>\nvarying vec3 vSala; uniform mat4 salaInv;${luzes ? ' uniform vec3 salaAmb; uniform int lampN; uniform vec3 lampP[8]; uniform vec3 lampC[8];' : ''}`).replace('#include <envmap_physical_pars_fragment>', refl);
  };
  m.customProgramCacheKey = () => 'sala-v7' + (luzes ? 'luzes' : '') + caixa.a + caixa.b;
}
function aplicarLuz(raiz, luzDe, caixa, fraco, lixo, janela, ambiente, inversa) {
  const prontos = new Map(), materiais = [];
  raiz.traverse((o) => {
    if (!o.isMesh) return; lixo.push(o.geometry); const luz = luzDe(o), chave = o.material.uuid + luz.uuid;
    if (!prontos.has(chave)) {
      const n = o.material.clone(); n.lightMap = luz; n.lightMapIntensity = 2 * Math.PI; n.envMap = ambiente; n.envMapIntensity = .75; // o mapa guarda metade da luz, para não estourar
      for (const t of [n.map, n.emissiveMap]) if (t) { t.anisotropy = fraco ? 2 : 8; lixo.push(t); }
      if (n.name === 'Fora') n.emissiveIntensity = janela; // claridade do dia nas janelas
      if (n.name === 'Aletas') { n.metalness = 0; n.emissive.set('#ffefd6'); n.emissiveIntensity = .62; } // grade iluminada pelas lâmpadas
      assado(n, caixa, inversa); n.userData.brilho = n.emissiveIntensity; prontos.set(chave, n); materiais.push(n); lixo.push(n);
    }
    o.material = prontos.get(chave); o.matrixAutoUpdate = false; o.updateMatrix();
  });
  return materiais;
}
function panorama(palco, reflexo) {
  reflexo.mapping = THREE.EquirectangularReflectionMapping; reflexo.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(palco.renderer), alvo = pm.fromEquirectangular(reflexo); pm.dispose(); reflexo.dispose(); return alvo;
}
const descartavel = (lixo) => () => { for (const x of lixo) x.dispose(); };

/** Portas com placa usadas onde o modelo original não tinha porta: [nome da peça, x, y, giro]. */
async function portasExtras(lista) {
  const [m, luz] = await Promise.all([modelo('portas-v7.glb'), imagem('luz-portas-v7.jpg')]); mapaDeLuz(luz);
  const g = new THREE.Group();
  for (const [nome, x, y, giro] of lista) { const p = new THREE.Group(); p.add(m.scene.getObjectByName(nome)); p.position.set(x, 0, -y); p.rotation.y = giro; g.add(p); }
  return { grupo: g, luz };
}

/** Sala do RH, com o trenzinho da árvore. */
export async function carregarRH(palco, aoAndar = () => {}) {
  let n = 0; const total = GRUPOS.length + 4, passo = (p) => p.then((r) => (aoAndar(++n / total), r)), lixo = [];
  const [m, trem, reflexo, extras, ...luzes] = await Promise.all([passo(modelo('escritorio-v7.glb')), passo(modelo('trem-v7.glb')), passo(imagem('reflexo-v7.jpg')),
    passo(portasExtras([['porta_recepcao', 4.7, -.75, -Math.PI / 2]])), ...GRUPOS.map((g) => passo(imagem(`luz-${g}-v7.jpg`)))]);
  const luz = Object.fromEntries(GRUPOS.map((g, i) => [g, mapaDeLuz(luzes[i])])), alvo = panorama(palco, reflexo), inversa = new THREE.Matrix4(); lixo.push(extras.luz);
  const materiais = aplicarLuz(m.scene, (o) => { for (let p = o; p; p = p.parent) { const g = GRUPOS.find((k) => p.name.startsWith('esc_' + k)); if (g) return luz[g]; } return luz.casca; }, RH, palco.fraco, lixo, 6, alvo.texture, inversa);
  materiais.push(...aplicarLuz(extras.grupo, () => extras.luz, RH, palco.fraco, lixo, 1, alvo.texture, inversa));
  const grupo = new THREE.Group(); grupo.add(m.scene, extras.grupo); grupo.userData.sala = true;
  return { grupo, solido: m.scene, trem: trem.scene, inversa, materiais, ambiente: alvo.texture, descartar: descartavel([...lixo, ...luzes, alvo]) };
}
/** Uma das outras salas: modelo, mapa de luz e reflexo próprios. */
export async function carregarAmbiente(palco, nome, [, , W, D], aoAndar = () => {}) {
  let feitos = 0; const passo = (p) => p.then((r) => (aoAndar(++feitos / 3), r));
  const lixo = [], caixa = { a: [W, 2.62, 0], b: [0, 0, -D], c: [W / 2, 1.25, -D / 2] };
  const [m, luz, reflexo] = await Promise.all([passo(modelo(`sala-${nome}-v7.glb`)), passo(imagem(`luz-${nome}-v7.jpg`)), passo(imagem(`reflexo-${nome}-v7.jpg`))]);
  const achado = m.scene.getObjectByName('achado'); achado?.removeFromParent(); // enfeite de uma brincadeira antiga
  mapaDeLuz(luz); const alvo = panorama(palco, reflexo), inversa = new THREE.Matrix4(), materiais = aplicarLuz(m.scene, () => luz, caixa, palco.fraco, lixo, 3.2, alvo.texture, inversa);
  const grupo = new THREE.Group(); grupo.add(m.scene); grupo.userData.sala = true;
  const s = { grupo, solido: m.scene, inversa, materiais, ambiente: alvo.texture, descartar: descartavel([...lixo, luz, alvo]) };
  if (nome === 'reuniao') { // móveis soltos, que podem ser trocados
    const { carregarMobilia } = await import('../reuniao/mobilia.js'), casca = s.descartar; s.mobilia = await carregarMobilia(palco, s, caixa, [0, 0, W, D]); s.solido = grupo; s.viver = s.mobilia.viver; s.descartar = () => { casca(); s.mobilia.descartar(); };
  }
  return s;
}
