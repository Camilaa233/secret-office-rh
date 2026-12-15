// Cenários especiais: o camarim (personalização) e a sala do sorteio (revelação cinematográfica).
import * as THREE from 'three';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
import { mat } from './materiais.js';
import { peca, caixa, presente } from './escritorio.js';
import { presenteCarregado, caixinha, carregar, kenneyCarregado, kenney } from './ativos.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cil = (r1, r2, h, m, pai, x, y, z, seg = 28) => peca(new THREE.CylinderGeometry(r1, r2, h, seg), m, pai, x, y, z);

export function criarCamarim(palco) {
  const g = new THREE.Group(); g.position.set(60, 0, 0); g.visible = false;
  const madeira = mat.madeira('#b08257', 1, 1);
  peca(new THREE.CylinderGeometry(4.2, 4.2, 0.1, 64), mat.madeira('#a67b52', 2.4, 2.4, 7), g, 0, -0.05, 0).castShadow = false;
  // parede curva com papel de parede
  const parede = peca(new THREE.CylinderGeometry(4.2, 4.2, 4.2, 48, 1, true, Math.PI * 0.55, Math.PI * 0.9), mat.damasco('#e4d9c8', '#d3c4a9', 9, 4), g, 0, 2.1, 0); parede.material.side = THREE.BackSide; parede.castShadow = false;
  peca(new THREE.CylinderGeometry(1.5, 1.5, 0.04, 48), mat.trico('#A33D3D', 'flocos', '#F5EBDD', '#34483C', 5, 5), g, 0, 0.02, 0).castShadow = false; // tapete
  peca(new THREE.TorusGeometry(1.5, 0.035, 8, 60).rotateX(Math.PI / 2), mat.tecido('la', '#F5EBDD', 8, 1), g, 0, 0.03, 0);
  // espelho oval
  const esp = new THREE.Group(); esp.position.set(-1.9, 0, -2.5); esp.rotation.y = 0.55; g.add(esp);
  peca(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 40).scale(1, 1, 1.75).rotateX(Math.PI / 2), mat.ouro(), esp, 0, 1.55, 0);
  peca(new THREE.CircleGeometry(0.55, 40).scale(1, 1.75, 1), new THREE.MeshStandardMaterial({ color: '#f3f6f6', metalness: 1, roughness: 0.12, envMapIntensity: 3.2 }), esp, 0, 1.55, 0.035).castShadow = false;
  cil(0.04, 0.04, 0.5, mat.ouro(), esp, 0, 0.3, 0, 10); cil(0.34, 0.38, 0.06, mat.ouro(), esp, 0, 0.03, 0);
  // arara de roupas
  const arara = new THREE.Group(); arara.position.set(2.0, 0, -2.3); arara.rotation.y = -0.5; g.add(arara);
  const cromo = mat.metal('#c9a96b', 0.3);
  for (const s of [-1, 1]) { cil(0.03, 0.03, 1.9, cromo, arara, s * 0.9, 0.95, 0, 10); caixa(0.08, 0.05, 0.7, cromo, arara, s * 0.9, 0.03, 0, 0.02); }
  cil(0.025, 0.025, 1.8, cromo, arara, 0, 1.88, 0, 10).rotation.z = Math.PI / 2;
  [['#A33D3D', 'nordico'], ['#34483C', 'pinheiros'], ['#F5EBDD', 'flocos'], ['#7d2a2e', 'losangos'], ['#87936E', 'listras']].forEach(([c, e], i) => {
    const x = -0.66 + i * 0.33; peca(new THREE.TorusGeometry(0.05, 0.008, 6, 12, Math.PI), cromo, arara, x, 1.9, 0); caixa(0.07, 0.75, 0.5, mat.trico(c, e, c === '#F5EBDD' ? '#A33D3D' : '#F5EBDD', '#34483C', 1.5, 1.5), arara, x, 1.42, 0, 0.03);
  });
  // banco estofado, caixas de acessórios e cortina
  const banco = new THREE.Group(); banco.position.set(-2.3, 0, -0.6); g.add(banco);
  cil(0.42, 0.42, 0.22, mat.tecido('veludo', '#87936E', 2, 1), banco, 0, 0.42, 0, 32); cil(0.4, 0.36, 0.06, madeira, banco, 0, 0.29, 0, 32); for (let i = 0; i < 4; i++) cil(0.03, 0.02, 0.28, madeira, banco, Math.sin(i * 1.57 + 0.8) * 0.28, 0.14, Math.cos(i * 1.57 + 0.8) * 0.28, 8);
  const cx1 = presente(0.6, 0.4, 0.6, mat.papel('listras', '#F5EBDD', '#D8BD8B', 2, 2), '#A33D3D'); cx1.position.set(2.7, 0, -0.5); cx1.rotation.y = 0.4; g.add(cx1);
  const cx2 = presente(0.42, 0.3, 0.42, mat.papel('bolinhas', '#34483C', '#D5B47B', 2, 2), '#D5B47B'); cx2.position.set(2.65, 0.4, -0.5); cx2.rotation.y = -0.2; g.add(cx2);
  const pano = new THREE.PlaneGeometry(1.5, 3.6, 40, 10), pp = pano.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin((pp.getX(i) / 1.5 + 0.5) * Math.PI * 9) * 0.07);
  pano.computeVertexNormals(); const cortina = peca(pano, mat.tecido('linho', '#eadfca', 4, 5), g, 0.2, 1.9, -3.75); cortina.material.side = THREE.DoubleSide;
  for (let i = 0; i < 16; i++) { const a = -1.2 + i * 0.16; peca(new THREE.SphereGeometry(0.045, 10, 8), mat.luz(i % 2 ? '#ffd28a' : '#ffb38a', 2.2), g, Math.sin(a) * 4.05, 3.5 + Math.sin(i * 1.3) * 0.08 - Math.cos(a * 2.4) * 0.12, -Math.cos(a) * 4.05).castShadow = false; }
  g.add(new THREE.HemisphereLight('#fff0dc', '#7a5a48', 0.55));
  const chave = new THREE.DirectionalLight('#ffe2bf', 2.4); chave.position.set(3.5, 6, 6); chave.castShadow = true; chave.shadow.mapSize.setScalar(palco.fraco ? 1024 : 2048);
  Object.assign(chave.shadow.camera, { left: -4, right: 4, top: 5, bottom: -2, near: 1, far: 20 }); chave.shadow.bias = -0.0004; chave.shadow.normalBias = 0.02; chave.shadow.radius = 5; g.add(chave); chave.target.position.set(0, 0.8, 0); g.add(chave.target);
  const contra = new THREE.DirectionalLight('#ffc08a', 1.1); contra.position.set(-5, 3.5, -4); g.add(contra);
  const origem = g.position;
  return {
    grupo: g, palco: V(0, 0.04, 0),
    // lateral: desloca o olhar para o personagem ficar à direita da tela, deixando o catálogo à esquerda
    vista(zoom = 0, lateral = 0.9) {
      const alvo = V(-lateral * (1 - zoom * 0.75), 0.92 + zoom * 0.55, 0), dist = 9.2 - zoom * 5.4;
      return [origem.clone().add(alvo).add(V(0.0, 0.35 - zoom * 0.2, dist)), origem.clone().add(alvo)];
    },
  };
}

export function criarSalaSorteio(palco) {
  const g = new THREE.Group(); g.position.set(-60, 0, 0); g.visible = false;
  peca(new THREE.CylinderGeometry(7, 7, 0.1, 48), mat.madeira('#5d4330', 3, 3, 8), g, 0, -0.05, 0).castShadow = false;
  const fundo = peca(new THREE.CylinderGeometry(7, 7, 7, 40, 1, true), mat.tecido('veludo', '#1d2a23', 8, 4), g, 0, 3.4, 0); fundo.material.side = THREE.BackSide; fundo.castShadow = false;
  // mesa de madeira
  cil(1.35, 1.35, 0.09, mat.madeira('#8a6242', 1.5, 1.5), g, 0, 1.0, 0, 48); cil(0.12, 0.16, 0.95, mat.madeira('#6f4d33', 0.4, 1), g, 0, 0.5, 0, 16); cil(0.6, 0.66, 0.07, mat.madeira('#6f4d33', 1, 1), g, 0, 0.035, 0, 32);
  peca(new THREE.CylinderGeometry(0.95, 0.95, 0.012, 40), mat.tecido('linho', '#eadfca', 3, 3), g, 0, 1.052, 0).castShadow = false;
  // A caixinha 3D enviada pela organização; enquanto ela não carrega (ou se falhar), fica o presente feito em código.
  let caixaP = presente(0.8, 0.72, 0.8, mat.papel('estrelas', '#A33D3D', '#D5B47B', 1, 1), '#D5B47B'); caixaP.position.set(0, 1.06, 0); g.add(caixaP);
  const brilhoDentro = peca(new THREE.CircleGeometry(0.33, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd487', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), null, 0, 0, 0); brilhoDentro.castShadow = brilhoDentro.receiveShadow = false;
  presenteCarregado().then(() => { const c = caixinha(0.86); if (!c) return; g.remove(caixaP); caixaP = c; caixaP.position.set(0, 1.06, 0); caixaP.rotation.y = -0.35; g.add(caixaP); brilhoDentro.position.y = c.userData.alturaTampa - 0.02; caixaP.add(brilhoDentro); api.caixa = caixaP; }).catch(() => {});
  // fundo da sala do segredo: árvore estilizada com presentes e alguns pacotes no chão, na penumbra
  carregar('arvorePoly').then((gl) => { const a = gl.scene; a.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.material.envMapIntensity = 0.6; } }); const b = new THREE.Box3().setFromObject(a), t = b.getSize(V3()), e = 3.1 / t.y; a.scale.setScalar(e); const b2 = new THREE.Box3().setFromObject(a), c = b2.getCenter(V3()); a.position.set(-2.9 - c.x, -b2.min.y, -2.6 - c.z); a.rotation.y = 0.5; g.add(a); }).catch(() => {});
  kenneyCarregado().then(() => { for (const [n, x, z, h, r] of [['present-b-cube', 2.4, -1.9, 0.45, 0.3], ['present-b-rectangle', 2.9, -1.2, 0.35, -0.4], ['present-a-round', 2.1, -0.9, 0.3, 0.8], ['lantern', 3.2, -2.6, 1.1, 0], ['gingerbread-man', 0.55, 0.45, 0.13, -0.5]]) { const o = kenney(n); if (!o) continue; const b = new THREE.Box3().setFromObject(o); o.scale.setScalar(h / b.getSize(V3()).y); o.position.set(x, n.startsWith('ginger') ? 1.06 : 0, z); o.rotation.y = r; g.add(o); } }).catch(() => {});
  const ehModelo = () => caixaP.userData.alturaTampa !== undefined;
  const tampaBase = () => (ehModelo() ? caixaP.userData.alturaTampa : 0.72 * 0.78);
  // enfeites na mesa
  for (const [x, z, c] of [[-0.85, 0.45, '#D5B47B'], [0.8, 0.5, '#34483C'], [0.95, -0.2, '#A33D3D']]) peca(new THREE.SphereGeometry(0.09, 20, 16), mat.enfeite(c), g, x, 1.15, z);
  const vela = new THREE.Group(); vela.position.set(-0.95, 1.06, -0.2); g.add(vela); cil(0.07, 0.07, 0.22, mat.plastico('#f3ead9', 0.6), vela, 0, 0.11, 0, 16);
  const chama = peca(new THREE.SphereGeometry(0.025, 10, 8).scale(1, 1.8, 1), mat.luz('#ffc66b', 4), vela, 0, 0.27, 0); chama.castShadow = false;
  const luzVela = new THREE.PointLight('#ffb060', 3, 4, 2); luzVela.position.set(0, 0.35, 0); vela.add(luzVela);
  const amb = new THREE.HemisphereLight('#ffe6c8', '#2a1c14', 0.32); g.add(amb);
  const foco = new THREE.SpotLight('#ffdcb0', 60, 14, 0.5, 0.7, 1.6); foco.position.set(2.5, 6.5, 4); foco.target.position.set(0, 1.2, 0); foco.castShadow = true; foco.shadow.mapSize.setScalar(1024); foco.shadow.bias = -0.0005; foco.shadow.radius = 5; g.add(foco); g.add(foco.target);
  const dentro = new THREE.PointLight('#ffcf7a', 0, 9, 1.6); dentro.position.set(0, 1.7, 0); g.add(dentro);
  const feixe = peca(new THREE.CylinderGeometry(1.15, 0.36, 3.6, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd487', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), g, 0, 3.4, 0); feixe.castShadow = feixe.receiveShadow = false;
  const N = palco.fraco ? 120 : 260, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3);
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.3, 'rgba(255,214,130,.6)'); gr.addColorStop(1, 'rgba(255,214,130,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const pMat = new THREE.PointsMaterial({ map: tex, size: 0.12, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const part = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), pMat); part.frustumCulled = false; g.add(part);
  const poeira = new Float32Array(180); for (let i = 0; i < 60; i++) { poeira[i * 3] = (Math.random() - 0.5) * 7; poeira[i * 3 + 1] = 0.5 + Math.random() * 4; poeira[i * 3 + 2] = (Math.random() - 0.5) * 6; }
  const ar = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(poeira, 3)), new THREE.PointsMaterial({ map: tex, size: 0.07, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(ar);
  let explodiu = false;
  function soltarParticulas() { explodiu = true; pMat.opacity = 1; for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 0.5; pos[i * 3 + 1] = 1.7; pos[i * 3 + 2] = (Math.random() - 0.5) * 0.5; const a = Math.random() * 6.28, f = 0.4 + Math.random() * 1.6; vel[i * 3] = Math.cos(a) * f; vel[i * 3 + 1] = 1.2 + Math.random() * 2.6; vel[i * 3 + 2] = Math.sin(a) * f; } }
  const o = g.position;
  const api = {
    grupo: g, caixa: caixaP, dentro, foco, amb, feixe,
    vistas: { longe: [o.clone().add(V(0, 3.1, 9.5)), o.clone().add(V(0, 1.5, 0))], perto: [o.clone().add(V(0.6, 2.4, 4.6)), o.clone().add(V(0, 1.5, 0))], revela: [o.clone().add(V(0, 2.5, 5.0)), o.clone().add(V(0, 2.2, 0))] },
    soltarParticulas,
    reiniciar() { explodiu = false; pMat.opacity = 0; dentro.intensity = 0; feixe.material.opacity = 0; foco.intensity = 60; amb.intensity = 0.32; const u = caixaP.userData; u.tampa.position.set(0, tampaBase(), 0); u.tampa.rotation.set(0, 0, 0); u.laco.scale.setScalar(1); u.laco.rotation.set(0, 0, 0); u.laco.visible = true; caixaP.rotation.set(0, ehModelo() ? -0.35 : 0, 0); caixaP.position.y = 1.06; brilhoDentro.material.opacity = 0; },
    /** A fita "afrouxa": o laço dá uma respirada e a tampa treme de leve (k de 0 a 1). O laço continua preso à tampa. */
    soltarLaco(k) { const u = caixaP.userData, p = Math.sin(k * Math.PI); u.laco.visible = true; u.laco.scale.set(1 + 0.07 * p, 1 - 0.1 * p, 1 + 0.07 * p); u.tampa.rotation.z = Math.sin(k * 30) * 0.012 * p; },
    /** A tampa abre para trás em dobradiça, como uma caixa de verdade, levando o laço junto; a luz de dentro vaza pela fresta e cresce. */
    abrirTampa(k) {
      const u = caixaP.userData, b = tampaBase(), hz = ehModelo() ? 0.39 : 0.42;
      const e = k < 0.25 ? 0.06 * Math.sin((k / 0.25) * Math.PI / 2) : 0.06 + 0.94 * (1 - Math.pow(1 - (k - 0.25) / 0.75, 3)); // fresta, pausa curta e abre
      const a = -1.95 * e - (k > 0.85 ? Math.sin((k - 0.85) / 0.15 * Math.PI) * 0.05 : 0);
      u.tampa.rotation.set(a, 0, 0); u.tampa.position.set(0, b - Math.sin(a) * hz * 0 + (1 - Math.cos(a)) * 0, 0);
      u.tampa.position.y = b + Math.sin(-a) * hz; u.tampa.position.z = -hz + Math.cos(a) * hz;
      dentro.intensity = 60 * e; feixe.material.opacity = 0.42 * Math.max(0, (e - 0.3) / 0.7); brilhoDentro.material.opacity = 0.9 * Math.min(1, e * 3);
    },
    atualizar(t, dt) {
      chama.scale.y = 1.8 + Math.sin(t * 13) * 0.25; luzVela.intensity = 3 + Math.sin(t * 11) * 0.5;
      const a = ar.geometry.attributes.position; for (let i = 0; i < 60; i++) { let y = a.getY(i) + dt * 0.05; if (y > 4.5) y = 0.5; a.setY(i, y); } a.needsUpdate = true;
      if (brilhoDentro.material.opacity > 0) brilhoDentro.material.opacity = Math.max(0.35, brilhoDentro.material.opacity) * (0.92 + 0.08 * Math.sin(t * 9));
      if (explodiu) { for (let i = 0; i < N; i++) { vel[i * 3 + 1] -= dt * 0.9; for (let k = 0; k < 3; k++) { vel[i * 3 + k] *= 1 - dt * 0.7; pos[i * 3 + k] += vel[i * 3 + k] * dt; } if (pos[i * 3 + 1] < 1.1) vel[i * 3 + 1] = Math.abs(vel[i * 3 + 1]) * 0.3 + 0.1; } part.geometry.attributes.position.needsUpdate = true; }
    },
  };
  return api;
}
