// Peças soltas da sala de reunião: carrega os modelos, coloca cada uma no lugar e cuida das sombras de contato.
// Um item = { id, p: peça, x, y, g: giro em graus, em: id de quem está embaixo, lado: parede, z: altura na parede, cor, s: tamanho (1 = real), e: quanto esticou em [largura, fundo, altura], on: girando, off: lâmpada apagada, r: rabiscos }.
// x/y são metros na planta (ou na superfície de quem está embaixo). Na parede, x corre ao longo dela.
import * as THREE from 'three';
import { modelo, imagem, mapaDeLuz, assado } from '../v7/sala.js';
import { PASTA, REV } from '../v7/config.js';
import { PECAS, ARRUMACOES, PAREDES, TETO, CLIMAS, PORTA, LADOS, todasIguais, pacoteDe } from './catalogo.js';
import { PAPEIS, TINTAS, carregarMarca, papelDeParede } from './papel.js';
import { TETOS, DESCE, BORDA, criarForro } from './forro.js';
import { conferirTracos, criarFolha } from './rabisco.js';

const graus = Math.PI / 180, CHAVE = 'sala-reuniao-v1', limitar = THREE.MathUtils.clamp;
export const GIRO_PAREDE = { f: 0, e: 90, d: -90, i: 180 };
export const TAMANHO = [.5, 2]; // quanto uma peça pode diminuir e aumentar por igual
export const ESTICA = [.25, 4]; // e quanto pode encolher e esticar em cada direção
const NORMAL = [1, 1, 1];
const EIXO = { ventilador: { y: 1.36, z: .03, inc: 14, eixo: 'z', v: -17 }, vent_teto: { y: -.275, z: 0, inc: 0, eixo: 'y', v: 9 } }; // partes que giram
const CLIMA = { dia: { amb: [1, 1, 1], painel: 1, lamp: .30 }, tarde: { amb: [.60, .47, .37], painel: .25, lamp: .8 }, noite: { amb: [.12, .13, .19], painel: 0, lamp: 1 } };

// ---------- geometria no plano ----------
const girar = (x, y, g) => { const c = Math.cos(g * graus), s = Math.sin(g * graus); return [c * x - s * y, s * x + c * y]; };
export function dentro(pol, x, y) { let r = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const [a, b] = pol[i], [c, d] = pol[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; }
export function maisPerto(pol, x, y) { // ponto do contorno mais próximo
  let m = null, dm = Infinity; for (let i = 0; i < pol.length; i++) { const [a, b] = pol[i], [c, d] = pol[(i + 1) % pol.length], k = limitar(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2), 0, 1), q = [a + (c - a) * k, b + (d - b) * k], e = Math.hypot(q[0] - x, q[1] - y); if (e < dm) { dm = e; m = q; } } return m;
}
function recortar(pol, [x0, y0, x1, y1]) { // contorno (pode ter reentrâncias) cortado por um retângulo
  for (const [eixo, v, maior] of [[0, x0, true], [0, x1, false], [1, y0, true], [1, y1, false]]) {
    const r = []; for (let i = 0; i < pol.length; i++) { const a = pol[i], b = pol[(i + 1) % pol.length], da = maior ? a[eixo] - v : v - a[eixo], db = maior ? b[eixo] - v : v - b[eixo]; if (da >= 0) r.push(a); if ((da >= 0) !== (db >= 0)) { const k = da / (da - db); r.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } }
    pol = r; if (pol.length < 3) return [];
  }
  return pol;
}

// ---------- estado ----------
export function daArrumacao(nome) {
  const A = ARRUMACOES[nome]; return { v: 2, paredes: todasIguais({ cor: A.parede }), teto: { cor: TETO }, clima: 'dia', porta: false, itens: A.itens.map(([p, x, y, g, em, lado], i) => ({ id: i + 1, p, x, y, g, ...(em != null && { em: em + 1 }), ...(lado && { lado, z: PECAS[p].z }), ...(PECAS[p].liga && { on: true }) })) };
}
/** Confere um estado vindo de fora (navegador, sala salva): só aceita o que faz sentido. */
export function validar(e, W, D) {
  try {
    if (!e || !Array.isArray(e.itens)) return null; const num = (v, p = 0) => (Number.isFinite(v) ? v : p), ids = new Set(), itens = [];
    for (const i of e.itens.slice(0, 150)) { if (!Object.hasOwn(PECAS, i.p) || !Number.isInteger(i.id) || ids.has(i.id)) continue; ids.add(i.id); itens.push({ id: i.id, p: i.p, x: num(i.x), y: num(i.y), g: num(i.g), ...(i.em && { em: i.em }), ...(GIRO_PAREDE[i.lado] !== undefined && { lado: i.lado, z: num(i.z, 1) }), ...(/^#[0-9a-f]{6}$/.test(i.cor) && { cor: i.cor }), ...(i.on && { on: true }), ...(i.off && { off: true }), ...(Number.isFinite(i.s) && i.s !== 1 && { s: limitar(i.s, ...TAMANHO) }), ...(Array.isArray(i.e) && i.e.length === 3 && i.e.every(Number.isFinite) && i.e.some((k) => k !== 1) && { e: i.e.map((k) => limitar(k, ESTICA[0] / TAMANHO[1], ESTICA[1] / TAMANHO[0])) }), ...(PECAS[i.p].risca && i.r?.length && { r: conferirTracos(i.r) }) }); }
    const soltos = new Set(itens.filter((i) => !i.em).map((i) => i.id)); for (let n = 0, ant = -1; n < 9 && soltos.size !== ant; n++) { ant = soltos.size; for (const i of itens) if (soltos.has(i.em)) soltos.add(i.id); } // sem ninguém pendurado em quem não existe
    if (e.v !== 2) for (const i of itens) if (!i.em) { const L = 'ed'.includes(i.lado || '-') ? D / 2.9 : W / 2.8; i.x *= L; i.y *= D / 2.9; } // a sala encolheu: aproxima a arrumação antiga
    const hex = (c) => /^#[0-9a-f]{6}$/.test(c), parede = (p) => ({ cor: hex(p?.cor) ? p.cor : hex(e.parede) ? e.parede : PAREDES[0], ...(p?.papel && PAPEIS.some(([k]) => k === p.papel) && { papel: p.papel }), ...((hex(p?.tinta) || TINTAS.some(([k]) => k === p?.tinta)) && { tinta: p.tinta }), ...(p?.r?.length && { r: conferirTracos(p.r) }) }); // e.parede: de quando havia uma cor só
    const T = e.teto, novo = !T?.papel || TETOS.some(([k]) => k === T.papel), teto = { cor: novo && hex(T?.cor) ? T.cor : TETO, ...(novo && T?.papel && { papel: T.papel, ...(T.off && { off: true }) }) }; // estampas que o teto já teve voltam a ser gesso
    return { v: 2, paredes: Object.fromEntries(LADOS.map(([l]) => [l, parede(e.paredes?.[l])])), teto, clima: CLIMAS.some(([k]) => k === e.clima) ? e.clima : 'dia', porta: !!e.porta, itens: itens.filter((i) => soltos.has(i.id) && (PECAS[i.p].onde !== 'parede' || i.lado)) };
  } catch { return null; }
}
function guardado(W, D) { try { return validar(JSON.parse(localStorage.getItem(CHAVE)), W, D); } catch { return null; } }

/** Monta a mobília dentro da sala s (já com luz e reflexo). */
export async function carregarMobilia(palco, s, caixa, [, , W, D], aoAndar = () => {}) {
  const pacotes = {}, lixo = [], mats = new Map(), inst = new Map(), grupo = new THREE.Group(), chao = [[0, 0], [W, 0], [W, D], [0, D]], ALT = 2.62; grupo.name = 'mobilia'; s.grupo.add(grupo);
  for (const m of s.materiais) if (m.lightMap) m.lightMapIntensity *= .76; // sala pequena de paredes brancas: segura o estouro de luz
  let estado = guardado(W, D) || daArrumacao('hoje');
  // --- claridade da sala e lâmpadas acesas, que valem para todos os materiais ---
  const luzes = { amb: { value: new THREE.Vector3(1, 1, 1) }, n: { value: 0 }, p: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) }, c: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) } };
  for (const m of s.materiais) assado(m, caixa, s.inversa, luzes);

  // --- arquivos ---
  const pegar = (nome) => (pacotes[nome] ??= (async () => {
    const [m, luz, sombra, meta] = await Promise.all([modelo(`pecas-${nome}-v7.glb`), imagem(`luz-pecas-${nome}-v7.jpg`), imagem(`sombras-${nome}-v7.jpg`), fetch(`${PASTA}pecas-${nome}.json${REV}`).then((r) => r.json())]);
    mapaDeLuz(luz); sombra.colorSpace = THREE.NoColorSpace; sombra.generateMipmaps = true; lixo.push(luz, sombra); m.scene.updateMatrixWorld(true);
    const decal = new THREE.ShaderMaterial({ uniforms: { t: { value: sombra } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);}', transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, premultipliedAlpha: true });
    m.scene.traverse((o) => { if (o.isMesh) lixo.push(o.geometry); }); lixo.push(decal); return { cena: m.scene, luz, decal, ...meta };
  })().catch((e) => { delete pacotes[nome]; throw e; }));
  const prontos = {}; const ter = async (nome) => (prontos[nome] = await pegar(nome));
  const precisa = (e) => [...new Set(e.itens.map((i) => pacoteDe(i.p)))];

  // --- materiais: um por combinação de material e cor ---
  function material(m, luz, cor, apagada) {
    const k = m.uuid + (cor || '') + (apagada ? '|' : ''); if (mats.has(k)) return mats.get(k); const n = m.clone(); n.lightMap = luz; n.lightMapIntensity = 1.84 * Math.PI; n.envMap = s.ambiente; n.envMapIntensity = .75; if (cor) n.color.set(cor);
    for (const t of [n.map, n.emissiveMap]) if (t && !lixo.includes(t)) { t.anisotropy = palco.fraco ? 4 : 8; lixo.push(t); }
    if (n.transparent) n.depthWrite = false; n.userData.brilho = 0; if (apagada) n.emissiveIntensity = 0; assado(n, caixa, s.inversa, luzes); mats.set(k, n); lixo.push(n); return n;
  }
  function vestir(i) { const c = PECAS[i.dado.p].cor, pac = prontos[pacoteDe(i.dado.p)]; i.corpo.traverse((o) => { if (o.isMesh && !o.userData.vazio) { o.userData.base ??= o.material; const b = o.userData.base; o.material = material(b, pac.luz, c && i.dado.cor && b.name === c[0] ? i.dado.cor : null, i.dado.off && b.emissive.getHex() > 0); } }); }

  // --- peças na sala ---
  function criar(d) {
    const pac = prontos[pacoteDe(d.p)], raiz = new THREE.Group(), corpo = new THREE.Group(), i = { dado: d, raiz, corpo, sombra: null, base: pac.pecas[d.p], meta: pac.pecas[d.p], s: 1, pas: null }; raiz.userData.item = d.id; raiz.add(corpo);
    const orig = pac.cena.getObjectByName(d.p), c = orig.clone(true); orig.matrixWorld.decompose(c.position, c.quaternion, c.scale); corpo.add(c);
    const pas = pac.cena.getObjectByName(d.p + '__pas');
    if (pas) { const eixo = new THREE.Group(), gira = new THREE.Group(), h = pas.clone(true); const E = EIXO[d.p]; eixo.position.set(0, E.y, E.z); eixo.rotation.x = E.inc * graus; eixo.updateMatrix(); new THREE.Matrix4().copy(eixo.matrix).invert().multiply(pas.matrixWorld).decompose(h.position, h.quaternion, h.scale); gira.add(h); eixo.add(gira); corpo.add(eixo); i.pas = gira; i.vel = d.on ? 1 : 0; }
    inst.set(d.id, i); vestir(i);
    if (PECAS[d.p].risca) { const [w, h, z, f, inc = 0, sz = 0, sy = 0] = PECAS[d.p].risca, g = new THREE.Group(); i.folha = criarFolha(w, h, palco.fraco); i.folha.malha.position.set(0, z + h / 2, f); g.position.set(0, sz, -sy); g.rotation.x = inc * graus; g.add(i.folha.malha); corpo.add(g); }
    return i;
  }
  const escalaDe = (d) => (PECAS[d.p].onde === 'cadeira' && d.em ? escalaDe(estado.itens.find((o) => o.id === d.em) || { p: d.p }) : (d.e || NORMAL).map((k) => k * (d.s || 1))); // [largura, fundo, altura]
  const aumentada = (b, k, parede) => (k.every((n) => n === 1) ? b : { ...b, caixa: b.caixa.map((v) => v.map((n, j) => n * k[j])), ...(b.sombra && { sombra: b.sombra.map((n, j) => n * (j % 2 ? k[parede ? 2 : 1] : k[0])) }) });
  /** Superfície de cima, já no tamanho da peça: [altura, contorno]. */
  const topoDe = (i) => { const T = PECAS[i.dado.p].topo, k = escalaDe(i.dado); return T && (k.every((n) => n === 1) ? T : [T[0] * k[2], T[1].map(([x, y]) => [x * k[0], y * k[1]])]); };
  const temSanca = () => estado.teto.papel === 'sanca', sobSanca = (d) => temSanca() && (d.x < BORDA || d.x > W - BORDA || d.y < BORDA || d.y > D - BORDA);
  function encaixar(i) { // posição da peça a partir do dado
    const d = i.dado, P = PECAS[d.p], mae = d.em ? inst.get(d.em) : null, k = escalaDe(d), chave = k.join(); if (i.chave !== chave) { i.chave = chave; i.s = Math.cbrt(k[0] * k[1] * k[2]); i.corpo.scale.set(k[0], k[2], k[1]); i.meta = aumentada(i.base, k, P.onde === 'parede'); }
    if (d.lado) { const a = d.x; i.raiz.position.set(...{ f: [a, d.z, -D + .001], i: [a, d.z, -.001], e: [.001, d.z, -a], d: [W - .001, d.z, -a] }[d.lado]); i.raiz.rotation.y = GIRO_PAREDE[d.lado] * graus; }
    else { i.raiz.position.set(d.x, P.onde === 'teto' ? ALT - (sobSanca(d) ? DESCE : 0) : mae && P.onde !== 'cadeira' ? topoDe(mae)[0] : 0, -d.y); i.raiz.rotation.y = d.g * graus; }
    const pai = mae ? mae.raiz : grupo; if (i.raiz.parent !== pai) pai.add(i.raiz);
  }
  const temTapete = () => estado.itens.some((d) => d.p === 'tapete');
  function sombrear(i) { // sombra só onde existe superfície embaixo
    i.sombra?.geometry.dispose(); i.sombra?.removeFromParent(); i.sombra = null; const d = i.dado, P = PECAS[d.p], mae = d.em ? inst.get(d.em) : null; if (P.onde === 'cadeira' || !i.meta.sombra || i.meta.caixa[1][2] - i.meta.caixa[0][2] < .007) return; const pac = prontos[pacoteDe(d.p)], r = i.meta.sombra, [cx, cy] = i.meta.celula, [nc, nl] = pac.grade;
    let pol; if (d.lado) { const L = 'fi'.includes(d.lado) ? W : D, sinal = { f: 1, i: -1, e: 1, d: -1 }[d.lado]; pol = [[0, 0], [L, 0], [L, ALT], [0, ALT]].map(([a, z]) => [(a - d.x) * sinal, z - d.z]); } else pol = (mae ? topoDe(mae)[1] : chao).map(([x, y]) => girar(x - d.x, y - d.y, -d.g));
    pol = recortar(pol, r); if (pol.length < 3) return; const v = [], uv = [];
    for (const [a, b] of pol) { if (d.lado) v.push(a, b, .0015); else v.push(a, mae ? .0012 : P.rente ? .0022 : temTapete() ? .0128 : .0030, -b); uv.push((cx + limitar((a - r[0]) / (r[2] - r[0]), .01, .99)) / nc, 1 - (cy + 1 - limitar((b - r[1]) / (r[3] - r[1]), .01, .99)) / nl); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(THREE.ShapeUtils.triangulateShape(pol.map(([a, b]) => new THREE.Vector2(a, b)), []).flat());
    i.sombra = new THREE.Mesh(g, pac.decal); i.sombra.material.side = THREE.DoubleSide; i.sombra.renderOrder = mae ? 2 : 1; i.sombra.raycast = () => {}; i.raiz.add(i.sombra);
  }
  function tirar(i) { i.sombra?.geometry.dispose(); i.folha?.descartar(); i.raiz.removeFromParent(); inst.delete(i.dado.id); }
  // --- paredes: cada uma com a sua tinta ou papel ---
  const paredes = {}, compr = (l) => ('fi'.includes(l) ? W : D); s.grupo.updateMatrixWorld(true); const paraSala = s.grupo.matrixWorld.clone().invert(); let forro = null;
  s.grupo.traverse((o) => {
    if (!o.isMesh || !/^(Parede|Teto)R$/.test(o.material.name)) return; let l = null; for (let q = o; q && !l; q = q.parent) l = /^casca_([fedi]|teto)$/.exec(q.name)?.[1]; if (!l || (l === 'teto') !== (o.material.name === 'TetoR')) return;
    if (!paredes[l]) { const n = o.material.clone(); assado(n, caixa, s.inversa, luzes); lixo.push(n); paredes[l] = { m: n, chave: '' }; } o.material = paredes[l].m;
    const M = paraSala.clone().multiply(o.matrixWorld), P = o.geometry.attributes.position, uv = new Float32Array(P.count * 2), v = new THREE.Vector3(); // coordenadas em metros, da esquerda para a direita de quem olha a parede
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); uv[2 * i] = { f: v.x, i: W - v.x, e: -v.z, d: D + v.z, teto: v.x }[l]; uv[2 * i + 1] = l === 'teto' ? D + v.z : v.y; } o.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (l === 'teto' && /^casca_teto/.test(o.name + o.parent.name)) forro = { malha: o, M };
  });
  if (forro) { forro = criarForro({ ...forro, sala: s.grupo, parede: paredes.teto, W, D, ALT, fraco: palco.fraco, novo: (m) => { const n = m.clone(); assado(n, caixa, s.inversa, luzes); lixo.push(n); return n; } }); s.grupo.updateMatrixWorld(true); let c = s.grupo.getObjectByName('casca_teto'); c?.attach(forro.grupo); }
  // folha de rabiscar de cada parede, rente a ela; a porta não recebe tinta
  for (const [l] of LADOS) { const L = compr(l), f = criarFolha(L, ALT, palco.fraco, l === PORTA.lado ? [L - PORTA.x - .475, 0, L - PORTA.x + .475, 2.165] : null), m = f.malha, e = .002; m.position.set(...{ f: [W / 2, ALT / 2, -D + e], i: [W / 2, ALT / 2, -e], e: [e, ALT / 2, -D / 2], d: [W - e, ALT / 2, -D / 2] }[l]); m.rotation.y = GIRO_PAREDE[l] * graus; s.grupo.add(m); if (paredes[l]) paredes[l].folha = f; }
  function pintarParede() {
    forro?.pintar(estado.teto);
    for (const [l, w] of Object.entries(paredes)) {
      if (l === 'teto') continue; const { r, ...p } = estado.paredes[l], chave = JSON.stringify(p); w.folha?.desenhar(r); if (w.chave === chave) continue; w.chave = chave;
      const vestir = (t) => { const tinha = !!w.m.map; w.m.map?.dispose(); w.m.map = t; w.m.color.set(t ? '#ffffff' : p.cor); if (tinha !== !!t) w.m.needsUpdate = true; }; if (!p.papel) { vestir(null); continue; }
      carregarMarca().then(() => { if (w.chave === chave) vestir(papelDeParede(p, compr(l), ALT, l === PORTA.lado ? (D - PORTA.x - PORTA.meia) / 2 / D : .5, palco.fraco)); }, () => { w.chave = ''; vestir(null); });
    }
  }
  // --- porta: a folha fechada e a aberta têm luz própria; troca no meio do movimento ---
  const porta = { grupo: new THREE.Group(), g: estado.porta ? 88 : 0, a: s.grupo.getObjectByName('casca_folha'), b: s.grupo.getObjectByName('casca_folhaA'), eixos: [] };
  for (const [o, g0] of [[porta.a, 0], [porta.b, -88]]) { if (!o) continue; const px = new THREE.Group(), dentro_ = new THREE.Group(); px.position.set(W - .0155, 0, -(PORTA.x - .41)); dentro_.position.copy(px.position).negate(); px.add(dentro_); dentro_.add(o); px.userData.g0 = g0; porta.grupo.add(px); porta.eixos.push(px); } s.grupo.add(porta.grupo);
  { // costas da folha aberta: só para o editor, quando a parede ao lado some e se vê o lado que fica encostado nela
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.82, 2.09), new THREE.MeshBasicMaterial()), px = new THREE.Group(), y0 = PORTA.x - .41; m.rotation.y = -Math.PI / 2; m.position.set(-.0225, 1.053, -.41); m.visible = false; m.userData.vazio = true; px.position.set(W - .0155, 0, -y0); px.userData.g0 = 0; px.add(m); porta.grupo.add(px); porta.eixos.push(px); porta.costas = m; lixo.push(m.geometry, m.material);
  }
  function girarPorta(g) { porta.g = g; for (const e of porta.eixos) e.rotation.y = (g + e.userData.g0) * graus; porta.a?.traverse((o) => { o.visible = g < 44; }); porta.b?.traverse((o) => { o.visible = g >= 44; }); }
  // --- claridade e lâmpadas ---
  const paineis = s.materiais.filter((m) => m.name === 'PainelLed').map((m) => [m, m.emissiveIntensity]), lv = new THREE.Vector3(), lc = new THREE.Color();
  function iluminar() {
    const C = CLIMA[estado.clima] || CLIMA.dia; luzes.amb.value.set(...C.amb); for (const [m, v] of paineis) m.emissiveIntensity = v * C.painel; let n = 0; const fita = temSanca() && !estado.teto.off; forro?.clarear(fita ? .30 + C.lamp * .55 : 0); grupo.updateMatrixWorld(true);
    if (fita) { luzes.p.value[0].set(W / 2, 1.55, -D / 2).applyMatrix4(s.grupo.matrixWorld); lc.set('#ffd9a8'); const k = 1.9 * C.lamp; luzes.c.value[n++].set(lc.r * k, lc.g * k, lc.b * k); }
    for (const i of inst.values()) { const L = PECAS[i.dado.p].luz; if (!L || i.dado.off || n >= 8) continue; i.corpo.localToWorld(lv.set(L[2], L[4], -L[3])); luzes.p.value[n].copy(lv); lc.set(L[0]); const k = L[1] * C.lamp * Math.min(1.6, i.s ** 1.2); luzes.c.value[n++].set(lc.r * k, lc.g * k, lc.b * k); } luzes.n.value = n; const doma = 1 / Math.max(1, Math.sqrt(n / 2.5)); for (let k = 0; k < n; k++) luzes.c.value[k].multiplyScalar(doma); // muitas lâmpadas juntas não estouram a sala
    const a = C.amb.map((v) => Math.min(1, v * .85 + (n ? .22 : .05))); porta.costas.material.color.setRGB(...a).multiplyScalar(.62); for (const w of Object.values(paredes)) w.folha?.claridade(...a); for (const i of inst.values()) i.folha?.claridade(...a);
  }
  /** Deixa a sala igual ao estado. */
  function redesenhar() {
    const vivos = new Map(estado.itens.map((d) => [d.id, d])); for (const i of [...inst.values()]) if (vivos.get(i.dado.id)?.p !== i.dado.p) { for (const f of [...i.raiz.children]) if (f.userData.item) grupo.add(f); tirar(i); }
    for (const d of estado.itens) { const i = inst.get(d.id) || criar(d); i.dado = d; vestir(i); i.folha?.desenhar(d.r); }
    for (const i of inst.values()) encaixar(i); for (const i of inst.values()) sombrear(i); pintarParede(); grupo.updateMatrixWorld(true); iluminar();
  }

  for (const nome of precisa(estado)) { try { await ter(nome); } catch (e) { if (nome === 'hoje') throw e; estado = daArrumacao('hoje'); await ter('hoje'); break; } aoAndar(1); }
  girarPorta(porta.g); redesenhar();
  setTimeout(() => { for (const i of inst.values()) if (!i.dado.em && !PECAS[i.dado.p].preso) { api.conter(i.dado); encaixar(i); sombrear(i); } }); // arrumações guardadas com a sala de antes: tudo dentro das paredes e nada sobre a porta

  const filhos = (id) => estado.itens.filter((d) => d.em === id), familia = (id) => [id, ...filhos(id).flatMap((d) => familia(d.id))];
  const api = {
    grupo, inst, W, D, ALT, chao, filhos, familia, ter, paredes, pintarParede, porta, iluminar, escalaDe, encaixar, sombrear, redesenhar, girar,
    get estado() { return estado; }, item: (id) => estado.itens.find((d) => d.id === id), topoDe,
    /** Termina na hora o movimento da porta (antes de refazer o mapa do chão). */
    assentarPorta() { girarPorta(estado.porta ? 88 : 0); },
    /** Recomeça o movimento, da posição anterior até a atual. */
    mexerPorta() { girarPorta(estado.porta ? 0 : 88); },
    validar: (e) => validar(e, W, D),
    async trocarEstado(e) { for (const n of precisa(e)) await ter(n); estado = e; redesenhar(); },
    salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); return true; } catch { return false; } },
    novoId: () => estado.itens.reduce((m, d) => Math.max(m, d.id), 0) + 1,
    /** Meia largura e meia profundidade da peça já girada, e o centro dela em relação à origem. */
    pegada(d) { const [a, b] = aumentada(prontos[pacoteDe(d.p)].pecas[d.p], escalaDe(d)).caixa, q = [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]].map(([x, y]) => girar(x, y, d.g)), xs = q.map((v) => v[0]), ys = q.map((v) => v[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), baixo: a[2], alto: b[2], lx: b[0] - a[0] }; },
    /** Mantém a peça dentro da sala, da parede ou da superfície. */
    conter(d) {
      const f = api.pegada(d), cabe = (v, a, b) => (a > b ? (a + b) / 2 : limitar(v, a, b));
      if (d.lado) { const m = f.lx / 2 + .02; d.x = cabe(d.x, m, ('fi'.includes(d.lado) ? W : D) - m); if (!PECAS[d.p].preso) d.z = cabe(d.z, .05 - f.baixo, ALT - .03 - (temSanca() ? DESCE : 0) - f.alto);
        if (d.lado === PORTA.lado && d.z + f.baixo < PORTA.alto && Math.abs(d.x - PORTA.x) < PORTA.meia + f.lx / 2) { // não cobre a porta: vai para o lado que couber, ou para cima dela
          const folga = PORTA.meia + f.lx / 2, antes = PORTA.x - folga, depois = PORTA.x + folga, cabeA = antes >= m, cabeD = depois <= D - m; if (cabeA && (d.x <= PORTA.x || !cabeD)) d.x = antes; else if (cabeD) d.x = depois; else if (PORTA.alto + f.alto - f.baixo < ALT) d.z = PORTA.alto - f.baixo; else { d.lado = 'i'; d.x = cabe(d.x, m, W - m); }
        } } else if (d.em) { if (PECAS[d.p].onde === 'cadeira') { d.x = d.y = d.g = 0; return; } const pol = topoDe(inst.get(d.em))[1]; if (!dentro(pol, d.x, d.y)) [d.x, d.y] = maisPerto(pol, d.x, d.y); } else { d.x = cabe(d.x, .02 - f.x0, W - .02 - f.x1); d.y = cabe(d.y, .02 - f.y0, D - .02 - f.y1); }
    },
    viver(dt, calmo) {
      for (const i of inst.values()) if (i.pas) { const E = EIXO[i.dado.p]; i.vel += ((i.dado.on ? 1 : 0) - i.vel) * Math.min(1, dt * .9); if (i.vel > .004 && !calmo) i.pas.rotation[E.eixo] += dt * E.v * i.vel; }
      const alvo = estado.porta ? 88 : 0; if (porta.g !== alvo) { const f = alvo - porta.g; girarPorta(calmo || Math.abs(f) < .6 ? alvo : porta.g + f * Math.min(1, dt * 5)); }
    },
    descartar() { forro?.descartar(); for (const i of inst.values()) { i.sombra?.geometry.dispose(); i.folha?.descartar(); } for (const w of Object.values(paredes)) { w.m.map?.dispose(); w.folha?.descartar(); } for (const x of lixo) x.dispose(); },
  };
  return api;
}
