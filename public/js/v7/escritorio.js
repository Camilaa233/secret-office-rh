// O escritório vivo (v7): sala do Blender, pontos de clique, trenzinho, luzes, rotina e passos das pessoas.
import * as THREE from 'three';
import { criarBoneco } from './boneco.js';
import { recursos, aparaSombra } from './sala.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), P = (x, y, z = 0) => V(x, z, -y); // P: medidas do Blender (metros) → three
const ASSENTO = .50, TAMPO = .74;
function textura(w, h, desenhar) { const c = document.createElement('canvas'); c.width = w; c.height = h; desenhar(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const FONTE_TITULO = '"VTC Marsha", "Arial Black", sans-serif', FONTE_TEXTO = 'Wigrum, "Helvetica Neue", Arial, sans-serif';
function texEfeito(tipo) {
  return textura(64, 64, (x, n) => {
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (tipo === 'coracao') { x.fillStyle = '#e0475a'; x.beginPath(); x.moveTo(32, 54); x.bezierCurveTo(4, 34, 8, 8, 32, 20); x.bezierCurveTo(56, 8, 60, 34, 32, 54); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(22, 22, 5, 0, 7); x.fill(); }
    if (tipo === 'z') { x.fillStyle = '#fffcf8'; x.strokeStyle = '#643719'; x.lineWidth = 6; x.font = `700 44px ${FONTE_TITULO}`; x.strokeText('Z', 32, 34); x.fillText('Z', 32, 34); }
    if (tipo === 'nota') { x.fillStyle = '#f07d32'; x.font = `700 46px ${FONTE_TEXTO}`; x.fillText('♪', 32, 34); }
    if (tipo === 'fala') { x.fillStyle = '#fffcf8'; x.strokeStyle = '#643719'; x.lineWidth = 4; x.beginPath(); x.roundRect(6, 10, 52, 36, 14); x.fill(); x.stroke(); x.fillStyle = '#643719'; for (const k of [20, 32, 44]) { x.beginPath(); x.arc(k, 28, 4, 0, 7); x.fill(); } }
    if (tipo === 'exclamacao') { x.fillStyle = '#fffcf8'; x.strokeStyle = '#a84a14'; x.lineWidth = 4; x.beginPath(); x.arc(32, 32, 24, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#a84a14'; x.font = `700 36px ${FONTE_TITULO}`; x.fillText('!', 32, 34); }
    if (tipo === 'brilho') { const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.3, 'rgba(255,214,130,.6)'); g.addColorStop(1, 'rgba(255,214,130,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
    if (tipo === 'presente') { x.fillStyle = '#A33D3D'; x.fillRect(14, 24, 36, 30); x.fillStyle = '#D5B47B'; x.fillRect(29, 24, 6, 30); x.fillRect(10, 20, 44, 8); x.beginPath(); x.ellipse(25, 16, 7, 5, -0.4, 0, 7); x.ellipse(39, 16, 7, 5, 0.4, 0, 7); x.fill(); }
  });
}


// lugar de cada pessoa: assento (cadeira), emPe (trabalho em pé, no corredor), frente (para onde olha), visita (onde um colega para)
const lugar = (dono, assento, emPe, frente, visita) => ({ dono, assento: assento && P(...assento), giro: assento ? (assento[0] < 2.75 ? Math.PI / 2 : -Math.PI / 2) : 0, saida: assento && P(assento[0] + (assento[0] < 2.75 ? -.45 : .02), assento[1] - .12), emPe: P(...emPe), frente: P(...frente), visita: P(...visita), olhar: Math.atan2(frente[0] - emPe[0], -(frente[1] - emPe[1])) });
const MESAS = [
  lugar('marcia', null, [3.35, 4.75], [3.2, 0], [3.35, 4.1]), lugar('diego', [1.22, 5.52], [2.72, 4.1], [3.6, 2.6], [2.75, 5.2]), lugar('camila', [5.22, 6.85], [3.35, 5.75], [3.1, 0], [3.95, 6.75]),
  lugar('debora', [5.22, 4.30], [3.96, 4.25], [4.6, 4.2], [3.95, 4.6]), lugar('joao', [5.24, 5.50], [3.97, 5.3], [4.2, 2], [3.95, 5.4]), lugar('samyra', [1.28, 4.32], [1.35, 3.95], [2.1, 4.4], [2.75, 4.5]), lugar('werica', [1.30, 6.62], [2.70, 4.85], [2.0, 4.8], [2.75, 6.4]),
];

export function criarEscritorio(palco) {
  const g = new THREE.Group(), pontos = [], animar = [], pronta = Promise.resolve(); g.add(recursos.sala);
  const chao = aparaSombra(5.5, 9.4, .32); chao.position.set(2.75, .004, -3.5); g.add(chao);

  // ----- pontos de clique: caixas invisíveis sobre os objetos, com um brilho dourado ao passar o mouse -----
  const texHalo = textura(128, 128, (x) => { const r = x.createRadialGradient(64, 64, 20, 64, 64, 62); r.addColorStop(0, 'rgba(255,205,120,.50)'); r.addColorStop(.55, 'rgba(255,190,95,.26)'); r.addColorStop(1, 'rgba(255,190,95,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); });
  const invisivel = new THREE.MeshBasicMaterial({ visible: false });
  function ponto(id, rotulo, dica, c, t, vista, pai = g) {
    const o = new THREE.Group(); o.position.copy(c); const m = new THREE.Mesh(new THREE.BoxGeometry(t[0], t[2], t[1]), invisivel); o.add(m);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); h.scale.setScalar(Math.min(1.5, Math.max(...t) * 1.7 + .12)); h.raycast = () => {}; h.renderOrder = 7; o.add(h);
    o.userData = { ponto: { id, rotulo, dica }, halo: h, vista }; pai.add(o); pontos.push(o); return o;
  }
  const vis = (p, a, f) => { const alvo = P(...a); alvo.fov = f; return [P(...p), alvo]; };
  ponto('guarda-roupa', 'Guarda-roupa', 'Monte o seu personagem', P(3.1, 7.6, .45), [2.3, .16, .84], vis([3.35, 5.2, 1.35], [3.0, 7.8, .6], 46));
  ponto('arvore', 'Árvore de Natal', 'Suas sugestões de presentes', P(.62, 3.02, 1.12), [.95, .95, 1.7], vis([2.75, 1.75, 1.45], [.7, 3.0, .95], 44));
  ponto('presentes', 'Presentes', 'Descubra o seu segredo', P(.80, 2.66, .17), [1.2, .75, .34], vis([2.25, 1.75, 1.15], [.85, 2.85, .18], 36));
  ponto('estante', 'Pastas de arquivo', 'Três curiosidades sobre você', P(3.72, 7.85, 1.04), [.85, .3, .36], vis([3.4, 5.9, 1.45], [3.6, 7.9, 1.0], 40));
  ponto('relogio', 'Relógio', 'Contagem regressiva', P(2.59, 8.05, 2.02), [.42, .2, .42], vis([2.9, 6.0, 1.7], [2.62, 8.1, 1.9], 34));
  ponto('computador', 'Computador', 'Sua carta de participante', P(4.48, 4.3, TAMPO + .26), [.30, .62, .46], vis([3.35, 3.35, 1.4], [4.5, 4.4, .95], 44));
  ponto('correio', 'Correio', 'Recados e mensagens', P(4.47, 3.14, .84), [.36, .42, .40], vis([3.3, 1.95, 1.35], [4.4, 3.2, .78], 36));
  ponto('camera', 'Câmera', 'Tire uma foto do seu personagem', P(2.56, 1.28, TAMPO + .06), [.22, .16, .17], vis([2.72, .15, 1.2], [2.6, 1.3, .80], 34));
  ponto('janela', 'Janelas', 'Trocar entre dia e noite', P(1.66, 8.1, 1.85), [1.1, .2, 1.3]); ponto('janela', 'Janelas', 'Trocar entre dia e noite', P(3.48, 8.1, 1.85), [1.0, .2, 1.3]);
  ponto('luminaria', 'Luminária', 'Acender ou apagar', P(4.70, 6.46, TAMPO + .26), [.24, .2, .34]); ponto('caneca', 'Caneca', 'Um gole de café', P(1.73, .82, TAMPO + .05), [.16, .14, .14]);
  ponto('croissant', 'Croissants', 'Fresquinhos da Dona Deôla', P(2.98, 1.27, TAMPO + .05), [.26, .24, .13]); ponto('radio', 'Rádio', 'Ligar ou desligar a música', P(1.96, 4.0, TAMPO + .10), [.28, .16, .24]);
  ponto('sino', 'Sino', 'Chame a atenção de todo mundo', P(3.62, 1.10, TAMPO + .04), [.14, .14, .12]); ponto('porta', 'Porta', 'Sair do escritório', P(4.80, 2.35, 1.05), [.22, .5, 2.0]);

  // ----- ponteiros do relógio da parede, com a hora de verdade -----
  const tintaP = new THREE.MeshBasicMaterial({ color: '#3a1e0b' }), ponteiro = (comp, larg) => { const p = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(larg, comp, .003), tintaP); m.position.y = comp * .4; m.raycast = () => {}; p.add(m); p.position.copy(P(2.59, 8.169, 2.02)); g.add(p); return p; }, pHora = ponteiro(.085, .011), pMin = ponteiro(.125, .007);
  animar.push(() => { const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60; pMin.rotation.z = -m / 30 * Math.PI; pHora.rotation.z = -(d.getHours() % 12 + m / 60) / 6 * Math.PI; });

  // ----- trenzinho em volta da árvore -----
  const trem = [], C0 = [.80, 2.95], RX = .70, RY = .66, sg = (v) => Math.sign(v) * Math.abs(v) ** .8, curva = (a) => P(C0[0] + sg(Math.cos(a)) * RX, C0[1] + sg(Math.sin(a)) * RY, .0215);
  const NT = 400, marcos = [0], voltaP = [curva(0)]; for (let i = 1; i <= NT; i++) { voltaP.push(curva(i / NT * Math.PI * 2)); marcos.push(marcos[i - 1] + voltaP[i].distanceTo(voltaP[i - 1])); } const VOLTA = marcos[NT];
  const noTrilho = (s) => { s = ((s % VOLTA) + VOLTA) % VOLTA; let a = 0, b = NT; while (b - a > 1) { const m = (a + b) >> 1; if (marcos[m] <= s) a = m; else b = m; } return voltaP[a].clone().lerp(voltaP[b], (s - marcos[a]) / (marcos[b] - marcos[a] || 1)); };
  g.add(recursos.pecas.trem_trilho); const pontoTrem = ponto('trem', 'Trenzinho', 'Piuí! Clique para apitar', V(), [.26, .16, .2]);
  for (const [n, atras] of [['trem_loco', 0], ['trem_vagao1', .195], ['trem_vagao2', .365]]) { const o = recursos.pecas[n]; g.add(o); trem.push({ o, atras }); }
  const texFumaca = textura(64, 64, (x) => { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.6, 'rgba(240,236,232,.5)'); gr.addColorStop(1, 'rgba(240,236,232,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); });
  const fumaca = []; let sTrem = 0, velTrem = .16, apito = 0;
  animar.push((t, dt, red) => {
    if (!red) sTrem += dt * velTrem; if (apito > 0) apito -= dt;
    for (const v of trem) { const s = sTrem - v.atras, a = noTrilho(s + .05), b = noTrilho(s - .05); v.o.position.copy(a).add(b).multiplyScalar(.5); v.o.rotation.y = Math.atan2(-(a.z - b.z), a.x - b.x); }
    const l = trem[0].o; pontoTrem.position.copy(l.position).y += .07;
    if (!red && Math.random() < dt * (apito > 0 ? 14 : 2.5)) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texFumaca, transparent: true, depthWrite: false, opacity: .7 })); s.raycast = () => {}; s.position.set(Math.cos(l.rotation.y) * .06, .155, -Math.sin(l.rotation.y) * .06).add(l.position); s.scale.setScalar(.03); g.add(s); fumaca.push({ s, v: 0 }); }
    for (let i = fumaca.length - 1; i >= 0; i--) { const f = fumaca[i]; f.v += dt; f.s.position.y += dt * .13; f.s.scale.setScalar(.03 + f.v * .055); f.s.material.opacity = Math.max(0, .7 * (1 - f.v / 2)); if (f.v > 2) { g.remove(f.s); f.s.material.dispose(); fumaca.splice(i, 1); } }
  });

  // ----- poeira dourada, corações, notas e confete -----
  const N = palco.fraco ? 30 : 70, pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) pp.set([Math.random() * 5.5, .4 + Math.random() * 2, -Math.random() * 8], i * 3);
  const poeira = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pp, 3)), new THREE.PointsMaterial({ map: texEfeito('brilho'), size: .022, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })); poeira.raycast = () => {}; g.add(poeira);
  animar.push((t, dt, red) => { if (red) return; const p = poeira.geometry.attributes.position; for (let i = 0; i < N; i++) { let y = p.getY(i) + dt * .03; if (y > 2.5) y = .4; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t * .5 + i) * dt * .015); } p.needsUpdate = true; });
  const TEX_EFEITO = {}; for (const k of ['coracao', 'z', 'nota', 'fala', 'exclamacao', 'presente']) TEX_EFEITO[k] = texEfeito(k);
  const efeitos = [];
  function emitir(tipo, pos, { qtd = 1, alvo = null, espalhar = 0.25, vida = 1.8, tamanho = 0.28 } = {}) {
    for (let i = 0; i < qtd; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_EFEITO[tipo], transparent: true, depthWrite: false })); s.renderOrder = 9;
      s.position.copy(pos).add(V((Math.random() - 0.5) * espalhar, Math.random() * 0.1, (Math.random() - 0.5) * espalhar)); s.scale.setScalar(0.01); s.raycast = () => {}; tamanho = Math.min(tamanho, .17); g.add(s);
      efeitos.push({ s, t: 0, vida: vida + Math.random() * 0.4, ini: s.position.clone(), alvo: alvo?.clone(), tam: tamanho * (0.8 + Math.random() * 0.4), atraso: i * 0.12, fase: Math.random() * 6 });
    }
  }
  animar.push((t, dt) => {
    for (let i = efeitos.length - 1; i >= 0; i--) {
      const e = efeitos[i]; e.t += dt; const u = Math.max(0, e.t - e.atraso) / e.vida;
      if (u >= 1) { g.remove(e.s); e.s.material.dispose(); efeitos.splice(i, 1); continue; }
      const k = Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - Math.max(0, u - 0.75) * 4);
      e.s.scale.setScalar(e.tam * Math.max(0.01, k));
      if (e.alvo) e.s.position.lerpVectors(e.ini, e.alvo, u).add(V(0, Math.sin(u * Math.PI) * 0.35, 0));
      else e.s.position.set(e.ini.x + Math.sin(e.t * 2 + e.fase) * 0.08, e.ini.y + u * 0.32, e.ini.z);
    }
  });
  // confete da festa: pedacinhos coloridos girando
  const NC = palco.fraco ? 140 : 320, confete = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.036, 0.024), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5, metalness: 0.2 }), NC);
  const coresConf = ['#f07d32', '#A33D3D', '#D5B47B', '#F5EBDD', '#34483C', '#643719'].map((c) => new THREE.Color(c)), conf = [];
  for (let i = 0; i < NC; i++) { confete.setColorAt(i, coresConf[i % coresConf.length]); conf.push({ p: V(), v: V(), r: V(Math.random() * 6, Math.random() * 6, 0), vr: V((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, 0) }); }
  confete.visible = false; confete.frustumCulled = false; confete.raycast = () => {}; g.add(confete); let tConfete = 0, centroConfete = V();
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), um = V(1, 1, 1);
  function soltarConfete(centro, seg = 8) { centroConfete.copy(centro); tConfete = seg; confete.visible = true; for (const c of conf) { c.p.set(centro.x + (Math.random() - 0.5) * 2.6, 1.9 + Math.random() * 2.2, centro.z + (Math.random() - 0.5) * 3); c.v.set((Math.random() - 0.5) * 0.4, -0.35 - Math.random() * 0.4, (Math.random() - 0.5) * 0.4); } }
  animar.push((t, dt) => {
    if (!confete.visible) return; tConfete -= dt;
    conf.forEach((c, i) => { c.p.addScaledVector(c.v, dt); c.p.x += Math.sin(t * 2 + i) * dt * 0.3; c.r.addScaledVector(c.vr, dt); if (c.p.y < 0.012) { c.p.y = 0.012; c.v.set(0, 0, 0); c.vr.set(0, 0, 0); c.r.x = Math.PI / 2; } if (tConfete > 1 && c.p.y <= 0.012 && Math.random() < dt * 0.2) { c.p.set(centroConfete.x + (Math.random() - 0.5) * 2.6, 2.5, centroConfete.z + (Math.random() - 0.5) * 3); c.v.set((Math.random() - 0.5) * 0.4, -0.35 - Math.random() * 0.4, 0); c.vr.set(Math.random() * 8, Math.random() * 8, 0); } mtx.compose(c.p, q.setFromEuler(e3.set(c.r.x, c.r.y, 0)), um); confete.setMatrixAt(i, mtx); });
    confete.instanceMatrix.needsUpdate = true; if (tConfete < -6) confete.visible = false;
  });


  // ----- luz: a sala vem assada; estas lâmpadas iluminam só as pessoas e acompanham dia, noite e abertura -----
  const hemi = new THREE.HemisphereLight('#ffffff', '#d9c2a6', .7), chave = new THREE.DirectionalLight('#fff8ee', 1.7), contra = new THREE.DirectionalLight('#ffdcae', 1.3), luzMesa = new THREE.PointLight('#ffce8a', .5, 1.6, 2);
  chave.position.copy(P(1.9, -.4, 5.2)); chave.target.position.copy(P(2.75, 3.6, .6)); contra.position.copy(P(4.2, 10.5, 3.6)); contra.target.position.copy(P(2.75, 4, .8)); luzMesa.position.copy(P(4.66, 6.46, TAMPO + .24));
  chave.castShadow = true; chave.shadow.mapSize.setScalar(palco.fraco ? 1024 : 2048); Object.assign(chave.shadow.camera, { left: -3.4, right: 3.4, top: 4.6, bottom: -4.2, near: .5, far: 13 }); chave.shadow.bias = -.0004; chave.shadow.normalBias = .014; chave.shadow.radius = 4;
  g.add(hemi, chave, chave.target, contra, contra.target, luzMesa);
  const claro = new THREE.Sprite(new THREE.SpriteMaterial({ map: texEfeito('brilho'), transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); claro.raycast = () => {}; claro.scale.setScalar(.42); claro.position.copy(luzMesa.position); g.add(claro);
  let noite = false, kNoite = 0, luzesLigadas = 1, festa = 0, lampada = true; const AZUL = new THREE.Color('#8fa8e8'), BRANCO = new THREE.Color('#ffffff'), tinta = new THREE.Color();
  function luzDoDia(t, dt, red) {
    kNoite += ((noite ? 1 : 0) - kNoite) * (red ? 1 : Math.min(1, dt * 2.5)); const k = luzesLigadas, n = kNoite, sala = (1 - .74 * n) * (.16 + .84 * k); tinta.copy(BRANCO).lerp(AZUL, Math.max(n * .75, (1 - k) * .5));
    const pulso = (red ? 1 : .85 + .15 * Math.sin(t * 2.2)) * (festa > 0 && !red ? 1 + Math.sin(t * 9) * .5 : 1);
    for (const m of recursos.materiais) {
      const u = m.userData; m.lightMapIntensity = u.luz * sala; m.color.copy(u.cor).multiply(tinta); m.envMapIntensity = .25 + .75 * sala;
      if (m.name === 'Luzinha') m.emissiveIntensity = u.brilho * k * pulso * (1 + n * .6);
      else if (m.name === 'Fora') { m.emissiveIntensity = u.brilho * (1 - .93 * n) * (.3 + .7 * k); m.emissive.copy(u.emissiva).lerp(AZUL, n * .7); }
      else if (u.brilho && /Aletas|Lampada/.test(m.name)) m.emissiveIntensity = u.brilho * k * (1 - .88 * n);
      else if (/^Tela/.test(m.name)) m.emissiveIntensity = u.brilho * (.4 + .6 * k);
    }
    hemi.intensity = .7 * (1 - .62 * n) * (.2 + .8 * k); chave.intensity = 1.7 * (1 - .72 * n) * (.12 + .88 * k); contra.intensity = 1.3 * (1 - .35 * n) * (.2 + .8 * k); hemi.color.copy(tinta); chave.color.set('#fff8ee').multiply(tinta);
    if (g.visible) palco.scene.environmentIntensity = .75 * (1 - .6 * n) * (.2 + .8 * k);
    luzMesa.intensity = lampada ? .5 + n : 0; claro.material.opacity = lampada ? .35 + .5 * n : 0;
  }

  // =================== navegação: grade do piso com obstáculos (A*) ===================
  const CEL = .08, LX = 5.5, LZ = 8.2, NX = Math.round(LX / CEL), NZ = Math.round(LZ / CEL), X0 = 0, Z0 = -LZ, RAIO = .17;
  const bloqueado = new Uint8Array(NX * NZ);
  const marcar = (dentro) => { for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) if (dentro(X0 + (i + .5) * CEL, -(Z0 + (k + .5) * CEL))) bloqueado[k * NX + i] = 1; }; // x e y do Blender
  const ret = (x0, y0, x1, y1) => marcar((x, y) => x > x0 - RAIO && x < x1 + RAIO && y > y0 - RAIO && y < y1 + RAIO), circ = (cx, cy, r) => marcar((x, y) => Math.hypot(x - cx, y - cy) < r + RAIO);
  ret(-1, -1, .02, 9); ret(5.48, -1, 7, 9); ret(-1, 8.15, 7, 9); ret(1.1, -1, 4.1, 1.5); ret(-1, -1, 1.2, 1.3); ret(4.1, -1, 7, 1.0); ret(4.685, 1, 7, 2.5);
  ret(1.72, 3.7, 2.46, 7.2); ret(4.22, 3.7, 4.92, 7.45); ret(2.0, 7.65, 4.3, 8.2); circ(.62, 3.02, .55); ret(.2, 2.35, .9, 2.9); ret(1.0, 2.8, 1.42, 3.3); circ(4.47, 3.14, .15); for (const [x, y] of [[2.80, 5.85], [2.78, 6.80], [3.90, 6.35], [3.92, 7.22], [2.62, 2.02]]) circ(x, y, .2);
  const livre = (i, k) => i >= 0 && k >= 0 && i < NX && k < NZ && !bloqueado[k * NX + i];
  const celula = (x, z) => [Math.floor((x - X0) / CEL), Math.floor((z - Z0) / CEL)];
  const centro = (i, k) => V(X0 + (i + 0.5) * CEL, 0, Z0 + (k + 0.5) * CEL);
  function maisProximoLivre(i, k) { if (livre(i, k)) return [i, k]; for (let r = 1; r < 24; r++) for (let di = -r; di <= r; di++) for (let dk = -r; dk <= r; dk++) if (Math.max(Math.abs(di), Math.abs(dk)) === r && livre(i + di, k + dk)) return [i + di, k + dk]; return [i, k]; }
  function visivel(a, b) { const d = a.distanceTo(b), n = Math.ceil(d / 0.04); for (let s = 1; s < n; s++) { const p = a.clone().lerp(b, s / n), [i, k] = celula(p.x, p.z); if (!livre(i, k)) return false; } return true; }
  function caminho(de, para) {
    let [si, sk] = maisProximoLivre(...celula(de.x, de.z)); const [ti, tk] = maisProximoLivre(...celula(para.x, para.z));
    const ini = sk * NX + si, fim = tk * NX + ti, gS = new Float32Array(NX * NZ).fill(Infinity), veio = new Int32Array(NX * NZ).fill(-1), fechado = new Uint8Array(NX * NZ);
    const heap = []; const push = (n, f) => { heap.push([f, n]); let c = heap.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = c * 2 + 1, r = l + 1; let m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top[1]; };
    const h = (n) => { const dx = Math.abs((n % NX) - ti), dz = Math.abs(Math.floor(n / NX) - tk); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    gS[ini] = 0; push(ini, h(ini)); let achou = false;
    while (heap.length) {
      const n = pop(); if (n === fim) { achou = true; break; } if (fechado[n]) continue; fechado[n] = 1;
      const i = n % NX, k = Math.floor(n / NX);
      for (let di = -1; di <= 1; di++) for (let dk = -1; dk <= 1; dk++) {
        if (!di && !dk) continue; const ni = i + di, nk = k + dk; if (!livre(ni, nk)) continue; if (di && dk && (!livre(i + di, k) || !livre(i, k + dk))) continue;
        const m = nk * NX + ni, c = gS[n] + (di && dk ? 1.414 : 1); if (c < gS[m]) { gS[m] = c; veio[m] = n; push(m, c + h(m)); }
      }
    }
    if (!achou) return null;
    const pts = []; for (let n = fim; n !== -1; n = veio[n]) pts.push(centro(n % NX, Math.floor(n / NX))); pts.reverse();
    pts[pts.length - 1] = livre(...celula(para.x, para.z)) ? V(para.x, 0, para.z) : pts[pts.length - 1];
    const lisos = [V(de.x, 0, de.z)]; let a = 0; // corta cantos quando há linha de visão
    while (a < pts.length - 1) { let b = pts.length - 1; while (b > a + 1 && !visivel(pts[a], pts[b])) b--; lisos.push(pts[b]); a = b; }
    return lisos.slice(1);
  }


  // =================== personagens vivos: rotina, passos e modos ===================
  const ESPECIAL = { prancheta: { loop: 'prancheta', objeto: 'prancheta', sentar: false }, cafe: { loop: 'ler', objeto: 'curriculos', sentar: true }, programar: { loop: 'digitar', objeto: 'nenhum', sentar: true }, dobrar: { loop: 'dobrar', objeto: 'nenhum', sentar: false }, digitar: { loop: 'digitar', objeto: 'nenhum', sentar: true }, ler: { loop: 'ler', objeto: 'curriculos', sentar: true }, organizar: { loop: 'organizar', objeto: 'cartoes', sentar: false } };
  const FALAS_TRABALHO = { prancheta: ['Tudo certo por aqui?', 'Reunião às 15h, pessoal!', 'Equipe nota 10!'], cafe: ['Mais um cafezinho...', 'Documentos conferidos.', 'Bora, equipe!'], programar: ['Funcionou! Ninguém mexe!', 'Só mais um ajuste...', 'Deploy feito!'], dobrar: ['Tamanho M ou G?', 'Uniformes prontos!', 'Mais um lote separado.'], digitar: ['Sistema no ar!', 'Atualizando a planilha...', 'Quem mexeu no meu código?'], ler: ['Esse currículo é ótimo!', 'Mais uma vaga para ontem!', 'Entrevista às 14h.'], organizar: ['Benefícios em dia!', 'Cartões organizados.', 'Quem pediu vale?'] };
  const CAFE = [P(3.3, 1.92), P(1.95, 1.95), P(3.85, 1.98), P(2.85, 2.5), P(4.15, 2.45), P(2.1, 2.45), P(3.5, 2.6), P(3.1, 3.1)], CROISSANT = P(2.98, 1.27), ARV = P(.62, 3.02);
  const FESTA_C = P(3.25, 2.85), foto = (i, n) => P(3.0 + (i - (n - 1) / 2) * Math.min(.62, 2.5 / Math.max(1, n - 1)), 2.35 + (i % 2) * .42);
  const pessoas = [];
  let modoAtual = 'livre', tModo = 0, relogioGlobal = 0;
  const camPos = () => palco.camera.position;
  function anguloPara(de, para) { return Math.atan2(para.x - de.x, para.z - de.z); }

  function novoControle(p, b, mesa) {
    const c = { ...p, b, mesa, passos: [], atual: null, tPasso: 0, caminho: null, rotAlvo: b.grupo.rotation.y, espera: 2 + Math.random() * 6, parado: 0, ultimaPos: b.grupo.position.clone(), etiqueta: null, objetoBase: b.dados.objeto };
    c.pos = () => b.grupo.position;
    c.fazer = (lista) => { c.passos = lista; c.atual = null; c.caminho = null; };
    c.mais = (lista) => { c.passos.push(...lista); };
    return c;
  }
  function etiqueta(c) { // nome flutuando acima da cabeça
    const t = textura(256, 64, (x, w, h) => { x.fillStyle = c.eu ? 'rgba(240,125,50,.95)' : 'rgba(100,55,25,.9)'; x.beginPath(); x.roundRect(4, 6, w - 8, h - 12, 24); x.fill(); x.fillStyle = '#fffcf8'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 30px ${FONTE_TITULO}`; x.fillText((c.eu ? 'VOCÊ · ' : '') + c.nome.split(' ')[0].toUpperCase(), w / 2, h / 2 + 2, w - 34); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(0.36, 0.09, 1); s.raycast = () => {}; s.position.y = c.b.altura + 0.12; s.renderOrder = 8; c.b.grupo.add(s); c.etiqueta = s;
  }
  // passos: ir, sentar, levantar, loop, acao, falar, olhar, segurar, esperar, efeito, fn
  function iniciarPasso(c, p) {
    c.tPasso = 0; const b = c.b;
    if (p.tipo === 'ir') { if (b.sentado) { b.sentado = false; if (c.mesa?.assento) c.pos().copy(c.mesa.saida); } b.loop = null; c.caminho = caminho(c.pos(), p.alvo) || (c.atravessa = true, [p.alvo.clone()]); b.andando = true; c.parado = 0; }
    if (p.tipo === 'sentar') { const m = p.mesa; b.grupo.position.copy(m.assento); b.sentado = true; b.alturaAssento = ASSENTO; c.rotAlvo = b.grupo.rotation.y = m.giro; }
    if (p.tipo === 'levantar') { if (b.sentado && c.mesa?.assento) c.pos().copy(c.mesa.saida); b.sentado = false; b.loop = null; }
    if (p.tipo === 'loop') { b.loop = p.loop; if (p.objeto !== undefined) b.segurar(p.objeto); }
    if (p.tipo === 'acao') b.tocar(p.nome);
    if (p.tipo === 'falar') b.falar(p.texto, p.seg || 3.2);
    if (p.tipo === 'expressar') b.expressar(p.e, p.seg || 3);
    if (p.tipo === 'segurar') b.segurar(p.objeto);
    if (p.tipo === 'olhar') c.rotAlvo = anguloPara(c.pos(), typeof p.alvo === 'function' ? p.alvo() : p.alvo);
    if (p.tipo === 'fn') p.fn(c);
  }
  function passoTerminou(c, p, dt) {
    const b = c.b;
    if (p.tipo === 'ir') {
      if (!c.caminho.length) { b.andando = false; return true; }
      const alvo = c.caminho[0], pos = c.pos(), d = V(alvo.x - pos.x, 0, alvo.z - pos.z), dist = d.length();
      if (dist < 0.05) { c.caminho.shift(); if (c.caminho.length) return false; b.andando = false; c.atravessa = false; return true; }
      d.normalize();
      for (const o of pessoas) { if (o === c) continue; const op = o.pos(), dx = pos.x - op.x, dz = pos.z - op.z, dd = Math.hypot(dx, dz); if (dd < 0.42 && dd > 0.001) { const ahead = (op.x - pos.x) * d.x + (op.z - pos.z) * d.z; if (ahead > 0) { d.x += (dx / dd) * 0.6 - d.z * 0.5; d.z += (dz / dd) * 0.6 + d.x * 0.5; } } }
      d.normalize(); const vel = p.correr ? 1.35 : 0.85;
      const nx = pos.x + d.x * Math.min(dist, dt * vel), nz = pos.z + d.z * Math.min(dist, dt * vel), [ci, ck] = celula(nx, nz);
      if (c.atravessa || livre(ci, ck) || !livre(...celula(pos.x, pos.z))) { pos.x = nx; pos.z = nz; }
      const alvoRot = Math.atan2(d.x, d.z); let dif = alvoRot - b.grupo.rotation.y; dif = Math.atan2(Math.sin(dif), Math.cos(dif)); b.grupo.rotation.y += dif * Math.min(1, dt * 8); c.rotAlvo = b.grupo.rotation.y;
      if (c.ultimaPos.distanceTo(pos) < dt * 0.15) { if ((c.parado += dt) > 1.6) { c.parado = 0; c.caminho = caminho(pos, p.alvo) || []; if (!c.caminho.length) { b.andando = false; return true; } } } else c.parado = 0;
      c.ultimaPos.copy(pos);
      if ((c.tPasso += dt) > 25) { b.andando = false; pos.set(p.alvo.x, pos.y, p.alvo.z); return true; } // nunca fica preso para sempre
      return false;
    }
    c.tPasso += dt;
    if (p.tipo === 'loop' || p.tipo === 'esperar') { if (p.efeito && Math.random() < dt * (p.taxa || 0.8)) p.efeito(c); return p.dur !== undefined && c.tPasso >= p.dur; }
    if (p.tipo === 'acao') return c.tPasso >= (p.dur || 2.2);
    if (p.tipo === 'olhar') { let dif = c.rotAlvo - b.grupo.rotation.y; dif = Math.atan2(Math.sin(dif), Math.cos(dif)); b.grupo.rotation.y += dif * Math.min(1, dt * 7); return Math.abs(dif) < 0.05 || c.tPasso > 1; }
    return true;
  }
  const cabecaDe = (c) => c.pos().clone().add(V(0, c.b.topo() + 0.16, 0));
  const zzz = (c) => emitir('z', cabecaDe(c).add(V(0.15, -0.15, 0)), { tamanho: 0.22, vida: 2.2 });
  const notinhas = (c) => emitir('nota', cabecaDe(c), { tamanho: 0.24, espalhar: 0.5 });
  const conversa = (c) => emitir('fala', cabecaDe(c), { tamanho: 0.28, vida: 1.4 });

  // rotina automática de cada personagem quando não há modo coletivo
  function planejar(c) {
    const r = Math.random(), m = c.mesa, esp = ESPECIAL[c.especial];
    if (c.fraseTexto && Math.random() < 0.18) return c.fazer([{ tipo: 'olhar', alvo: camPos().clone() }, { tipo: 'falar', texto: c.fraseTexto, seg: 3.5 }, { tipo: 'acao', nome: 'acenar' }]);
    const voltar = () => c.b.segurar(c.objetoBase);
    if (m && esp && r < 0.5) { // trabalhar na própria mesa, com a animação especial de cada pessoa
      const passos = [{ tipo: 'segurar', objeto: c.objetoBase }, { tipo: 'ir', alvo: esp.sentar && m.assento ? m.assento : m.emPe }];
      if (esp.sentar && m.assento) passos.push({ tipo: 'sentar', mesa: m }); else passos.push({ tipo: 'olhar', alvo: m.frente });
      passos.push({ tipo: 'loop', loop: esp.loop, objeto: esp.objeto, dur: 9 + Math.random() * 10 });
      if (c.especial === 'programar') passos.push({ tipo: 'acao', nome: 'comemorar' }, { tipo: 'falar', texto: 'Funcionou! Ninguém mexe!' }, { tipo: 'loop', loop: 'digitar', dur: 6 });
      else if (c.especial === 'cafe') passos.push({ tipo: 'segurar', objeto: 'caneca' }, { tipo: 'loop', loop: null, dur: 0.3 }, { tipo: 'acao', nome: 'cafe' }, { tipo: 'loop', loop: 'ler', objeto: 'curriculos', dur: 6 });
      else if (Math.random() < 0.5) passos.push({ tipo: 'falar', texto: FALAS_TRABALHO[c.especial][Math.floor(Math.random() * 3)] }, { tipo: 'loop', loop: esp.loop, dur: 5 });
      if (Math.random() < 0.3) passos.push({ tipo: 'acao', nome: Math.random() < 0.5 ? 'espreguicar' : 'bocejar', dur: 2.8 });
      passos.push({ tipo: 'levantar' }, { tipo: 'fn', fn: voltar });
      return c.fazer(passos);
    }
    if (c.especial === 'prancheta' && r < 0.7) { // Márcia passa nas mesas organizando a equipe
      const outra = MESAS[Math.floor(Math.random() * MESAS.length)], alvo = outra.visita;
      return c.fazer([{ tipo: 'segurar', objeto: 'prancheta' }, { tipo: 'ir', alvo }, { tipo: 'olhar', alvo: outra.frente }, { tipo: 'loop', loop: 'prancheta', dur: 4 }, { tipo: 'falar', texto: FALAS_TRABALHO.prancheta[Math.floor(Math.random() * 3)] }, { tipo: 'loop', loop: 'prancheta', dur: 3 }, { tipo: 'levantar' }]);
    }
    if (r < 0.62) { // pausa para o café
      const ponto = CAFE[Math.floor(Math.random() * CAFE.length)];
      return c.fazer([{ tipo: 'ir', alvo: ponto }, { tipo: 'olhar', alvo: CROISSANT }, { tipo: 'segurar', objeto: 'caneca' }, { tipo: 'acao', nome: 'cafe', dur: 2.6 }, { tipo: 'loop', loop: null, dur: 2 + Math.random() * 3 }, { tipo: 'acao', nome: 'cafe', dur: 2.6 }, { tipo: 'fn', fn: voltar }]);
    }
    if (r < 0.8 && pessoas.length > 1) { // conversar com alguém que está livre
      const outros = pessoas.filter((o) => o !== c && !o.ocupadoModo && !o.b.sentado);
      const o = outros[Math.floor(Math.random() * outros.length)];
      if (o) {
        const op = o.pos(), lado = V(op.x + (Math.random() < 0.5 ? 0.55 : -0.55), 0, op.z + 0.25);
        const fala = ['Já comprou o presente?', 'Que frio hoje!', 'Bom dia!', 'Bora um cafezinho?', 'Adorei seu look!', 'Quem será que me tirou?'][Math.floor(Math.random() * 6)];
        c.fazer([{ tipo: 'ir', alvo: lado }, { tipo: 'olhar', alvo: () => o.pos() }, { tipo: 'falar', texto: fala }, { tipo: 'loop', loop: 'conversar', dur: 4, efeito: conversa, taxa: 0.5 }, { tipo: 'acao', nome: Math.random() < 0.5 ? 'rir' : 'acenar' }, { tipo: 'loop', loop: null, dur: 0.5 }]);
        o.fazer([{ tipo: 'olhar', alvo: () => c.pos() }, { tipo: 'esperar', dur: 2.5 }, { tipo: 'loop', loop: 'conversar', dur: 4 }, { tipo: 'acao', nome: 'rir' }, { tipo: 'loop', loop: null, dur: 0.5 }]);
        return;
      }
    }
    if (r < 0.9) { // olhar a árvore de Natal ou organizar presentes
      const alvo = P(1.8 + Math.random() * 0.4, 2.7 + Math.random() * 0.5);
      return c.fazer([{ tipo: 'ir', alvo }, { tipo: 'olhar', alvo: ARV }, { tipo: 'expressar', e: 'animado', seg: 3 }, { tipo: 'loop', loop: null, dur: 2.5 }, { tipo: 'segurar', objeto: 'presente' }, { tipo: 'ir', alvo: P(2.6 + Math.random(), 3.0 + Math.random() * .6) }, { tipo: 'acao', nome: 'entregar', dur: 2.2 }, { tipo: 'fn', fn: voltar }]);
    }
    const livreAlvo = P(2.7 + Math.random() * 1.2, 2.2 + Math.random() * 3); // passear pela área de convivência
    c.fazer([{ tipo: 'ir', alvo: livreAlvo }, { tipo: 'olhar', alvo: camPos().clone() }, { tipo: 'acao', nome: Math.random() < 0.5 ? 'acenar' : 'espreguicar', dur: 2.6 }]);
  }

  function definirPessoas(lista) {
    for (const p of pessoas) { g.remove(p.b.grupo); p.b.descartar(); const i = pontos.indexOf(p.b.grupo); if (i >= 0) pontos.splice(i, 1); }
    pessoas.length = 0;
    const livres = [P(3.95, 2.75), P(2.3, 2.6), P(3.2, 2.3), P(3.35, 4.2), P(2.9, 3.4), P(3.8, 3.6), P(3.35, 5.0), P(3.35, 6.0)];
    lista.slice(0, palco.fraco ? 9 : 14).forEach((p, i) => {
      const b = criarBoneco(p.avatar || {}, { sombra: i < (palco.fraco ? 7 : 12) }), mesa = MESAS.find((m) => m.dono === p.chave);
      const ini = mesa ? mesa.emPe : livres[i % livres.length];
      b.grupo.position.set(ini.x, 0, ini.z); b.grupo.rotation.y = mesa ? mesa.olhar : 0; g.add(b.grupo);
      b.grupo.userData.ponto = { id: 'pessoa', rotulo: p.nome, dica: p.eu ? 'Este é você' : (p.cargo || 'Clique para interagir'), pessoa: p };
      pontos.push(b.grupo);
      const c = novoControle(p, b, mesa); pessoas.push(c); etiqueta(c);
      if (p.frase && p.frase !== 'nenhuma') c.fraseTexto = p.fraseTexto;
      c.espera = 0.5 + i * 0.9 + Math.random() * 2; // começam em momentos diferentes
    });
  }

  // modos coletivos
  const todosLivres = () => pessoas.filter((p) => !p.interacao);
  const DURACAO_MODO = { festa: 24, cafe: 24, fofoca: 17 };
  let fimModoEm = Infinity;
  function modo(nome, opcoes = {}) {
    modoAtual = nome; tModo = 0; fimModoEm = DURACAO_MODO[nome] ?? Infinity;
    for (const c of pessoas) { c.ocupadoModo = nome !== 'livre'; c.b.loop = null; }
    if (nome === 'livre') { for (const c of pessoas) { c.b.sentado = false; c.b.segurar(c.objetoBase); c.fazer([]); c.espera = Math.random() * 3; } return; }
    if (nome === 'festa') {
      festejarLuzes(22); soltarConfete(FESTA_C, 18);
      todosLivres().forEach((c, i, arr) => { const a = (i / arr.length) * Math.PI * 2, alvo = V(FESTA_C.x + Math.cos(a) * .92, 0, FESTA_C.z + Math.sin(a) * .72);
        c.fazer([{ tipo: 'segurar', objeto: 'nenhum' }, { tipo: 'ir', alvo, correr: true }, { tipo: 'olhar', alvo: FESTA_C }, { tipo: 'expressar', e: 'rindo', seg: 14 }, { tipo: 'loop', loop: 'danca', dur: 14, efeito: notinhas, taxa: 0.7 }, { tipo: 'acao', nome: 'comemorar' }]); });
    }
    if (nome === 'cafe') {
      todosLivres().forEach((c, i) => { const alvo = CAFE[i % CAFE.length];
        c.fazer([{ tipo: 'ir', alvo }, { tipo: 'olhar', alvo: CROISSANT }, { tipo: 'segurar', objeto: 'caneca' }, { tipo: 'acao', nome: 'cafe', dur: 2.6 }, { tipo: 'falar', texto: ['Hmm, café da Deôla!', 'Croissant alguém?', 'Que pausa boa!', 'Café é vida.'][i % 4], seg: 3 }, { tipo: 'loop', loop: 'conversar', dur: 7, efeito: conversa, taxa: 0.3 }, { tipo: 'acao', nome: 'cafe', dur: 2.6 }, { tipo: 'fn', fn: () => c.b.segurar(c.objetoBase) }]); });
    }
    if (nome === 'descanso') {
      for (const c of pessoas) {
        const m = c.mesa && c.mesa.assento ? c.mesa : MESAS.find((mm) => mm.assento && !pessoas.some((o) => o !== c && o.mesa === mm)) || null;
        if (m) c.fazer([{ tipo: 'segurar', objeto: 'nenhum' }, { tipo: 'ir', alvo: m.assento }, { tipo: 'sentar', mesa: m }, { tipo: 'acao', nome: 'bocejar', dur: 2.6 }, { tipo: 'loop', loop: 'dormir', efeito: zzz, taxa: 0.9 }]);
        else c.fazer([{ tipo: 'ir', alvo: CAFE[Math.floor(Math.random() * CAFE.length)] }, { tipo: 'acao', nome: 'bocejar', dur: 2.6 }, { tipo: 'expressar', e: 'sonolento', seg: 999 }, { tipo: 'loop', loop: null, efeito: zzz, taxa: 0.5 }]);
      }
    }
    if (nome === 'fofoca') {
      const cands = pessoas.filter((c) => !c.eu); if (cands.length < 2) return fimModo();
      const [a, b] = cands.sort(() => Math.random() - 0.5); const ponto = P(3.0, 3.3);
      a.fazer([{ tipo: 'ir', alvo: ponto }, { tipo: 'olhar', alvo: V(ponto.x + 1, 0, ponto.z) }, { tipo: 'fn', fn: () => { a.b.ladoCochicho = -1; } }, { tipo: 'loop', loop: 'cochichar', dur: 9, efeito: conversa, taxa: 1.2 }, { tipo: 'acao', nome: 'rir' }]);
      b.fazer([{ tipo: 'ir', alvo: V(ponto.x + 0.52, 0, ponto.z) }, { tipo: 'olhar', alvo: ponto }, { tipo: 'expressar', e: 'surpreso', seg: 3 }, { tipo: 'fn', fn: () => emitir('exclamacao', cabecaDe(b)) }, { tipo: 'loop', loop: 'conversar', dur: 4 }, { tipo: 'expressar', e: 'desconfiado', seg: 6 }, { tipo: 'loop', loop: 'cochichar', dur: 5, efeito: conversa }, { tipo: 'acao', nome: 'rir' }]);
      for (const c of pessoas) if (c !== a && c !== b) { c.ocupadoModo = false; c.mais([{ tipo: 'olhar', alvo: ponto }, { tipo: 'expressar', e: 'desconfiado', seg: 4 }]); }
    }
    if (nome === 'surpresa') {
      const de = opcoes.de ? pessoas.find((p) => p.id === opcoes.de) : pessoas.find((p) => p.eu) || pessoas[0];
      const outros = pessoas.filter((p) => p !== de), para = opcoes.para ? pessoas.find((p) => p.id === opcoes.para) : outros[Math.floor(Math.random() * outros.length)];
      if (!de || !para) return fimModo();
      entregar(de, para, opcoes.item || 'presente', () => fimModo());
      for (const c of pessoas) if (c !== de && c !== para) c.ocupadoModo = false;
    }
    if (nome === 'selfie') {
      return new Promise((pronto) => {
        const lista = pessoas.slice(), n = lista.length, eu = lista.find((p) => p.eu) || lista[0];
        let chegaram = 0; const ok = () => { if (++chegaram === n) setTimeout(() => pronto(), 700); };
        lista.forEach((c, i) => { const alvo = foto(i, n);
          const pose = c === eu ? [{ tipo: 'segurar', objeto: 'celular' }, { tipo: 'loop', loop: 'selfie' }] : [{ tipo: 'segurar', objeto: 'nenhum' }, { tipo: 'fn', fn: () => { c.b.pose = ['acenando', 'comemorando', 'cintura', 'bracosCruzados'][i % 4]; } }];
          c.fazer([{ tipo: 'levantar' }, { tipo: 'loop', loop: null, dur: 0.1 }, { tipo: 'ir', alvo, correr: true }, { tipo: 'olhar', alvo: () => camPos().clone() }, { tipo: 'expressar', e: ['rindo', 'animado', 'feliz'][i % 3], seg: 8 }, ...pose, { tipo: 'fn', fn: ok }, { tipo: 'esperar', dur: 6 }, { tipo: 'fn', fn: () => { c.b.pose = c.b.dados.pose; if (c === eu) fimModo(); } }]); });
        setTimeout(() => { for (const c of lista) if (c.atual?.tipo === 'ir') c.tPasso = 99; }, 9000); // computador lento: quem não chegou "pula" para o lugar
        setTimeout(() => { if (chegaram < n) { chegaram = n - 1; ok(); } }, 14000);
      });
    }
    return null;
  }
  function fimModo() { if (modoAtual !== 'livre') modo('livre'); }
  // entrega de presente (ou café, biscoito...) de um personagem para outro
  function entregar(de, para, item = 'presente', fim) {
    const pp = para.pos(), lado = V(pp.x + 0.42, 0, pp.z + 0.36);
    de.interacao = true; para.interacao = true;
    para.fazer([{ tipo: 'levantar' }, { tipo: 'loop', loop: null, dur: 0.1 }, { tipo: 'olhar', alvo: () => de.pos() }, { tipo: 'esperar' }]);
    de.fazer([{ tipo: 'segurar', objeto: item === 'cafe' ? 'caneca' : 'presente' }, { tipo: 'ir', alvo: lado }, { tipo: 'olhar', alvo: () => para.pos() },
      { tipo: 'fn', fn: () => { para.fazer([{ tipo: 'olhar', alvo: () => de.pos() }, { tipo: 'acao', nome: 'surpresa', dur: 1.4 }, { tipo: 'segurar', objeto: item === 'cafe' ? 'caneca' : 'presente' }, { tipo: 'acao', nome: 'comemorar', dur: 2.4 }, { tipo: 'falar', texto: 'Obrigado(a)! ♥' }, { tipo: 'loop', loop: null, dur: 2 }, { tipo: 'fn', fn: () => { para.b.segurar(para.objetoBase); para.interacao = false; } }]); } },
      { tipo: 'acao', nome: 'entregar', dur: 2.2 }, { tipo: 'segurar', objeto: de.objetoBase }, { tipo: 'fn', fn: () => emitir('coracao', cabecaDe(de), { qtd: 4, alvo: cabecaDe(para) }) }, { tipo: 'acao', nome: 'acenar' }, { tipo: 'fn', fn: () => { de.interacao = false; fim?.(); } }]);
  }
  function festejarLuzes(seg = 4) { festa = seg; }


  // ----- câmera -----
  const retrato = () => innerWidth / innerHeight < .9;
  const VISTAS = {
    geral: () => (retrato() ? vis([3.02, -.35, 1.6], [3.12, 8, .5], 62) : vis([2.92, -.72, 1.74], [2.64, 8, .28], 47.5)), entrada: () => vis([4.95, 7.7, 2.1], [2.2, 2.2, .55], retrato() ? 70 : 54), intro: () => vis([2.92, -1.5, 1.98], [2.78, 8, .5], retrato() ? 58 : 40),
    festa: () => vis([3.05, .1, 1.85], [3.22, 3.0, .72], retrato() ? 66 : 50), cafe: () => vis([2.95, -.55, 1.6], [3.0, 2.2, .85], retrato() ? 66 : 50), fofoca: () => vis([3.2, 1.75, 1.45], [3.26, 3.4, .92], retrato() ? 60 : 44), selfie: () => vis([3.0, -.45, 2.05], [3.0, 2.5, .86], retrato() ? 70 : 50), dupla: () => vis([3.0, .35, 1.35], [3.0, 2.3, .90], retrato() ? 56 : 42),
  };
  const api = {
    grupo: g, pontos, pronta, pessoas, mesas: MESAS, emitir, modo, vista: (n) => VISTAS[n](),
    get modoAtual() { return modoAtual; },
    alternarNoite() { noite = !noite; return noite; },
    alternarLuminaria() { lampada = !lampada; return lampada; },
    acenderLuzes(v) { luzesLigadas = v; },
    festejar() { festejarLuzes(4); },
    foco(obj) {
      if (obj.userData.vista) return obj.userData.vista.map((v) => Object.assign(v.clone(), { fov: v.fov && retrato() ? v.fov * 1.3 : v.fov }));
      const c = obj.getWorldPosition(V()), d = P(3.1, 1.8, 1.6).sub(c).normalize(); c.fov = 40; return [c.clone().addScaledVector(d, 1.3), c];
    },
    focoMesa(c) {
      const p = c.pos().clone().setY(c.b.sentado ? 1.02 : .95), lado = p.x < 1.72 ? 1 : p.x > 4.9 ? -1 : 0, pos = lado ? V(p.x + lado * 1.75, 1.62, p.z + .75) : V(THREE.MathUtils.clamp(p.x + .25, 2.7, 4.0), 1.45, Math.min(p.z + 2.1, .9)); p.fov = lado ? 42 : 40; return [pos, p];
    },
    definirPessoas, entregar,
    pessoa: (id) => pessoas.find((p) => p.id === id),
    eu: () => pessoas.find((p) => p.eu),
    acordar() { if (modoAtual === 'descanso') { for (const c of pessoas) c.fazer([{ tipo: 'loop', loop: null, dur: 0.2 }, { tipo: 'acao', nome: 'espreguicar', dur: 3 }, { tipo: 'levantar' }]); modoAtual = 'livre'; for (const c of pessoas) c.ocupadoModo = false; } },
    destacar(alvo, dt) { for (const p of pontos) { const h = p.userData.halo; if (h) h.material.opacity += ((p === alvo ? .5 : 0) - h.material.opacity) * Math.min(1, dt * 10); } },
    /** Ações entre dois personagens (menu de interações). */
    interagir(tipo, deId, paraId, extra = {}) {
      const de = pessoas.find((p) => p.id === deId), para = pessoas.find((p) => p.id === paraId); if (!de || !para) return;
      const virar = (a, b) => ({ tipo: 'olhar', alvo: () => b.pos() });
      if (tipo === 'acenar') { de.fazer([virar(de, para), { tipo: 'acao', nome: 'acenar' }]); para.fazer([{ tipo: 'levantar' }, virar(para, de), { tipo: 'esperar', dur: 0.6 }, { tipo: 'acao', nome: 'acenar' }]); }
      if (tipo === 'cumprimentar' || tipo === 'abraco') {
        const pp = para.pos(), alvo = V(pp.x + (tipo === 'abraco' ? .30 : .44), 0, pp.z + (tipo === 'abraco' ? .20 : .28));
        para.fazer([{ tipo: 'levantar' }, { tipo: 'loop', loop: null, dur: 0.1 }, virar(para, de), { tipo: 'esperar' }]);
        de.fazer([{ tipo: 'ir', alvo }, virar(de, para), { tipo: 'fn', fn: () => { para.fazer([virar(para, de), tipo === 'abraco' ? { tipo: 'loop', loop: 'abraco', dur: 2.2 } : { tipo: 'acao', nome: 'cumprimentar' }, { tipo: 'loop', loop: null, dur: 0.1 }, { tipo: 'acao', nome: 'rir' }]); } }, tipo === 'abraco' ? { tipo: 'loop', loop: 'abraco', dur: 2.2 } : { tipo: 'acao', nome: 'cumprimentar' }, { tipo: 'loop', loop: null, dur: 0.1 }, { tipo: 'falar', texto: extra.texto || 'Oi! Tudo bem?' }]);
      }
      if (tipo === 'coracao') { de.fazer([virar(de, para), { tipo: 'acao', nome: 'beijo', dur: 1.8 }]); setTimeout(() => emitir('coracao', cabecaDe(de), { qtd: 5, alvo: cabecaDe(para) }), 700); para.fazer([{ tipo: 'esperar', dur: 1.8 }, virar(para, de), { tipo: 'expressar', e: 'envergonhado', seg: 3 }, { tipo: 'falar', texto: 'Ownnn! ♥' }, { tipo: 'acao', nome: 'acenar' }]); }
      if (tipo === 'dancar') {
        const pp = para.pos(), mx = P(3.25, 2.7);
        for (const [c, o, dx] of [[de, para, -0.36], [para, de, 0.36]]) c.fazer([{ tipo: 'levantar' }, { tipo: 'segurar', objeto: 'nenhum' }, { tipo: 'ir', alvo: V(mx.x + dx, 0, mx.z), correr: true }, virar(c, o), { tipo: 'expressar', e: 'rindo', seg: 10 }, { tipo: 'loop', loop: 'danca', dur: 10, efeito: notinhas, taxa: 1 }, { tipo: 'acao', nome: 'comemorar' }, { tipo: 'fn', fn: () => c.b.segurar(c.objetoBase) }]);
      }
      if (tipo === 'presente') entregar(de, para, extra.item || 'presente');
      if (tipo === 'mensagem') { de.fazer([virar(de, para), { tipo: 'segurar', objeto: 'celular' }, { tipo: 'loop', loop: null, dur: 1.5 }, { tipo: 'segurar', objeto: de.objetoBase }]); setTimeout(() => { emitir('fala', cabecaDe(para), { qtd: 2 }); para.b.expressar('surpreso', 2); }, 1600); }
      if (tipo === 'brincadeira') { de.fazer([virar(de, para), { tipo: 'expressar', e: 'desconfiado', seg: 3 }, { tipo: 'loop', loop: 'conversar', dur: 3 }]); para.fazer([{ tipo: 'levantar' }, virar(para, de), { tipo: 'expressar', e: 'animado', seg: 3 }, { tipo: 'acao', nome: 'rir' }]); }
      if (tipo === 'recebido') { // alguém me mandou algo pelo servidor: reação no meu personagem
        const icone = extra.icone || 'coracao'; emitir(icone, cabecaDe(para).add(V(0, 0.1, 0)), { qtd: icone === 'coracao' ? 6 : 3, espalhar: 0.4 }); para.fazer([{ tipo: 'expressar', e: icone === 'coracao' ? 'envergonhado' : 'surpreso', seg: 3 }, { tipo: 'acao', nome: icone === 'coracao' ? 'beijo' : 'comemorar' }]);
      }
    },
    /** Junta algumas pessoas lado a lado, de frente para a câmera, para uma foto. Termina quando todos chegam. */
    posar(ids) {
      return new Promise((pronto) => {
        const lista = ids.map((id) => pessoas.find((p) => p.id === id)).filter(Boolean), n = lista.length; let chegaram = 0;
        const ok = () => { if (++chegaram === n) setTimeout(pronto, 600); };
        lista.forEach((c, i) => { const alvo = P(3.0 + (i - (n - 1) / 2) * .62, 2.3); c.interacao = true;
          c.fazer([{ tipo: 'levantar' }, { tipo: 'segurar', objeto: 'nenhum' }, { tipo: 'ir', alvo, correr: true }, { tipo: 'olhar', alvo: camPos().clone() }, { tipo: 'expressar', e: i ? 'rindo' : 'animado', seg: 7 }, { tipo: 'fn', fn: () => { c.b.pose = i % 2 ? 'acenando' : 'comemorando'; ok(); } }, { tipo: 'esperar', dur: 5 }, { tipo: 'fn', fn: () => { c.b.pose = c.b.dados.pose; c.b.segurar(c.objetoBase); c.interacao = false; } }]); });
        setTimeout(() => { for (const c of lista) if (c.atual?.tipo === 'ir') c.tPasso = 99; }, 8000);
        setTimeout(() => { if (chegaram < n) { chegaram = n - 1; ok(); } }, 12000);
      });
    },
    pararPara(id) { const c = pessoas.find((p) => p.id === id); if (c && !c.eu) { c.fazer([{ tipo: 'levantar' }, { tipo: 'loop', loop: null, dur: 0.1 }, { tipo: 'olhar', alvo: camPos().clone() }, { tipo: 'acao', nome: 'acenar' }, { tipo: 'esperar', dur: 4 }]); } },
    atualizar(t, dt, red) {
      tModo += dt; if (modoAtual !== 'livre' && tModo > fimModoEm) fimModo();
      for (const f of animar) f(t, dt, red); luzDoDia(t, dt, red); if (festa > 0) festa -= dt;
      for (const c of pessoas) {
        if (!c.atual && c.passos.length) { c.atual = c.passos.shift(); iniciarPasso(c, c.atual); }
        if (c.atual) { if (passoTerminou(c, c.atual, dt)) c.atual = null; }
        else if (!red && modoAtual === 'livre' && !c.interacao && (c.espera -= dt) < 0) { planejar(c); c.espera = 1 + Math.random() * 2.5; }
        if (!c.atual && !c.b.andando) { let dif = c.rotAlvo - c.b.grupo.rotation.y; dif = Math.atan2(Math.sin(dif), Math.cos(dif)); c.b.grupo.rotation.y += dif * Math.min(1, dt * 5); }
        if (c.etiqueta) { c.etiqueta.visible = c.b.loop !== 'dormir'; c.etiqueta.position.y = c.b.topo() + .13; }
        c.b.atualizar(t, dt, { reduzido: red });
      }
    },
    apitar() { apito = 2.2; velTrem = .34; setTimeout(() => { velTrem = .16; }, 4000); },
    todosOlham() { for (const c of pessoas) c.fazer([{ tipo: 'levantar' }, { tipo: 'loop', loop: null, dur: 0.1 }, { tipo: 'olhar', alvo: camPos().clone() }, { tipo: 'acao', nome: 'acenar' }, { tipo: 'esperar', dur: 3 }]); },
  };
  return api;
}
