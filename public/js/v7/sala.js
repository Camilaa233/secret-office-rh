// Carrega os ambientes 3D. A luz de cada sala foi calculada no Blender (Cycles) e vem em texturas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { PASTA, REV } from './config.js';

const GRUPOS = ['piso', 'casca', 'fundo', 'esquerda', 'direita', 'entrada', 'plantas', 'natal']; // mapas de luz do RH
const RH = { a: [5.5, 2.62, 1.6], b: [0, 0, -8.2], c: [3.2, 1.25, -3.9] }; // caixa da sala e ponto de onde o panorama foi tirado
const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), tl = new THREE.TextureLoader();
const modelo = (a) => gltf.loadAsync(PASTA + a + REV), imagem = (a) => tl.loadAsync(PASTA + a + REV);
const mapaDeLuz = (t) => { t.flipY = false; t.channel = 1; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// A luz já está nas texturas: o material ignora as lâmpadas em tempo real, e o reflexo é corrigido para as paredes da sala.
const num = (v) => v.toFixed(3);
function assado(m, caixa) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSala;').replace('#include <project_vertex>', '#include <project_vertex>\nvSala = (modelMatrix * vec4(transformed, 1.)).xyz;');
    const refl = THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );', `
        vec3 a = (vec3(${caixa.a.map(num)}) - vSala) / reflectVec, b = (vec3(${caixa.b.map(num)}) - vSala) / reflectVec, c = max(a, b);
        vec3 dir = vSala + reflectVec * max(min(min(c.x, c.y), c.z), 0.) - vec3(${caixa.c.map(num)});
        vec4 envMapColor = textureLod(envMap, envMapRotation * normalize(dir), roughnessToMip(roughness));`);
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\nreflectedLight.directDiffuse = vec3(0.); reflectedLight.directSpecular = vec3(0.); irradiance = vec3(0.);')
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        iblIrradiance = vec3(0.);
        #ifdef USE_LIGHTMAP
          radiance *= mix(smoothstep(0., .5, dot(lightMapIrradiance, vec3(.106))), 1., step(.5, metalnessFactor)); // metal não tem luz difusa no mapa
        #endif`)
      .replace('#include <common>', '#include <common>\nvarying vec3 vSala;').replace('#include <envmap_physical_pars_fragment>', refl);
  };
  m.customProgramCacheKey = () => 'sala-v7' + caixa.a + caixa.b;
}
function aplicarLuz(raiz, luzDe, caixa, fraco, lixo, janela) {
  const prontos = new Map(), materiais = [];
  raiz.traverse((o) => {
    if (!o.isMesh) return; lixo.push(o.geometry); const luz = luzDe(o), chave = o.material.uuid + luz.uuid;
    if (!prontos.has(chave)) {
      const n = o.material.clone(); n.lightMap = luz; n.lightMapIntensity = 2 * Math.PI; n.envMapIntensity = 1; // o mapa guarda metade da luz, para não estourar
      for (const t of [n.map, n.emissiveMap]) if (t) { t.anisotropy = fraco ? 2 : 8; lixo.push(t); }
      if (n.name === 'Fora') n.emissiveIntensity = janela; // claridade do dia nas janelas
      if (n.name === 'Aletas') { n.metalness = 0; n.emissive.set('#ffefd6'); n.emissiveIntensity = .62; } // grade iluminada pelas lâmpadas
      assado(n, caixa); n.userData.brilho = n.emissiveIntensity; prontos.set(chave, n); materiais.push(n); lixo.push(n);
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
async function portasExtras(lista, caixa, fraco, lixo) {
  const [m, luz] = await Promise.all([modelo('portas-v7.glb'), imagem('luz-corredor-v7.jpg')]); mapaDeLuz(luz); lixo.push(luz);
  const g = new THREE.Group();
  for (const [nome, x, y, giro] of lista) { const p = new THREE.Group(); p.add(m.scene.getObjectByName(nome)); p.position.set(x, 0, -y); p.rotation.y = giro; g.add(p); }
  return { grupo: g, materiais: aplicarLuz(g, () => luz, caixa, fraco, lixo, 1) };
}

/** Sala do RH, com o trenzinho da árvore. */
export async function carregarRH(palco, aoAndar = () => {}) {
  let n = 0; const total = GRUPOS.length + 4, passo = (p) => p.then((r) => (aoAndar(++n / total), r)), lixo = [];
  const [m, trem, reflexo, extras, ...luzes] = await Promise.all([passo(modelo('escritorio-v7.glb')), passo(modelo('trem-v7.glb')), passo(imagem('reflexo-v7.jpg')),
    passo(portasExtras([['porta_recepcao', 1.2, -1.6, Math.PI], ['porta_administrativo', 3.3, -1.6, Math.PI]], RH, palco.fraco, lixo)), ...GRUPOS.map((g) => passo(imagem(`luz-${g}-v7.jpg`)))]);
  const luz = Object.fromEntries(GRUPOS.map((g, i) => [g, mapaDeLuz(luzes[i])])), alvo = panorama(palco, reflexo);
  const materiais = aplicarLuz(m.scene, (o) => { for (let p = o; p; p = p.parent) { const g = GRUPOS.find((k) => p.name.startsWith('esc_' + k)); if (g) return luz[g]; } return luz.casca; }, RH, palco.fraco, lixo, 6);
  const grupo = new THREE.Group(); grupo.add(m.scene, extras.grupo);
  return { grupo, solido: m.scene, trem: trem.scene, ambiente: alvo.texture, materiais: [...materiais, ...extras.materiais], descartar: descartavel([...lixo, ...luzes, alvo]) };
}
/** Uma das outras salas: modelo, mapa de luz e reflexo próprios. */
export async function carregarAmbiente(palco, nome, [, , W, D]) {
  const lixo = [], caixa = { a: [W, 2.62, 0], b: [0, 0, -D], c: [W / 2, 1.25, -D / 2] };
  const [m, luz, reflexo, extras] = await Promise.all([modelo(`sala-${nome}-v7.glb`), imagem(`luz-${nome}-v7.jpg`), imagem(`reflexo-${nome}-v7.jpg`),
    nome === 'administrativo' ? portasExtras([['porta_administrativo', 5.72, D, 0]], caixa, palco.fraco, lixo) : null]);
  const achado = m.scene.getObjectByName('achado'); achado?.removeFromParent(); // enfeite de uma brincadeira antiga
  mapaDeLuz(luz); const alvo = panorama(palco, reflexo), materiais = aplicarLuz(m.scene, () => luz, caixa, palco.fraco, lixo, 3.2);
  const grupo = new THREE.Group(); grupo.add(m.scene); if (extras) grupo.add(extras.grupo);
  return { grupo, solido: m.scene, ambiente: alvo.texture, materiais: [...materiais, ...(extras?.materiais || [])], descartar: descartavel([...lixo, luz, alvo]) };
}
