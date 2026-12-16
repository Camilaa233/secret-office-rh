// Passagens abertas: mostra a sala vizinha de verdade pelo vão da parede e calcula a travessia.
// A parede do modelo continua inteira; o vão é recortado na tela (estêncil) e a vizinha é desenhada só ali dentro, do plano da parede para lá.
import * as THREE from 'three';
import { LUGARES, DENTRO } from './lugares.js';

export const ALTURA = 2.2; const FOLGA = .02; // o vão fica 2 cm à frente da parede
const sempre = () => new THREE.Plane(new THREE.Vector3(0, 1, 0), 1000), batenteMat = [1, .93, .86].map((k) => new THREE.MeshBasicMaterial({ name: 'Batente', color: new THREE.Color('#f0dcc6').multiplyScalar(k) }));

/** Prepara os materiais da sala para serem desenhados inteiros ou só dentro de um vão. */
export function prepararSala(s) {
  s.corte = sempre(); s.grupo.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (!s.materiais.includes(m) && !batenteMat.includes(m)) s.materiais.push(m); });
  s.batentes = batenteMat.map((m) => m.clone()); s.materiais.push(...s.batentes);
  for (const m of s.materiais) { if (m.isMeshStandardMaterial && !m.envMap) { m.envMap = s.ambiente; m.envMapIntensity = .75; }
    m.clippingPlanes = [s.corte]; m.stencilRef = 0; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilWrite = true; m.stencilZPass = THREE.KeepStencilOp; }
}
/** A porta que abre vira passagem quando está aberta (largura maior que zero). */
export const abrirPorta = (nome, aberta) => { for (const p of LUGARES[nome].portas) if (p[7]) p[4] = aberta ? p[7].larg : 0; };
function dentroDoVao(s, ref, plano) {
  s.corte.copy(plano || sempre());
  for (const m of s.materiais) { m.stencilFunc = ref ? THREE.EqualStencilFunc : THREE.AlwaysStencilFunc; m.stencilRef = ref; }
  s.grupo.traverse((o) => { if (o.isMesh) o.renderOrder = ref ? ref * 10 + 2 : 0; });
}
/** Giro e deslocamento que encaixam a sala vizinha no vão desta: vizinha -> esta. */
function encaixe(p, q) {
  const a = DENTRO[p[3]], b = DENTRO[q[3]], t = Math.atan2(-a[1], -a[0]) - Math.atan2(b[1], b[0]), c = Math.cos(t), s = Math.sin(t), gira = (x, y) => [c * x - s * y, s * x + c * y], o = gira(q[1], q[2]);
  return { giro: t, gira, x: p[1] + a[0] * FOLGA * 2 - o[0], y: p[2] + a[1] * FOLGA * 2 - o[1] };
}
const volta = (de, p) => LUGARES[p[0]].portas.find((q) => q[0] === de);

/** Para onde vai quem atravessa a passagem p saindo da sala de: posição e giro na sala nova. */
export function atravessou(de, p, eu) {
  const q = volta(de, p), e = encaixe(p, q), x = eu.x - e.x, y = eu.y - e.y, c = Math.cos(-e.giro), s = Math.sin(-e.giro), b = DENTRO[q[3]]; let nx = c * x - s * y, ny = s * x + c * y;
  const fundo = (nx - q[1]) * b[0] + (ny - q[2]) * b[1], falta = .14 - fundo; nx += b[0] * falta; ny += b[1] * falta; // passa a espessura da parede
  return { x: nx, y: ny, giro: eu.giro + e.giro, vx: c * eu.vx - s * eu.vy, vy: s * eu.vx + c * eu.vy };
}

/** Moldura do vão e as duas folhas invisíveis que abrem a janela para a sala vizinha. */
export function montarPassagens(s, nome) {
  s.vaos = [];
  for (const p of LUGARES[nome].portas) {
    const abre_ = p[7]; if (!p[0] || !(p[4] || abre_)) continue; const d = DENTRO[p[3]], w = p[4] || abre_.larg, A = abre_?.alto || ALTURA, g = new THREE.Group(), moldura = [], ref = s.vaos.length + 1;
    g.position.set(p[1], 0, -p[2]); g.rotation.y = Math.atan2(d[0], -d[1]); // frente (+z) virada para dentro da sala
    if (!abre_) for (const [x, y, lw, lh] of [[-(w / 2 + .035), ALTURA / 2, .07, ALTURA], [w / 2 + .035, ALTURA / 2, .07, ALTURA], [0, ALTURA + .035, w + .14, .07]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(lw, lh, .075), [s.batentes[1], s.batentes[1], s.batentes[2], s.batentes[2], s.batentes[0], s.batentes[0]]); b.position.set(x, y, .03); g.add(b); moldura.push(b); }
    const plano = new THREE.PlaneGeometry(w, A);
    const abre = new THREE.Mesh(plano, new THREE.MeshBasicMaterial({ color: '#d9c3aa', stencilWrite: true, stencilRef: ref, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
    const limpa = new THREE.Mesh(plano, new THREE.ShaderMaterial({ vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragDepth=1.;gl_FragColor=vec4(.85,.76,.67,1.);}', depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilRef: ref, stencilFunc: THREE.EqualStencilFunc }));
    abre.renderOrder = ref * 10; limpa.renderOrder = ref * 10 + 1; for (const m of [abre, limpa]) { m.position.set(0, A / 2, FOLGA); m.userData.vazio = true; g.add(m); }
    if (abre_) for (const [x, y, lw, lh, c] of [[0, .002, w, .004, '#8a5f3c'], [-w / 2 + .004, A / 2, .008, A, '#e4dccf'], [w / 2 - .004, A / 2, .008, A, '#e4dccf'], [0, A - .004, w, .008, '#cfc6b8']]) { const b = new THREE.Mesh(new THREE.BoxGeometry(lw, lh, .13), new THREE.MeshBasicMaterial({ color: c, stencilWrite: true, stencilRef: ref, stencilFunc: THREE.EqualStencilFunc })); b.position.set(x, y, FOLGA - .066); b.renderOrder = ref * 10 + 3; b.userData.vazio = true; g.add(b); moldura.push(b); } // espessura da parede no vão
    limpa.visible = false; s.grupo.add(g); s.vaos.push({ p, moldura, abre, limpa, ref, grupo: g, esfera: new THREE.Sphere(new THREE.Vector3(p[1], A / 2, -p[2]), Math.hypot(w, A) / 2) });
  }
}

const cone = new THREE.Frustum(), mat = new THREE.Matrix4(), n = new THREE.Vector3(), o = new THREE.Vector3();
/** A cada quadro: deixa na cena só a sala atual e as vizinhas que aparecem por algum vão. prontas(nome) devolve a sala já carregada ou nada. */
export function mostrarVizinhas(cena, camera, sala, nome, prontas) {
  camera.updateMatrixWorld(); cone.setFromProjectionMatrix(mat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const usadas = new Set();
  for (const v of sala.vaos) {
    v.grupo.visible = !!v.p[4]; if (!v.p[4]) continue;
    const viz = prontas(v.p[0]), d = DENTRO[v.p[3]]; v.abre.visible = true; v.limpa.visible = !!viz;
    if (!viz || !cone.intersectsSphere(v.esfera)) continue;
    const e = encaixe(v.p, volta(nome, v.p)); usadas.add(viz.grupo); viz.grupo.position.set(e.x, 0, -e.y); viz.grupo.rotation.y = e.giro;
    n.set(-d[0], 0, d[1]); const corte = v.p[7] ? -.075 : FOLGA; o.set(v.p[1] + d[0] * corte, 0, -(v.p[2] + d[1] * corte)); // a porta fechada do outro lado também é cortada
    dentroDoVao(viz, v.ref, new THREE.Plane().setFromNormalAndCoplanarPoint(n, o));
    for (const w of viz.vaos) { w.abre.visible = w.p[0] !== nome; for (const b of w.moldura) b.visible = w.p[0] !== nome; w.limpa.visible = false; w.abre.material.stencilFunc = THREE.EqualStencilFunc; w.abre.material.stencilRef = v.ref; w.abre.material.stencilZPass = THREE.KeepStencilOp; }
    if (viz.grupo.parent !== cena) cena.add(viz.grupo); viz.grupo.updateMatrixWorld(true); viz.inversa.copy(viz.grupo.matrixWorld).invert();
  }
  for (const g of [...cena.children]) if (g.userData.sala && g !== sala.grupo && !usadas.has(g)) cena.remove(g);
}
/** Volta a sala para a posição da planta, inteira, para ser a atual. */
export function tornarAtual(s) {
  s.grupo.position.set(0, 0, 0); s.grupo.rotation.y = 0; s.grupo.updateMatrixWorld(true); s.inversa.identity(); dentroDoVao(s, 0, null);
  for (const v of s.vaos) { for (const b of v.moldura) { b.visible = true; if (v.p[7]) b.renderOrder = v.ref * 10 + 3; } v.abre.renderOrder = v.ref * 10; v.limpa.renderOrder = v.ref * 10 + 1; Object.assign(v.abre.material, { stencilFunc: THREE.AlwaysStencilFunc, stencilRef: v.ref, stencilZPass: THREE.ReplaceStencilOp }); }
}
