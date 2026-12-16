// Passeio livre pelo escritório: anda, olha em volta e troca de sala pelas portas.
import * as THREE from 'three';
import { criarPalco, calmo } from './palco.js';
import { carregarRH, carregarAmbiente } from './v7/sala.js';
import { darVida } from './v7/rh.js';
import { mapearChao } from './chao.js';
import { LUGARES, DENTRO, INICIO } from './lugares.js';
import { prepararSala, montarPassagens, mostrarVizinhas, tornarAtual, atravessou, abrirPorta, ALTURA } from './passagens.js';
import { som, montarControleSom } from './audio.js';
import { criarOficina } from './reuniao/oficina.js';

const $ = (s) => document.querySelector(s), graus = Math.PI / 180, limitar = THREE.MathUtils.clamp, OLHOS = 1.6, ANDAR = 1.75, CORRER = 3.1;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const tela = $('#palco'), veu = $('#veu'), barra = $('#barra'), aviso = $('#porta'), menu = $('#menu'), botaoMenu = $('#abrir-menu'), dica = $('#dica'), manche = $('#manche');
const palco = criarPalco(tela), salas = new Map(), toque = matchMedia('(pointer: coarse)').matches;

const eu = { x: 0, y: 0, vx: 0, vy: 0, giro: 0, alto: 0, olhar: 0, passo: 0 }; // giro: 0 olha para o fundo da sala
let oficina = null, sala = null, nome = null, trocando = true, rota = null, aoChegar = null, portaPerto = null, empurrando = 0;

// ---------- salas ----------
const prontas = new Map(); // já carregadas, para aparecer pelos vãos
const vaosDe = (L) => L.portas.filter((p) => p[0] && p[4]).map((p) => { const d = DENTRO[p[3]], m = p[4] / 2 - .02, a = Math.abs(d[1]) * m + Math.abs(d[0]) * .25, b = Math.abs(d[0]) * m + Math.abs(d[1]) * .25; return [p[1] - a, p[2] - b, p[1] + a, p[2] + b]; });
/** Carrega com calma as salas ligadas por passagem aberta, para o vão já mostrar o outro lado. */
async function pegarVizinhas(qual) { for (const p of LUGARES[qual].portas) if (p[0] && p[4] && !prontas.has(p[0])) { if (nome !== qual) return; try { const s = await pegar(p[0]); for (const m of s.materiais) for (const t of [m.map, m.lightMap]) if (t) { palco.renderer.initTexture(t); } } catch { /* tenta de novo na próxima visita */ } await espera(50); } liberarMemoria(); }
async function pegar(qual, aoAndar) {
  if (salas.has(qual)) { const s = await salas.get(qual); salas.delete(qual); salas.set(qual, Promise.resolve(s)); return s; }
  const L = LUGARES[qual], p = (qual === 'rh' ? carregarRH(palco, aoAndar) : carregarAmbiente(palco, qual, L.limites, aoAndar)).then((s) => { if (s.mobilia) abrirPorta(qual, s.mobilia.estado.porta); s.chao = mapearChao(s.solido, L.limites, L.inicio, vaosDe(L)); if (s.trem) s.viver = darVida(s); prepararSala(s); montarPassagens(s, qual); tornarAtual(s); prontas.set(qual, s); return s; });
  salas.set(qual, p); p.catch(() => salas.delete(qual)); return p;
}
async function liberarMemoria() { // aparelhos simples guardam menos salas abertas
  for (const k of [...salas.keys()]) { if (salas.size <= (palco.fraco ? 4 : 7)) return; if (k === nome || LUGARES[nome].portas.some((p) => p[0] === k && p[4])) continue; const s = await salas.get(k); if (k === nome) continue; salas.delete(k); prontas.delete(k); s.grupo.removeFromParent(); s.descartar(); }
}
/** Espera a sala nova ser desenhada de verdade antes de abrir a cortina (o primeiro quadro é o mais pesado). */
const quadrosProntos = () => Promise.race([espera(4000), (async () => { for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame); })()]);
async function irPara(qual, vindoDe = null, aoAndar) {
  if (trocando && sala) return; trocando = true; parar(); aviso.hidden = true; portaPerto = null; fecharMenu(); veu.classList.add('fechado'); const pausa = espera(sala ? 260 : 0); let s;
  const demora = setTimeout(() => { veu.dataset.texto = 'Abrindo: ' + LUGARES[qual].nome; }, 500);
  try { [s] = await Promise.all([pegar(qual, aoAndar), pausa]); }
  catch (e) { console.error(e); clearTimeout(demora); veu.dataset.texto = ''; trocando = false; if (!sala) throw e; veu.classList.remove('fechado'); avisar('Não deu para abrir essa sala. Confira a internet e tente de novo.'); return; }
  clearTimeout(demora); ocupar(s, qual);
  const L = LUGARES[qual], porta = L.portas.find((p) => p[0] === vindoDe);
  let x, y, g; if (porta) { const d = DENTRO[porta[3]]; [x, y] = s.chao.perto(porta[1] + d[0] * .7, porta[2] + d[1] * .7); g = porta[6] === undefined ? Math.atan2(d[0], d[1]) : porta[6] * graus; } else { [x, y] = s.chao.perto(L.inicio[0], L.inicio[1]); g = L.inicio[2] * graus; }
  Object.assign(eu, { x, y, vx: 0, vy: 0, giro: g, olhar: -.06, alvo: null, alto: s.chao.altura(x, y) }); enquadrar();
  await quadrosProntos(); veu.dataset.texto = ''; veu.classList.remove('fechado'); trocando = false; liberarMemoria(); pegarVizinhas(qual);
}
/** Faz de s a sala atual. */
function ocupar(s, qual) {
  if (sala && sala !== s) sala.grupo.removeFromParent(); sala = s; nome = qual; tornarAtual(s); palco.scene.add(s.grupo); portaPerto = null; aviso.hidden = true;
  oficina.entrar(s); $('#lugar').textContent = LUGARES[qual].nome; for (const b of menu.querySelectorAll('[data-sala]')) b.toggleAttribute('aria-current', b.dataset.sala === qual);
  history.replaceState(null, '', qual === INICIO ? location.pathname + location.search : '#' + qual);
}
/** Passou por um vão aberto: continua andando na sala vizinha, sem cortina. */
function passar(p) {
  const s = prontas.get(p[0]); if (!s) return atravessar(p); const seguir = !!rota, n = atravessou(nome, p, eu); parar(); ocupar(s, p[0]); const [x, y] = s.chao.perto(n.x, n.y); Object.assign(eu, n, { x, y });
  if (seguir) { const v = Math.hypot(n.vx, n.vy) || 1; andarAte(x + n.vx / v * .9, y + n.vy / v * .9); } enquadrar(); pegarVizinhas(nome);
}

// ---------- andar ----------
const teclas = new Set(), alavanca = { x: 0, y: 0 };
const ANDA = { KeyW: 'frente', ArrowUp: 'frente', KeyS: 'tras', ArrowDown: 'tras', KeyA: 'esq', KeyD: 'dir', ArrowLeft: 'gira-e', ArrowRight: 'gira-d', ShiftLeft: 'corre', ShiftRight: 'corre' };
function parar() { rota = null; aoChegar = null; marca.visible = false; }
function enquadrar() { const c = palco.camera; c.position.set(eu.x, eu.alto + OLHOS + (calmo() ? 0 : Math.sin(eu.passo * 6.6) * .011), -eu.y); c.rotation.set(eu.olhar, -eu.giro, 0); mostrarVizinhas(palco.scene, c, sala, nome, (k) => prontas.get(k)); }
function andarAte(x, y, fim = null) { const c = sala.chao.caminho([eu.x, eu.y], [x, y]); if (!c.length) { fim?.(); return; } rota = c; aoChegar = fim; const u = c[c.length - 1]; marca.position.set(u[0], sala.chao.altura(...u) + .012, -u[1]); marca.visible = true; esconderDica(); }
const atravessar = (p) => { if (!p[0]) return avisar(p[5]); som.efeito('clique'); irPara(p[0], nome); };

const marca = new THREE.Mesh(new THREE.RingGeometry(.12, .16, 40), new THREE.MeshBasicMaterial({ color: '#f07d32', transparent: true, opacity: .9, depthWrite: false })); marca.rotation.x = -Math.PI / 2; marca.visible = false;

/** Barrado de frente: tenta passar rente ao obstáculo, pelo lado que estiver aberto mais perto. */
function contornar(chao, dx, dy) {
  const l = Math.hypot(dx, dy); if (l < 1e-5) return false; const ux = dx / l, uy = dy / l;
  for (let d = .06; d <= .3; d += .06) for (const s of [1, -1]) if (chao.pode(eu.x - uy * d * s + ux * .12, eu.y + ux * d * s + uy * .12)) { const mx = eu.x - uy * s * l, my = eu.y + ux * s * l; if (chao.pode(mx, my)) { eu.x = mx; eu.y = my; return true; } }
  return false;
}

function quadro(dt, t) {
  if (!sala) return; for (const [, s] of prontas) if (s.grupo.parent) { s.viver?.(dt, calmo()); for (const m of s.materiais) if (m.name === 'Luzinha' && m.userData.brilho) m.emissiveIntensity = m.userData.brilho * (calmo() ? 1 : .82 + .18 * Math.sin(t * 2.2)); }
  if (trocando) return; if (oficina.ativa) return oficina.quadro();
  if (eu.alvo != null) { const f = eu.alvo - eu.olhar; eu.olhar += calmo() || Math.abs(f) < .004 ? f : f * Math.min(1, dt * 5); if (eu.olhar === eu.alvo) eu.alvo = null; }
  const tem = (a) => [...teclas].some((k) => ANDA[k] === a), chao = sala.chao;
  eu.giro += ((tem('gira-d') ? 1 : 0) - (tem('gira-e') ? 1 : 0)) * dt * 1.9;
  let fr = (tem('frente') ? 1 : 0) - (tem('tras') ? 1 : 0) - alavanca.y, la = (tem('dir') ? 1 : 0) - (tem('esq') ? 1 : 0) + alavanca.x, vel = tem('corre') ? CORRER : ANDAR, qx = 0, qy = 0;
  if (Math.hypot(fr, la) > .08) {
    if (rota) parar(); const n = Math.max(1, Math.hypot(fr, la)), s = Math.sin(eu.giro), c = Math.cos(eu.giro); qx = (s * fr + c * la) / n * vel; qy = (c * fr - s * la) / n * vel; esconderDica();
  } else if (rota) {
    const [ax, ay] = rota[0], dx = ax - eu.x, dy = ay - eu.y, d = Math.hypot(dx, dy);
    if (d < .07) { rota.shift(); if (!rota.length) { const f = aoChegar; parar(); f?.(); return; } } else {
      const v = rota.length === 1 ? Math.min(ANDAR, .35 + d * 3.2) : ANDAR; qx = dx / d * v; qy = dy / d * v;
      if (!arrasto) { let dif = Math.atan2(dx, dy) - eu.giro; dif = Math.atan2(Math.sin(dif), Math.cos(dif)); eu.giro += dif * Math.min(1, dt * 3.2); }
    }
  }
  const k = Math.min(1, dt * (rota ? 14 : 10)); eu.vx += (qx - eu.vx) * k; eu.vy += (qy - eu.vy) * k;
  // passos curtos para nunca atravessar um móvel; encostou, desliza pela lateral
  const px = eu.x, py = eu.y, n = Math.ceil(Math.hypot(eu.vx, eu.vy) * dt / .03) || 1;
  for (let i = 0; i < n; i++) { const mx = eu.x + eu.vx * dt / n, my = eu.y + eu.vy * dt / n; if (chao.pode(mx, my)) { eu.x = mx; eu.y = my; } else if (Math.abs(mx - eu.x) > 1e-4 && chao.pode(mx, eu.y)) eu.x = mx; else if (Math.abs(my - eu.y) > 1e-4 && chao.pode(eu.x, my)) eu.y = my; else if (!contornar(chao, eu.vx * dt / n, eu.vy * dt / n)) break; }
  const foi = Math.hypot(eu.x - px, eu.y - py); eu.passo += foi;
  if (rota) { eu.preso = foi < dt * .12 ? (eu.preso || 0) + dt : 0; if (eu.preso > .7) { eu.preso = 0; parar(); } }
  eu.alto += (chao.altura(eu.x, eu.y) - eu.alto) * Math.min(1, dt * 9); enquadrar();
  marca.scale.setScalar(calmo() ? 1 : 1 + .12 * Math.sin(t * 5));

  for (const p of LUGARES[nome].portas) { if (!p[4] || !p[0]) continue; const d = DENTRO[p[3]], rx = eu.x - p[1], ry = eu.y - p[2]; if (rx * d[0] + ry * d[1] < .13 && Math.abs(rx * d[1] - ry * d[0]) < p[4] / 2) { passar(p); break; } }

  // portas: aparece o convite ao chegar perto; andar contra a porta também entra
  let perto = null, melhor = 9;
  for (const p of LUGARES[nome].portas) { if (p[4] || !p[0]) continue; const d = DENTRO[p[3]]; if (Math.sin(eu.giro) * d[0] + Math.cos(eu.giro) * d[1] > -.25 && !(qx * d[0] + qy * d[1] < -.6)) continue; const rx = eu.x - p[1], ry = eu.y - p[2], longe = rx * d[0] + ry * d[1], lado = Math.abs(rx * d[1] - ry * d[0]); if (longe < 1.25 && lado < .75 && longe + lado < melhor) { melhor = longe + lado; perto = { p, longe, lado, contra: -(qx * d[0] + qy * d[1]) }; } }
  if (perto?.p !== portaPerto) { portaPerto = perto?.p || null; aviso.hidden = !portaPerto; if (portaPerto) $('#porta b').textContent = LUGARES[portaPerto[0]].nome; }
  empurrando = perto && !rota && perto.lado < .5 && perto.contra > .6 && (perto.longe < .5 || (perto.longe < 1.05 && foi < dt * .5)) ? empurrando + dt : 0;
  if (empurrando > .22) { empurrando = 0; atravessar(perto.p); }
}

// ---------- olhar, tocar e clicar ----------
let arrasto = null;
const raio = new THREE.Raycaster(), ponto = new THREE.Vector2();
/** O que está debaixo do ponteiro: uma porta ou um lugar no chão. */
function mirar(e) {
  ponto.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); raio.setFromCamera(ponto, palco.camera);
  const o = raio.ray.origin, d = raio.ray.direction, [x0, y0, x1, y1] = LUGARES[nome].limites, ox = o.x, oy = -o.z, dx = d.x, dy = -d.z, piso = d.y < 0 ? -o.y / d.y : Infinity; let alvo = null, perto = piso;
  for (const p of LUGARES[nome].portas) { // cada porta é um retângulo na sua parede
    const n = DENTRO[p[3]], desce = dx * n[0] + dy * n[1]; if (desce >= 0) continue; const k = ((p[1] - ox) * n[0] + (p[2] - oy) * n[1]) / desce, lado = (ox + dx * k - p[1]) * Math.abs(n[1]) + (oy + dy * k - p[2]) * Math.abs(n[0]), z = o.y + d.y * k;
    if (k > 0 && k < perto && z < ALTURA && Math.abs(lado) < (p[4] || .94) / 2 && !(p[7] && p[4] && z > p[7].alto)) { alvo = { porta: p, lado }; perto = k; }
  }
  if (alvo) return alvo; const cx = dx > 0 ? (x1 - ox) / dx : dx < 0 ? (x0 - ox) / dx : Infinity, cy = dy > 0 ? (y1 - oy) / dy : dy < 0 ? (y0 - oy) / dy : Infinity, parede = Math.min(cx, cy), k = Math.min(parede, piso), x = ox + dx * k, y = oy + dy * k;
  return { x, y, piso: piso < parede };
}
tela.addEventListener('pointerdown', (e) => { if (trocando || arrasto || oficina.ativa) return; arrasto = { id: e.pointerId, x: e.clientX, y: e.clientY, andou: 0 }; tela.setPointerCapture(e.pointerId); fecharMenu(); });
tela.addEventListener('pointermove', (e) => { if (oficina.ativa) return;
  if (arrasto?.id === e.pointerId) {
    const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y; arrasto.x = e.clientX; arrasto.y = e.clientY; arrasto.andou += Math.abs(dx) + Math.abs(dy); if (arrasto.andou < 6) return;
    const s = e.pointerType === 'touch' ? .0052 : .0036; eu.giro -= dx * s; eu.alvo = null; eu.olhar = limitar(eu.olhar + dy * s * .9, -1.3, 1.5); oficina.olhando(eu.olhar > .8); tela.style.cursor = 'grabbing'; esconderDica();
  } else if (e.pointerType === 'mouse' && sala && !trocando) tela.style.cursor = mirar(e).porta ? 'pointer' : 'grab';
});
const soltar = (e, clicou) => {
  if (arrasto?.id !== e.pointerId) return; const a = arrasto; arrasto = null; tela.style.cursor = 'grab'; if (!clicou || a.andou >= 6 || trocando) return;
  const m = mirar(e); if (m.porta && !m.porta[0]) return avisar(m.porta[5]); if (m.porta) { const p = m.porta, d = DENTRO[p[3]]; if (p[4]) return andarAte(p[1] + d[0] * .05 + Math.abs(d[1]) * limitar(m.lado, -p[4] / 2 + .3, p[4] / 2 - .3), p[2] + d[1] * .05 + Math.abs(d[0]) * limitar(m.lado, -p[4] / 2 + .3, p[4] / 2 - .3)); andarAte(p[1] + d[0] * .5, p[2] + d[1] * .5, () => atravessar(p)); } else andarAte(m.x, m.y);
};
tela.addEventListener('pointerup', (e) => soltar(e, true)); tela.addEventListener('pointercancel', (e) => soltar(e, false));

addEventListener('keydown', (e) => {
  if (oficina?.ativa) { if (!/^(INPUT)$/.test(document.activeElement?.tagName) && oficina.tecla(e)) e.preventDefault(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape') return fecharMenu();
  if (/^(INPUT|BUTTON)$/.test(document.activeElement?.tagName) && (e.code === 'Enter' || e.code === 'Space' || !menu.hidden || document.activeElement.type === 'range')) return;
  if ((e.code === 'KeyE' || e.code === 'Enter') && portaPerto && !trocando) return atravessar(portaPerto);
  if (ANDA[e.code]) { teclas.add(e.code); e.preventDefault(); }
});
addEventListener('keyup', (e) => teclas.delete(e.code)); addEventListener('blur', () => { teclas.clear(); alavanca.x = alavanca.y = 0; });

// alavanca na tela (celular e tablet)
if (toque) {
  manche.hidden = false; const bola = manche.firstElementChild; let id = null;
  const mover = (e) => { const r = manche.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } alavanca.x = x; alavanca.y = y; bola.style.transform = `translate(${x * R * .55}px,${y * R * .55}px)`; };
  const largar = (e) => { if (e.pointerId !== id) return; id = null; alavanca.x = alavanca.y = 0; bola.style.transform = ''; };
  manche.addEventListener('pointerdown', (e) => { id = e.pointerId; manche.setPointerCapture(id); mover(e); }); manche.addEventListener('pointermove', (e) => { if (e.pointerId === id) mover(e); }); manche.addEventListener('pointerup', largar); manche.addEventListener('pointercancel', largar);
}

// ---------- painel ----------
function avisar(texto) { dica.textContent = texto; dica.classList.remove('some'); clearTimeout(avisar.t); avisar.t = setTimeout(esconderDica, 5000); }
function esconderDica() { dica.classList.add('some'); }
function fecharMenu() { menu.hidden = true; botaoMenu.setAttribute('aria-expanded', 'false'); }
menu.innerHTML = Object.entries(LUGARES).map(([id, l]) => `<button type="button" data-sala="${id}">${l.nome}</button>`).join('');
botaoMenu.onclick = () => { menu.hidden = !menu.hidden; botaoMenu.setAttribute('aria-expanded', String(!menu.hidden)); };
menu.onclick = (e) => { const b = e.target.closest('[data-sala]'); if (!b) return; document.activeElement?.blur(); if (b.dataset.sala === nome) return fecharMenu(); irPara(b.dataset.sala); };
aviso.onclick = () => { aviso.blur(); if (portaPerto && !trocando) atravessar(portaPerto); };

// ---------- começo ----------
if (!palco) { veu.dataset.texto = 'Este aparelho não conseguiu abrir o escritório em 3D.'; barra.hidden = true; } else {
  const sol = new THREE.DirectionalLight('#fff8ee', 1.7); sol.position.set(3, 4, -1); palco.scene.add(marca, new THREE.HemisphereLight('#ffffff', '#d9c2a6', 1.6), sol); // as lâmpadas só valem para o trenzinho
  oficina = criarOficina({ palco, avisar, calmo, som: (n) => som.efeito(n), aoAbrir() { parar(); fecharMenu(); teclas.clear(); alavanca.x = alavanca.y = 0; eu.vx = eu.vy = 0; aviso.hidden = true; portaPerto = null; eu.alvo = null; for (const v of sala.vaos) v.grupo.visible = false; for (const g of [...palco.scene.children]) if (g.userData.sala && g !== sala.grupo) palco.scene.remove(g); },
    aoFechar() { const L = LUGARES[nome]; abrirPorta(nome, sala.mobilia.estado.porta); sala.mobilia.assentarPorta(); if (sala.mobilia.estado.porta) pegarVizinhas(nome); sala.grupo.updateMatrixWorld(true); sala.chao = mapearChao(sala.solido, L.limites, L.inicio, vaosDe(L)); [eu.x, eu.y] = sala.chao.perto(eu.x, eu.y); esconderDica(); enquadrar(); } }); // os móveis mudaram: refaz o mapa do chão
  Object.assign(oficina.ligar, {
    olhar(cima) { eu.alvo = cima ? 1.32 : -.06; esconderDica(); },
    porta(aberta) { const s = sala, L = LUGARES[nome], aqui = nome; parar(); abrirPorta(aqui, aberta); s.mobilia.assentarPorta(); s.grupo.updateMatrixWorld(true); s.chao = mapearChao(s.solido, L.limites, L.inicio, vaosDe(L)); [eu.x, eu.y] = s.chao.perto(eu.x, eu.y); s.mobilia.mexerPorta(); if (aberta) pegarVizinhas(aqui); },
  });
  palco.aoQuadro(quadro); som.preparar(); montarControleSom();
  if (new URLSearchParams(location.search).has('depurar')) Object.assign(window, { __p: { palco, eu, irPara, andarAte, LUGARES, get sala() { return sala; }, get nome() { return nome; }, get trocando() { return trocando; }, quadro, oficina } }); // só para testes
  const pedida = location.hash.slice(1), primeira = Object.hasOwn(LUGARES, pedida) ? pedida : INICIO;
  irPara(primeira, null, (k) => { barra.firstElementChild.style.width = Math.round(k * 100) + '%'; }).then(() => { barra.hidden = true; document.body.classList.add('pronto'); avisar(toque ? 'Use a alavanca para andar e arraste para olhar em volta.' : 'Arraste para olhar. Clique no chão ou use W A S D para andar.'); avisar.t && clearTimeout(avisar.t); avisar.t = setTimeout(esconderDica, 12000); })
    .catch(() => { barra.hidden = true; veu.dataset.texto = 'Não foi possível carregar o escritório. Confira a internet e recarregue a página.'; });
}
