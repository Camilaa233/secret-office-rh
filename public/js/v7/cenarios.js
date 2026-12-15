// Cenas especiais (v7), modeladas no Blender (arte3d/cenas.py): o camarim e a sala do sorteio.
import * as THREE from 'three';
import { recursos, aparaSombra } from './sala.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const emPe = () => innerWidth / innerHeight < 0.9, comFov = (v, f) => Object.assign(v, { fov: f });
function sombra(luz, palco, lado, cima, baixo, perto, longe) {
  luz.castShadow = true; luz.shadow.mapSize.setScalar(palco.fraco ? 1024 : 2048); Object.assign(luz.shadow.camera, { left: -lado, right: lado, top: cima, bottom: -baixo, near: perto, far: longe });
  luz.shadow.bias = -0.0004; luz.shadow.normalBias = 0.014; luz.shadow.radius = 4;
}

export function criarCamarim(palco) {
  const g = new THREE.Group(); g.position.set(60, 0, 0); g.visible = false; g.add(recursos.pecas.camarim);
  const chao = aparaSombra(6, 5, 0.34); chao.position.y = 0.021; g.add(chao);
  const chave = new THREE.DirectionalLight('#fff3e2', 1.55), contra = new THREE.DirectionalLight('#ffd9a8', 1.2); chave.position.set(2.2, 4.2, 4.2); chave.target.position.set(0, 0.8, 0); contra.position.set(-3, 3.2, -3.5); contra.target.position.set(0, 1, 0);
  sombra(chave, palco, 1.8, 1.8, 1.8, 1, 12); g.add(new THREE.HemisphereLight('#fff6ea', '#c9a988', 1.0), chave, chave.target, contra, contra.target);
  const origem = g.position;
  return {
    grupo: g, palco: V(0, 0.018, 0),
    // lateral: desloca o olhar para o personagem ficar à direita da tela, deixando o catálogo à esquerda
    vista(zoom = 0, lateral = 0.9) {
      const alvo = V(-lateral * (1 - zoom * 0.75), 0.84 + zoom * 0.52, 0), dist = 8.2 - zoom * 5.4;
      return [origem.clone().add(alvo).add(V(0, 0.35 - zoom * 0.2, dist)), comFov(origem.clone().add(alvo), 24)];
    },
  };
}

export function criarSalaSorteio(palco) {
  const g = new THREE.Group(); g.position.set(-60, 0, 0); g.visible = false; const P = recursos.pecas;
  g.add(P.sorteio);
  // a caixa do segredo: corpo, tampa com dobradiça e laço preso à tampa
  const MESA = 1.046, ALT_TAMPA = 0.46, DOBRA = 0.42, GIRO = -0.35;
  const caixa = new THREE.Group(), tampa = P.caixa_tampa, laco = P.caixa_laco; caixa.add(P.caixa_corpo, tampa); tampa.add(laco); laco.position.y = 0.16; tampa.position.y = ALT_TAMPA; caixa.position.set(0, MESA, 0); caixa.rotation.y = GIRO; caixa.userData = { tampa, laco, alturaTampa: ALT_TAMPA }; g.add(caixa);
  const brilhoDentro = new THREE.Mesh(new THREE.CircleGeometry(0.37, 4, Math.PI / 4).rotateX(-Math.PI / 2).scale(1.35, 1, 1.35), new THREE.MeshBasicMaterial({ color: '#ffd487', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); brilhoDentro.position.y = 0.5; caixa.add(brilhoDentro);
  // chamas: posições iguais às das velas do Blender (x, z, altura)
  const velas = [[-0.88, -0.22, 1.40], [0.90, -0.30, 1.36]].map(([x, z, y]) => { const l = new THREE.PointLight('#ffab58', 1.2, 3.5, 2); l.position.set(x, y, z); g.add(l); return l; });
  const amb = new THREE.HemisphereLight('#ffe6c8', '#2a1c14', 0.32); g.add(amb);
  const foco = new THREE.SpotLight('#ffdcb0', 60, 16, 0.5, 0.75, 1.6); foco.position.set(2.5, 6.2, 4); foco.target.position.set(0, 1.2, 0); foco.castShadow = true; foco.shadow.mapSize.setScalar(palco.fraco ? 1024 : 2048); foco.shadow.camera.near = 2; foco.shadow.bias = -0.0004; foco.shadow.normalBias = 0.012; foco.shadow.radius = 5; g.add(foco, foco.target);
  const fundo = new THREE.SpotLight('#ffb878', 26, 12, 0.75, 1, 1.6); fundo.position.set(-5, 4.6, 3.4); fundo.target.position.set(-2.6, 1.0, -2.6); g.add(fundo, fundo.target);
  const dentro = new THREE.PointLight('#ffcf7a', 0, 9, 1.6); dentro.position.set(0, 1.75, 0); g.add(dentro);
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.3, 'rgba(255,214,130,.6)'); gr.addColorStop(1, 'rgba(255,214,130,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  // feixe de luz macio que sobe da caixa (sempre de frente para a câmera)
  const luzFeixe = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 192; const x = c.getContext('2d'), d = x.createImageData(128, 192);
    for (let j = 0; j < 192; j++) for (let i = 0; i < 128; i++) { const v = 1 - j / 191, meia = 0.15 + 0.31 * v, u = Math.abs(i / 127 - 0.5) / meia, k = Math.max(0, 1 - u * u) ** 1.6 * (1 - v) ** 1.3 * Math.min(1, v * 14); d.data.set([255, 255, 255, k * 255], (j * 128 + i) * 4); }
    x.putImageData(d, 0, 0); return new THREE.CanvasTexture(c);
  })();
  const feixe = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3.4), new THREE.MeshBasicMaterial({ color: '#ffd487', map: luzFeixe, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); feixe.position.y = 3.2; g.add(feixe);
  const N = palco.fraco ? 120 : 260, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3);
  const pMat = new THREE.PointsMaterial({ map: tex, size: 0.12, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const part = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), pMat); part.frustumCulled = false; g.add(part);
  const poeira = new Float32Array(180); for (let i = 0; i < 60; i++) poeira.set([(Math.random() - 0.5) * 7, 0.5 + Math.random() * 4, (Math.random() - 0.5) * 6], i * 3);
  const ar = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(poeira, 3)), new THREE.PointsMaterial({ map: tex, size: 0.06, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(ar);
  let explodiu = false;
  const vista = (p, a) => [g.position.clone().add(p), comFov(g.position.clone().add(a), emPe() ? 36 : 26)];
  return {
    grupo: g, caixa, dentro, foco, amb, feixe, alturaCaixa: MESA,
    get vistas() { return { longe: vista(V(0, 3.1, 9.2), V(0, 1.55, 0)), perto: vista(V(0.6, 2.4, 4.6), V(0, 1.45, 0)), revela: vista(V(0, 2.5, 5.0), V(0, 2.2, 0)) }; },
    soltarParticulas() {
      explodiu = true; pMat.opacity = 1;
      for (let i = 0; i < N; i++) { const a = Math.random() * 6.28, f = 0.4 + Math.random() * 1.6; pos.set([(Math.random() - 0.5) * 0.5, 1.7, (Math.random() - 0.5) * 0.5], i * 3); vel.set([Math.cos(a) * f, 1.2 + Math.random() * 2.6, Math.sin(a) * f], i * 3); }
    },
    reiniciar() {
      explodiu = false; pMat.opacity = 0; dentro.intensity = 0; feixe.material.opacity = 0; brilhoDentro.material.opacity = 0; foco.intensity = 60; amb.intensity = 0.32;
      tampa.position.set(0, ALT_TAMPA, 0); tampa.rotation.set(0, 0, 0); laco.scale.setScalar(1); laco.rotation.set(0, 0, 0); caixa.rotation.set(0, GIRO, 0); caixa.position.y = MESA;
    },
    /** A fita "afrouxa": o laço dá uma respirada e a tampa treme de leve (k de 0 a 1). O laço continua preso à tampa. */
    soltarLaco(k) { const p = Math.sin(k * Math.PI); laco.scale.set(1 + 0.07 * p, 1 - 0.1 * p, 1 + 0.07 * p); tampa.rotation.z = Math.sin(k * 30) * 0.012 * p; },
    /** A tampa abre para trás em dobradiça, levando o laço junto; a luz de dentro vaza pela fresta e cresce. */
    abrirTampa(k) {
      const e = k < 0.25 ? 0.06 * Math.sin((k / 0.25) * Math.PI / 2) : 0.06 + 0.94 * (1 - Math.pow(1 - (k - 0.25) / 0.75, 3)); // fresta, pausa curta e abre
      const a = -1.95 * e - (k > 0.85 ? Math.sin((k - 0.85) / 0.15 * Math.PI) * 0.05 : 0);
      tampa.rotation.set(a, 0, 0); tampa.position.set(0, ALT_TAMPA + Math.sin(-a) * DOBRA, -DOBRA + Math.cos(a) * DOBRA);
      dentro.intensity = 7 * e; feixe.material.opacity = 0.9 * Math.max(0, (e - 0.3) / 0.7); brilhoDentro.material.opacity = 0.55 * Math.min(1, e * 3);
    },
    atualizar(t, dt) {
      velas.forEach((l, i) => { l.intensity = 1.2 + Math.sin(t * 11 + i * 2) * 0.16 + Math.sin(t * 23 + i) * 0.08; });
      const a = ar.geometry.attributes.position; for (let i = 0; i < 60; i++) { let y = a.getY(i) + dt * 0.05; if (y > 4.5) y = 0.5; a.setY(i, y); } a.needsUpdate = true;
      if (brilhoDentro.material.opacity > 0) brilhoDentro.material.opacity = 0.5 * (0.92 + 0.08 * Math.sin(t * 9));
      if (explodiu) { for (let i = 0; i < N; i++) { vel[i * 3 + 1] -= dt * 0.9; for (let k = 0; k < 3; k++) { vel[i * 3 + k] *= 1 - dt * 0.7; pos[i * 3 + k] += vel[i * 3 + k] * dt; } if (pos[i * 3 + 1] < 1.1) vel[i * 3 + 1] = Math.abs(vel[i * 3 + 1]) * 0.3 + 0.1; } part.geometry.attributes.position.needsUpdate = true; }
    },
  };
}
