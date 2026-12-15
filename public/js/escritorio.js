// O escritório natalino do RH em miniatura: cenário com objetos clicáveis, as mesas da equipe e os personagens vivos
// (rotina própria, navegação desviando de móveis e colegas, modos coletivos e interações).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mat } from './materiais.js';
import { criarBoneco, criarObjeto } from './boneco.js';
import { kenneyCarregado, kenney, presenteCarregado, caixinha, modeloCarregado, modelo, MODELOS } from './ativos.js';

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


// Texto em plaquinha (nome nas mesas e etiquetas): fonte da marca, sempre em caixa alta.
function textura(w, h, desenhar) { const c = document.createElement('canvas'); c.width = w; c.height = h; desenhar(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const FONTE_TITULO = '"VTC Marsha", "Arial Black", sans-serif', FONTE_TEXTO = 'Wigrum, "Helvetica Neue", Arial, sans-serif';

// ---------- desenho dos efeitos (corações, Zzz, notas, conversa, brilho) ----------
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

export function criarEscritorio(palco) {
  const g = new THREE.Group(), pontos = [], animar = [];
  const madeira = mat.madeira('#b08257', 1, 1), madeiraEscura = mat.madeira('#7a563a', 1, 1), cremeFosco = mat.plastico('#f1e8da', 0.85), cromo = mat.metal('#c9ccd1', 0.22);
  const LX = 18, LZ = 12.5, ALT = 4.6;
  const corLivro = ['#87936E', '#A33D3D', '#D8BD8B', '#34483C', '#86674F', '#c9a27a'];

  // ----- base, piso e paredes -----
  caixa(LX + 0.7, 0.5, LZ + 0.7, cremeFosco, g, 0, -0.27, 0, 0.16);
  const texPiso = (u, cor) => { const t = new THREE.TextureLoader().load(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 3.5); t.anisotropy = 8; if (cor) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const piso = peca(new THREE.BoxGeometry(LX, 0.06, LZ), new THREE.MeshStandardMaterial({ map: texPiso('/assets/textures/carvalho_cor.jpg', true), normalMap: texPiso('/assets/textures/carvalho_normal.jpg'), roughnessMap: texPiso('/assets/textures/carvalho_rug.jpg'), roughness: 0.9 }), g, 0, 0.0, 0); piso.castShadow = false;
  // Teto com luminárias retangulares e as duas paredes "cortadas": só aparecem para quem está DENTRO da sala (vista da entrada).
  const dentro = (geo, x, y, z, rx, ry, m = parede) => { const p = new THREE.Mesh(geo, m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.receiveShadow = false; g.add(p); return p; };
  const parede = new THREE.MeshStandardMaterial({ color: '#f6f1e9', roughness: 0.92 }), paredeL = parede, branco = new THREE.MeshStandardMaterial({ color: '#f7f5f0', roughness: 0.55 }), grafite = new THREE.MeshStandardMaterial({ color: '#26282b', roughness: 0.45 });
  const pf = peca(new THREE.PlaneGeometry(LX, ALT), parede, g, 0, ALT / 2, -LZ / 2 + 0.001); pf.castShadow = false;
  const pl = peca(new THREE.PlaneGeometry(LZ, ALT), paredeL, g, -LX / 2 + 0.001, ALT / 2, 0); pl.rotation.y = Math.PI / 2; pl.castShadow = false;
  caixa(LX + 0.7, ALT + 0.2, 0.34, cremeFosco, g, 0, ALT / 2 - 0.05, -LZ / 2 - 0.17, 0.12);
  caixa(0.34, ALT + 0.2, LZ + 0.36, cremeFosco, g, -LX / 2 - 0.17, ALT / 2 - 0.05, -0.17, 0.12);
  caixa(LX, 0.22, 0.05, mat.madeira('#efe6d8', 4, 0.2), g, 0, 0.14, -LZ / 2 + 0.03, 0.01);
  caixa(0.05, 0.22, LZ, mat.madeira('#efe6d8', 3, 0.2), g, -LX / 2 + 0.03, 0.14, 0, 0.01);
  dentro(new THREE.PlaneGeometry(LX, LZ), 0, ALT, 0, Math.PI / 2, 0, new THREE.MeshStandardMaterial({ color: '#f4f2ee', roughness: 0.95 }));
  dentro(new THREE.PlaneGeometry(LX, ALT), 0, ALT / 2, LZ / 2, 0, Math.PI); dentro(new THREE.PlaneGeometry(LZ, ALT), LX / 2, ALT / 2, 0, 0, -Math.PI / 2);
  const matPainel = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff4e0', emissiveIntensity: 1.6 }), paineis = [];
  for (const px of [-5.6, -1.2, 3.2]) for (const pz of [-3.4, 1.6]) { dentro(new THREE.PlaneGeometry(1.9, 0.75), px, ALT - 0.01, pz, Math.PI / 2, 0, matPainel); dentro(new THREE.PlaneGeometry(2.0, 0.85), px, ALT - 0.005, pz, Math.PI / 2, 0, new THREE.MeshStandardMaterial({ color: '#c9c7c0', roughness: 0.5 })); }
  for (const [pz, c1] of [[-2.2, '#6f8f5a'], [0.6, '#c9833a']]) { const q = new THREE.Group(); q.position.set(LX / 2 - 0.03, 2.6, pz); q.rotation.y = -Math.PI / 2; g.add(q); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), grafite); const i = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.54), new THREE.MeshStandardMaterial({ color: c1, roughness: 0.8 })); i.position.z = 0.005; q.add(f, i); }

  // ----- tapete de tricô na área de convivência -----
  const tapete = peca(new THREE.CylinderGeometry(2.5, 2.5, 0.035, 60), mat.trico('#F5EBDD', 'losangos', '#d8a26a', '#A33D3D', 6, 6), g, 0.6, 0.05, 4.1); tapete.castShadow = false; tapete.scale.z = 0.72;
  peca(new THREE.TorusGeometry(2.5, 0.03, 8, 80).rotateX(Math.PI / 2), mat.tecido('la', '#643719', 8, 1), g, 0.6, 0.06, 4.1).scale.z = 0.72;

  // ----- janelas com cortinas e neve lá fora -----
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
    const tl = new THREE.TextureLoader(), cor = tl.load('/assets/textures/neve_cor.jpg'), rug = tl.load('/assets/textures/neve_rug.jpg'); cor.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: cor, roughnessMap: rug, bumpMap: rug, bumpScale: 0.6, roughness: 1 });
  })();
  function janela(zj) {
    const madeira = branco; // esquadria branca
    const j = new THREE.Group(); j.position.set(-LX / 2 + 0.03, 2.55, zj); j.rotation.y = Math.PI / 2; g.add(j);
    const vidro = peca(new THREE.PlaneGeometry(1.5, 2.2), matCeu, j, 0, 0, 0.0); vidro.castShadow = false;
    for (const [w, h, px, py] of [[1.7, 0.1, 0, 1.15], [1.7, 0.1, 0, -1.15], [0.1, 2.4, -0.8, 0], [0.1, 2.4, 0.8, 0], [0.05, 2.3, 0, 0], [1.6, 0.05, 0, 0.38], [1.6, 0.05, 0, -0.38]]) caixa(w, h, 0.1, madeira, j, px, py, 0.05, 0.015);
    caixa(1.9, 0.07, 0.24, madeira, j, 0, -1.22, 0.12, 0.02);
    peca(new THREE.SphereGeometry(0.5, 20, 10).scale(1.75, 0.14, 0.2), neve, j, 0, -1.16, 0.12);
    // persiana horizontal entreaberta (dá para ver a neve lá fora)
    caixa(1.66, 0.07, 0.07, grafite, j, 0, 1.08, 0.13, 0.01);
    { const N = 17, lam = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 0.012, 0.075), new THREE.MeshStandardMaterial({ color: '#4b4038', roughness: 0.6 }), N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 0.5);
      for (let i = 0; i < N; i++) { m4.compose(V(0, 1.0 - i * 0.128, 0.13), q, V(1, 1, 1)); lam.setMatrixAt(i, m4); } lam.castShadow = true; j.add(lam);
      for (const sx of [-0.55, 0.55]) cil(0.004, 0.004, 2.1, mat.plastico('#d8d2c8', 0.8), j, sx, 0, 0.135, 5); }
    // guirlanda de luzinhas no alto da janela
    for (let i = 0; i < 11; i++) { const u = i / 10, l = peca(new THREE.SphereGeometry(0.035, 8, 6), mat.luz(i % 2 ? '#ffd28a' : '#ffb38a', 2.2), j, -1.25 + u * 2.5, 1.32 - Math.sin(u * Math.PI) * 0.18, 0.26); l.castShadow = false; luzinhas.push(l.material); }
    pontos.push(marcar(vidro, 'janela', 'Janela', 'Alternar dia e noite'));
    return j;
  }
  const luzinhas = [];
  for (const zj of [-2.4, 1.2]) janela(zj);

  // ----- placa Dona Deôla · Amigo Secreto RH -----
  const placa = new THREE.Group(); placa.position.set(3.6, 3.35, -LZ / 2 + 0.07); g.add(placa);
  const texPlaca = textura(1024, 400, (x, w, h) => {
    x.fillStyle = '#fbf4e8'; x.beginPath(); x.roundRect(20, 20, w - 40, h - 40, 150); x.fill();
    x.strokeStyle = '#d5b47b'; x.lineWidth = 12; x.stroke(); x.strokeStyle = '#643719'; x.lineWidth = 4; x.beginPath(); x.roundRect(44, 44, w - 88, h - 88, 130); x.stroke();
    x.fillStyle = '#643719'; x.textAlign = 'center'; x.font = `700 92px ${FONTE_TITULO}`; x.fillText('AMIGO SECRETO RH', w / 2, 228);
    x.fillStyle = '#f07d32'; x.fillRect(w / 2 - 170, 262, 340, 10);
  });
  const imgLogo = new Image(); imgLogo.onload = () => { const c = texPlaca.image, x = c.getContext('2d'); x.drawImage(imgLogo, c.width / 2 - 170, 290, 340, 340 * imgLogo.height / imgLogo.width); texPlaca.needsUpdate = true; }; imgLogo.src = '/marca/logotipo-positivo.svg';
  caixa(2.7, 1.06, 0.08, mat.madeira('#7a4a28', 1, 0.5), placa, 0, 0, 0, 0.3);
  peca(new THREE.PlaneGeometry(2.6, 1.0), new THREE.MeshStandardMaterial({ map: texPlaca, roughness: 0.8 }), placa, 0, 0, 0.045).castShadow = false;
  const lacoPlaca = new THREE.Group(); lacoPlaca.position.set(0, 0.56, 0.08); placa.add(lacoPlaca);
  for (const s of [-1, 1]) peca(new THREE.TorusGeometry(0.12, 0.04, 10, 20).scale(1, 0.7, 0.6), mat.tecido('cetim', '#A33D3D', 1, 1), lacoPlaca, s * 0.12, 0, 0).rotation.z = s * 0.3;
  peca(new THREE.SphereGeometry(0.05, 12, 10), mat.tecido('cetim', '#A33D3D', 1, 1), lacoPlaca);
  for (let i = 0; i < 2; i++) { const ramo = peca(new THREE.SphereGeometry(0.2, 10, 8).scale(1.6, 0.4, 0.5), mat.plastico('#2f5a37', 0.8), lacoPlaca, (i ? 1 : -1) * 0.42, -0.02, -0.03); ramo.rotation.z = (i ? -1 : 1) * 0.15; }

  // ----- relógio de parede -----
  const relogio = new THREE.Group(); relogio.position.set(0.35, 3.75, -LZ / 2 + 0.06); g.add(relogio);
  cil(0.42, 0.42, 0.08, madeiraEscura, relogio, 0, 0, 0, 40).rotation.x = Math.PI / 2;
  const mostrador = textura(256, 256, (x) => { x.fillStyle = '#f7f0e3'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#643719'; x.font = `700 28px ${FONTE_TITULO}`; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) x.fillText(String(i), 128 + Math.sin(i * Math.PI / 6) * 96, 128 - Math.cos(i * Math.PI / 6) * 96); });
  peca(new THREE.CircleGeometry(0.36, 40), new THREE.MeshStandardMaterial({ map: mostrador, roughness: 0.7 }), relogio, 0, 0, 0.045).castShadow = false;
  const pH = caixa(0.03, 0.2, 0.01, mat.plastico('#2a2a2a'), relogio, 0, 0, 0.055, 0.004), pM = caixa(0.02, 0.3, 0.01, mat.plastico('#2a2a2a'), relogio, 0, 0, 0.06, 0.004);
  pH.geometry.translate(0, 0.09, 0); pM.geometry.translate(0, 0.13, 0);
  peca(new THREE.TorusGeometry(0.42, 0.035, 10, 48), mat.ouro(), relogio);
  animar.push(() => { const d = new Date(); pH.rotation.z = -((d.getHours() % 12) + d.getMinutes() / 60) * Math.PI / 6; pM.rotation.z = -d.getMinutes() * Math.PI / 30; });
  pontos.push(marcar(relogio, 'relogio', 'Relógio', 'Contagem regressiva'));

  // ----- objetos pequenos reaproveitados -----
  function planta(pai, x, y, z, s = 1) {
    const p = new THREE.Group(); p.position.set(x, y, z); p.scale.setScalar(s); pai.add(p);
    cil(0.15, 0.11, 0.24, mat.ceramica('#a8302e'), p, 0, 0.12, 0); cil(0.13, 0.13, 0.02, mat.plastico('#3b2a1c', 1), p, 0, 0.235, 0);
    const folha = mat.plastico('#3f7a4a', 0.55);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, h = 0.3 + (i % 3) * 0.14, f = peca(new THREE.SphereGeometry(0.16, 10, 8).scale(0.55, 0.06, 1), folha, p, Math.sin(a) * 0.14, 0.26 + h, Math.cos(a) * 0.14); f.rotation.set(-0.6 - (i % 3) * 0.2, a, 0); cil(0.008, 0.008, h, folha, p, Math.sin(a) * 0.06, 0.24 + h / 2, Math.cos(a) * 0.06, 6).rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); }
    return p;
  }
  const canecaMesa = (pai, x, y, z, cor = '#f7f1e6') => { const c = new THREE.Group(); c.position.set(x, y, z); pai.add(c); cil(0.075, 0.065, 0.16, mat.ceramica(cor), c, 0, 0.08, 0); cil(0.062, 0.062, 0.01, mat.plastico('#3b2416', 0.25), c, 0, 0.155, 0); peca(new THREE.TorusGeometry(0.045, 0.014, 8, 16, Math.PI), mat.ceramica(cor), c, 0.075, 0.08, 0).rotation.z = -Math.PI / 2; return c; };
  const papeis = (pai, x, y, z, n = 4) => { for (let i = 0; i < n; i++) { const f = caixa(0.3, 0.012, 0.4, mat.plastico(i % 2 ? '#fbf7ee' : '#f3ecdd', 0.9), pai, x + (i % 2) * 0.02, y + i * 0.013, z, 0.003); f.rotation.y = (i - 1.5) * 0.08; } };
  const pilhaUniformes = (pai, x, y, z) => { for (let i = 0; i < 4; i++) { caixa(0.36, 0.06, 0.28, mat.tecido('algodao', i % 2 ? '#6b3519' : '#F2E6D3', 1, 1), pai, x, y + 0.03 + i * 0.062, z, 0.02); } };

  // ----- estações de trabalho da equipe (uma mesa com o nome de cada pessoa) -----
  const MESAS = [
    { dono: 'marcia', x: -3.4, z: -3.9, sentada: true }, { dono: 'diego', x: -0.9, z: -3.9, sentada: true }, { dono: 'samyra', x: 1.6, z: -3.9, sentada: true },
    { dono: 'camila', x: -3.4, z: 1.3, sentada: true }, { dono: 'joao', x: -0.9, z: 1.3, sentada: true }, { dono: 'debora', x: 1.6, z: 1.3, sentada: false }, { dono: 'werica', x: 4.1, z: 1.3, sentada: false },
  ];
  const tampoMesa = mat.madeira('#c49a6c', 2, 0.9), tampoBranco = new THREE.MeshPhysicalMaterial({ color: '#f5f3ee', roughness: 0.35, clearcoat: 0.3, clearcoatRoughness: 0.5 }), estofado = mat.tecido('linho', '#2c2e31', 3, 3);
  function cadeira(pai, x, z) {
    const c = new THREE.Group(); c.position.set(x, 0, z); pai.add(c);
    caixa(0.6, 0.1, 0.56, estofado, c, 0, 0.53, 0, 0.05);
    const enc = peca(new THREE.CylinderGeometry(0.62, 0.62, 0.78, 20, 1, true, Math.PI - 0.5, 1.0), estofado, c, 0, 1.05, 0.32); enc.material.side = THREE.DoubleSide; enc.rotation.x = -0.08; // encosto em tela, curvo
    peca(new THREE.TorusGeometry(0.62, 0.018, 6, 16, 1.0).rotateX(Math.PI / 2).rotateY(Math.PI / 2 + 0.5 - 1.0), grafite, c, 0, 1.44, 0.32);
    caixa(0.06, 0.4, 0.05, grafite, c, 0, 0.72, -0.3, 0.02);
    for (const sx of [-1, 1]) { caixa(0.05, 0.2, 0.05, grafite, c, sx * 0.31, 0.68, -0.05, 0.02); caixa(0.07, 0.035, 0.3, grafite, c, sx * 0.31, 0.79, 0.0, 0.015); }
    cil(0.03, 0.03, 0.36, cromo, c, 0, 0.3, 0); cil(0.055, 0.055, 0.12, grafite, c, 0, 0.16, 0);
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, perna = cil(0.022, 0.028, 0.4, grafite, c, Math.sin(a) * 0.2, 0.1, Math.cos(a) * 0.2, 8); perna.rotation.set(Math.PI / 2 - 0.15, a, 0, 'YXZ'); peca(new THREE.SphereGeometry(0.042, 10, 8), mat.plastico('#151515', 0.4), c, Math.sin(a) * 0.38, 0.05, Math.cos(a) * 0.38); }
    modeloCarregado('cadeira').then(() => { const m = modelo('cadeira', 1.22); if (m) { c.clear(); c.add(m); } }).catch(() => {});
    return c;
  }
  // monitor preto de escritório, ao lado de quem senta (não cobre o rosto na vista principal)
  function monitor(pai, x, y, z, rot, telaTex) {
    const m = new THREE.Group(); m.position.set(x, y, z); m.rotation.y = rot; pai.add(m);
    caixa(0.24, 0.015, 0.17, grafite, m, 0, 0.008, 0, 0.006); caixa(0.035, 0.2, 0.03, grafite, m, 0, 0.11, -0.03, 0.01);
    caixa(0.62, 0.38, 0.03, grafite, m, 0, 0.36, 0, 0.012);
    const t = telaTex || telaPadrao; peca(new THREE.PlaneGeometry(0.58, 0.33), new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.75, roughness: 0.25 }), m, 0, 0.365, 0.017).castShadow = false;
    modeloCarregado('computador').then(() => { const o = modelo('computador', 0.5); if (o) { m.clear(); m.add(o); } }).catch(() => {});
    return m;
  }
  const telaPadrao = textura(320, 184, (x, w, h) => { x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#643719'; x.fillRect(0, 0, w, 22); x.fillStyle = '#eadbc8'; x.fillRect(0, 22, 70, h); x.fillStyle = '#f07d32'; x.fillRect(84, 36, 90, 12); x.fillStyle = '#d9cfbf'; for (let i = 0; i < 6; i++) x.fillRect(84, 60 + i * 18, 150 + (i * 37) % 70, 8); x.fillStyle = '#f07d32'; x.fillRect(250, 150, 54, 16); });
  const teclado = (pai, x, y, z) => { caixa(0.42, 0.018, 0.14, grafite, pai, x, y + 0.01, z, 0.006); peca(new THREE.SphereGeometry(0.03, 10, 8).scale(1, 0.5, 1.5), grafite, pai, x + 0.32, y + 0.012, z); };
  const NOMES = { marcia: ['Márcia', 'Gerente do RH'], diego: ['Diego', 'Coordenador do RH'], camila: ['Camila', 'Tecnologia e Processos'], debora: ['Débora', 'Uniformes'], joao: ['João', 'Tecnologia e Processos'], samyra: ['Samyra', 'Recrutamento e Seleção'], werica: ['Wérica', 'Benefícios'] };
  let luminaria = null, lampada = null, luzMesa = null;
  for (const m of MESAS) {
    const mesa = new THREE.Group(); mesa.position.set(m.x, 0, m.z); g.add(mesa); m.grupo = mesa;
    caixa(1.9, 0.05, 0.85, tampoBranco, mesa, 0, 0.93, 0, 0.015);
    for (const sx of [-0.92, 0.92]) caixa(0.04, 0.9, 0.8, branco, mesa, sx, 0.45, 0, 0.012); // laterais em painel
    caixa(1.8, 0.5, 0.03, branco, mesa, 0, 0.62, 0.38, 0.01); // painel frontal
    caixa(0.46, 0.62, 0.66, branco, mesa, 0.66, 0.34, -0.02, 0.015); for (const yy of [0.2, 0.42]) { caixa(0.4, 0.004, 0.005, grafite, mesa, 0.66, yy + 0.11, -0.352, 0.002); caixa(0.14, 0.015, 0.015, cromo, mesa, 0.66, yy + 0.02, -0.36, 0.005); } // gaveteiro (voltado para quem senta)
    // plaquinha com o nome, virada para a frente da sala
    const [nome, cargo] = NOMES[m.dono];
    const tex = textura(512, 160, (x, w, h) => { x.fillStyle = '#643719'; x.beginPath(); x.roundRect(0, 0, w, h, 26); x.fill(); x.fillStyle = '#fbf4e8'; x.textAlign = 'center'; x.font = `700 70px ${FONTE_TITULO}`; x.fillText(nome.toUpperCase(), w / 2, 80); x.fillStyle = '#f9b487'; x.font = `500 30px ${FONTE_TEXTO}`; x.fillText(cargo, w / 2, 128); });
    const pl = new THREE.Group(); pl.position.set(-0.45, 0.955, 0.3); mesa.add(pl);
    caixa(0.5, 0.16, 0.05, mat.madeira('#643719', 0.3, 0.3), pl, 0, 0.08, 0, 0.01).rotation.x = -0.25;
    const face = peca(new THREE.PlaneGeometry(0.48, 0.15), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), pl, 0, 0.083, 0.03); face.rotation.x = -0.25; face.castShadow = false;
    if (m.sentada) m.cadeira = cadeira(mesa, 0, -0.78); else { const c = cadeira(mesa, 0.95, -1.0); c.rotation.y = 0.8; }
    m.assento = V(m.x, 0, m.z - 0.78); m.emPe = V(m.x - 0.1, 0, m.z - 0.68);
    // objetos de cada pessoa
    const y = 0.955;
    if (['marcia', 'diego', 'samyra', 'werica'].includes(m.dono)) { monitor(mesa, 0.5, y, 0.1, Math.PI + 0.4); teclado(mesa, 0.05, y, -0.2); }
    if (m.dono === 'marcia') { const p = criarObjeto('prancheta'); p.position.set(0.2, y + 0.01, -0.05); p.rotation.x = -Math.PI / 2; p.rotation.z = 0.3; mesa.add(p); planta(mesa, 0.72, y, -0.2, 0.7); canecaMesa(mesa, -0.75, y, -0.1, '#f07d32'); }
    if (m.dono === 'diego') { papeis(mesa, 0.15, y, -0.05); const cn = canecaMesa(mesa, 0.6, y, 0.05, '#f07d32'); pontos.push(marcar(cn, 'caneca', 'Caneca do Diego', 'Movido a café e planilhas')); }
    if (m.dono === 'samyra') { papeis(mesa, -0.05, y, -0.05, 6); papeis(mesa, 0.45, y, 0.05, 3); planta(mesa, -0.78, y, -0.2, 0.65); }
    if (m.dono === 'camila') {
      const nb = new THREE.Group(); nb.position.set(0.1, y, -0.02); nb.rotation.y = Math.PI; mesa.add(nb); { const prov = criarObjeto('notebook'); prov.position.y = 0.01; nb.add(prov); modeloCarregado('notebook').then(() => { const o = modelo('notebook', 0.26); if (o) { nb.clear(); nb.add(o); } }).catch(() => {}); }
      luminaria = new THREE.Group(); luminaria.position.set(0.72, y, -0.2); mesa.add(luminaria);
      const verm = mat.ceramica('#b8322f'); cil(0.14, 0.16, 0.04, verm, luminaria, 0, 0.02, 0); cil(0.012, 0.012, 0.55, mat.metal('#3a3a3a', 0.4), luminaria, -0.05, 0.3, 0).rotation.z = 0.2;
      const cup = new THREE.Group(); cup.position.set(-0.14, 0.58, 0.02); cup.rotation.set(0.4, 0, 0.9); luminaria.add(cup);
      peca(new THREE.CylinderGeometry(0.06, 0.17, 0.22, 24, 1, true), verm, cup).material.side = THREE.DoubleSide;
      lampada = peca(new THREE.SphereGeometry(0.055, 12, 10), mat.luz('#ffd9a0', 3), cup, 0, -0.06, 0); lampada.castShadow = false;
      luzMesa = new THREE.PointLight('#ffb070', 5, 4, 2); luzMesa.position.set(-0.3, 0.4, 0.2); luminaria.add(luzMesa);
      pontos.push(marcar(luminaria, 'luminaria', 'Luminária da Camila', 'Acender e apagar'));
    }
    if (m.dono === 'joao') { // estação com dois monitores (abre o perfil)
      const pc = new THREE.Group(); pc.position.set(0, y, 0); mesa.add(pc);
      const telaPc = textura(320, 184, (x) => { x.fillStyle = '#3a1e0b'; x.fillRect(0, 0, 320, 184); x.fillStyle = '#f07d32'; x.font = `700 30px ${FONTE_TITULO}`; x.textAlign = 'center'; x.fillText('THE SECRET', 160, 78); x.fillText('OFFICE', 160, 114); x.fillStyle = '#dcb996'; x.font = `500 16px ${FONTE_TEXTO}`; x.fillText('RH · Natal 2026', 160, 146); });
      monitor(pc, 0.5, 0, 0.1, Math.PI + 0.4); teclado(mesa, 0.0, y, -0.2);
      for (const [x, c] of [[-0.3, '#f1d77a'], [-0.18, '#f9b487']]) { const pp = caixa(0.09, 0.004, 0.09, mat.plastico(c, 0.9), mesa, x, y + 0.004, 0.2, 0.001); pp.rotation.y = x * 2; }
      pontos.push(marcar(pc, 'computador', 'Computador do João', 'Meu perfil'));
    }
    if (m.dono === 'debora') { pilhaUniformes(mesa, -0.4, y, 0); pilhaUniformes(mesa, 0.05, y, 0.05); pilhaUniformes(mesa, 0.5, y, -0.05); }
    if (m.dono === 'werica') {
      const ct = criarObjeto('cartoes'); ct.position.set(-0.35, y + 0.04, 0); ct.rotation.x = -1.2; mesa.add(ct);
      for (const [x, s, cor] of [[0.25, 0.22, '#A33D3D'], [0.55, 0.17, '#f07d32'], [0.4, 0.13, '#34483C']]) { const p = presente(s, s, s, mat.papel('listras', cor, '#F5EBDD', 1, 1), '#D5B47B'); p.position.set(x, y, x === 0.4 ? -0.25 : 0.05); mesa.add(p); }
      canecaMesa(mesa, -0.75, y, -0.15, '#f07d32');
    }
  }

  // ----- cantinho do café (pães e café da Dona Deôla) -----
  const apa = new THREE.Group(); apa.position.set(3.6, 0, -LZ / 2 + 0.45); g.add(apa);
  caixa(2.3, 0.95, 0.75, mat.madeira('#a2764d', 1.4, 0.7), apa, 0, 0.56, 0, 0.03); caixa(2.4, 0.06, 0.82, mat.madeira('#c49a6c', 1.5, 0.6), apa, 0, 1.06, 0, 0.02);
  for (const x of [-0.56, 0.56]) { caixa(1.0, 0.74, 0.03, mat.madeira('#b08257', 0.7, 0.7), apa, x, 0.57, 0.38, 0.02); peca(new THREE.SphereGeometry(0.03, 10, 8), mat.ouro(), apa, x - Math.sign(x) * 0.38, 0.6, 0.41); }
  for (const [x, z] of [[-1.05, -0.28], [1.05, -0.28], [-1.05, 0.28], [1.05, 0.28]]) cil(0.04, 0.03, 0.1, madeiraEscura, apa, x, 0.05, z, 10);
  const prato = new THREE.Group(); prato.position.set(-0.6, 1.09, 0.1); apa.add(prato);
  cil(0.3, 0.2, 0.03, mat.ceramica('#f7f1e6'), prato, 0, 0.015, 0, 32);
  const massa = new THREE.MeshPhysicalMaterial({ color: '#c8873c', roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.4 });
  function croissant(x, z, r) { const c = new THREE.Group(); c.position.set(x, 0.07, z); c.rotation.y = r; prato.add(c); for (let i = -3; i <= 3; i++) { const a = i * 0.36, s = 1 - Math.abs(i) * 0.2; const m = peca(new THREE.SphereGeometry(0.06, 12, 10).scale(0.85 * s + 0.2, s, s), massa, c, Math.sin(a) * 0.13, 0, Math.cos(a) * 0.13 - 0.1); m.rotation.y = a; } return c; }
  croissant(-0.06, 0.03, 0.4); croissant(0.1, -0.08, 2.3);
  pontos.push(marcar(prato, 'croissant', 'Croissants', 'Fresquinhos da Dona Deôla'));
  const garrafa = new THREE.Group(); garrafa.position.set(0.1, 1.09, -0.05); apa.add(garrafa);
  cil(0.11, 0.12, 0.42, mat.metal('#c9ccd1', 0.25), garrafa, 0, 0.21, 0); cil(0.07, 0.1, 0.08, mat.plastico('#2a2a2a', 0.4), garrafa, 0, 0.46, 0); peca(new THREE.TorusGeometry(0.09, 0.016, 8, 16, Math.PI), mat.plastico('#2a2a2a', 0.4), garrafa, 0.12, 0.24, 0).rotation.z = -Math.PI / 2;
  for (let i = 0; i < 3; i++) canecaMesa(apa, 0.45 + i * 0.2, 1.09, 0.22, '#f07d32').scale.setScalar(0.7);
  const radio = new THREE.Group(); radio.position.set(0.85, 1.09, -0.12); radio.rotation.y = -0.2; apa.add(radio);
  caixa(0.52, 0.32, 0.2, mat.madeira('#8a5a36', 0.5, 0.4), radio, 0, 0.16, 0, 0.05); peca(new THREE.CircleGeometry(0.1, 24), mat.tecido('linho', '#cdbb98', 2, 2), radio, -0.1, 0.16, 0.101).castShadow = false;
  for (const yy of [0.22, 0.1]) cil(0.035, 0.035, 0.03, mat.ouro(), radio, 0.14, yy, 0.1, 16).rotation.x = Math.PI / 2;
  cil(0.006, 0.006, 0.4, cromo, radio, 0.2, 0.5, -0.05, 6).rotation.z = -0.3;
  pontos.push(marcar(radio, 'radio', 'Rádio', 'Ligar a música'));
  const sino = new THREE.Group(); sino.position.set(-0.1, 1.09, 0.28); apa.add(sino);
  peca(new THREE.LatheGeometry([[0.001, 0.13], [0.03, 0.125], [0.05, 0.09], [0.06, 0.04], [0.085, 0.005], [0.09, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 24), mat.ouro(), sino); peca(new THREE.SphereGeometry(0.016, 8, 6), mat.ouro(), sino, 0, 0.14, 0);
  pontos.push(marcar(sino, 'sino', 'Sino', 'Chamar a atenção de todos'));
  // mesinha redonda do café, com dois banquinhos
  const mesinha = new THREE.Group(); mesinha.position.set(6.5, 0, -3.0); g.add(mesinha);
  cil(0.55, 0.55, 0.05, tampoMesa, mesinha, 0, 0.9, 0, 32); cil(0.05, 0.07, 0.85, madeiraEscura, mesinha, 0, 0.45, 0, 12); cil(0.3, 0.34, 0.04, madeiraEscura, mesinha, 0, 0.02, 0, 24);
  canecaMesa(mesinha, 0.15, 0.925, 0.1, '#f07d32').scale.setScalar(0.7); planta(mesinha, -0.2, 0.925, -0.15, 0.45);
  for (const s of [-1, 1]) { const b = new THREE.Group(); b.position.set(s * 0.9, 0, 0.15); mesinha.add(b); cil(0.24, 0.24, 0.1, mat.tecido('veludo', '#87936E', 1, 1), b, 0, 0.58, 0, 20); cil(0.04, 0.05, 0.5, cromo, b, 0, 0.28, 0, 10); cil(0.2, 0.22, 0.03, cromo, b, 0, 0.02, 0, 20); }

  // ----- guarda-roupa, estante, quadro e porta (parede esquerda) -----
  const guarda = new THREE.Group(); guarda.position.set(7.75, 0, -LZ / 2 + 0.42); g.add(guarda);
  caixa(1.7, 3.0, 0.75, mat.madeira('#9a6f49', 1, 2), guarda, 0, 1.56, 0, 0.04); caixa(1.82, 0.1, 0.82, madeiraEscura, guarda, 0, 3.1, 0, 0.03);
  for (const s of [-1, 1]) { caixa(0.8, 2.6, 0.04, mat.madeira('#b08257', 0.6, 1.8), guarda, s * 0.41, 1.62, 0.385, 0.02); caixa(0.56, 1.0, 0.02, mat.madeira('#9a6f49', 0.5, 0.8), guarda, s * 0.41, 2.3, 0.41, 0.03); caixa(0.56, 1.0, 0.02, mat.madeira('#9a6f49', 0.5, 0.8), guarda, s * 0.41, 1.1, 0.41, 0.03); peca(new THREE.SphereGeometry(0.035, 10, 8), mat.ouro(), guarda, s * 0.08, 1.65, 0.43); }
  for (const x of [-0.7, 0.7]) for (const z of [-0.28, 0.28]) cil(0.05, 0.035, 0.1, madeiraEscura, guarda, x, 0.05, z, 10);
  const guirlanda = peca(new THREE.TorusGeometry(0.22, 0.05, 10, 30), mat.plastico('#3d6a45', 0.8), guarda, 0, 2.55, 0.45);
  for (let i = 0; i < 7; i++) peca(new THREE.SphereGeometry(0.03, 8, 6), mat.enfeite(i % 2 ? '#A33D3D' : '#D5B47B'), guirlanda, Math.sin(i * 0.9) * 0.22, Math.cos(i * 0.9) * 0.22, 0.045);
  pontos.push(marcar(guarda, 'guarda-roupa', 'Guarda-roupa', 'Personalizar meu personagem'));
  const estante = new THREE.Group(); estante.position.set(5.95, 0, -LZ / 2 + 0.3); g.add(estante);
  caixa(1.5, 2.6, 0.06, madeira, estante, 0, 1.3, -0.2, 0.01); for (const s of [-1, 1]) caixa(0.07, 2.6, 0.5, madeira, estante, s * 0.75, 1.3, 0, 0.015);
  for (let n = 0; n < 5; n++) caixa(1.5, 0.06, 0.5, madeira, estante, 0, 0.06 + n * 0.63, 0, 0.012);
  let sd = 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 4; n++) { let x = -0.66; while (x < 0.6) { const w = 0.05 + rnd() * 0.07, h = 0.36 + rnd() * 0.18; if (rnd() < 0.82) { const l = caixa(w, h, 0.3, mat.tecido('linho', corLivro[Math.floor(rnd() * 6)], 1, 1), estante, x + w / 2, 0.09 + n * 0.63 + h / 2, 0.02, 0.008); if (rnd() < 0.12) l.rotation.z = 0.22; } x += w + 0.008; } }
  caixa(0.4, 0.3, 0.32, mat.papel('listras', '#e9dcc0', '#c9b48a'), estante, 0.35, 2.76, 0.02, 0.02); planta(estante, -0.4, 2.61, 0.02, 0.8);
  pontos.push(marcar(estante, 'estante', 'Estante de arquivos', 'Curiosidades e “Quem será?”'));
  // grande quadro abstrato da parede lateral (como o do escritório de verdade)
  const quadro = new THREE.Group(); quadro.position.set(-3.3, 2.75, -LZ / 2 + 0.05); g.add(quadro);
  const texQuadro = textura(768, 480, (x, w, h) => { let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2c3a3d'); gr.addColorStop(0.5, '#8a5a34'); gr.addColorStop(1, '#31404a'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    const cores = ['#d98a3a', '#f0b25a', '#a8442a', '#3f6f78', '#e8d2a6', '#5a2f1c', '#c9683a', '#27444f', '#f3e3c4'];
    for (let i = 0; i < 150; i++) { x.globalAlpha = 0.35 + r() * 0.5; x.fillStyle = cores[Math.floor(r() * cores.length)]; const bw = 14 + r() * 70, bh = 30 + r() * 200, bx = r() * w, by = h - bh - r() * h * 0.45; x.fillRect(bx, by, bw, bh); }
    for (let i = 0; i < 60; i++) { x.globalAlpha = 0.25; x.fillStyle = r() < 0.5 ? '#fff4d8' : '#1d2a30'; x.fillRect(r() * w, r() * h, 2 + r() * 5, 20 + r() * 120); } x.globalAlpha = 1; });
  caixa(3.7, 2.3, 0.07, mat.ouro(), quadro, 0, 0, 0, 0.02); caixa(3.56, 2.16, 0.075, grafite, quadro, 0, 0, 0.004, 0.01);
  peca(new THREE.PlaneGeometry(3.48, 2.08), new THREE.MeshStandardMaterial({ map: texQuadro, roughness: 0.75 }), quadro, 0, 0, 0.045).castShadow = false;
  // armários baixos brancos sob as janelas, com impressora, bandejas e plantas
  const arm = new THREE.Group(); arm.position.set(-LX / 2 + 0.36, 0, -0.6); arm.rotation.y = Math.PI / 2; g.add(arm);
  caixa(5.2, 0.92, 0.6, branco, arm, 0, 0.5, 0, 0.015); caixa(5.26, 0.04, 0.64, tampoBranco, arm, 0, 0.98, 0, 0.012); caixa(5.2, 0.06, 0.56, grafite, arm, 0, 0.03, 0, 0.01);
  for (let i = 0; i < 6; i++) { const px = -2.17 + i * 0.868; caixa(0.84, 0.82, 0.012, branco, arm, px, 0.5, 0.305, 0.006); caixa(0.012, 0.16, 0.02, cromo, arm, px + (i % 2 ? -0.34 : 0.34), 0.62, 0.32, 0.004); }
  const imp = new THREE.Group(); imp.position.set(1.5, 1.0, 0); arm.add(imp); // multifuncional
  caixa(0.62, 0.3, 0.5, new THREE.MeshStandardMaterial({ color: '#e6e4df', roughness: 0.5 }), imp, 0, 0.15, 0, 0.03); caixa(0.62, 0.07, 0.5, grafite, imp, 0, 0.335, 0, 0.02); caixa(0.56, 0.05, 0.4, new THREE.MeshStandardMaterial({ color: '#d9d6cf', roughness: 0.5 }), imp, 0, 0.395, -0.02, 0.02); caixa(0.4, 0.012, 0.22, mat.plastico('#fbf7ee', 0.9), imp, 0, 0.08, 0.3, 0.004); caixa(0.14, 0.05, 0.01, new THREE.MeshStandardMaterial({ color: '#1c2a33', emissive: '#3fa7c9', emissiveIntensity: 0.5 }), imp, 0.2, 0.3, 0.252, 0.003);
  for (let i = 0; i < 3; i++) caixa(0.34, 0.035, 0.26, mat.plastico('#b8322f', 0.5), arm, 0.6, 1.02 + i * 0.045, 0.02, 0.008); // bandejas vermelhas
  planta(arm, -0.35, 1.0, 0, 0.9); planta(arm, -1.9, 1.0, 0.02, 1.15); planta(arm, 2.35, 1.0, 0, 0.7); papeis(arm, -1.1, 1.0, 0.02, 5);
  // ar-condicionado de parede, um de cada lado das janelas
  for (const za of [-4.75, 3.45]) { const ac = new THREE.Group(); ac.position.set(-LX / 2 + 0.16, 3.45, za); ac.rotation.y = Math.PI / 2; g.add(ac);
    caixa(1.15, 0.62, 0.3, new THREE.MeshStandardMaterial({ color: '#ecebe6', roughness: 0.5 }), ac, 0, 0, 0, 0.04); for (let i = 0; i < 7; i++) caixa(0.98, 0.016, 0.02, new THREE.MeshStandardMaterial({ color: '#c9c7c0', roughness: 0.6 }), ac, 0, 0.2 - i * 0.055, 0.152, 0.004); caixa(0.98, 0.07, 0.03, grafite, ac, 0, -0.24, 0.15, 0.01); }
  const porta = new THREE.Group(); porta.position.set(-LX / 2 - 0.26, 0, 5.15); porta.rotation.y = Math.PI / 2; g.add(porta);
  caixa(1.2, 2.7, 0.08, mat.madeira('#7a563a', 0.8, 2), porta, 0, 1.38, 0.3, 0.02); for (const yy of [0.75, 1.95]) caixa(0.8, 0.9, 0.03, mat.madeira('#86674F', 0.6, 0.8), porta, 0, yy, 0.345, 0.03);
  peca(new THREE.SphereGeometry(0.05, 12, 10), mat.ouro(), porta, 0.45, 1.3, 0.37);
  const guirlandaPorta = peca(new THREE.TorusGeometry(0.2, 0.05, 10, 30), mat.plastico('#3d6a45', 0.8), porta, 0, 2.2, 0.38);
  for (let i = 0; i < 6; i++) peca(new THREE.SphereGeometry(0.028, 8, 6), mat.enfeite(i % 2 ? '#A33D3D' : '#D5B47B'), guirlandaPorta, Math.sin(i * 1.05) * 0.2, Math.cos(i * 1.05) * 0.2, 0.04);
  pontos.push(marcar(porta, 'porta', 'Porta', 'Sair do escritório'));

  // ----- correio natalino e câmera fotográfica (canto da frente) -----
  const correio = new THREE.Group(); correio.position.set(7.7, 0, 2.6); correio.rotation.y = -0.6; g.add(correio);
  const vermCx = mat.ceramica('#a8302e');
  cil(0.36, 0.4, 0.14, mat.plastico('#2a2a2a', 0.5), correio, 0, 0.07, 0); cil(0.3, 0.3, 1.25, vermCx, correio, 0, 0.76, 0, 32);
  peca(new THREE.SphereGeometry(0.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.7, 1), vermCx, correio, 0, 1.38, 0);
  peca(new THREE.TorusGeometry(0.305, 0.025, 8, 32).rotateX(Math.PI / 2), mat.ouro(), correio, 0, 1.36, 0); peca(new THREE.TorusGeometry(0.305, 0.025, 8, 32).rotateX(Math.PI / 2), mat.ouro(), correio, 0, 0.2, 0);
  caixa(0.3, 0.05, 0.06, mat.plastico('#1c1c1c', 0.3), correio, 0, 1.12, 0.28, 0.01);
  const carta = caixa(0.24, 0.16, 0.012, mat.plastico('#f7f1e6', 0.9), correio, 0.02, 1.16, 0.31, 0.004); carta.rotation.set(-0.5, 0, 0.1);
  peca(new THREE.SphereGeometry(0.34, 20, 10).scale(1, 0.25, 1), neve, correio, 0, 1.58, 0);
  pontos.push(marcar(correio, 'correio', 'Correio natalino', 'Cartas anônimas'));
  const camf = new THREE.Group(); camf.position.set(7.4, 0, 4.9); camf.rotation.y = -2.3; g.add(camf);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, p = cil(0.02, 0.014, 1.35, madeiraEscura, camf, Math.sin(a) * 0.22, 0.64, Math.cos(a) * 0.22, 8); p.rotation.set(-0.33 * Math.cos(a), 0, 0.33 * Math.sin(a)); }
  caixa(0.34, 0.24, 0.2, mat.tecido('couro', '#2b2422', 1, 1), camf, 0, 1.42, 0, 0.03); cil(0.085, 0.095, 0.16, mat.metal('#2a2a2a', 0.3), camf, 0, 1.42, 0.16, 24).rotation.x = Math.PI / 2;
  peca(new THREE.CircleGeometry(0.07, 20), new THREE.MeshPhysicalMaterial({ color: '#0e1420', roughness: 0.02, clearcoat: 1 }), camf, 0, 1.42, 0.242).castShadow = false; caixa(0.1, 0.05, 0.08, mat.metal('#c9ccd1', 0.3), camf, 0.08, 1.56, 0, 0.01);
  pontos.push(marcar(camf, 'camera', 'Câmera', 'Foto do meu personagem'));

  // ----- árvore de Natal e presentes (canto do fundo à esquerda) -----
  const ARV = V(-7.0, 0, -4.5);
  const arvore = new THREE.Group(); arvore.position.copy(ARV); g.add(arvore);
  const luzArvore = new THREE.PointLight('#ffc27a', 10, 8, 2); luzArvore.position.set(0.9, 1.8, 1.0); arvore.add(luzArvore);
  const piscas = []; let estrela = null;
  function arvoreSimples() { const f = mat.plastico('#2f5a3a', 0.8); for (let i = 0; i < 5; i++) peca(new THREE.ConeGeometry(1.25 - i * 0.22, 0.95, 20), f, arvore, 0, 0.9 + i * 0.55, 0); cil(0.14, 0.16, 0.5, madeiraEscura, arvore, 0, 0.25, 0); }
  const carregador = new GLTFLoader(); carregador.setMeshoptDecoder(MeshoptDecoder);
  const pronta = new Promise((ok) => carregador.load(MODELOS.arvore, (gltf) => {
    const m = gltf.scene, caixaB = new THREE.Box3(); let folhas = null;
    m.updateMatrixWorld(true);
    m.traverse((o) => { if (o.isMesh && /folhagem/i.test(o.material.name)) folhas = o; });
    const ref = new THREE.Box3().setFromObject(folhas || m), centro = ref.getCenter(V());
    const remover = [];
    m.traverse((o) => {
      if (!o.isMesh) return; caixaB.setFromObject(o); if (Math.abs(caixaB.getCenter(V()).x - centro.x) > 6) return remover.push(o);
      o.castShadow = true; o.receiveShadow = true; const n = o.material.name;
      if (/PISCA_PISCA/.test(n)) { o.material = mat.luz('#ffd28a', 2.6); o.castShadow = false; piscas.push(o.material); }
      else if (/bolinha_1/.test(n)) o.material = mat.enfeite('#b0302f'); else if (/bolinha_2/.test(n)) o.material = mat.enfeite('#D5B47B');
      else if (/folhagem/.test(n)) o.material = new THREE.MeshStandardMaterial({ color: '#2f5a37', roughness: 0.75 }); else if (/galhos/.test(n)) o.material = mat.plastico('#4a3524', 0.9);
      else if (/vaso/.test(n)) o.material = mat.ceramica('#a8302e'); else if (/METAL/.test(n)) o.material = mat.metal('#3d4a3f', 0.5);
    });
    for (const o of remover) o.removeFromParent();
    const total = new THREE.Box3().setFromObject(m), tam = total.getSize(V()), s = 3.6 / tam.y, c = total.getCenter(V());
    m.scale.setScalar(s); m.position.set(-c.x * s, -total.min.y * s, -c.z * s); arvore.add(m);
    estrela = peca(new THREE.OctahedronGeometry(0.22, 0).scale(1, 1.25, 0.45), mat.luz('#f3cf7a', 1.6), arvore, 0, 3.74, 0); ok();
  }, undefined, () => { arvoreSimples(); ok(); }));
  pontos.push(marcar(arvore, 'arvore', 'Árvore de Natal', 'Sugestões de presentes'));
  const presentes = new THREE.Group(); g.add(presentes);
  const papeisPresente = [mat.papel('listras', '#A33D3D', '#F5EBDD', 2, 2), mat.papel('estrelas', '#34483C', '#D5B47B', 1, 1), mat.papel('bolinhas', '#f07d32', '#F5EBDD', 2, 2), mat.papel('estrelas', '#A33D3D', '#D5B47B', 1, 1), mat.papel('listras', '#F5EBDD', '#643719', 2, 2), mat.papel('bolinhas', '#7d2a2e', '#D8BD8B', 2, 2)];
  [[-7.0, -2.75, 0.5, 0.4, 0.5, 0.5, 2], [-5.25, -3.55, 0.42, 0.34, 0.42, 0.9, 3], [-6.75, -2.3, 0.36, 0.28, 0.36, -0.6, 5], [-8.2, -4.4, 0.5, 0.45, 0.5, 0.3, 2], [-5.8, -5.5, 0.4, 0.35, 0.4, 0.6, 4], [-8.4, -3.3, 0.45, 0.7, 0.45, 0.1, 4]]
    .forEach(([x, z, w, h, d, r, i]) => { const p = presente(w, h, d, papeisPresente[i], i % 2 ? '#D5B47B' : i === 0 ? '#34483C' : '#A33D3D'); p.position.set(x, 0.03, z); p.rotation.y = r; presentes.add(p); });
  pontos.push(marcar(presentes, 'presentes', 'Presentes', 'O sorteio e o meu segredo'));

  // ----- maquete sobre a neve: base de exposição, trenzinho em volta e a vila de inverno (kit Kenney + texturas de neve) -----
  const tlN = new THREE.TextureLoader(), texN = (u, cor) => { const t = tlN.load(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 5.5); t.anisotropy = 8; if (cor) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const neveChao = new THREE.MeshStandardMaterial({ map: texN('/assets/textures/neve02_cor.jpg', true), roughnessMap: texN('/assets/textures/neve02_rug.jpg'), normalMap: texN('/assets/textures/neve02_normal.jpg'), normalScale: new THREE.Vector2(0.9, 0.9), color: '#fbf6f1', roughness: 1 });
  const BX = 31, BZ = 23.5;
  const plinto = caixa(BX + 0.9, 0.9, BZ + 0.9, mat.madeira('#5a3a22', 4, 0.4), g, 0, -1.02, 0, 0.3); plinto.castShadow = false;
  caixa(BX + 1.15, 0.08, BZ + 1.15, mat.ouro(), g, 0, -1.47, 0, 0.04).castShadow = false; // filete dourado da base, como peça de coleção
  const chaoNeve = peca(new RoundedBoxGeometry(BX, 0.4, BZ, 4, 0.18), neveChao, g, 0, -0.62, 0); chaoNeve.castShadow = false;
  // montinhos de neve encostados na maquete
  for (const [x, z, sx, sz] of [[-10.2, -6.8, 2.6, 1.6], [9.9, -7.2, 2.2, 1.4], [-10.4, 6.4, 1.8, 1.4], [11.6, 2.0, 1.6, 2.4]]) peca(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(sx, 0.45, sz), neveChao, g, x, -0.42, z).castShadow = false;

  // trilho do trenzinho: retângulo de cantos arredondados em volta do escritório
  const TR = { x: 11.6, z: 8.7, r: 2.6 }, ptsTrilho = [];
  for (const [cx, cz, a0] of [[TR.x - TR.r, TR.z - TR.r, 0], [-(TR.x - TR.r), TR.z - TR.r, Math.PI / 2], [-(TR.x - TR.r), -(TR.z - TR.r), Math.PI], [TR.x - TR.r, -(TR.z - TR.r), Math.PI * 1.5]])
    for (let i = 0; i <= 8; i++) { const a = a0 + (i / 8) * Math.PI / 2; ptsTrilho.push(V(cx + Math.cos(a) * TR.r, -0.38, cz + Math.sin(a) * TR.r)); }
  const curva = new THREE.CatmullRomCurve3(ptsTrilho, true, 'centripetal'), compTrilho = curva.getLength();
  const deslocada = (lado) => new THREE.CatmullRomCurve3(curva.getSpacedPoints(240).slice(0, -1).map((p, i, arr) => { const prox = arr[(i + 1) % arr.length], d = prox.clone().sub(p).normalize(); return p.clone().add(V(-d.z, 0, d.x).multiplyScalar(lado)); }), true);
  const aco = mat.metal('#8d8f94', 0.35);
  for (const lado of [-0.16, 0.16]) peca(new THREE.TubeGeometry(deslocada(lado), 400, 0.028, 6, true), aco, g, 0, 0.06, 0).castShadow = false;
  { const nD = Math.floor(compTrilho / 0.36), dorm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.05, 0.12), mat.madeira('#6b4a32', 0.3, 0.3), nD), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < nD; i++) { const u = i / nD, p = curva.getPointAt(u), t = curva.getTangentAt(u); q.setFromAxisAngle(V(0, 1, 0), Math.atan2(t.x, t.z)); m4.compose(p.clone().add(V(0, 0.02, 0)), q, V(1, 1, 1)); dorm.setMatrixAt(i, m4); }
    dorm.receiveShadow = true; g.add(dorm); }

  const trem = [], fumaca = [];
  let velTrem = 0.035, uTrem = 0.1, apito = 0;
  const texFumaca = textura(64, 64, (x) => { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.6, 'rgba(240,236,232,.5)'); gr.addColorStop(1, 'rgba(240,236,232,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); });
  const encaixar = (o, altura) => { const b = new THREE.Box3().setFromObject(o), t = b.getSize(V()); const s = altura / Math.max(t.y, 0.001); o.scale.multiplyScalar(s); const b2 = new THREE.Box3().setFromObject(o); o.position.y -= b2.min.y; return o; };
  kenneyCarregado().then(() => {
    const k = (nome, altura, x, y, z, rot = 0, pai = g, sombra = true) => { const o = kenney(nome, 1, sombra); if (!o) return null; encaixar(o, altura); const h = new THREE.Group(); h.add(o); h.position.set(x, y, z); h.rotation.y = rot; pai.add(h); return h; };
    // vila de inverno em volta da maquete
    const BASE = -0.42;
    [[-12.6, -9.4, 'tree-snow-a', 4.2], [-9.6, -10.4, 'tree-snow-b', 3.4], [-5.4, -10.6, 'tree-snow-c', 2.8], [-1.2, -10.7, 'tree-snow-a', 3.6], [2.6, -10.5, 'tree-snow-b', 2.6], [6.6, -10.6, 'tree-snow-c', 3.4], [10.6, -10.2, 'tree-snow-a', 4.0], [14.0, -9.0, 'tree-snow-b', 3.0],
      [-14.2, -5.6, 'tree-snow-c', 3.4], [-14.3, -1.0, 'tree-snow-a', 4.2], [-14.1, 3.4, 'tree-snow-b', 3.0], [-13.8, 8.8, 'tree-snow-a', 3.6], [14.4, -4.6, 'tree-decorated-snow', 3.2], [14.6, 9.6, 'tree-snow-c', 2.4]]
      .forEach(([x, z, n, h], i) => k(n, h, x, BASE, z, i * 1.3));
    k('snowman-hat', 1.5, 13.6, BASE, 6.4, -0.9); k('snowman', 1.1, 12.8, BASE, 7.6, -0.5);
    k('reindeer', 1.3, -13.0, BASE, -3.2, 1.2); const treno = k('sled-long', 0.55, -12.6, BASE, -1.4, 1.4);
    if (treno) for (const [n, dx] of [['present-a-cube', -0.25], ['present-b-rectangle', 0.25], ['present-a-round', 0]]) k(n, 0.34, dx, 0.3, dx * 0.6, 0.4, treno);
    for (const [x, z] of [[-11.0, 10.4], [0.0, 10.4], [11.0, 10.4], [-14.3, -8.0], [14.3, 0.4]]) k('lantern', 1.6, x, BASE, z);
    k('bench', 0.8, 6.0, BASE, 10.6, Math.PI); k('rocks-large', 0.9, -12.0, BASE, 10.2, 0.4); k('rocks-medium', 0.6, 9.0, BASE, -11.0, 1.1); k('snow-pile', 0.6, 3.4, BASE, 10.6, 0.3);
    // casinhas de madeira com neve no telhado, atrás do escritório
    const casinha = (x, z, rot, s) => { const c = new THREE.Group(); c.position.set(x, BASE, z); c.rotation.y = rot; c.scale.setScalar(s); g.add(c);
      for (const [n, px, pz, r] of [['cabin-wall', 0, -0.5, 0], ['cabin-window-a', 0, 0.5, Math.PI], ['cabin-doorway', -0.5, 0, Math.PI / 2], ['cabin-wall-wreath', 0.5, 0, -Math.PI / 2]]) { const o = kenney(n); if (o) { o.position.set(px, 0, pz); o.rotation.y = r; c.add(o); } }
      const t = kenney('cabin-roof-snow-chimney'); if (t) { t.position.set(0, 1, 0); c.add(t); } return c; };
    casinha(-8.0, -12.2, 0, 1.6); casinha(5.0, -12.4, 0.2, 1.4);
    // trenzinho: locomotiva + vagões seguindo o trilho
    for (const [n, comp] of [['train-locomotive', 1.15], ['train-tender', 0.7], ['train-wagon', 0.9], ['train-wagon-logs', 0.9], ['train-wagon', 0.9]]) {
      const o = kenney(n); if (!o) continue; const b = new THREE.Box3().setFromObject(o), t = b.getSize(V());
      if (t.x > t.z) o.rotation.y = Math.PI / 2; // deixa o comprimento no eixo z
      const s = comp / Math.max(t.x, t.z); o.scale.setScalar(s); const b2 = new THREE.Box3().setFromObject(o); o.position.sub(b2.getCenter(V())).setY(-b2.min.y);
      const vag = new THREE.Group(); vag.add(o); g.add(vag); trem.push({ vag, comp, o });
    }
    if (trem[0]) { trem[0].vag.userData.ponto = { id: 'trem', rotulo: 'Trenzinho de Natal', dica: 'Piuí! Clique para apitar' }; pontos.push(trem[0].vag); }
    // dentro do escritório: meias com os nomes da equipe, guirlandas, biscoitos e quebra-nozes
    const varal = new THREE.Group(); varal.position.set(3.6, 2.5, -LZ / 2 + 0.12); g.add(varal);
    peca(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-1.55, 0.1, 0), V(0, -0.22, 0.04), V(1.55, 0.1, 0)), 30, 0.012, 6), mat.tecido('cetim', '#A33D3D', 1, 1), varal).castShadow = false;
    ['MÁRCIA', 'DIEGO', 'CAMILA', 'DÉBORA', 'JOÃO', 'SAMYRA', 'WÉRICA'].forEach((nome, i) => {
      const u = i / 6, x = -1.38 + u * 2.76, y = 0.1 - Math.sin(u * Math.PI) * 0.16 - 0.06;
      const meia = k(['sock-red-cane', 'sock-green-cane', 'sock-red', 'sock-green'][i % 4], 0.52, x, y - 0.52, 0.02, 0, varal); if (!meia) return;
      const tag = peca(new THREE.PlaneGeometry(0.36, 0.1), new THREE.MeshStandardMaterial({ map: textura(256, 72, (c, w, h) => { c.fillStyle = '#fffcf8'; c.beginPath(); c.roundRect(2, 2, w - 4, h - 4, 18); c.fill(); c.strokeStyle = '#D5B47B'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#643719'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 40px ${FONTE_TITULO}`; c.fillText(nome, w / 2, h / 2 + 2); }), roughness: 0.8, transparent: true }), varal, x, y - 0.06, 0.16);
      tag.castShadow = false; tag.rotation.z = (i % 2 ? 1 : -1) * 0.06;
      animar.push((t) => { meia.rotation.z = Math.sin(t * 1.1 + i) * 0.025; });
    });
    k('wreath-decorated', 0.75, 0, 2.55, 0.4, 0, porta); // guirlanda na porta
    k('nutcracker', 1.0, -LX / 2 + 0.55, 0.03, 4.1, Math.PI / 2);
    for (const [n, x, z, r] of [['gingerbread-man', 0.2, -0.05, 0.4], ['gingerbread-woman', -0.05, 0.25, -0.3], ['candy-cane-red', -0.3, 0.05, 1.2]]) k(n, n.startsWith('candy') ? 0.1 : 0.16, x, 0.93, z, r, mesinha).rotation.x = n.startsWith('candy') ? -Math.PI / 2 : 0;
    for (const zj of [-2.4, 1.2]) for (const [n, dx, dy] of [['snowflake-a', -0.45, 0.5], ['snowflake-b', 0.15, 0.2], ['snowflake-c', 0.5, 0.65]]) { const f = k(n, 0.2, -LX / 2 + 0.4, 2.55 + dy, zj + dx, Math.PI / 2, g, false); if (f) animar.push((t) => { f.rotation.y = Math.sin(t * 0.7 + dx * 5) * 0.6; }); }
  }).catch(() => {});
  function atualizarTrem(dt, red) {
    if (!trem.length) return; uTrem = (uTrem + (velTrem * (red ? 0.4 : 1)) * dt) % 1; apito = Math.max(0, apito - dt);
    let dist = 0;
    for (const c of trem) {
      const u = ((uTrem - (dist + c.comp / 2) / compTrilho) % 1 + 1) % 1, p = curva.getPointAt(u), t = curva.getTangentAt(u);
      c.vag.position.set(p.x, -0.34 + 0.06, p.z); c.vag.rotation.y = Math.atan2(t.x, t.z); dist += c.comp + 0.08;
    }
    if (!red && Math.random() < dt * (apito > 0 ? 14 : 3)) { const l = trem[0].vag, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texFumaca, transparent: true, depthWrite: false, opacity: 0.8 })); s.position.copy(l.position).add(V(0, 1.05, 0)).add(V(Math.sin(l.rotation.y), 0, Math.cos(l.rotation.y)).multiplyScalar(0.35)); s.scale.setScalar(0.25); g.add(s); fumaca.push({ s, v: 0 }); }
    for (let i = fumaca.length - 1; i >= 0; i--) { const f = fumaca[i]; f.v += dt; f.s.position.y += dt * 0.6; f.s.position.x += dt * 0.25; f.s.scale.setScalar(0.25 + f.v * 0.5); f.s.material.opacity = 0.8 * (1 - f.v / 2.2); if (f.v > 2.2) { g.remove(f.s); f.s.material.dispose(); fumaca.splice(i, 1); } }
  }
  animar.push((t, dt, red) => atualizarTrem(dt, red));

  // caixinhas de presente 3D ao pé da árvore (a maior é o "Meu segredo")
  presenteCarregado().then(() => {
    for (const [x, z, h, r] of [[-6.1, -3.35, 0.95, -0.5], [-7.75, -3.25, 0.62, 0.6], [-5.55, -4.55, 0.5, 1.1]]) { const c = caixinha(h); if (!c) return; c.position.set(x, 0.03, z); c.rotation.y = r; presentes.add(c); }
  }).catch(() => {});

  // ----- partículas: poeira dourada e efeitos (corações, Zzz, notas, conversa) -----
  const brilho = texEfeito('brilho');
  const N = palco.fraco ? 50 : 120, pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pp[i * 3] = (Math.random() - 0.5) * LX; pp[i * 3 + 1] = 0.4 + Math.random() * 4; pp[i * 3 + 2] = (Math.random() - 0.5) * LZ; }
  const poeira = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pp, 3)), new THREE.PointsMaterial({ map: brilho, size: 0.11, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
  g.add(poeira);
  animar.push((t, dt, red) => { if (red) return; const p = poeira.geometry.attributes.position; for (let i = 0; i < N; i++) { let y = p.getY(i) + dt * 0.06; if (y > 4.4) y = 0.4; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t * 0.5 + i) * dt * 0.03); } p.needsUpdate = true; });
  const TEX_EFEITO = {}; for (const k of ['coracao', 'z', 'nota', 'fala', 'exclamacao', 'presente']) TEX_EFEITO[k] = texEfeito(k);
  const efeitos = [];
  function emitir(tipo, pos, { qtd = 1, alvo = null, espalhar = 0.25, vida = 1.8, tamanho = 0.28 } = {}) {
    for (let i = 0; i < qtd; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_EFEITO[tipo], transparent: true, depthWrite: false })); s.renderOrder = 9;
      s.position.copy(pos).add(V((Math.random() - 0.5) * espalhar, Math.random() * 0.1, (Math.random() - 0.5) * espalhar)); s.scale.setScalar(0.01); g.add(s);
      efeitos.push({ s, t: 0, vida: vida + Math.random() * 0.4, ini: s.position.clone(), alvo: alvo?.clone(), tam: tamanho * (0.8 + Math.random() * 0.4), atraso: i * 0.12, fase: Math.random() * 6 });
    }
  }
  animar.push((t, dt) => {
    for (let i = efeitos.length - 1; i >= 0; i--) {
      const e = efeitos[i]; e.t += dt; const u = Math.max(0, e.t - e.atraso) / e.vida;
      if (u >= 1) { g.remove(e.s); e.s.material.dispose(); efeitos.splice(i, 1); continue; }
      const k = Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - Math.max(0, u - 0.75) * 4);
      e.s.scale.setScalar(e.tam * Math.max(0.01, k));
      if (e.alvo) e.s.position.lerpVectors(e.ini, e.alvo, u).add(V(0, Math.sin(u * Math.PI) * 0.9, 0));
      else e.s.position.set(e.ini.x + Math.sin(e.t * 2 + e.fase) * 0.08, e.ini.y + u * 0.8, e.ini.z);
    }
  });
  // confete da festa: pedacinhos coloridos girando
  const NC = palco.fraco ? 140 : 320, confete = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.045), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5, metalness: 0.2 }), NC);
  const coresConf = ['#f07d32', '#A33D3D', '#D5B47B', '#F5EBDD', '#34483C', '#643719'].map((c) => new THREE.Color(c)), conf = [];
  for (let i = 0; i < NC; i++) { confete.setColorAt(i, coresConf[i % coresConf.length]); conf.push({ p: V(), v: V(), r: V(Math.random() * 6, Math.random() * 6, 0), vr: V((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, 0) }); }
  confete.visible = false; confete.frustumCulled = false; g.add(confete); let tConfete = 0, centroConfete = V();
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), um = V(1, 1, 1);
  function soltarConfete(centro, seg = 8) { centroConfete.copy(centro); tConfete = seg; confete.visible = true; for (const c of conf) { c.p.set(centro.x + (Math.random() - 0.5) * 5, 4.2 + Math.random() * 2.5, centro.z + (Math.random() - 0.5) * 4); c.v.set((Math.random() - 0.5) * 0.4, -0.6 - Math.random() * 0.7, (Math.random() - 0.5) * 0.4); } }
  animar.push((t, dt) => {
    if (!confete.visible) return; tConfete -= dt;
    conf.forEach((c, i) => { c.p.addScaledVector(c.v, dt); c.p.x += Math.sin(t * 2 + i) * dt * 0.3; c.r.addScaledVector(c.vr, dt); if (c.p.y < 0.06) { c.p.y = 0.06; c.v.set(0, 0, 0); c.vr.set(0, 0, 0); c.r.x = Math.PI / 2; } if (tConfete > 1 && c.p.y <= 0.06 && Math.random() < dt * 0.2) { c.p.set(centroConfete.x + (Math.random() - 0.5) * 5, 4.5, centroConfete.z + (Math.random() - 0.5) * 4); c.v.set((Math.random() - 0.5) * 0.4, -0.6 - Math.random() * 0.7, 0); c.vr.set(Math.random() * 8, Math.random() * 8, 0); } mtx.compose(c.p, q.setFromEuler(e3.set(c.r.x, c.r.y, 0)), um); confete.setMatrixAt(i, mtx); });
    confete.instanceMatrix.needsUpdate = true; if (tConfete < -6) confete.visible = false;
  });

  // ----- iluminação cinematográfica quente -----
  const hemi = new THREE.HemisphereLight('#ffe9cf', '#6b4a38', 0.42); g.add(hemi);
  const sol = new THREE.DirectionalLight('#ffd3a1', 2.1); sol.position.set(11, 16, 12); sol.castShadow = true;
  sol.shadow.mapSize.setScalar(palco.fraco ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 11, bottom: -11, near: 1, far: 50 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03; sol.shadow.radius = 4;
  g.add(sol); g.add(sol.target);
  const contra = new THREE.DirectionalLight('#9fb4d8', 0.5); contra.position.set(-9, 8, 13); g.add(contra);
  const luzJanela = new THREE.PointLight('#ffb37a', 6, 14, 2); luzJanela.position.set(0.6, 2.8, -4.4); g.add(luzJanela);
  let noite = false, luzesLigadas = 1, festa = 0;
  function aplicarLuz() {
    hemi.intensity = noite ? 0.16 : 0.42; sol.intensity = noite ? 0.4 : 2.1; sol.color.set(noite ? '#8fa3d6' : '#ffd3a1'); contra.intensity = noite ? 0.3 : 0.5;
    luzJanela.intensity = noite ? 2.5 : 6; luzJanela.color.set(noite ? '#7f95c8' : '#ffb37a'); matCeu.color.set(noite ? '#39405f' : '#ffffff');
  }

  // =================== navegação: grade do piso com obstáculos (A*) ===================
  const CEL = 0.25, NX = Math.round(LX / CEL), NZ = Math.round(LZ / CEL), X0 = -LX / 2, Z0 = -LZ / 2, RAIO = 0.3;
  const bloqueado = new Uint8Array(NX * NZ);
  const ret = (x0, z0, x1, z1) => { for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const x = X0 + (i + 0.5) * CEL, z = Z0 + (k + 0.5) * CEL; if (x > x0 - RAIO && x < x1 + RAIO && z > z0 - RAIO && z < z1 + RAIO) bloqueado[k * NX + i] = 1; } };
  const circ = (cx, cz, r) => { for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const x = X0 + (i + 0.5) * CEL, z = Z0 + (k + 0.5) * CEL; if (Math.hypot(x - cx, z - cz) < r + RAIO) bloqueado[k * NX + i] = 1; } };
  ret(X0, Z0, X0 + 0.15, -Z0); ret(X0, Z0, -X0, Z0 + 0.2); ret(-X0 - 0.15, Z0, -X0, -Z0); ret(X0, -Z0 - 0.15, -X0, -Z0); // bordas
  for (const m of MESAS) { ret(m.x - 0.95, m.z - 0.43, m.x + 0.95, m.z + 0.43); if (!m.sentada) circ(m.x + 0.95, m.z - 1.0, 0.3); }
  ret(2.4, Z0, 4.8, Z0 + 0.85); circ(6.5, -3.0, 0.55); circ(5.6, -2.85, 0.22); circ(7.4, -2.85, 0.22);
  circ(ARV.x, ARV.z, 1.35); ret(-8.6, -6.2, -5.2, -2.45);
  ret(X0, -3.25, X0 + 0.7, 2.05); ret(5.15, Z0, 6.75, Z0 + 0.6); ret(6.85, Z0, 8.65, Z0 + 0.85); circ(7.7, 2.6, 0.45); circ(7.4, 4.9, 0.45);
  const livre = (i, k) => i >= 0 && k >= 0 && i < NX && k < NZ && !bloqueado[k * NX + i];
  const celula = (x, z) => [Math.floor((x - X0) / CEL), Math.floor((z - Z0) / CEL)];
  const centro = (i, k) => V(X0 + (i + 0.5) * CEL, 0, Z0 + (k + 0.5) * CEL);
  function maisProximoLivre(i, k) { if (livre(i, k)) return [i, k]; for (let r = 1; r < 12; r++) for (let di = -r; di <= r; di++) for (let dk = -r; dk <= r; dk++) if (Math.max(Math.abs(di), Math.abs(dk)) === r && livre(i + di, k + dk)) return [i + di, k + dk]; return [i, k]; }
  function visivel(a, b) { const d = a.distanceTo(b), n = Math.ceil(d / 0.1); for (let s = 1; s < n; s++) { const p = a.clone().lerp(b, s / n), [i, k] = celula(p.x, p.z); if (!livre(i, k)) return false; } return true; }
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
    if (!achou) return [para.clone()];
    const pts = []; for (let n = fim; n !== -1; n = veio[n]) pts.push(centro(n % NX, Math.floor(n / NX))); pts.reverse();
    pts[pts.length - 1] = livre(...celula(para.x, para.z)) ? V(para.x, 0, para.z) : pts[pts.length - 1];
    const lisos = [V(de.x, 0, de.z)]; let a = 0; // corta cantos quando há linha de visão
    while (a < pts.length - 1) { let b = pts.length - 1; while (b > a + 1 && !visivel(pts[a], pts[b])) b--; lisos.push(pts[b]); a = b; }
    return lisos.slice(1);
  }

  // =================== personagens vivos: rotina, passos e modos ===================
  const H_ALT = { baixa: 0.93, media: 1, alta: 1.07 };
  const ESPECIAL = { prancheta: { loop: 'prancheta', objeto: 'prancheta', sentar: false }, cafe: { loop: 'ler', objeto: 'curriculos', sentar: true }, programar: { loop: 'digitar', objeto: 'nenhum', sentar: true }, dobrar: { loop: 'dobrar', objeto: 'nenhum', sentar: false }, digitar: { loop: 'digitar', objeto: 'nenhum', sentar: true }, ler: { loop: 'ler', objeto: 'curriculos', sentar: true }, organizar: { loop: 'organizar', objeto: 'cartoes', sentar: false } };
  const FALAS_TRABALHO = { prancheta: ['Tudo certo por aqui?', 'Reunião às 15h, pessoal!', 'Equipe nota 10!'], cafe: ['Mais um cafezinho...', 'Documentos conferidos.', 'Bora, equipe!'], programar: ['Funcionou! Ninguém mexe!', 'Só mais um ajuste...', 'Deploy feito!'], dobrar: ['Tamanho M ou G?', 'Uniformes prontos!', 'Mais um lote separado.'], digitar: ['Sistema no ar!', 'Atualizando a planilha...', 'Quem mexeu no meu código?'], ler: ['Esse currículo é ótimo!', 'Mais uma vaga para ontem!', 'Entrevista às 14h.'], organizar: ['Benefícios em dia!', 'Cartões organizados.', 'Quem pediu vale?'] };
  const CAFE = [V(3.0, 0, -4.7), V(4.2, 0, -4.7), V(5.6, 0, -2.2), V(7.4, 0, -2.2), V(6.5, 0, -1.9), V(5.2, 0, -3.9), V(2.4, 0, -4.2), V(7.6, 0, -4.2)];
  const FESTA_C = V(-5.9, 0, -1.4), SELFIE_Z = 4.3;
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
    const t = textura(256, 64, (x, w, h) => { x.fillStyle = c.eu ? 'rgba(240,125,50,.95)' : 'rgba(100,55,25,.9)'; x.beginPath(); x.roundRect(4, 6, w - 8, h - 12, 24); x.fill(); x.fillStyle = '#fffcf8'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 30px ${FONTE_TITULO}`; x.fillText((c.eu ? 'VOCÊ · ' : '') + c.nome.split(' ')[0].toUpperCase(), w / 2, h / 2 + 2); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(0.72, 0.18, 1); s.position.y = c.b.altura + 0.12; s.renderOrder = 8; c.b.grupo.add(s); c.etiqueta = s;
  }
  // passos: ir, sentar, levantar, loop, acao, falar, olhar, segurar, esperar, efeito, fn
  function iniciarPasso(c, p) {
    c.tPasso = 0; const b = c.b;
    if (p.tipo === 'ir') { if (b.sentado) { b.sentado = false; b.grupo.position.y = 0.07; } b.loop = null; c.caminho = caminho(c.pos(), p.alvo); b.andando = true; c.parado = 0; }
    if (p.tipo === 'sentar') { const m = p.mesa; b.grupo.position.set(m.assento.x, 0.07, m.assento.z); b.sentado = true; b.alturaAssento = 0.6 + 0.06 - 0.5 * H_ALT[b.dados.altura]; c.rotAlvo = 0; b.grupo.rotation.y = 0; }
    if (p.tipo === 'levantar') { b.sentado = false; b.loop = null; }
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
      if (dist < 0.08) { c.caminho.shift(); return !c.caminho.length && (b.andando = false, true); }
      d.normalize();
      for (const o of pessoas) { if (o === c) continue; const op = o.pos(), dx = pos.x - op.x, dz = pos.z - op.z, dd = Math.hypot(dx, dz); if (dd < 0.55 && dd > 0.001) { const ahead = (op.x - pos.x) * d.x + (op.z - pos.z) * d.z; if (ahead > 0) { d.x += (dx / dd) * 0.6 - d.z * 0.5; d.z += (dz / dd) * 0.6 + d.x * 0.5; } } }
      d.normalize(); const vel = p.correr ? 1.6 : 1.0;
      const nx = pos.x + d.x * Math.min(dist, dt * vel), nz = pos.z + d.z * Math.min(dist, dt * vel), [ci, ck] = celula(nx, nz);
      if (livre(ci, ck) || !livre(...celula(pos.x, pos.z))) { pos.x = nx; pos.z = nz; }
      const alvoRot = Math.atan2(d.x, d.z); let dif = alvoRot - b.grupo.rotation.y; dif = Math.atan2(Math.sin(dif), Math.cos(dif)); b.grupo.rotation.y += dif * Math.min(1, dt * 8); c.rotAlvo = b.grupo.rotation.y;
      if (c.ultimaPos.distanceTo(pos) < dt * 0.15) { if ((c.parado += dt) > 1.6) { c.parado = 0; c.caminho = caminho(pos, p.alvo); if (!c.caminho.length) { b.andando = false; return true; } } } else c.parado = 0;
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
  const cabecaDe = (c) => c.pos().clone().add(V(0, c.b.altura + 0.25 + (c.b.sentado ? c.b.alturaAssento : 0), 0));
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
      if (esp.sentar && m.assento) passos.push({ tipo: 'sentar', mesa: m }); else passos.push({ tipo: 'olhar', alvo: V(m.x, 0, m.z + 2) });
      passos.push({ tipo: 'loop', loop: esp.loop, objeto: esp.objeto, dur: 9 + Math.random() * 10 });
      if (c.especial === 'programar') passos.push({ tipo: 'acao', nome: 'comemorar' }, { tipo: 'falar', texto: 'Funcionou! Ninguém mexe!' }, { tipo: 'loop', loop: 'digitar', dur: 6 });
      else if (c.especial === 'cafe') passos.push({ tipo: 'segurar', objeto: 'caneca' }, { tipo: 'loop', loop: null, dur: 0.3 }, { tipo: 'acao', nome: 'cafe' }, { tipo: 'loop', loop: 'ler', objeto: 'curriculos', dur: 6 });
      else if (Math.random() < 0.5) passos.push({ tipo: 'falar', texto: FALAS_TRABALHO[c.especial][Math.floor(Math.random() * 3)] }, { tipo: 'loop', loop: esp.loop, dur: 5 });
      if (Math.random() < 0.3) passos.push({ tipo: 'acao', nome: Math.random() < 0.5 ? 'espreguicar' : 'bocejar', dur: 2.8 });
      passos.push({ tipo: 'levantar' }, { tipo: 'fn', fn: voltar });
      return c.fazer(passos);
    }
    if (c.especial === 'prancheta' && r < 0.7) { // Márcia passa nas mesas organizando a equipe
      const outra = MESAS[Math.floor(Math.random() * MESAS.length)], alvo = V(outra.x + 0.3, 0, outra.z + 0.9);
      return c.fazer([{ tipo: 'segurar', objeto: 'prancheta' }, { tipo: 'ir', alvo }, { tipo: 'olhar', alvo: V(outra.x, 0, outra.z) }, { tipo: 'loop', loop: 'prancheta', dur: 4 }, { tipo: 'falar', texto: FALAS_TRABALHO.prancheta[Math.floor(Math.random() * 3)] }, { tipo: 'loop', loop: 'prancheta', dur: 3 }, { tipo: 'levantar' }]);
    }
    if (r < 0.62) { // pausa para o café
      const ponto = CAFE[Math.floor(Math.random() * CAFE.length)];
      return c.fazer([{ tipo: 'ir', alvo: ponto }, { tipo: 'olhar', alvo: V(6.5, 0, -3.0) }, { tipo: 'segurar', objeto: 'caneca' }, { tipo: 'acao', nome: 'cafe', dur: 2.6 }, { tipo: 'loop', loop: null, dur: 2 + Math.random() * 3 }, { tipo: 'acao', nome: 'cafe', dur: 2.6 }, { tipo: 'fn', fn: voltar }]);
    }
    if (r < 0.8 && pessoas.length > 1) { // conversar com alguém que está livre
      const outros = pessoas.filter((o) => o !== c && !o.ocupadoModo && !o.b.sentado);
      const o = outros[Math.floor(Math.random() * outros.length)];
      if (o) {
        const op = o.pos(), lado = V(op.x + (Math.random() < 0.5 ? 0.7 : -0.7), 0, op.z + 0.35);
        const fala = ['Já comprou o presente?', 'Que frio hoje!', 'Bom dia!', 'Bora um cafezinho?', 'Adorei seu look!', 'Quem será que me tirou?'][Math.floor(Math.random() * 6)];
        c.fazer([{ tipo: 'ir', alvo: lado }, { tipo: 'olhar', alvo: () => o.pos() }, { tipo: 'falar', texto: fala }, { tipo: 'loop', loop: 'conversar', dur: 4, efeito: conversa, taxa: 0.5 }, { tipo: 'acao', nome: Math.random() < 0.5 ? 'rir' : 'acenar' }, { tipo: 'loop', loop: null, dur: 0.5 }]);
        o.fazer([{ tipo: 'olhar', alvo: () => c.pos() }, { tipo: 'esperar', dur: 2.5 }, { tipo: 'loop', loop: 'conversar', dur: 4 }, { tipo: 'acao', nome: 'rir' }, { tipo: 'loop', loop: null, dur: 0.5 }]);
        return;
      }
    }
    if (r < 0.9) { // olhar a árvore de Natal ou organizar presentes
      const alvo = V(-5.2 + Math.random() * 0.8, 0, -2.2 + Math.random() * 0.8);
      return c.fazer([{ tipo: 'ir', alvo }, { tipo: 'olhar', alvo: ARV }, { tipo: 'expressar', e: 'animado', seg: 3 }, { tipo: 'loop', loop: null, dur: 2.5 }, { tipo: 'segurar', objeto: 'presente' }, { tipo: 'ir', alvo: V(-4.6 + Math.random(), 0, -0.2 + Math.random()) }, { tipo: 'acao', nome: 'entregar', dur: 2.2 }, { tipo: 'fn', fn: voltar }]);
    }
    const livreAlvo = V(-2 + Math.random() * 6, 0, 2.6 + Math.random() * 2.6); // passear pela área de convivência
    c.fazer([{ tipo: 'ir', alvo: livreAlvo }, { tipo: 'olhar', alvo: camPos().clone() }, { tipo: 'acao', nome: Math.random() < 0.5 ? 'acenar' : 'espreguicar', dur: 2.6 }]);
  }

  function definirPessoas(lista) {
    for (const p of pessoas) { g.remove(p.b.grupo); p.b.descartar(); const i = pontos.indexOf(p.b.grupo); if (i >= 0) pontos.splice(i, 1); }
    pessoas.length = 0;
    const livres = [V(0.2, 0, 3.4), V(1.6, 0, 4.6), V(-1.2, 0, 4.4), V(3.0, 0, 3.6), V(-2.6, 0, 3.6), V(4.4, 0, 4.8), V(-0.4, 0, 5.4)];
    lista.slice(0, palco.fraco ? 10 : 16).forEach((p, i) => {
      const b = criarBoneco(p.avatar || {}, { sombra: i < 10 }), mesa = MESAS.find((m) => m.dono === p.chave);
      const ini = mesa ? (mesa.assento || mesa.emPe) : livres[i % livres.length];
      b.grupo.position.set(ini.x, 0.07, ini.z + (mesa ? 0.0 : 0)); b.grupo.rotation.y = 0; g.add(b.grupo);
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
      todosLivres().forEach((c, i, arr) => { const a = (i / arr.length) * Math.PI * 2, alvo = V(FESTA_C.x + Math.cos(a) * 1.45, 0, FESTA_C.z + Math.sin(a) * 1.25);
        c.fazer([{ tipo: 'segurar', objeto: 'nenhum' }, { tipo: 'ir', alvo, correr: true }, { tipo: 'olhar', alvo: FESTA_C }, { tipo: 'expressar', e: 'rindo', seg: 14 }, { tipo: 'loop', loop: 'danca', dur: 14, efeito: notinhas, taxa: 0.7 }, { tipo: 'acao', nome: 'comemorar' }]); });
    }
    if (nome === 'cafe') {
      todosLivres().forEach((c, i) => { const alvo = CAFE[i % CAFE.length];
        c.fazer([{ tipo: 'ir', alvo }, { tipo: 'olhar', alvo: V(5.0, 0, -3.4) }, { tipo: 'segurar', objeto: 'caneca' }, { tipo: 'acao', nome: 'cafe', dur: 2.6 }, { tipo: 'falar', texto: ['Hmm, café da Deôla!', 'Croissant alguém?', 'Que pausa boa!', 'Café é vida.'][i % 4], seg: 3 }, { tipo: 'loop', loop: 'conversar', dur: 7, efeito: conversa, taxa: 0.3 }, { tipo: 'acao', nome: 'cafe', dur: 2.6 }, { tipo: 'fn', fn: () => c.b.segurar(c.objetoBase) }]); });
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
      const [a, b] = cands.sort(() => Math.random() - 0.5); const ponto = V(5.6, 0, -1.2);
      a.fazer([{ tipo: 'ir', alvo: ponto }, { tipo: 'olhar', alvo: V(ponto.x + 1, 0, ponto.z) }, { tipo: 'fn', fn: () => { a.b.ladoCochicho = -1; } }, { tipo: 'loop', loop: 'cochichar', dur: 9, efeito: conversa, taxa: 1.2 }, { tipo: 'acao', nome: 'rir' }]);
      b.fazer([{ tipo: 'ir', alvo: V(ponto.x + 0.62, 0, ponto.z) }, { tipo: 'olhar', alvo: ponto }, { tipo: 'expressar', e: 'surpreso', seg: 3 }, { tipo: 'fn', fn: () => emitir('exclamacao', cabecaDe(b)) }, { tipo: 'loop', loop: 'conversar', dur: 4 }, { tipo: 'expressar', e: 'desconfiado', seg: 6 }, { tipo: 'loop', loop: 'cochichar', dur: 5, efeito: conversa }, { tipo: 'acao', nome: 'rir' }]);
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
        lista.forEach((c, i) => { const x = 0.6 + (i - (n - 1) / 2) * 0.95, alvo = V(x, 0, SELFIE_Z + (i % 2) * 0.35);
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
    const pp = para.pos(), lado = V(pp.x + 0.55, 0, pp.z + 0.45);
    de.interacao = true; para.interacao = true;
    para.fazer([{ tipo: 'levantar' }, { tipo: 'loop', loop: null, dur: 0.1 }, { tipo: 'olhar', alvo: () => de.pos() }, { tipo: 'esperar' }]);
    de.fazer([{ tipo: 'segurar', objeto: item === 'cafe' ? 'caneca' : 'presente' }, { tipo: 'ir', alvo: lado }, { tipo: 'olhar', alvo: () => para.pos() },
      { tipo: 'fn', fn: () => { para.fazer([{ tipo: 'olhar', alvo: () => de.pos() }, { tipo: 'acao', nome: 'surpresa', dur: 1.4 }, { tipo: 'segurar', objeto: item === 'cafe' ? 'caneca' : 'presente' }, { tipo: 'acao', nome: 'comemorar', dur: 2.4 }, { tipo: 'falar', texto: 'Obrigado(a)! ♥' }, { tipo: 'loop', loop: null, dur: 2 }, { tipo: 'fn', fn: () => { para.b.segurar(para.objetoBase); para.interacao = false; } }]); } },
      { tipo: 'acao', nome: 'entregar', dur: 2.2 }, { tipo: 'segurar', objeto: de.objetoBase }, { tipo: 'fn', fn: () => emitir('coracao', cabecaDe(de), { qtd: 4, alvo: cabecaDe(para) }) }, { tipo: 'acao', nome: 'acenar' }, { tipo: 'fn', fn: () => { de.interacao = false; fim?.(); } }]);
  }
  function festejarLuzes(seg = 4) { festa = seg; }

  const api = {
    grupo: g, pontos, pronta, pessoas, mesas: MESAS, emitir,
    vistas: { entrada: [V(8.5, 2.25, -1.0), V(-9, 1.75, -1.0)], geral: [V(24.5, 19.5, 27.5), V(-0.3, 1.2, -0.3)], intro: [V(36, 28, 40), V(-0.3, 1.2, -0.3)] },
    get modo() { return modoAtual; },
    alternarNoite() { noite = !noite; aplicarLuz(); return noite; },
    alternarLuminaria() { const on = luzMesa.intensity > 0; luzMesa.intensity = on ? 0 : 5; lampada.material.emissiveIntensity = on ? 0 : 3; return !on; },
    acenderLuzes(v) { luzesLigadas = v; },
    festejar() { festejarLuzes(4); },
    foco(obj) { const b = new THREE.Box3().setFromObject(obj), c = b.getCenter(V()), s = Math.max(2.4, b.getSize(V()).length() * 1.6); return [c.clone().add(V(0.62, 0.5, 0.72).multiplyScalar(s * 1.9)), c]; },
    focoMesa(c) { const p = c.mesa ? V(c.mesa.x, 1.0, c.mesa.z - 0.4) : c.pos().clone().add(V(0, 1, 0)); return [p.clone().add(V(2.6, 2.4, 4.2)), p]; },
    definirPessoas, modo, entregar,
    pessoa: (id) => pessoas.find((p) => p.id === id),
    eu: () => pessoas.find((p) => p.eu),
    acordar() { if (modoAtual === 'descanso') { for (const c of pessoas) c.fazer([{ tipo: 'loop', loop: null, dur: 0.2 }, { tipo: 'acao', nome: 'espreguicar', dur: 3 }, { tipo: 'levantar' }]); modoAtual = 'livre'; for (const c of pessoas) c.ocupadoModo = false; } },
    /** Ações entre dois personagens (menu de interações). */
    interagir(tipo, deId, paraId, extra = {}) {
      const de = pessoas.find((p) => p.id === deId), para = pessoas.find((p) => p.id === paraId); if (!de || !para) return;
      const virar = (a, b) => ({ tipo: 'olhar', alvo: () => b.pos() });
      if (tipo === 'acenar') { de.fazer([virar(de, para), { tipo: 'acao', nome: 'acenar' }]); para.fazer([{ tipo: 'levantar' }, virar(para, de), { tipo: 'esperar', dur: 0.6 }, { tipo: 'acao', nome: 'acenar' }]); }
      if (tipo === 'cumprimentar' || tipo === 'abraco') {
        const pp = para.pos(), alvo = V(pp.x + 0.6, 0, pp.z + 0.35);
        para.fazer([{ tipo: 'levantar' }, { tipo: 'loop', loop: null, dur: 0.1 }, virar(para, de), { tipo: 'esperar' }]);
        de.fazer([{ tipo: 'ir', alvo }, virar(de, para), { tipo: 'fn', fn: () => { para.fazer([virar(para, de), tipo === 'abraco' ? { tipo: 'loop', loop: 'abraco', dur: 2.2 } : { tipo: 'acao', nome: 'cumprimentar' }, { tipo: 'loop', loop: null, dur: 0.1 }, { tipo: 'acao', nome: 'rir' }]); } }, tipo === 'abraco' ? { tipo: 'loop', loop: 'abraco', dur: 2.2 } : { tipo: 'acao', nome: 'cumprimentar' }, { tipo: 'loop', loop: null, dur: 0.1 }, { tipo: 'falar', texto: extra.texto || 'Oi! Tudo bem?' }]);
      }
      if (tipo === 'coracao') { de.fazer([virar(de, para), { tipo: 'acao', nome: 'beijo', dur: 1.8 }]); setTimeout(() => emitir('coracao', cabecaDe(de), { qtd: 5, alvo: cabecaDe(para) }), 700); para.fazer([{ tipo: 'esperar', dur: 1.8 }, virar(para, de), { tipo: 'expressar', e: 'envergonhado', seg: 3 }, { tipo: 'falar', texto: 'Ownnn! ♥' }, { tipo: 'acao', nome: 'acenar' }]); }
      if (tipo === 'dancar') {
        const pp = para.pos(), mx = V((pp.x + de.pos().x) / 2, 0, Math.max((pp.z + de.pos().z) / 2, 2.6));
        for (const [c, o, dx] of [[de, para, -0.45], [para, de, 0.45]]) c.fazer([{ tipo: 'levantar' }, { tipo: 'segurar', objeto: 'nenhum' }, { tipo: 'ir', alvo: V(mx.x + dx, 0, mx.z), correr: true }, virar(c, o), { tipo: 'expressar', e: 'rindo', seg: 10 }, { tipo: 'loop', loop: 'danca', dur: 10, efeito: notinhas, taxa: 1 }, { tipo: 'acao', nome: 'comemorar' }, { tipo: 'fn', fn: () => c.b.segurar(c.objetoBase) }]);
      }
      if (tipo === 'presente') entregar(de, para, extra.item || 'presente');
      if (tipo === 'mensagem') { de.fazer([virar(de, para), { tipo: 'segurar', objeto: 'celular' }, { tipo: 'loop', loop: null, dur: 1.5 }, { tipo: 'segurar', objeto: de.objetoBase }]); setTimeout(() => { emitir('fala', cabecaDe(para), { qtd: 2 }); para.b.expressar('surpreso', 2); }, 1600); }
      if (tipo === 'brincadeira') { de.fazer([virar(de, para), { tipo: 'expressar', e: 'desconfiado', seg: 3 }, { tipo: 'loop', loop: 'conversar', dur: 3 }]); para.fazer([{ tipo: 'levantar' }, virar(para, de), { tipo: 'expressar', e: 'animado', seg: 3 }, { tipo: 'acao', nome: 'rir' }]); }
      if (tipo === 'recebido') { // alguém me mandou algo pelo servidor: reação no meu personagem
        const icone = extra.icone || 'coracao'; emitir(icone, cabecaDe(para).add(V(0, 0.4, 0)), { qtd: icone === 'coracao' ? 6 : 3, espalhar: 0.8 }); para.fazer([{ tipo: 'expressar', e: icone === 'coracao' ? 'envergonhado' : 'surpreso', seg: 3 }, { tipo: 'acao', nome: icone === 'coracao' ? 'beijo' : 'comemorar' }]);
      }
    },
    /** Junta algumas pessoas lado a lado, de frente para a câmera, para uma foto. Termina quando todos chegam. */
    posar(ids) {
      return new Promise((pronto) => {
        const lista = ids.map((id) => pessoas.find((p) => p.id === id)).filter(Boolean), n = lista.length; let chegaram = 0;
        const ok = () => { if (++chegaram === n) setTimeout(pronto, 600); };
        lista.forEach((c, i) => { const alvo = V(0.6 + (i - (n - 1) / 2) * 0.9, 0, SELFIE_Z); c.interacao = true;
          c.fazer([{ tipo: 'levantar' }, { tipo: 'segurar', objeto: 'nenhum' }, { tipo: 'ir', alvo, correr: true }, { tipo: 'olhar', alvo: camPos().clone() }, { tipo: 'expressar', e: i ? 'rindo' : 'animado', seg: 7 }, { tipo: 'fn', fn: () => { c.b.pose = i % 2 ? 'acenando' : 'comemorando'; ok(); } }, { tipo: 'esperar', dur: 5 }, { tipo: 'fn', fn: () => { c.b.pose = c.b.dados.pose; c.b.segurar(c.objetoBase); c.interacao = false; } }]); });
        setTimeout(() => { for (const c of lista) if (c.atual?.tipo === 'ir') c.tPasso = 99; }, 8000);
        setTimeout(() => { if (chegaram < n) { chegaram = n - 1; ok(); } }, 12000);
      });
    },
    pararPara(id) { const c = pessoas.find((p) => p.id === id); if (c && !c.eu) { c.fazer([{ tipo: 'levantar' }, { tipo: 'loop', loop: null, dur: 0.1 }, { tipo: 'olhar', alvo: camPos().clone() }, { tipo: 'acao', nome: 'acenar' }, { tipo: 'esperar', dur: 4 }]); } },
    atualizar(t, dt, red) {
      relogioGlobal += dt; tModo += dt; if (modoAtual !== 'livre' && tModo > fimModoEm) fimModo();
      janelaNeve.atualizar(dt, red);
      for (const f of animar) f(t, dt, red);
      const pisca = luzesLigadas * (red ? 1 : 0.75 + 0.25 * Math.sin(t * 2.2)) * (festa > 0 ? 1 + Math.sin(t * 18) * 0.6 : 1);
      for (const m of piscas) m.emissiveIntensity = 2.6 * pisca;
      for (let i = 0; i < luzinhas.length; i++) luzinhas[i].emissiveIntensity = 2.2 * luzesLigadas * (festa > 0 ? (Math.sin(t * 10 + i) > 0 ? 1.6 : 0.3) : red ? 1 : 0.8 + 0.2 * Math.sin(t * 1.7 + i));
      luzArvore.intensity = 10 * luzesLigadas * (red ? 1 : 0.9 + 0.1 * Math.sin(t * 3.1)); if (estrela) { estrela.material.emissiveIntensity = 1.6 * luzesLigadas; if (!red) estrela.rotation.y = t * 0.6; }
      if (festa > 0) festa -= dt;
      for (const c of pessoas) {
        if (!c.atual && c.passos.length) { c.atual = c.passos.shift(); iniciarPasso(c, c.atual); }
        if (c.atual) { if (passoTerminou(c, c.atual, dt)) c.atual = null; }
        else if (!red && modoAtual === 'livre' && !c.interacao && (c.espera -= dt) < 0) { planejar(c); c.espera = 1 + Math.random() * 2.5; }
        if (!c.atual && !c.b.andando) { let dif = c.rotAlvo - c.b.grupo.rotation.y; dif = Math.atan2(Math.sin(dif), Math.cos(dif)); c.b.grupo.rotation.y += dif * Math.min(1, dt * 5); }
        if (c.etiqueta) { c.etiqueta.visible = !c.b.loop || c.b.loop !== 'dormir'; c.etiqueta.position.y = c.b.altura + 0.14 + (c.b.sentado ? c.b.alturaAssento : 0); }
        c.b.atualizar(t, dt, { reduzido: red });
      }
    },
    apitar() { apito = 2.2; velTrem = 0.07; setTimeout(() => { velTrem = 0.035; }, 4000); },
    todosOlham() { for (const c of pessoas) c.fazer([{ tipo: 'levantar' }, { tipo: 'loop', loop: null, dur: 0.1 }, { tipo: 'olhar', alvo: camPos().clone() }, { tipo: 'acao', nome: 'acenar' }, { tipo: 'esperar', dur: 3 }]); },
  };
  aplicarLuz();
  return api;
}
