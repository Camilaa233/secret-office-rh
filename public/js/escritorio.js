// O escritório natalino em miniatura: cenário isométrico com objetos clicáveis e os personagens do RH.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mat } from './materiais.js';
import { criarBoneco } from './boneco.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const COR = { pinheiro: '#34483C', oliva: '#87936E', vermelho: '#A33D3D', creme: '#F5EBDD', champagne: '#D8BD8B', madeira: '#86674F', ouro: '#D5B47B' };

export function peca(geo, material, pai, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; pai?.add(m); return m;
}
export const caixa = (w, h, d, material, pai, x, y, z, r = 0.03) => peca(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), material, pai, x, y, z);
const cil = (r1, r2, h, material, pai, x, y, z, seg = 24) => peca(new THREE.CylinderGeometry(r1, r2, h, seg), material, pai, x, y, z);

// Presente embrulhado: papel texturizado, fita de cetim em cruz e laço.
export function presente(w, h, d, papel, corFita = COR.ouro) {
  const g = new THREE.Group(), fita = mat.tecido('cetim', corFita, 1, 1);
  const corpo = caixa(w, h * 0.78, d, papel, g, 0, h * 0.39, 0, 0.02);
  const tampa = new THREE.Group(); tampa.position.y = h * 0.78; g.add(tampa);
  caixa(w * 1.06, h * 0.22, d * 1.06, papel, tampa, 0, h * 0.11, 0, 0.02);
  caixa(w * 0.16, h * 0.79, d * 1.012, fita, g, 0, h * 0.39, 0, 0.005); caixa(w * 1.012, h * 0.79, d * 0.16, fita, g, 0, h * 0.39, 0, 0.005);
  caixa(w * 0.16, h * 0.225, d * 1.075, fita, tampa, 0, h * 0.11, 0, 0.005); caixa(w * 1.075, h * 0.225, d * 0.16, fita, tampa, 0, h * 0.11, 0, 0.005);
  const laco = new THREE.Group(); laco.position.y = h * 0.22; tampa.add(laco);
  const s = Math.min(w, d) * 0.3;
  for (const lado of [-1, 1]) { const asa = peca(new THREE.TorusGeometry(s * 0.5, s * 0.16, 10, 20).scale(1, 0.62, 1.5), fita, laco, lado * s * 0.52, s * 0.3, 0); asa.rotation.set(0, Math.PI / 2, 0); asa.rotation.z = lado * 0.5; }
  peca(new THREE.SphereGeometry(s * 0.2, 12, 10), fita, laco, 0, s * 0.2, 0);
  for (const lado of [-1, 1]) { const p = caixa(s * 0.26, s * 0.03, s * 0.9, fita, laco, lado * s * 0.3, s * 0.03, s * 0.45, 0.004); p.rotation.y = lado * 0.5; }
  g.userData = { tampa, laco, corpo };
  return g;
}

function marcar(obj, id, rotulo, dica) { obj.userData.ponto = { id, rotulo, dica }; return obj; }

export function criarEscritorio(palco) {
  const g = new THREE.Group(), pontos = [], animar = [];
  const madeira = mat.madeira('#b08257', 1, 1), madeiraEscura = mat.madeira('#7a563a', 1, 1), cremeFosco = mat.plastico('#f1e8da', 0.85);
  const LX = 9.6, LZ = 7.6, ALT = 4.3;

  // ----- base, piso e paredes -----
  caixa(LX + 0.7, 0.5, LZ + 0.7, cremeFosco, g, 0, -0.27, 0, 0.16);
  const piso = peca(new THREE.BoxGeometry(LX, 0.06, LZ), mat.madeira('#a67b52', 2.4, 2.4, 7), g, 0, 0.0, 0); piso.castShadow = false;
  const parede = mat.damasco('#e4d9c8', '#d3c4a9', 9, 4), paredeL = mat.damasco('#e4d9c8', '#d3c4a9', 7, 4);
  const pf = peca(new THREE.PlaneGeometry(LX, ALT), parede, g, 0, ALT / 2, -LZ / 2 + 0.001); pf.castShadow = false;
  const pl = peca(new THREE.PlaneGeometry(LZ, ALT), paredeL, g, -LX / 2 + 0.001, ALT / 2, 0); pl.rotation.y = Math.PI / 2; pl.castShadow = false;
  caixa(LX + 0.7, ALT + 0.2, 0.34, cremeFosco, g, 0, ALT / 2 - 0.05, -LZ / 2 - 0.17, 0.12);
  caixa(0.34, ALT + 0.2, LZ + 0.36, cremeFosco, g, -LX / 2 - 0.17, ALT / 2 - 0.05, -0.17, 0.12);
  caixa(LX, 0.22, 0.05, mat.madeira('#efe6d8', 2, 0.2), g, 0, 0.14, -LZ / 2 + 0.03, 0.01); // rodapés
  caixa(0.05, 0.22, LZ, mat.madeira('#efe6d8', 2, 0.2), g, -LX / 2 + 0.03, 0.14, 0, 0.01);

  // ----- tapete de tricô -----
  const tapete = peca(new THREE.CylinderGeometry(2.25, 2.25, 0.035, 56), mat.trico(COR.creme, 'losangos', COR.oliva, COR.vermelho, 5, 5), g, 0.5, 0.05, 0.9); tapete.castShadow = false;
  peca(new THREE.TorusGeometry(2.25, 0.03, 8, 70).rotateX(Math.PI / 2), mat.tecido('la', COR.pinheiro, 8, 1), g, 0.5, 0.06, 0.9);

  // ----- janelas com cortinas -----
  // Céu do entardecer visto pelas janelas, com neve caindo lá fora (textura animada, a mesma nas duas janelas).
  const janelaNeve = (() => {
    const L = 128, A = 188, c = document.createElement('canvas'); c.width = L; c.height = A; const x = c.getContext('2d');
    const fundo = document.createElement('canvas'); fundo.width = L; fundo.height = A; const f = fundo.getContext('2d'), gr = f.createLinearGradient(0, 0, 0, A);
    gr.addColorStop(0, '#2c3350'); gr.addColorStop(0.45, '#8a5a6a'); gr.addColorStop(0.75, '#e79a62'); gr.addColorStop(1, '#f6cf8f'); f.fillStyle = gr; f.fillRect(0, 0, L, A);
    const altura = (i, base, amp, fase) => base - amp * (0.5 + 0.5 * Math.sin(i / L * 5.2 + fase)) - amp * 0.4 * Math.sin(i / L * 13 + fase * 2);
    const colina = (base, amp, fase, c1, c2) => {
      f.beginPath(); f.moveTo(0, A); for (let i = 0; i <= L; i += 4) f.lineTo(i, altura(i, base, amp, fase)); f.lineTo(L, A); f.closePath();
      const g = f.createLinearGradient(0, base - amp * 1.4, 0, A); g.addColorStop(0, c1); g.addColorStop(1, c2); f.fillStyle = g; f.fill();
    };
    colina(A * 0.86, 7, 1.2, 'rgba(196,160,170,.55)', 'rgba(230,200,190,.6)'); // colina distante coberta de neve
    for (const [px, s] of [[14, 1], [22, 0.7], [90, 0.9], [101, 1.2], [112, 0.75]]) { // pinheirinhos com neve no alto
      const by = altura(px, A * 0.86, 7, 1.2) + 1;
      f.fillStyle = 'rgba(84,70,86,.6)'; f.beginPath(); f.moveTo(px, by - 9 * s); f.lineTo(px - 3.2 * s, by); f.lineTo(px + 3.2 * s, by); f.fill();
      f.fillStyle = 'rgba(246,232,226,.7)'; f.beginPath(); f.moveTo(px, by - 9 * s); f.lineTo(px - 1.3 * s, by - 5.5 * s); f.lineTo(px + 1.3 * s, by - 5.5 * s); f.fill();
    }
    colina(A * 0.93, 5, 3.1, '#f7e6d8', '#ecd2c0');
    const ponto = document.createElement('canvas'); ponto.width = ponto.height = 8;
    { const p = ponto.getContext('2d'), g = p.createRadialGradient(4, 4, 0, 4, 4, 4); g.addColorStop(0, 'rgba(255,248,240,1)'); g.addColorStop(0.5, 'rgba(255,248,240,.55)'); g.addColorStop(1, 'rgba(255,248,240,0)'); p.fillStyle = g; p.fillRect(0, 0, 8, 8); }
    const fl = Array.from({ length: 90 }, () => { const z = Math.random(); return { x: Math.random() * L, y: Math.random() * A, z, t: 1.2 + z * z * 3.2, v: 7 + z * z * 34, a: 0.45 + z * 0.5, f: 0.4 + Math.random(), fa: Math.random() * 6 }; }).sort((p, q) => p.z - q.z);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    let acum = 0, tt = 0;
    function desenhar(dt, red) {
      tt += dt; const vel = red ? 0.25 : 1, vento = (5 + 4 * Math.sin(tt * 0.21) + 3 * Math.sin(tt * 0.53 + 1)) * vel;
      x.drawImage(fundo, 0, 0);
      for (const p of fl) {
        p.y += p.v * vel * dt; p.x += vento * (0.4 + p.z) * dt;
        if (p.y > A + 3) { p.y = -3; p.x = Math.random() * L; }
        if (p.x > L + 3) p.x -= L + 6; else if (p.x < -3) p.x += L + 6;
        const sx = p.x + Math.sin(tt * p.f + p.fa) * (1 + p.z * 2) * (red ? 0.3 : 1);
        x.globalAlpha = p.a; x.drawImage(ponto, sx - p.t / 2, p.y - p.t / 2, p.t, p.t);
      }
      x.globalAlpha = 1; tex.needsUpdate = true;
    }
    desenhar(0, true);
    return { tex, atualizar(dt, red) { acum += dt; if (acum < 1 / 30) return; desenhar(acum, red); acum = 0; } };
  })();
  const matCeu = new THREE.MeshBasicMaterial({ map: janelaNeve.tex, toneMapped: false });
  const linho = mat.tecido('linho', '#eadfca', 3, 4), neve = (() => {
    const tl = new THREE.TextureLoader(), cor = tl.load('/texturas/neve_cor.jpg'), rug = tl.load('/texturas/neve_rug.jpg'); cor.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: cor, roughnessMap: rug, bumpMap: rug, bumpScale: 0.6, roughness: 1 });
  })();
  const janelas = [];
  function janela(x) {
    const j = new THREE.Group(); j.position.set(x, 2.45, -LZ / 2 + 0.03); g.add(j);
    const vidro = peca(new THREE.PlaneGeometry(1.5, 2.2), matCeu, j, 0, 0, 0.0); vidro.castShadow = false;
    for (const [w, h, px, py] of [[1.7, 0.1, 0, 1.15], [1.7, 0.1, 0, -1.15], [0.1, 2.4, -0.8, 0], [0.1, 2.4, 0.8, 0], [0.05, 2.3, 0, 0], [1.6, 0.05, 0, 0.38], [1.6, 0.05, 0, -0.38]]) caixa(w, h, 0.1, madeira, j, px, py, 0.05, 0.015);
    caixa(1.9, 0.07, 0.24, madeira, j, 0, -1.22, 0.12, 0.02);
    peca(new THREE.SphereGeometry(0.5, 20, 10).scale(1.75, 0.14, 0.2), neve, j, 0, -1.16, 0.12); // neve no peitoril (textura enviada)
    cil(0.035, 0.035, 2.5, madeira, j, 0, 1.42, 0.22).rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) { peca(new THREE.SphereGeometry(0.06, 12, 10), madeira, j, s * 1.27, 1.42, 0.22);
      const pano = new THREE.PlaneGeometry(0.62, 2.75, 28, 10), p = pano.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.62 + 0.5, v = p.getY(i) / 2.75 + 0.5; p.setZ(i, Math.sin(u * Math.PI * 7) * 0.05 * (0.7 + 0.3 * (1 - v))); p.setX(i, p.getX(i) * (0.82 + 0.18 * (1 - v))); }
      pano.computeVertexNormals(); const cortina = peca(pano, linho, j, s * 0.86, 0.02, 0.22); cortina.material.side = THREE.DoubleSide;
    }
    janelas.push(marcar(vidro, 'janela', 'Janela', 'Alternar dia e noite')); pontos.push(vidro);
    return j;
  }
  janela(-1.15); janela(2.35);

  // ----- relógio de parede -----
  const relogio = new THREE.Group(); relogio.position.set(0.6, 3.45, -LZ / 2 + 0.06); g.add(relogio);
  cil(0.42, 0.42, 0.08, madeiraEscura, relogio, 0, 0, 0, 40).rotation.x = Math.PI / 2;
  const mostrador = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f7f0e3'; x.fillRect(0, 0, 256, 256);
    x.fillStyle = '#34483C'; x.font = '600 26px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) x.fillText(String(i), 128 + Math.sin(i * Math.PI / 6) * 96, 128 - Math.cos(i * Math.PI / 6) * 96);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  peca(new THREE.CircleGeometry(0.36, 40), new THREE.MeshStandardMaterial({ map: mostrador, roughness: 0.7 }), relogio, 0, 0, 0.045).castShadow = false;
  const pH = caixa(0.03, 0.2, 0.01, mat.plastico('#2a2a2a'), relogio, 0, 0, 0.055, 0.004), pM = caixa(0.02, 0.3, 0.01, mat.plastico('#2a2a2a'), relogio, 0, 0, 0.06, 0.004);
  pH.geometry.translate(0, 0.09, 0); pM.geometry.translate(0, 0.13, 0);
  peca(new THREE.TorusGeometry(0.42, 0.035, 10, 48), mat.ouro(), relogio);
  animar.push(() => { const d = new Date(); pH.rotation.z = -((d.getHours() % 12) + d.getMinutes() / 60) * Math.PI / 6; pM.rotation.z = -d.getMinutes() * Math.PI / 30; });
  pontos.push(marcar(relogio, 'relogio', 'Relógio', 'Contagem regressiva'));

  // ----- mesa de trabalho com computador -----
  const mesa = new THREE.Group(); mesa.position.set(2.5, 0, -2.75); g.add(mesa);
  caixa(3.2, 0.09, 1.25, mat.madeira('#c49a6c', 2, 0.8), mesa, 0, 1.2, 0, 0.02);
  for (const [x, z] of [[-1.5, -0.52], [1.5, -0.52], [-1.5, 0.52], [1.5, 0.52]]) caixa(0.1, 1.16, 0.1, madeira, mesa, x, 0.6, z, 0.015);
  caixa(3.0, 0.1, 0.06, madeira, mesa, 0, 0.42, -0.52, 0.01); caixa(0.06, 0.1, 1.0, madeira, mesa, -1.5, 0.42, 0, 0.01); caixa(0.06, 0.1, 1.0, madeira, mesa, 1.5, 0.42, 0, 0.01);
  caixa(1.0, 0.3, 0.9, mat.madeira('#c49a6c', 1, 0.5), mesa, -0.95, 1.0, 0.05, 0.02); peca(new THREE.SphereGeometry(0.03, 10, 8), mat.ouro(), mesa, -0.95, 1.0, 0.52);
  const pc = new THREE.Group(); pc.position.set(0.25, 1.245, -0.15); mesa.add(pc);
  const bege = mat.plastico('#e9e2d2', 0.55);
  caixa(0.95, 0.16, 0.8, bege, pc, 0, 0.08, 0, 0.02); caixa(0.86, 0.72, 0.7, bege, pc, 0, 0.56, -0.03, 0.06);
  const telaPc = (() => {
    const c = document.createElement('canvas'); c.width = 320; c.height = 240; const x = c.getContext('2d'); x.fillStyle = '#14251d'; x.fillRect(0, 0, 320, 240);
    x.fillStyle = '#d8bd8b'; x.font = 'italic 600 30px Georgia'; x.textAlign = 'center'; x.fillText('The Secret', 160, 100); x.fillText('Office', 160, 138);
    x.fillStyle = '#87936E'; x.font = '15px Georgia'; x.fillText('RH · Natal 2026', 160, 176);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  caixa(0.7, 0.54, 0.04, mat.plastico('#2a2a2a', 0.3), pc, 0, 0.58, 0.33, 0.03);
  peca(new THREE.PlaneGeometry(0.62, 0.46), new THREE.MeshStandardMaterial({ map: telaPc, emissive: '#ffffff', emissiveMap: telaPc, emissiveIntensity: 0.9, roughness: 0.2 }), pc, 0, 0.58, 0.352).castShadow = false;
  for (const [x, y, c] of [[0.36, 0.8, '#f1d77a'], [-0.37, 0.36, '#f1d77a'], [0.38, 0.42, '#f3b6a0']]) { const p = peca(new THREE.PlaneGeometry(0.11, 0.11), mat.plastico(c, 0.9), pc, x, y, 0.356); p.rotation.z = (x + y) * 0.5; p.castShadow = false; }
  caixa(0.14, 0.01, 0.03, mat.plastico('#3a3a3a'), pc, 0.25, 0.1, 0.4, 0.004); peca(new THREE.SphereGeometry(0.012, 8, 6), mat.luz('#7dd87d', 1.5), pc, -0.36, 0.1, 0.405);
  const teclado = caixa(0.86, 0.05, 0.3, bege, mesa, 0.25, 1.27, 0.38, 0.015); teclado.rotation.x = 0.08;
  const teclas = new THREE.InstancedMesh(new RoundedBoxGeometry(0.045, 0.02, 0.045, 1, 0.006), mat.plastico('#f6f1e6', 0.5), 60), mx = new THREE.Matrix4();
  for (let i = 0; i < 60; i++) { mx.makeRotationX(0.08); mx.setPosition(0.25 - 0.38 + (i % 15) * 0.054, 1.305 - Math.floor(i / 15) * 0.006 + 0.01, 0.28 + Math.floor(i / 15) * 0.058); teclas.setMatrixAt(i, mx); }
  teclas.castShadow = true; mesa.add(teclas);
  peca(new THREE.SphereGeometry(0.07, 14, 10).scale(0.8, 0.5, 1.2), bege, mesa, 0.95, 1.265, 0.4);
  pontos.push(marcar(pc, 'computador', 'Computador', 'Meu perfil'));
  // livros, luminária, caneca, planta
  const corLivro = ['#87936E', '#A33D3D', '#D8BD8B', '#34483C', '#86674F', '#c9a27a'];
  [[-0.95, 1.2, 0.5, 0.42, 0.07, 0.3, 0], [-0.93, 1.27, 0.48, 0.4, 0.06, 0.28, 0.15], [-0.96, 1.33, 0.5, 0.36, 0.05, 0.26, -0.1]].forEach(([x, y, z, w, h, d, r], i) => { const l = caixa(w, h, d, mat.tecido('linho', corLivro[i], 1, 1), mesa, x, y, z - 0.75, 0.008); l.rotation.y = r; caixa(w - 0.02, h - 0.016, d - 0.01, mat.plastico('#f4eee0', 0.9), mesa, x + 0.012, y, z - 0.745, 0.004).rotation.y = r; });
  const lum = new THREE.Group(); lum.position.set(-0.45, 1.245, -0.38); mesa.add(lum);
  const vermBrilho = mat.ceramica('#b8322f');
  cil(0.16, 0.18, 0.04, vermBrilho, lum, 0, 0.02, 0); const haste = cil(0.014, 0.014, 0.62, mat.metal('#3a3a3a', 0.4), lum, 0.06, 0.33, 0); haste.rotation.z = -0.2;
  const cupula = new THREE.Group(); cupula.position.set(0.16, 0.66, 0.02); cupula.rotation.set(0.5, 0, -0.95); lum.add(cupula);
  peca(new THREE.CylinderGeometry(0.07, 0.19, 0.24, 24, 1, true), vermBrilho, cupula).material.side = THREE.DoubleSide;
  peca(new THREE.SphereGeometry(0.07, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), vermBrilho, cupula, 0, 0.12, 0);
  const lampada = peca(new THREE.SphereGeometry(0.06, 12, 10), mat.luz('#ffd9a0', 3), cupula, 0, -0.06, 0); lampada.castShadow = false;
  const luzMesa = new THREE.PointLight('#ffb070', 9, 5, 2); luzMesa.position.set(0.3, 0.5, 0.2); lum.add(luzMesa);
  pontos.push(marcar(lum, 'luminaria', 'Luminária', 'Acender e apagar'));
  const caneca = new THREE.Group(); caneca.position.set(1.15, 1.245, 0.1); mesa.add(caneca);
  cil(0.075, 0.065, 0.16, mat.ceramica('#f7f1e6'), caneca, 0, 0.08, 0); cil(0.062, 0.062, 0.01, mat.plastico('#3b2416', 0.25), caneca, 0, 0.155, 0);
  peca(new THREE.TorusGeometry(0.045, 0.014, 8, 16, Math.PI), mat.ceramica('#f7f1e6'), caneca, 0.075, 0.08, 0).rotation.z = -Math.PI / 2;
  pontos.push(marcar(caneca, 'caneca', 'Caneca de café', 'Movido a café e planilhas'));
  const vapor = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3)), new THREE.PointsMaterial({ color: '#ffffff', size: 0.05, transparent: true, opacity: 0.35, depthWrite: false }));
  caneca.add(vapor); animar.push((t) => { const p = vapor.geometry.attributes.position; for (let i = 0; i < 6; i++) { const k = (t * 0.25 + i / 6) % 1; p.setXYZ(i, Math.sin(k * 6 + i) * 0.03, 0.17 + k * 0.32, Math.cos(k * 5 + i) * 0.03); } p.needsUpdate = true; });
  function planta(pai, x, y, z, s = 1) {
    const p = new THREE.Group(); p.position.set(x, y, z); p.scale.setScalar(s); pai.add(p);
    cil(0.15, 0.11, 0.24, mat.ceramica('#a8302e'), p, 0, 0.12, 0); cil(0.13, 0.13, 0.02, mat.plastico('#3b2a1c', 1), p, 0, 0.235, 0);
    const folha = mat.plastico('#3f7a4a', 0.55);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, h = 0.3 + (i % 3) * 0.14, f = peca(new THREE.SphereGeometry(0.16, 10, 8).scale(0.55, 0.06, 1), folha, p, Math.sin(a) * 0.14, 0.26 + h, Math.cos(a) * 0.14); f.rotation.set(-0.6 - (i % 3) * 0.2, a, 0); cil(0.008, 0.008, h, folha, p, Math.sin(a) * 0.06, 0.24 + h / 2, Math.cos(a) * 0.06, 6).rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); }
    return p;
  }
  planta(mesa, 1.3, 1.245, -0.35);

  // ----- cadeira vermelha -----
  const cadeira = new THREE.Group(); cadeira.position.set(2.6, 0, -1.55); cadeira.rotation.y = Math.PI + 0.5; g.add(cadeira);
  const estofado = mat.tecido('veludo', '#a8393a', 2, 2), cromo = mat.metal('#c9ccd1', 0.22);
  caixa(0.78, 0.16, 0.74, estofado, cadeira, 0, 0.86, 0, 0.07); caixa(0.74, 0.62, 0.14, estofado, cadeira, 0, 1.42, -0.36, 0.07).rotation.x = -0.1;
  cil(0.04, 0.04, 0.5, cromo, cadeira, 0, 0.55, 0); cil(0.07, 0.07, 0.2, mat.plastico('#2a2a2a', 0.4), cadeira, 0, 0.4, 0);
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, perna = cil(0.03, 0.03, 0.5, cromo, cadeira, Math.sin(a) * 0.25, 0.2, Math.cos(a) * 0.25, 10); perna.rotation.set(Math.PI / 2 - 0.25, a, 0, 'YXZ'); peca(new THREE.SphereGeometry(0.06, 12, 10), mat.plastico('#1f1f1f', 0.4), cadeira, Math.sin(a) * 0.48, 0.09, Math.cos(a) * 0.48); }
  for (const s of [-1, 1]) { caixa(0.07, 0.05, 0.42, mat.plastico('#2a2a2a', 0.45), cadeira, s * 0.43, 1.14, 0, 0.02); cil(0.018, 0.018, 0.26, cromo, cadeira, s * 0.43, 1.0, 0.1, 8); cil(0.018, 0.018, 0.5, cromo, cadeira, s * 0.4, 1.1, -0.3, 8); }

  // ----- aparador do café (pães da Dona Deôla) -----
  const apa = new THREE.Group(); apa.position.set(-1.15, 0, -3.3); g.add(apa);
  caixa(2.1, 0.95, 0.75, mat.madeira('#a2764d', 1.4, 0.7), apa, 0, 0.56, 0, 0.03); caixa(2.2, 0.06, 0.82, mat.madeira('#c49a6c', 1.5, 0.6), apa, 0, 1.06, 0, 0.02);
  for (const x of [-0.52, 0.52]) { caixa(0.94, 0.74, 0.03, mat.madeira('#b08257', 0.7, 0.7), apa, x, 0.57, 0.38, 0.02); peca(new THREE.SphereGeometry(0.03, 10, 8), mat.ouro(), apa, x - Math.sign(x) * 0.36, 0.6, 0.41); }
  for (const [x, z] of [[-0.95, -0.28], [0.95, -0.28], [-0.95, 0.28], [0.95, 0.28]]) cil(0.04, 0.03, 0.1, madeiraEscura, apa, x, 0.05, z, 10);
  const prato = new THREE.Group(); prato.position.set(-0.55, 1.09, 0.1); apa.add(prato);
  cil(0.3, 0.2, 0.03, mat.ceramica('#f7f1e6'), prato, 0, 0.015, 0, 32);
  const massa = new THREE.MeshPhysicalMaterial({ color: '#c8873c', roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.4 });
  function croissant(x, z, r) { const c = new THREE.Group(); c.position.set(x, 0.07, z); c.rotation.y = r; prato.add(c); for (let i = -3; i <= 3; i++) { const a = i * 0.36, s = 1 - Math.abs(i) * 0.2; const m = peca(new THREE.SphereGeometry(0.06, 12, 10).scale(0.85 * s + 0.2, s, s), massa, c, Math.sin(a) * 0.13, 0, Math.cos(a) * 0.13 - 0.1); m.rotation.y = a; } return c; }
  croissant(-0.06, 0.03, 0.4); croissant(0.1, -0.08, 2.3);
  pontos.push(marcar(prato, 'croissant', 'Croissants', 'Fresquinhos da Dona Deôla'));
  const garrafa = new THREE.Group(); garrafa.position.set(0.15, 1.09, -0.05); apa.add(garrafa);
  cil(0.11, 0.12, 0.42, mat.metal('#c9ccd1', 0.25), garrafa, 0, 0.21, 0); cil(0.07, 0.1, 0.08, mat.plastico('#2a2a2a', 0.4), garrafa, 0, 0.46, 0); peca(new THREE.TorusGeometry(0.09, 0.016, 8, 16, Math.PI), mat.plastico('#2a2a2a', 0.4), garrafa, 0.12, 0.24, 0).rotation.z = -Math.PI / 2;
  const radio = new THREE.Group(); radio.position.set(0.72, 1.09, 0.02); radio.rotation.y = -0.2; apa.add(radio);
  caixa(0.52, 0.32, 0.2, mat.madeira('#8a5a36', 0.5, 0.4), radio, 0, 0.16, 0, 0.05); peca(new THREE.CircleGeometry(0.1, 24), mat.tecido('linho', '#cdbb98', 2, 2), radio, -0.1, 0.16, 0.101).castShadow = false;
  for (const y of [0.22, 0.1]) cil(0.035, 0.035, 0.03, mat.ouro(), radio, 0.14, y, 0.1, 16).rotation.x = Math.PI / 2;
  cil(0.006, 0.006, 0.4, cromo, radio, 0.2, 0.5, -0.05, 6).rotation.z = -0.3;
  pontos.push(marcar(radio, 'radio', 'Rádio', 'Ligar a música'));
  const sino = new THREE.Group(); sino.position.set(-0.05, 1.09, 0.26); apa.add(sino);
  peca(new THREE.LatheGeometry([[0.001, 0.13], [0.03, 0.125], [0.05, 0.09], [0.06, 0.04], [0.085, 0.005], [0.09, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 24), mat.ouro(), sino); peca(new THREE.SphereGeometry(0.016, 8, 6), mat.ouro(), sino, 0, 0.14, 0);
  pontos.push(marcar(sino, 'sino', 'Sino', 'Chamar a atenção de todos'));

  // ----- guarda-roupa, estante e porta (parede esquerda) -----
  const guarda = new THREE.Group(); guarda.position.set(-4.3, 0, -0.35); guarda.rotation.y = Math.PI / 2; g.add(guarda);
  caixa(1.7, 3.0, 0.75, mat.madeira('#9a6f49', 1, 2), guarda, 0, 1.56, 0, 0.04); caixa(1.82, 0.1, 0.82, madeiraEscura, guarda, 0, 3.1, 0, 0.03);
  for (const s of [-1, 1]) { caixa(0.8, 2.6, 0.04, mat.madeira('#b08257', 0.6, 1.8), guarda, s * 0.41, 1.62, 0.385, 0.02); caixa(0.56, 1.0, 0.02, mat.madeira('#9a6f49', 0.5, 0.8), guarda, s * 0.41, 2.3, 0.41, 0.03); caixa(0.56, 1.0, 0.02, mat.madeira('#9a6f49', 0.5, 0.8), guarda, s * 0.41, 1.1, 0.41, 0.03); peca(new THREE.SphereGeometry(0.035, 10, 8), mat.ouro(), guarda, s * 0.08, 1.65, 0.43); }
  for (const x of [-0.7, 0.7]) for (const z of [-0.28, 0.28]) cil(0.05, 0.035, 0.1, madeiraEscura, guarda, x, 0.05, z, 10);
  const cabide = peca(new THREE.TorusGeometry(0.22, 0.05, 10, 30), mat.plastico('#3d6a45', 0.8), guarda, 0, 2.55, 0.45); // guirlanda
  for (let i = 0; i < 7; i++) peca(new THREE.SphereGeometry(0.03, 8, 6), mat.enfeite(i % 2 ? '#A33D3D' : '#D5B47B'), cabide, Math.sin(i * 0.9) * 0.22, Math.cos(i * 0.9) * 0.22, 0.045);
  pontos.push(marcar(guarda, 'guarda-roupa', 'Guarda-roupa', 'Personalizar meu personagem'));
  const estante = new THREE.Group(); estante.position.set(-4.42, 0, 1.6); estante.rotation.y = Math.PI / 2; g.add(estante);
  caixa(1.5, 2.6, 0.06, madeira, estante, 0, 1.3, -0.2, 0.01); for (const s of [-1, 1]) caixa(0.07, 2.6, 0.5, madeira, estante, s * 0.75, 1.3, 0, 0.015);
  for (let n = 0; n < 5; n++) caixa(1.5, 0.06, 0.5, madeira, estante, 0, 0.06 + n * 0.63, 0, 0.012);
  let sd = 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 4; n++) { let x = -0.66; while (x < 0.6) { const w = 0.05 + rnd() * 0.07, h = 0.36 + rnd() * 0.18; if (rnd() < 0.82) { const l = caixa(w, h, 0.3, mat.tecido('linho', corLivro[Math.floor(rnd() * 6)], 1, 1), estante, x + w / 2, 0.09 + n * 0.63 + h / 2, 0.02, 0.008); if (rnd() < 0.12) l.rotation.z = 0.22; } x += w + 0.008; } }
  caixa(0.4, 0.3, 0.32, mat.papel('listras', '#e9dcc0', '#c9b48a'), estante, 0.35, 2.76, 0.02, 0.02); planta(estante, -0.4, 2.61, 0.02, 0.8);
  pontos.push(marcar(estante, 'estante', 'Estante de arquivos', 'Curiosidades e “Quem será?”'));
  const porta = new THREE.Group(); porta.position.set(-4.76, 0, 3.05); porta.rotation.y = Math.PI / 2; g.add(porta);
  caixa(1.2, 2.7, 0.08, mat.madeira('#7a563a', 0.8, 2), porta, 0, 1.38, 0.3, 0.02); for (const y of [0.75, 1.95]) caixa(0.8, 0.9, 0.03, mat.madeira('#86674F', 0.6, 0.8), porta, 0, y, 0.345, 0.03);
  peca(new THREE.SphereGeometry(0.05, 12, 10), mat.ouro(), porta, 0.45, 1.3, 0.37);
  pontos.push(marcar(porta, 'porta', 'Porta', 'Sair do escritório'));

  // ----- quadro -----
  const quadro = new THREE.Group(); quadro.position.set(4.0, 2.9, -LZ / 2 + 0.06); g.add(quadro);
  caixa(0.9, 0.7, 0.06, mat.ouro(), quadro, 0, 0, 0, 0.02); peca(new THREE.PlaneGeometry(0.76, 0.56), mat.papel('estrelas', COR.pinheiro, COR.champagne, 1.5, 1.2), quadro, 0, 0, 0.035).castShadow = false;

  // ----- correio natalino -----
  const correio = new THREE.Group(); correio.position.set(3.95, 0, 1.3); correio.rotation.y = -0.5; g.add(correio);
  const vermCx = mat.ceramica('#a8302e');
  cil(0.36, 0.4, 0.14, mat.plastico('#2a2a2a', 0.5), correio, 0, 0.07, 0); cil(0.3, 0.3, 1.25, vermCx, correio, 0, 0.76, 0, 32);
  peca(new THREE.SphereGeometry(0.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.7, 1), vermCx, correio, 0, 1.38, 0);
  peca(new THREE.TorusGeometry(0.305, 0.025, 8, 32).rotateX(Math.PI / 2), mat.ouro(), correio, 0, 1.36, 0); peca(new THREE.TorusGeometry(0.305, 0.025, 8, 32).rotateX(Math.PI / 2), mat.ouro(), correio, 0, 0.2, 0);
  caixa(0.3, 0.05, 0.06, mat.plastico('#1c1c1c', 0.3), correio, 0, 1.12, 0.28, 0.01);
  const carta = caixa(0.24, 0.16, 0.012, mat.plastico('#f7f1e6', 0.9), correio, 0.02, 1.16, 0.31, 0.004); carta.rotation.set(-0.5, 0, 0.1);
  peca(new THREE.SphereGeometry(0.34, 20, 10).scale(1, 0.25, 1), neve, correio, 0, 1.58, 0);
  pontos.push(marcar(correio, 'correio', 'Correio natalino', 'Cartas anônimas'));

  // ----- câmera fotográfica no tripé -----
  const camf = new THREE.Group(); camf.position.set(4.05, 0, 2.95); camf.rotation.y = -2.2; g.add(camf);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, p = cil(0.02, 0.014, 1.35, madeiraEscura, camf, Math.sin(a) * 0.22, 0.64, Math.cos(a) * 0.22, 8); p.rotation.set(-0.33 * Math.cos(a), 0, 0.33 * Math.sin(a)); }
  caixa(0.34, 0.24, 0.2, mat.tecido('couro', '#2b2422', 1, 1), camf, 0, 1.42, 0, 0.03); cil(0.085, 0.095, 0.16, mat.metal('#2a2a2a', 0.3), camf, 0, 1.42, 0.16, 24).rotation.x = Math.PI / 2;
  peca(new THREE.CircleGeometry(0.07, 20), new THREE.MeshPhysicalMaterial({ color: '#0e1420', roughness: 0.02, clearcoat: 1 }), camf, 0, 1.42, 0.242).castShadow = false; caixa(0.1, 0.05, 0.08, mat.metal('#c9ccd1', 0.3), camf, 0.08, 1.56, 0, 0.01);
  pontos.push(marcar(camf, 'camera', 'Câmera', 'Foto do meu personagem'));

  // ----- árvore de Natal e presentes -----
  const arvore = new THREE.Group(); arvore.position.set(-3.4, 0, -2.45); g.add(arvore);
  const luzArvore = new THREE.PointLight('#ffc27a', 9, 6.5, 2); luzArvore.position.set(0.6, 1.8, 0.8); arvore.add(luzArvore);
  const piscas = []; let estrela = null;
  function arvoreSimples() { // usada se o modelo não carregar
    const f = mat.plastico('#2f5a3a', 0.8); for (let i = 0; i < 5; i++) peca(new THREE.ConeGeometry(1.25 - i * 0.22, 0.95, 20), f, arvore, 0, 0.9 + i * 0.55, 0);
    cil(0.14, 0.16, 0.5, madeiraEscura, arvore, 0, 0.25, 0);
  }
  const carregador = new GLTFLoader(); carregador.setMeshoptDecoder(MeshoptDecoder);
  const pronta = new Promise((ok) => carregador.load('/modelos/arvore.glb', (gltf) => {
    const m = gltf.scene, caixaB = new THREE.Box3(); let folhas = null;
    m.updateMatrixWorld(true);
    m.traverse((o) => { if (o.isMesh && /folhagem/i.test(o.material.name)) folhas = o; });
    const ref = new THREE.Box3().setFromObject(folhas || m), centro = ref.getCenter(V());
    const remover = [];
    m.traverse((o) => { if (!o.isMesh) return; caixaB.setFromObject(o); if (Math.abs(caixaB.getCenter(V()).x - centro.x) > 6) return remover.push(o); // peça solta fora da árvore
      o.castShadow = true; o.receiveShadow = true; const n = o.material.name;
      if (/PISCA_PISCA/.test(n)) { o.material = mat.luz('#ffd28a', 2.6); o.castShadow = false; piscas.push(o.material); }
      else if (/bolinha_1/.test(n)) o.material = mat.enfeite('#b0302f'); else if (/bolinha_2/.test(n)) o.material = mat.enfeite('#D5B47B');
      else if (/folhagem/.test(n)) o.material = new THREE.MeshStandardMaterial({ color: '#2f5a37', roughness: 0.75 }); else if (/galhos/.test(n)) o.material = mat.plastico('#4a3524', 0.9);
      else if (/vaso/.test(n)) o.material = mat.ceramica('#a8302e'); else if (/METAL/.test(n)) o.material = mat.metal('#3d4a3f', 0.5);
    });
    for (const o of remover) o.removeFromParent();
    const total = new THREE.Box3().setFromObject(m), tam = total.getSize(V()), s = 3.35 / tam.y, c = total.getCenter(V());
    m.scale.setScalar(s); m.position.set(-c.x * s, -total.min.y * s, -c.z * s); arvore.add(m);
    estrela = peca(new THREE.OctahedronGeometry(0.2, 0).scale(1, 1.25, 0.45), mat.luz('#f3cf7a', 1.6), arvore, 0, 3.48, 0); ok();
  }, undefined, () => { arvoreSimples(); ok(); }));
  pontos.push(marcar(arvore, 'arvore', 'Árvore de Natal', 'Sugestões de presentes'));
  const presentes = new THREE.Group(); g.add(presentes);
  const papeis = [mat.papel('listras', '#A33D3D', '#F5EBDD', 2, 2), mat.papel('estrelas', '#34483C', '#D5B47B', 1, 1), mat.papel('bolinhas', '#87936E', '#F5EBDD', 2, 2), mat.papel('estrelas', '#A33D3D', '#D5B47B', 1, 1), mat.papel('listras', '#F5EBDD', '#A33D3D', 2, 2), mat.papel('bolinhas', '#7d2a2e', '#D8BD8B', 2, 2)];
  [[-2.0, -2.35, 0.55, 0.5, 0.55, 0.2, 0], [-2.55, -1.3, 0.75, 0.5, 0.6, -0.3, 1], [-3.45, -1.05, 0.5, 0.4, 0.5, 0.5, 2], [-1.85, -1.55, 0.42, 0.34, 0.42, 0.9, 3], [-4.1, -1.5, 0.45, 0.7, 0.45, 0.1, 4], [-2.9, -0.75, 0.36, 0.28, 0.36, -0.6, 5]]
    .forEach(([x, z, w, h, d, r, i]) => { const p = presente(w, h, d, papeis[i], i % 2 ? '#D5B47B' : i === 0 ? '#34483C' : '#A33D3D'); p.position.set(x, 0.03, z); p.rotation.y = r; presentes.add(p); });
  pontos.push(marcar(presentes, 'presentes', 'Presentes', 'O sorteio e o meu segredo'));

  // ----- partículas douradas no ar -----
  const N = palco.fraco ? 40 : 90, pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pp[i * 3] = (Math.random() - 0.5) * LX; pp[i * 3 + 1] = 0.4 + Math.random() * 4; pp[i * 3 + 2] = (Math.random() - 0.5) * LZ; }
  const brilho = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,236,190,1)'); gr.addColorStop(0.3, 'rgba(255,220,150,.5)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const poeira = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pp, 3)), new THREE.PointsMaterial({ map: brilho, size: 0.11, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
  g.add(poeira);
  animar.push((t, dt, red) => { if (red) return; const p = poeira.geometry.attributes.position; for (let i = 0; i < N; i++) { let y = p.getY(i) + dt * 0.06; if (y > 4.4) y = 0.4; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t * 0.5 + i) * dt * 0.03); } p.needsUpdate = true; });

  // ----- iluminação cinematográfica quente -----
  const hemi = new THREE.HemisphereLight('#ffe9cf', '#6b4a38', 0.42); g.add(hemi);
  const sol = new THREE.DirectionalLight('#ffd3a1', 2.1); sol.position.set(7, 11, 8); sol.castShadow = true;
  sol.shadow.mapSize.setScalar(palco.fraco ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 34 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03; sol.shadow.radius = 5;
  g.add(sol); g.add(sol.target);
  const contra = new THREE.DirectionalLight('#9fb4d8', 0.5); contra.position.set(-6, 6, 9); g.add(contra);
  const luzJanela = new THREE.PointLight('#ffb37a', 5, 9, 2); luzJanela.position.set(0.6, 2.6, -2.6); g.add(luzJanela);
  let noite = false, luzesLigadas = 1, festa = 0;
  function aplicarLuz() {
    hemi.intensity = noite ? 0.16 : 0.42; sol.intensity = noite ? 0.4 : 2.1; sol.color.set(noite ? '#8fa3d6' : '#ffd3a1'); contra.intensity = noite ? 0.3 : 0.5;
    luzJanela.intensity = noite ? 2 : 5; luzJanela.color.set(noite ? '#7f95c8' : '#ffb37a'); matCeu.color.set(noite ? '#39405f' : '#ffffff');
  }
  const api = {
    grupo: g, pontos, pronta, pessoas: [],
    vistas: { geral: [V(13.4, 10.9, 15.2), V(-0.2, 1.45, -0.4)], intro: [V(26, 20, 30), V(-0.2, 1.4, -0.4)] },
    alternarNoite() { noite = !noite; aplicarLuz(); return noite; },
    alternarLuminaria() { const on = luzMesa.intensity > 0; luzMesa.intensity = on ? 0 : 9; lampada.material.emissiveIntensity = on ? 0 : 3; return !on; },
    acenderLuzes(v) { luzesLigadas = v; },
    festejar() { festa = 4; },
    foco(obj) { // posição de câmera para se aproximar de um objeto
      const b = new THREE.Box3().setFromObject(obj), c = b.getCenter(V()), s = Math.max(2.4, b.getSize(V()).length() * 1.6);
      return [c.clone().add(V(0.62, 0.5, 0.72).multiplyScalar(s * 1.9)), c];
    },
    definirPessoas(lista, max = palco.fraco ? 6 : 14) {
      for (const p of api.pessoas) { g.remove(p.b.grupo); p.b.descartar(); }
      api.pessoas = [];
      const vagas = [[0.5, 1.1], [-1.2, 0.6], [2.0, 0.3], [-0.4, 2.3], [1.5, 2.2], [-2.2, 1.8], [3.0, 1.6], [0.6, -0.6], [-1.9, -0.4], [2.9, -0.4], [-3.0, 0.6], [-0.9, 3.1], [2.4, 3.1], [-2.9, 2.9]];
      lista.slice(0, max).forEach((p, i) => {
        const b = criarBoneco(p.avatar || {}, { sombra: i < 8 }), [x, z] = vagas[i % vagas.length];
        b.grupo.position.set(x, 0.07, z); b.grupo.rotation.y = 0.5 + (i ? (Math.random() - 0.5) * 1.2 : 0); g.add(b.grupo);
        b.grupo.userData.ponto = { id: 'pessoa', rotulo: p.nome, dica: p.eu ? 'Este é você' : 'Acenar', pessoa: p };
        pontos.push(b.grupo);
        api.pessoas.push({ ...p, b, casa: V(x, 0.07, z), destino: null, espera: 3 + Math.random() * 8, proxAcao: 4 + Math.random() * 9 });
      });
    },
    atualizar(t, dt, red) {
      janelaNeve.atualizar(dt, red);
      for (const f of animar) f(t, dt, red);
      const pisca = luzesLigadas * (red ? 1 : 0.75 + 0.25 * Math.sin(t * 2.2)) * (festa > 0 ? 1 + Math.sin(t * 18) * 0.6 : 1);
      for (const m of piscas) m.emissiveIntensity = 2.6 * pisca;
      luzArvore.intensity = 9 * luzesLigadas * (red ? 1 : 0.9 + 0.1 * Math.sin(t * 3.1)); if (estrela) { estrela.material.emissiveIntensity = 1.6 * luzesLigadas; if (!red) estrela.rotation.y = t * 0.6; }
      if (festa > 0) festa -= dt;
      for (const p of api.pessoas) {
        if (!red && !p.eu) { // os colegas passeiam de vez em quando
          if (p.destino) {
            const d = p.destino.clone().sub(p.b.grupo.position); d.y = 0; const dist = d.length();
            if (dist < 0.06) { p.destino = null; p.b.andando = false; p.espera = 7 + Math.random() * 14; }
            else { d.normalize(); p.b.grupo.position.addScaledVector(d, Math.min(dist, dt * 0.75)); const alvo = Math.atan2(d.x, d.z); let dif = alvo - p.b.grupo.rotation.y; dif = Math.atan2(Math.sin(dif), Math.cos(dif)); p.b.grupo.rotation.y += dif * Math.min(1, dt * 6); }
          } else if ((p.espera -= dt) < 0) { const a = Math.random() * Math.PI * 2, r = 0.5 + Math.random() * 0.7; p.destino = p.casa.clone().add(V(Math.sin(a) * r, 0, Math.cos(a) * r)); p.destino.x = Math.max(-3.4, Math.min(3.4, p.destino.x)); p.destino.z = Math.max(-1.0, Math.min(3.3, p.destino.z)); p.b.andando = true; }
          if (!p.destino && (p.proxAcao -= dt) < 0) { p.b.tocar(['acenar', 'espreguicar', 'cafe'][Math.floor(Math.random() * 3)]); p.proxAcao = 9 + Math.random() * 14; }
        }
        p.b.atualizar(t, dt, { reduzido: red });
      }
    },
    todosOlham() { for (const p of api.pessoas) { p.destino = null; p.b.andando = false; p.b.grupo.rotation.y = Math.atan2(15.5 - p.b.grupo.position.x, 17.5 - p.b.grupo.position.z); p.b.tocar('acenar'); } },
  };
  aplicarLuz();
  return api;
}
