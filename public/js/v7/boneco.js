// Personagens novos (v7): malhas esculpidas no Blender, esqueleto, pesos e chaves de expressão próprios.
// Aqui: carrega os modelos, veste (roupas, cabelo, acessórios), posa os braços com cinemática inversa e anima.
import * as THREE from 'three';
import { PADRAO, OFICIAIS } from './dados.js';
import { PASTA, REV } from './config.js';
import { TEX, cor, estampa, texOlho, tecido, solido, verniz, matPele, matFios, acima } from './materiais.js';
export * from './dados.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), UM = V(1, 1, 1), FRENTE = V(0, 0, 1);
export const ESCALA = 1.08;
// tom pintado no modelo e particularidades de cada pessoa (fios = claridade média do cabelo)
const FICHA = {
  camila: { pele: '#f0ad7c', larg: .94, fios: .13 }, marcia: { pele: '#f3b386', larg: .89, fios: .17 }, debora: { pele: '#eda878', larg: .93, fios: .05 },
  samyra: { pele: '#e9a170', larg: .89, altura: .94, gola: '#6b341f', fios: .03 }, werica: { pele: '#eeab7c', larg: .93, fios: .02 },
  diego: { pele: '#df9a66', larg: 1.05, altura: 1.04, masc: 1, fios: .03 }, joao: { pele: '#eba775', larg: .905, altura: 1.03, masc: 1, fios: .045 },
};
const NOMES = Object.keys(FICHA), PESSOAS = {}, ACESS = {};

// ---------- carregamento (uma vez) ----------
export const TOTAL_PASSOS = NOMES.length + 2;
export async function carregarPersonagens(gltf, leve, aoPasso = () => {}) {
  const tl = new THREE.TextureLoader(), passo = (p) => p.then((r) => (aoPasso(), r));
  const tex = async (n, srgb) => { const t = await tl.loadAsync(`${PASTA}tex/${n}.webp${REV}`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; t.anisotropy = leve ? 2 : 6; if (srgb) t.colorSpace = THREE.SRGBColorSpace; TEX[n] = t; };
  const emblema = tl.loadAsync('/marca/emblema.png').then((t) => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; TEX.emblema = t; });
  await Promise.all([
    passo(Promise.all([tex('sarja_cor', 1), tex('sarja_normal'), tex('algodao_normal'), tex('fios_cor', 1), tex('fios_normal'), tex('olho', 1), emblema])),
    passo(gltf.loadAsync(`${PASTA}acessorios-v7.glb${REV}`)).then((m) => { m.scene.updateMatrixWorld(true); for (const o of [...m.scene.children]) ACESS[o.name] = o; }),
    ...NOMES.map((n) => passo(gltf.loadAsync(`${PASTA}${n}${leve ? '-leve' : ''}-v7.glb${REV}`)).then((m) => preparar(n, m.scene))),
  ]);
}
function preparar(nome, cena) {
  cena.updateMatrixWorld(true); const pecas = {}, rest = {}, lista = [];
  cena.traverse((o) => { if (o.isBone) rest[o.name] = { p: o.getWorldPosition(V()), q: o.getWorldQuaternion(Q()) }; if (o.isSkinnedMesh) lista.push(o); });
  for (const o of lista) (pecas[o.material.name] || (pecas[o.material.name] = [])).push(o);
  const esq = cena.getObjectByName('quadril').parent; for (const o of lista) o.removeFromParent();
  PESSOAS[nome] = { nome, pecas, rest, esq };
}

// ---------- tabelas de roupa ----------
const CABELO = { curto: 'joao', topete: 'joao', ondulado: 'joao', medio: 'marcia', ondasMedias: 'marcia', longo: 'werica', longoOndulado: 'camila', cacheado: 'samyra', cachosLongos: 'samyra', crespo: 'samyra', coque: 1, rabo: 1, trancas: 1, careca: 0 };
const FORMA = { curto: [.45, 1, 1], ondulado: [.75, 1, 1], medio: [.8, .86, .75], cacheado: [.9, .7, .9], crespo: [1.2, .5, .72] };
const USA_CAMISA = ['uniforme', 'camisa', 'camiseta', 'polo'], COM_SAIA = ['vestido', 'festa', 'mamaeNoel'], TRICO = ['sueter', 'cardiga', 'sueterFeio'];
function escolherBase(a) {
  if (PESSOAS[a.base]) return a.base;
  const of = OFICIAIS.find((o) => ['pele', 'cabelo', 'corCabelo', 'barba', 'oculos'].every((k) => ({ ...PADRAO, ...o.avatar })[k] === a[k])); if (of) return of.chave;
  if (a.barba !== 'nenhuma' || ['curto', 'topete', 'careca', 'ondulado'].includes(a.cabelo)) return a.corpo === 'amplo' ? 'diego' : 'joao';
  return a.corpo === 'amplo' ? 'samyra' : ['medio', 'ondasMedias'].includes(a.cabelo) ? 'marcia' : a.cabelo === 'longo' ? 'werica' : 'camila';
}
const ACIMA = { Gola: .006, Punho: .006, LacoPescoco: .008, Botao: .008, Avental: .012, Costura: .014, Emblema: .016, Ouro: .014, Cinto: .006, MalhaBarra: .005, Carcela: .006, BotaoExtra: .009, Lapela: .007, Peitilho: .005, CintoNoel: .008, FivelaNoel: .010, PeloNoel: .004, GolaDuende: .006, Barriga: .005, Barra: .004 };
const DUAS = ['notebook', 'presente', 'prancheta', 'curriculos', 'uniformes', 'cartoes'];
export function criarObjeto(tipo) {
  const g = new THREE.Group(), m = ACESS['obj_' + tipo]; if (!m) return g; const c = m.clone(true); g.add(c);
  c.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.raycast = () => {}; } }); return g;
}

// ---------- poses: ângulos (a, c: frente; z, cz: lado) ou alvo do punho (m) no espaço do peito, em metros ----------
// d = direção dos dedos, p = direção da palma, polo = para onde aponta o cotovelo
const POSES = {
  parado: { D: { z: .26, c: -.22 }, E: { z: .26, c: -.22 } },
  acenando: { D: { z: 2.1, cz: .65 }, E: { z: .26, c: -.22 } },
  cintura: { D: { m: [-.178, .790, .045], polo: [-1, .1, -.35], d: [.55, -.55, .45], p: [.8, .3, -.2] }, E: { m: [.178, .790, .045], polo: [1, .1, -.35], d: [-.55, -.55, .45], p: [-.8, .3, -.2] } },
  bracosCruzados: { D: { m: [-.012, .868, .172], polo: [-1, -.55, .1], d: [1, .12, -.22], p: [.1, 0, -1] }, E: { m: [.002, .905, .200], polo: [1, -.5, .2], d: [-1, -.10, -.28], p: [-.1, 0, -1] } },
  comemorando: { D: { z: 2.3, cz: .35 }, E: { z: 2.3, cz: .35 } },
  pensando: { D: { m: [-.050, .995, .190], polo: [-.6, -1, .1], d: [.25, 1, .05], p: [.3, .1, -1] }, E: { m: [-.05, .84, .175], polo: [1, -.7, 0], d: [-1, .05, -.1], p: [0, .4, -1] }, cab: .12 },
};
const par = (x, y, z, d = [-.18, .1, 1], p = [-1, 0, 0], polo = [1, -.8, -.35]) => ({ E: { m: [x, y, z], d, p, polo }, D: { m: [-x, y, z], d: [-d[0], d[1], d[2]], p: [-p[0], p[1], p[2]], polo: [-polo[0], polo[1], polo[2]] } });
const SEGURA = { // o = posição do objeto, r = rotação
  notebook: { ...par(.138, .800, .185, [-.22, .05, 1], [-.35, .9, 0]), o: [0, .835, .285], r: [.10, Math.PI, 0] },
  presente: { ...par(.128, .800, .185, [-.12, .12, 1]), o: [0, .835, .275], r: [0, 0, 0] },
  curriculos: { ...par(.100, .835, .200, [-.12, .55, .8]), o: [0, .935, .285], r: [-.38, 0, 0] },
  uniformes: { ...par(.122, .775, .175, [-.25, .02, 1], [-.2, 1, 0]), o: [0, .860, .270], r: [0, 0, 0] },
  cartoes: { ...par(.060, .830, .205, [-.05, .5, .8]), o: [0, .925, .275], r: [-.3, 0, 0] },
  prancheta: { E: { m: [.105, .790, .165], polo: [1, -.8, -.3], d: [-.35, .35, .9], p: [-.2, .6, .7] }, D: { m: [-.130, .865, .245], polo: [-1, -.6, -.2], d: [.75, .1, .45], p: [.3, -.8, -.4] }, o: [.015, .895, .262], r: [-.42, .1, .06] },
};
const SEGURA1 = { caneca: { m: [-.150, .835, .205], polo: [-1, -.9, -.2], d: [.30, .10, 1], p: [1, 0, -.3] }, celular: { m: [-.105, .890, .225], polo: [-1, -.8, -.1], d: [.15, .9, .45], p: [.1, .35, -1] } };
const NA_BOCA = { m: [-.048, 1.065, .215], polo: [-.8, -1, .1], d: [.25, .9, -.02], p: [.2, .1, -1] };
const DUR = { acenar: 2.2, comemorar: 2.4, espreguicar: 3, cafe: 2.6, girar: 1.2, rir: 2.2, beijo: 1.8, bocejar: 2.6, olharRoupa: 2.2, surpresa: 1.6, entregar: 2.2, cumprimentar: 2 };
const EXPR_DA_ACAO = { rir: 'rindo', comemorar: 'comemorando', bocejar: 'sonolento', olharRoupa: 'animado', surpresa: 'surpreso', beijo: 'feliz', acenar: 'animado', cumprimentar: 'feliz' };
const ROSTO = { // abre = boca aberta (ausente = a da pessoa); cima, brava, triste = sobrancelha; baixa = cantos da boca
  feliz: {}, rindo: { abre: 1, pisca: .4, cima: .35 }, animado: { abre: 1, cima: .5 }, comemorando: { abre: 1, pisca: .25, cima: .6 }, surpreso: { abre: 1, cima: 1, bico: .22 },
  desconfiado: { abre: 0, pisca: .36, brava: .6, baixa: .35 }, sonolento: { abre: 0, pisca: .55, triste: .5, baixa: .2 }, bravo: { abre: 0, pisca: .15, brava: 1, baixa: .6 },
  concentrado: { abre: 0, pisca: .16, brava: .4, baixa: .25 }, envergonhado: { abre: 0, pisca: .22, triste: .8 }, confuso: { abre: 0, triste: .7, cima: .3, baixa: .6 }, dormindo: { abre: 0, pisca: 1 },
};
const base3 = (d, h) => { const x = d.clone().normalize(), y = h.clone().addScaledVector(x, -h.dot(x)).normalize(), z = x.clone().cross(y); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
const matRest = (de, n) => { const r = PESSOAS[de].rest[n]; return new THREE.Matrix4().compose(r.p, r.q, UM); };
const oficialDe = (k) => ({ ...PADRAO, ...OFICIAIS.find((o) => o.chave === k).avatar });

// ---------- vestir: devolve o esqueleto da pessoa com todas as peças escolhidas ----------
function vestir(a, chave, esq, osso, sombra) {
  const T = PESSOAS[chave], f = FICHA[chave], oficial = oficialDe(chave), lixo = [], rostos = [];
  const nat = (...ks) => ks.every((k) => a[k] === oficial[k]); // igual ao personagem oficial: usa o modelo como foi esculpido
  const tem = (n) => !!T.pecas[n], comSaia = a.baixo === 'saia' || COM_SAIA.includes(a.cima), comCano = ['botas', 'botasNoel'].includes(a.pes), comMeia = comSaia || a.baixo === 'listrada', corMeia = a.cima === 'mamaeNoel' || a.cima === 'festa' ? '#2a1d1a' : '#5a3a2c';
  const cintura = comSaia ? .765 : 0, CORTE = { Camisa: cintura, Malha: cintura, MalhaBarra: cintura, PeloNoel: cintura && .80, Carcela: cintura, BotaoExtra: cintura, Lapela: cintura, Calca: comCano ? .20 : 0 };
  // peça com pesos, ligada ao esqueleto desta pessoa (pode ter sido esculpida sobre outra)
  function peca(de, nome, material, filtro) {
    const l = PESSOAS[de].pecas[nome]; if (!l) return []; lixo.push(material); if (ACIMA[nome] || CORTE[nome]) acima(material, ACIMA[nome] || 0, CORTE[nome]);
    return l.map((src) => {
      const ic = src.skeleton.bones.findIndex((b) => b.name === 'cabeca'), paraRepouso = matRest(de, 'cabeca').multiply(src.skeleton.boneInverses[ic]); let geo = src.geometry;
      if (filtro) {
        geo = geo.clone(); const v = V(), p = geo.attributes.position, ix = geo.index.array, n = [], ok = new Uint8Array(p.count);
        for (let i = 0; i < p.count; i++) ok[i] = filtro(v.fromBufferAttribute(p, i).applyMatrix4(paraRepouso)) ? 1 : 0;
        for (let i = 0; i < ix.length; i += 3) if (ok[ix[i]] && ok[ix[i + 1]] && ok[ix[i + 2]]) n.push(ix[i], ix[i + 1], ix[i + 2]); geo.setIndex(n); lixo.push(geo);
      }
      const s = new THREE.SkinnedMesh(geo, material); s.name = nome; if (src.morphTargetDictionary) { s.morphTargetDictionary = src.morphTargetDictionary; s.morphTargetInfluences = src.morphTargetInfluences.map(() => 0); } s.frustumCulled = false; s.raycast = () => {};
      s.castShadow = sombra && !/Lente|Cilios|Costura|Emblema|Botao|Dente|Lingua/.test(nome); s.receiveShadow = sombra && !/Lente|Cilios|Dente|Lingua/.test(nome);
      esq.add(s); const sk = new THREE.Skeleton(src.skeleton.bones.map((b) => osso[b.name]), src.skeleton.boneInverses); s.bind(sk, src.bindMatrix); lixo.push(sk);
      const u = material.userData.u; if (u?.uR) { u.uR.value.copy(paraRepouso); u.uRi?.value.copy(paraRepouso).invert(); }
      if (s.morphTargetInfluences?.length) rostos.push(s); return s;
    });
  }
  // acessório rígido, modelado em repouso, preso a um osso
  function prender(nome, ossoNome, ajuste = [1, 1, 1], trocar, infla = 1) { // infla: afasta do centro da cabeça quando o cabelo é volumoso
    const m = ACESS[nome]; if (!m) return; const c = m.clone(true), g = new THREE.Group(), e = new THREE.Group(); e.scale.set(ajuste[0] * infla, ajuste[1] * infla, ajuste[2] * infla); e.position.set(0, 1.315 * (1 - infla), 0); e.add(c); g.add(e); g.matrixAutoUpdate = false; g.matrix.copy(matRest(chave, ossoNome).invert()); osso[ossoNome].add(g);
    c.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = sombra; o.raycast = () => {}; o.frustumCulled = false; const n = trocar?.(o.material); if (n) { o.material = n; lixo.push(n); } } });
  }
  const ajusteCab = (de) => f.larg / FICHA[de].larg;
  function alargar(l, k) { // ajusta a largura de uma peça emprestada à cabeça desta pessoa
    if (Math.abs(k - 1) < .005) return; const E = new THREE.Matrix4().makeScale(k, 1, 1);
    for (const s of l) s.skeleton.boneInverses = s.skeleton.boneInverses.map((b, i) => { const r = matRest(chave, s.skeleton.bones[i].name); return r.clone().invert().multiply(E).multiply(r).multiply(b); });
  }

  // --- pele, olhos e traços do rosto
  const mPele = matPele(f.pele, nat('pele') ? f.pele : a.pele, { ...a, corte: comMeia ? .5 : comCano ? .2 : 0 }), [pele] = peca(chave, 'Pele', mPele);
  const mOlho = new THREE.MeshPhysicalMaterial({ map: texOlho(nat('corOlhos') ? null : a.corOlhos), roughness: .30, clearcoat: .25, clearcoatRoughness: .12, envMapIntensity: .35 }); lixo.push(mOlho);
  esq.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) { o.material = mOlho; o.raycast = () => {}; } });
  peca(chave, 'Cilios', solido('#1d120d', .5)); peca(chave, 'CiliosBaixo', solido('#5a3322', .6)); peca(chave, 'Dente', verniz('#fffaf0', .22, .4)); peca(chave, 'Lingua', solido('#c9564d', .4));
  const corCab = nat('corCabelo') ? null : a.corCabelo;
  peca(nat('sobrancelha') ? chave : a.sobrancelha === 'grossa' ? 'diego' : f.masc ? 'camila' : chave, 'Sobrancelha', solido(corCab ? cor(corCab).multiplyScalar(.6) : { marcia: '#6b3219', werica: '#1d1310', diego: '#1f130d', joao: '#2a1710' }[chave] || '#3d2417', .7));
  const fixo = {}; if (!nat('rosto')) { const k = { oval: 'rostoOval', coracao: 'rostoCoracao', quadrado: 'rostoQuadrado' }[a.rosto]; if (k) fixo[k] = 1; }
  if (!nat('nariz')) fixo.nariz = { pequeno: 0, medio: .5, largo: 1 }[a.nariz] || 0;
  const traco = { bico: a.boca === 'biquinho' ? .9 : 0, abre: nat('boca') ? f.aberta || 0 : a.boca === 'sorrisao' ? 1 : 0, pisca: nat('olhos') ? 0 : { sonolento: .26, amendoado: .14, cilios: .05 }[a.olhos] || 0, ...(nat('sobrancelha') ? {} : { arqueada: { cima: .4 }, reta: { brava: .3 } }[a.sobrancelha]) };

  // --- cabelo e barba
  const chapeu = ['gorro', 'gorroDuende'].includes(a.cabeca), dono = nat('cabelo') ? (tem('Fios') ? chave : 0) : CABELO[a.cabelo] ?? 'camila', kL = f.larg / .94;
  if (dono === 1) prender('cabelo_' + a.cabelo, 'cabeca', [kL, 1, 1], (m) => (m.name === 'Fios' ? matFios(a.corCabelo, a.mechas, .06, false) : null));
  else if (dono) alargar(peca(dono, 'Fios', matFios(oficialDe(dono).corCabelo === a.corCabelo ? null : a.corCabelo, a.mechas, FICHA[dono].fios, chapeu, nat('cabelo') ? undefined : FORMA[a.cabelo])), ajusteCab(dono));
  const mBarba = () => solido(corCab ? cor(corCab).multiplyScalar(.7) : '#3a251a', .85); let barbaDe = null;
  if (nat('barba')) { if (tem('Barba')) barbaDe = chave; } else barbaDe = { barba: 'diego', cavanhaque: 'diego', bigode: 'joao' }[a.barba] || null;
  if (barbaDe) alargar(peca(barbaDe, 'Barba', mBarba(), a.barba === 'cavanhaque' ? (v) => Math.abs(v.x) < .052 : null), ajusteCab(barbaDe));

  // --- roupa de cima
  const uniforme = a.cima === 'uniforme', avental = !!a.avental, camisa = USA_CAMISA.includes(a.cima) || avental, saia = a.baixo === 'saia' || COM_SAIA.includes(a.cima), trico = TRICO.includes(a.cima), noel = a.cima === 'noel' || a.cima === 'mamaeNoel';
  const claro = (c) => cor(c).getHSL({}).l > .55, contraste = (c) => (claro(c) ? '#a33d3d' : '#f5ebdd'), segunda = (c) => (claro(c) ? '#34483c' : '#d8b46e');
  const motivo = a.cima === 'sueterFeio' ? 'pinheiros' : trico || ['camisa', 'vestido', 'pijama'].includes(a.cima) ? a.estampaCima : 'liso', cc = uniforme && a.corCima === '#F2E6D3' ? '#f8e9d2' : noel && a.corCima === '#A33D3D' ? '#a8272d' : a.corCima;
  const mTopo = () => (trico || (motivo && motivo !== 'liso') ? tecido('#ffffff', { mapa: estampa(motivo, cc, contraste(cc), segunda(cc), trico), forca: trico ? .9 : .4, rug: trico ? .98 : .85 })
    : tecido(cc, a.cima === 'festa' ? { rug: .34, metal: .3, forca: .2 } : noel || ['duende', 'renaFantasia', 'moletom'].includes(a.cima) ? { rug: .98, forca: .8 } : {}));
  if (camisa) {
    const g = f.gola && uniforme ? f.gola : cc; peca(chave, 'Camisa', mTopo()); peca(chave, 'Punho', tecido(g)); if (a.cima !== 'camiseta') peca(chave, 'Gola', tecido(g));
    if (['uniforme', 'camisa', 'polo'].includes(a.cima)) peca(chave, 'Botao', solido('#e9d6b8', .35)); if (uniforme) peca(chave, 'LacoPescoco', tecido('#7a3d22', { normal: 'sarja_normal' }));
  } else {
    peca(chave, 'Malha', mTopo());
    if (noel) peca(chave, 'PeloNoel', solido('#fbf7ef', 1)); else peca(chave, 'MalhaBarra', tecido(trico ? cor(cc).lerp(cor(contraste(cc)), a.cima === 'sueterFeio' ? .9 : .1) : cor(cc).multiplyScalar(a.cima === 'blazer' ? 1 : .86), { rug: .95 }));
    if (noel || a.cima === 'duende' || a.cima === 'vestido') { peca(chave, 'CintoNoel', verniz(a.cima === 'vestido' ? '#5a2e16' : '#17120f', .35)); peca(chave, 'FivelaNoel', solido('#d9a441', .25, 1)); }
    if (a.cima === 'moletom' || a.cima === 'renaFantasia') peca(chave, 'Capuz', tecido(cor(cc).multiplyScalar(.9), { rug: .98 })); if (a.cima === 'renaFantasia') peca(chave, 'Barriga', tecido('#f0dfc4', { rug: 1 })); if (a.cima === 'duende') peca(chave, 'GolaDuende', tecido('#a8272d'));
    if (a.cima === 'cardiga' || a.cima === 'pijama') { peca(chave, 'Carcela', tecido(cor(cc).multiplyScalar(.82))); peca(chave, 'BotaoExtra', solido('#f1e4cf', .4)); }
    if (a.cima === 'blazer') { peca(chave, 'Peitilho', tecido('#f5ebdd')); peca(chave, 'Lapela', tecido(cor(cc).multiplyScalar(1.12), { rug: .7 })); peca(chave, 'BotaoExtra', solido('#b98a4a', .3, .7)); }
  }
  // --- avental (quem não usa no dia a dia veste o da Camila) ou cinto
  if (avental) { const d = tem('Avental') ? chave : 'camila'; peca(d, 'Avental', tecido('#7d3f22', { normal: 'sarja_normal', forca: .9, rug: .7 })); peca(d, 'Costura', solido('#c97a3e', .7)); peca(d, 'Emblema', solido('#ffffff', .6, 0, { map: TEX.emblema, alphaTest: .5 })); peca(d, 'Ouro', solido('#d9a441', .25, 1)); }
  else if (camisa && tem('Cinto') && !saia && a.baixo !== 'listrada') { peca(chave, 'Cinto', verniz('#4a2413', .42, .3)); peca(chave, 'Ouro', solido('#d9a441', .25, 1)); }
  // --- parte de baixo
  const cb = a.corBaixo === '#6b3519' ? '#6e3a24' : a.corBaixo, cano = ['botas', 'botasNoel'].includes(a.pes), listrada = () => tecido('#ffffff', { mapa: estampa('meia', '#f5ebdd', '#a8272d'), forca: .2 });
  if (saia) {
    peca(chave, 'Saia', COM_SAIA.includes(a.cima) ? mTopo() : a.estampaBaixo === 'xadrez' ? tecido('#ffffff', { mapa: estampa('xadrez', cb, contraste(cb), segunda(cb)) }) : tecido(cb)); if (a.cima === 'mamaeNoel') peca(chave, 'PeloSaia', solido('#fbf7ef', 1));
    peca(chave, 'Meia', a.baixo === 'listrada' ? listrada() : tecido(corMeia, { rug: .7, forca: .15 }));
  } else if (a.baixo === 'listrada') peca(chave, 'Meia', listrada());
  else {
    const jeans = a.baixo === 'jeans', m = () => (a.cima === 'pijama' && !avental ? mTopo() : tecido(cb, { normal: 'sarja_normal', forca: jeans ? 1.3 : .7, rug: jeans ? .95 : .82 }));
    peca(chave, 'Calca', m()); if (!cano) peca(chave, 'Barra', jeans ? tecido(cor(cb).lerp(cor('#ffffff'), .10), { normal: 'sarja_normal' }) : m());
  }
  // --- calçados
  if (['salto', 'sapatilha'].includes(a.pes)) { peca(chave, 'Sapato', verniz(a.corPes === '#5a2e16' ? '#4a2417' : a.corPes, .28)); peca(chave, 'SolaSalto', solido('#1d120d', .6)); peca(chave, 'PelePe', comMeia ? solido(a.baixo === 'listrada' ? '#f5ebdd' : corMeia, .85) : solido(mPele.color, .5, 0, { vertexColors: true })); }
  else {
    const n = { botasNoel: '#17120f', pantufa: '#a8272d', duende: '#34513c' }[a.pes] || (a.corPes === '#6b3a1f' ? '#6e3a1e' : a.corPes), macio = a.pes === 'pantufa' || a.pes === 'duende', tenis = a.pes === 'tenis';
    peca(chave, 'Bota', macio ? solido(n, 1) : tenis ? solido(n, .7) : verniz(n, .42, .3)); peca(chave, 'Sola', solido(tenis ? '#f4efe6' : macio ? '#e9dcc6' : '#1d120d', .7));
    if (!macio && a.pes !== 'botasNoel') peca(chave, 'Cadarco', solido(tenis ? '#ffffff' : '#d2b48a', .8)); if (['social', 'botas'].includes(a.pes)) peca(chave, 'CosturaBota', solido('#c97a3e', .7));
    if (cano) { peca(chave, 'Cano', verniz(n, .42, .3)); if (a.pes === 'botasNoel') peca(chave, 'PeloBota', solido('#fbf7ef', 1)); }
  }
  // --- acessórios
  const aro = nat('oculos') ? (tem('Armacao') ? chave : null) : { grau: 'camila', redondo: 'samyra', sol: 'camila' }[a.oculos];
  if (aro) { alargar(peca(aro, 'Armacao', verniz('#241611', .18, .6)), ajusteCab(aro)); alargar(peca(aro, 'Lente', a.oculos === 'sol' ? Object.assign(verniz('#14100e', .06, 1), { side: THREE.DoubleSide }) : solido('#ffffff', .04, 0, { transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide })), ajusteCab(aro)); }
  const br = nat('brincos') ? (tem('Brinco') ? chave : null) : { bolinha: 'marcia', argola: 'samyra' }[a.brincos]; if (br) alargar(peca(br, 'Brinco', solido('#d9a441', .25, 1)), ajusteCab(br));
  if (tem('Pulseira')) peca(chave, 'Pulseira', solido('#d9a441', .25, 1)); if (a.relogio) { peca(chave, 'Relogio', solido('#1b1b1d', .4)); peca(chave, 'Visor', verniz('#39434d', .12, 1)); }
  if (a.cabeca !== 'nenhum') prender('cab_' + a.cabeca, 'cabeca', [kL, 1, 1], null, dono === 'samyra' && !chapeu ? 1.13 : 1); if (a.pescoco !== 'nenhum') prender('pesc_' + a.pescoco, 'peito', a.pescoco === 'cachecol' ? (f.masc ? [.92, 1, .95] : [.84, 1, .9]) : f.masc ? [1.1, 1, 1.06] : [1, 1, 1]);
  return { lixo, rostos, pele, fixo, traco, abertaBarba: barbaDe ? FICHA[barbaDe].aberta : 0 };
}

export function criarBoneco(dados = {}, { sombra = true } = {}) {
  const a = { ...PADRAO, ...dados }, chave = escolherBase(a), T = PESSOAS[chave], f = FICHA[chave], R = T.rest, of = oficialDe(chave);
  const raiz = new THREE.Group(), corpo = new THREE.Group(), esq = T.esq.clone(true), osso = {}; raiz.add(corpo); corpo.add(esq); esq.traverse((o) => { if (o.isBone) osso[o.name] = o; });
  const H = ESCALA * (a.altura === of.altura ? f.altura || 1 : { baixa: .94, media: 1, alta: 1.05 }[a.altura] || 1), larg = a.corpo === of.corpo ? 1 : { esguio: .94, medio: 1, amplo: 1.07 }[a.corpo] || 1;
  corpo.scale.setScalar(H); osso.quadril.scale.set(larg, 1, larg); osso.cabeca.scale.set(1 / larg, 1, 1 / larg);
  const { lixo, rostos, pele, fixo, traco, abertaBarba } = vestir(a, chave, esq, osso, sombra);
  const alvoClique = new THREE.Mesh(new THREE.CapsuleGeometry(.26, 1.05, 3, 8), new THREE.MeshBasicMaterial({ visible: false })); alvoClique.position.y = .8; raiz.add(alvoClique); lixo.push(alvoClique.geometry, alvoClique.material);

  // ---------- articulações ----------
  const J = {}; for (const n of Object.keys(osso)) J[n] = { o: osso[n], pi: (osso[n].parent?.isBone ? R[osso[n].parent.name].q.clone() : Q()).invert(), m: R[n].q, alvo: Q() };
  const BR = {}, abre = a.baixo === 'saia' || COM_SAIA.includes(a.cima) ? .52 : a.avental ? .28 : .2; // de saia, os braços ficam mais abertos
  for (const s of ['D', 'E']) {
    const S = R['braco' + s].p, C = R['antebraco' + s].p, W = R['mao' + s].p, du = C.clone().sub(S), df = W.clone().sub(C), sinal = s === 'E' ? 1 : -1, l1 = du.length(), l2 = df.length(); du.normalize(); df.normalize();
    BR[s] = { S, l1, l2, sinal, bu: base3(du, du.clone().cross(FRENTE)).invert(), bf: base3(df, df.clone().cross(FRENTE)).invert(), bm: base3(V(sinal * .10, -.98, .15), V(-sinal, 0, 0)).invert(), au: Q().setFromUnitVectors(du, V(0, -1, 0)), af: Q().setFromUnitVectors(df, V(0, -1, 0)), am: Q().setFromUnitVectors(V(sinal * .10, -.98, .15).normalize(), V(0, -1, 0)) };
  }
  const eu = new THREE.Euler(), giro = (n, x = 0, y = 0, z = 0) => J[n].alvo.setFromEuler(eu.set(x, y, z));
  function ik(b, alvo, polo) { // dois ossos: direções do braço e do antebraço
    const d = alvo.clone().sub(b.S), L = Math.min(Math.max(d.length(), .09), (b.l1 + b.l2) * .995), u = d.normalize(), x = (b.l1 * b.l1 - b.l2 * b.l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, b.l1 * b.l1 - x * x));
    const p = polo.clone().addScaledVector(u, -polo.dot(u)).normalize(), c = u.clone().multiplyScalar(x).addScaledVector(p, h); return [c.clone().normalize(), u.clone().multiplyScalar(L).sub(c).normalize()];
  }
  function braco(s, p) {
    const b = BR[s], mao = J['mao' + s].alvo.identity(); let wu, wf;
    if (p.m) {
      const [d1, d2] = ik(b, V(...p.m), V(...p.polo)), h = d1.clone().cross(d2); if (h.lengthSq() < 1e-5) h.copy(d1).cross(FRENTE); h.normalize(); wu = base3(d1, h).multiply(b.bu); wf = base3(d2, h).multiply(b.bf);
      if (p.d) mao.copy(wf).invert().multiply(base3(V(...p.d), V(...p.p)).multiply(b.bm));
    } else { const r = Q().setFromEuler(eu.set(p.a || 0, 0, b.sinal * Math.max(p.z ?? .2, abre))); wu = r.clone().multiply(b.au); const ant = r.multiply(Q().setFromEuler(eu.set(p.c || 0, 0, b.sinal * (p.cz || 0)))); wf = ant.clone().multiply(b.af); mao.copy(wf).invert().multiply(ant.multiply(b.am)); }
    J['braco' + s].alvo.copy(wu); J['antebraco' + s].alvo.copy(wu).invert().multiply(wf);
  }
  const aplicar = (p) => { braco('D', p.D); braco('E', p.E); };
  const mexe = (p, x = 0, y = 0, z = 0) => ({ ...p, m: [p.m[0] + x, p.m[1] + y, p.m[2] + z] }), entre = (p, q, k) => ({ ...(k > .5 ? q : p), m: p.m.map((v, i) => v + (q.m[i] - v) * k), polo: p.polo.map((v, i) => v + (q.polo[i] - v) * k), d: p.d.map((v, i) => v + (q.d[i] - v) * k), p: p.p.map((v, i) => v + (q.p[i] - v) * k) });

  // ---------- objeto nas mãos ----------
  let objeto = null; const suporte = new THREE.Group(); suporte.matrixAutoUpdate = false; suporte.matrix.copy(matRest(chave, 'peito').invert()); osso.peito.add(suporte);
  function segurar(tipo) {
    objeto?.removeFromParent(); objeto = null; api.objeto = tipo || 'nenhum'; if (!tipo || tipo === 'nenhum') return;
    const ob = criarObjeto(tipo); if (!sombra) ob.traverse((o) => { o.castShadow = false; });
    if (DUAS.includes(tipo)) { suporte.add(ob); ob.position.set(...SEGURA[tipo].o); ob.rotation.set(...SEGURA[tipo].r); objeto = ob; return; }
    const s = SEGURA1[tipo], d = V(...s.d).normalize(), p = V(...s.p), w = base3(d, p).multiply(BR.D.bm), mao = new THREE.Matrix4().compose(V(), w.multiply(R.maoD.q), UM), can = tipo === 'caneca'; p.addScaledVector(d, -p.dot(d)).normalize(); // posição em relação à mão
    const m = new THREE.Matrix4().compose(d.clone().multiplyScalar(can ? .088 : .135).addScaledVector(p, can ? .040 : .022), Q().setFromEuler(new THREE.Euler(can ? 0 : .35, can ? 2.5 : Math.PI, 0)), UM);
    objeto = new THREE.Group(); objeto.matrixAutoUpdate = false; objeto.matrix.copy(mao.invert().multiply(m)); objeto.add(ob); osso.maoD.add(objeto);
  }

  // ---------- balão de fala ----------
  let balao = null, tBalao = 0, falando = 0;
  const tirarBalao = () => { if (balao) { balao.removeFromParent(); balao.material.map.dispose(); balao.material.dispose(); balao = null; } };
  function falar(texto, seg = 3.5) {
    tirarBalao(); const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 160; x.font = '600 34px Wigrum, "Helvetica Neue", Arial, sans-serif'; const linhas = []; let linha = '';
    for (const p of String(texto).split(' ')) { const t = linha ? linha + ' ' + p : p; if (x.measureText(t).width > 440 && linha) { linhas.push(linha); linha = p; } else linha = t; } linhas.push(linha);
    x.fillStyle = '#fffcf8'; x.strokeStyle = '#643719'; x.lineWidth = 5; x.beginPath(); x.roundRect(8, 8, 496, 116, 40); x.fill(); x.stroke(); x.beginPath(); x.moveTo(230, 122); x.lineTo(256, 152); x.lineTo(282, 122); x.fill(); x.stroke(); x.fillRect(232, 116, 48, 9);
    x.fillStyle = '#643719'; x.textAlign = 'center'; x.textBaseline = 'middle'; linhas.slice(0, 2).forEach((l, i) => x.fillText(l, 256, 66 + (i - (Math.min(2, linhas.length) - 1) / 2) * 38));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; balao = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false })); balao.raycast = () => {}; balao.renderOrder = 10; balao.scale.set(.74, .231, 1); balao.position.y = api.topo() + .24; raiz.add(balao); tBalao = seg; falando = Math.min(seg, 1.6);
  }

  // ---------- animação ----------
  const fase = Math.random() * 10, rs = { abre: traco.abre, pisca: 0, cima: 0, brava: 0, triste: 0, baixa: 0, bico: 0 }, qT = Q(); let acao = null, tAcao = 0, pisca = 2 + Math.random() * 3, olhar = 0, exprTemp = null, tExpr = 0, primeiro = true, dy = 0, forca = {};
  function atualizar(t, dt, { reduzido = false } = {}) {
    const tt = t + fase, sn = Math.sin, duas = objeto && DUAS.includes(api.objeto), uma = objeto && !duas, pose = POSES[api.pose] || POSES.parado, L = api.loop;
    const base = duas ? SEGURA[api.objeto] : uma ? { D: SEGURA1[api.objeto], E: ['parado', 'acenando'].includes(api.pose) ? POSES.parado.E : pose.E } : pose; aplicar(base);
    let y = 0, gz = 0, tx = 0, tz = 0, cx = 0, cy = 0, cz = base.cab || 0, veloz = 11, avanca = 0; for (const s of 'DE') for (const n of ['coxa', 'perna', 'pe']) J[n + s].alvo.identity();
    if (!reduzido) { cy = sn(tt * .45) * .10 + olhar; cx = sn(tt * .6) * .03; gz = sn(tt * .23) * .014; tx = sn(tt * 1.7) * .008; }
    if (api.sentado) { for (const s of 'DE') { giro('coxa' + s, -1.42); giro('perna' + s, 1.36); } y = (api.alturaAssento || .47) + .062 - .56 * H; }
    if (api.andando) {
      const w = sn(tt * 9); y = Math.abs(Math.cos(tt * 9)) * .018; veloz = 22; gz = w * .02;
      for (const [s, k] of [['D', 1], ['E', -1]]) { giro('coxa' + s, w * k * .5); giro('perna' + s, Math.max(0, w * k) * .35 + Math.max(0, Math.cos(tt * 9) * k) * .55); if (!duas && !(uma && s === 'D')) braco(s, { a: -w * k * .45, z: .16, c: -.35 }); }
    }
    if (L === 'danca') { const s = sn(t * 5.2); gz = s * .10; y += Math.abs(s) * .03; cz = -s * .12; tz = -s * .05; braco('D', { z: 1.25 + s * .5, cz: 1.15 }); braco('E', { z: 1.25 - s * .5, cz: 1.15 }); for (const [k, v] of [['D', s], ['E', -s]]) { giro('coxa' + k, -Math.max(0, v) * .25, 0, -gz); giro('perna' + k, Math.max(0, v) * .5); } veloz = 16; }
    else if (L === 'digitar') { const p = par(.088, .805, .262, [-.12, -.22, 1], [-.1, -1, 0]); braco('D', mexe(p.D, sn(tt * 5) * .010, sn(tt * 15) * .005)); braco('E', mexe(p.E, sn(tt * 4.3) * .010, Math.cos(tt * 13) * .005)); cx = .15; cy *= .5; tx = .05; }
    else if (L === 'ler') { aplicar(SEGURA.curriculos); cx = .20 + sn(tt * .9) * .03; cy = sn(tt * .5) * .09; }
    else if (L === 'dobrar') { const k = sn(tt * 2.4); aplicar(par(.115 - k * .035, .850, .225 + k * .02, [-.4, -.35, .8], [-.4, -.9, 0])); cx = .24; }
    else if (L === 'organizar') { const k = sn(tt * 1.6), p = par(.11, .835, .235, [-.2, -.2, 1], [-.5, -.8, 0]); braco('D', mexe(p.D, k * .05, Math.max(0, sn(tt * 3.2)) * .03, .02)); braco('E', p.E); cy = k * .22; cx = .18; }
    else if (L === 'prancheta') { braco('E', SEGURA.prancheta.E); braco('D', mexe(SEGURA.prancheta.D, sn(tt * 7) * .012, sn(tt * 3) * .010)); cx = .17; cy = sn(tt * .7) * .2; }
    else if (L === 'conversar') {
      if (!duas) braco('D', { m: [-.15 + sn(tt * 1.8) * .03, .905 + sn(tt * 2.3) * .035, .235], polo: [-1, -.9, -.2], d: [.1, .45, .85], p: [.6, .7, 0] }); if (!objeto) braco('E', { m: [.15, .87 + sn(tt * 1.9 + 1) * .03, .215], polo: [1, -.9, -.2], d: [-.1, .4, .85], p: [-.6, .7, 0] });
      cz = sn(tt * 1.3) * .07; if (sn(tt * .8) > 0) falando = Math.max(falando, .1);
    } else if (L === 'cochichar') { const k = api.ladoCochicho || 1; braco(k > 0 ? 'E' : 'D', { m: [k * .09, 1.045, .205], polo: [k, -.8, 0], d: [-k * .1, .95, .15], p: [-k, 0, -.3] }); tz = -k * .12; cz = -k * .10; }
    else if (L === 'dormir') { tx = .42 + sn(tt * 1.1) * .012; braco('D', { m: [-.045, .86, .25], polo: [-1, -.2, .2], d: [1, 0, .1], p: [0, -1, 0] }); braco('E', { m: [.045, .885, .275], polo: [1, -.2, .2], d: [-1, 0, .1], p: [0, -1, 0] }); cx = .22; cy = 0; cz = .30; }
    else if (L === 'selfie') { braco('D', { m: [-.20, 1.10, .27], polo: [-1, -1, 0], d: [.05, .9, .35], p: [.1, .2, -1] }); cz = .10; cx = -.05; }
    else if (L === 'abraco') { aplicar(par(.07, .925, .290, [-.85, 0, .4], [0, 0, -1], [1, -.2, .2])); tx = .05; }
    const ex = L === 'dormir' ? 'dormindo' : exprTemp || api.expressao; if (exprTemp && (tExpr -= dt) <= 0) exprTemp = null;
    forca = {};
    if (acao) {
      tAcao += dt; const u = Math.min(1, tAcao / DUR[acao]), e = sn(Math.min(1, Math.min(u, 1 - u) * 5) * Math.PI / 2), s = tAcao;
      if (acao === 'acenar') { braco('D', { z: .2 + 1.85 * e, cz: (.55 + sn(s * 11) * .40) * e, c: -.2 * (1 - e) }); cz = .07 * e; tz = .03 * e; veloz = 16; }
      if (acao === 'comemorar') { const b = { z: .2 + 1.95 * e, cz: (.25 + sn(s * 9) * .18) * e }, k = (1 - Math.abs(sn(s * 6.5))) * .28 * e; braco('D', b); braco('E', b); y += Math.abs(sn(s * 6.5)) * .09 * e; for (const q of 'DE') if (!api.sentado) { giro('coxa' + q, -k); giro('perna' + q, k * 2); } veloz = 18; }
      if (acao === 'espreguicar') { const b = { z: .2 + 2.15 * e, a: .2 * e, cz: .1 }; braco('D', b); braco('E', b); cx = -.20 * e; tx = -.07 * e; }
      if (acao === 'cafe' && !duas) { braco('D', entre(SEGURA1.caneca, api.objeto === 'caneca' ? { m: [-.092, 1.065, .150], polo: [-1, -.7, .1], d: [.55, .30, .80], p: [.85, .05, -.5] } : NA_BOCA, e)); cx = -.07 * e; }
      if (acao === 'rir') { tx = -.05 * e + sn(s * 20) * .018 * e; y += Math.abs(sn(s * 13)) * .012 * e; if (!objeto) aplicar(par(.055, .835, .178, [-.9, -.05, .2], [0, 0, -1], [1, -.5, 0])); cx = -.13 * e; }
      if (acao === 'beijo') { const k = Math.min(1, Math.max(0, (u - .45) * 4)); braco('D', k === 0 ? NA_BOCA : { m: [-.06 - .09 * k, 1.065 - .05 * k, .22 + .09 * k], polo: [-.8, -1, .1], d: [0, .5 + .4 * (1 - k), .8 * k], p: [.2, .7 * k + .1, -(1 - k) - .01] }); forca.bico = u < .55 ? 1 : 0; }
      if (acao === 'bocejar') { if (!duas) braco('D', NA_BOCA); cx = -.14 * e; forca.abre = e; }
      if (acao === 'olharRoupa') { cx = .30 * e; cy = sn(s * 3) * .22 * e; if (!objeto) { const b = { z: .2 + .28 * e, c: -.2 }; braco('D', b); braco('E', b); } tx = .05 * e; }
      if (acao === 'surpresa') { if (!objeto) aplicar(par(.135, 1.005, .200, [-.1, .95, .15], [-.5, 0, -.8])); y += .03 * e; tx = -.06 * e; }
      if (acao === 'entregar') { avanca = .085 * e; const p = duas ? SEGURA[api.objeto] : SEGURA.presente; if (!uma) aplicar({ D: mexe(p.D, 0, .02 * e, avanca), E: mexe(p.E, 0, .02 * e, avanca) }); tx = .05 * e; }
      if (acao === 'cumprimentar') { if (!objeto) braco('D', { m: [-.07, .875 + sn(s * 12) * .015 * e, .20 + .12 * e], polo: [-.8, -1, -.2], d: [.1, .05, 1], p: [1, 0, 0] }); tx = .09 * e; }
      if (acao === 'girar') raiz.rotation.y = (api.rotBase || 0) + u * u * (3 - 2 * u) * Math.PI * 2;
      if (u >= 1) { if (acao === 'girar') raiz.rotation.y = api.rotBase || 0; acao = null; }
    }
    if (duas) { const o = SEGURA[api.objeto].o; objeto.position.set(o[0], o[1] + avanca * .25, o[2] + avanca); objeto.visible = !['digitar', 'dormir', 'danca', 'organizar', 'dobrar', 'abraco'].includes(L) && !['comemorar', 'acenar', 'espreguicar', 'beijo'].includes(acao); }
    giro('quadril', 0, 0, gz); giro('coluna', tx * .6, 0, tz * .6 - gz * .6); giro('peito', tx * .4, 0, tz * .4 - gz * .4); giro('pescoco', cx * .3, cy * .3, cz * .3); giro('cabeca', cx * .7, cy * .7, cz * .7);
    const k = primeiro || dt === 0 || reduzido ? 1 : 1 - Math.exp(-veloz * dt); primeiro = false;
    for (const n in J) { const j = J[n]; qT.copy(j.pi).multiply(j.alvo).multiply(j.m); if (k === 1) j.o.quaternion.copy(qT); else j.o.quaternion.slerp(qT, k); }
    dy += (y - dy) * k; corpo.position.y = dy;
    // rosto
    pisca -= dt; if (pisca < -.16) pisca = 2.2 + Math.random() * 3.5; const pk = pisca < 0 && L !== 'dormir' ? sn(Math.min(1, -pisca / .16) * Math.PI) : 0; if (falando > 0) falando -= dt;
    const E = ROSTO[ex] || ROSTO.feliz, kr = dt === 0 ? 1 : 1 - Math.exp(-12 * dt); let ab = E.abre ?? traco.abre; if (forca.abre) ab = Math.max(ab, forca.abre); if (falando > 0) ab = .25 + .55 * Math.abs(sn(tt * 11)); if (forca.bico) ab = 0;
    const al = { abre: ab, pisca: (E.pisca || 0) + (ex === 'dormindo' ? 0 : traco.pisca), cima: (E.cima || 0) + (traco.cima || 0), brava: (E.brava || 0) + (traco.brava || 0), triste: E.triste || 0, baixa: E.baixa || 0, bico: forca.bico || E.bico || traco.bico }; for (const n in al) rs[n] += (al[n] - rs[n]) * kr;
    for (const m of rostos) {
      const d = m.morphTargetDictionary, w = m.morphTargetInfluences, por = (n, v) => { if (n in d) w[d[n]] = v; }, jaAberta = m.name === 'Barba' ? abertaBarba : f.aberta;
      por('piscar', Math.min(1, Math.max(rs.pisca, pk))); por('boca', jaAberta ? 1 - rs.abre : rs.abre); por('cima', rs.cima); por('brava', rs.brava); por('triste', rs.triste); por('bocaTriste', rs.baixa); por('bico', rs.bico); if (m === pele) for (const n in fixo) por(n, fixo[n]);
    }
    if (balao) { balao.position.y = api.topo() + .24; if ((tBalao -= dt) <= 0) tirarBalao(); }
    alvoClique.position.y = api.sentado ? 1.0 : .8;
  }
  const altura = 1.515 * H;
  const api = {
    grupo: raiz, dados: a, atualizar, andando: false, sentado: false, alturaAssento: 0, loop: null, pose: a.pose, expressao: a.expressao, objeto: 'nenhum', altura, maoDireita: osso.maoD, chave,
    topo: () => altura + (api.sentado ? (api.alturaAssento || .47) + .062 - .56 * H : 0),
    tocar(n) { if (!DUR[n]) return; if (n === 'girar' && acao !== 'girar') api.rotBase = raiz.rotation.y; acao = n; tAcao = 0; if (EXPR_DA_ACAO[n]) api.expressar(EXPR_DA_ACAO[n], DUR[n]); },
    expressar(e, seg = 2.5) { exprTemp = e; tExpr = seg; }, falar, segurar, olharPara(v) { olhar = v; }, get ocupado() { return !!acao; },
    descartar() { tirarBalao(); for (const d of lixo) d.dispose?.(); },
  };
  segurar(a.objeto); atualizar(0, 0, { reduzido: true }); primeiro = true; return api;
}
