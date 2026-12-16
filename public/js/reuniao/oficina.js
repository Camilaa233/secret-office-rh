// Modo de personalizar a sala de reunião: vê a sala de cima, arrasta, gira, troca, pinta e guarda.
import * as THREE from 'three';
import { GRUPOS, PECAS, PAREDES, ARRUMACOES, PORTA, LADOS } from './catalogo.js';
import { PAPEIS, TINTAS, tintaDe, carregarMarca, amostra } from './papel.js';
import { daArrumacao, dentro, pacoteDe } from './mobilia.js';
import { PASTA, REV } from '../v7/config.js';

const limitar = THREE.MathUtils.clamp, graus = Math.PI / 180;
const FAMILIAS = [/^mesa_/, /^cad_/, /^monitor/, /^note_(?!fechado)/, /^teclado/, /^mouse_/, /^quadro/, /^planta_piso|^zamia|^arvore|^luminaria_piso/, /^gaveteiro|^estante|^armario/];
const trocas = (p) => { const f = FAMILIAS.find((r) => r.test(p)); return f ? Object.keys(PECAS).filter((k) => f.test(k) && PECAS[k].onde === PECAS[p].onde) : []; };
const ICONE = { esq: 'M4 5v6h6M5 11a8 8 0 1 1 1 6', dir: 'M20 5v6h-6M19 11a8 8 0 1 0-1 6', troca: 'M4 8h14l-4-4M20 16H6l4 4', cor: 'M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z', copia: 'M9 9h11v11H9zM5 15H4V4h11v1', lixo: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', desfaz: 'M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-2', liga: 'M12 3v9M6 7a8 8 0 1 0 12 0' };
const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONE[k]}"/></svg>`;

/** avisar(texto), aoFechar() e som são do passeio. */
export function criarOficina({ palco, avisar, aoAbrir, aoFechar, som, calmo }) {
  const cam = palco.camera, tela = palco.renderer.domElement, raio = new THREE.Raycaster(), pt = new THREE.Vector2(), plano = new THREE.Plane(), v3 = new THREE.Vector3();
  const LENTE = 34; let lenteAntes = 0; // graus: lente mais fechada, para ver a sala sem distorção
  let sala = null, mob = null, ativa = false, sel = null, grupoAberto = 'mesas', historia = [], orb = null, ponteiros = new Map(), arrasto = null, gaveta = null, ocupado = false, fundoAntes = null, avisou = false;

  // ---------- painel ----------
  const raiz = document.createElement('div'); raiz.id = 'oficina';
  raiz.innerHTML = `<button type="button" id="personalizar" hidden>Personalizar a sala</button>
  <div id="of-topo" hidden><button type="button" data-a="desfazer" aria-label="Desfazer" title="Desfazer">${ic('desfaz')}</button><button type="button" data-a="restaurar" title="Volta a sala ao que era no início">Restaurar</button><button type="button" data-a="prontas" aria-expanded="false">Arrumações</button><button type="button" data-a="pronto" class="of-forte">Pronto</button><div id="of-prontas" hidden></div></div>
  <section id="of-painel" aria-label="Catálogo de móveis" hidden><div id="of-abas"></div><div id="of-cartoes"></div></section>
  <div id="of-barra" role="toolbar" aria-label="Peça escolhida" hidden></div>`;
  document.body.append(raiz); const $ = (s) => raiz.querySelector(s), botao = $('#personalizar'), topo = $('#of-topo'), painel = $('#of-painel'), barra = $('#of-barra'), prontas = $('#of-prontas');
  $('#of-abas').innerHTML = [...GRUPOS, ['paredes', 'Paredes']].map(([k, n]) => `<button type="button" data-g="${k}">${n}</button>`).join('');
  prontas.innerHTML = Object.entries(ARRUMACOES).filter(([k]) => k !== 'hoje').map(([k, a]) => `<button type="button" data-arr="${k}">${a.nome}</button>`).join('');
  const mini = (p) => `${PASTA}mini/${p}.webp${REV}`;
  function abrirGrupo(g) {
    grupoAberto = g; for (const b of raiz.querySelectorAll('[data-g]')) { b.toggleAttribute('aria-current', b.dataset.g === g); if (b.dataset.g === g && ativa) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } const c = $('#of-cartoes'); c.scrollTop = c.scrollLeft = 0; c.classList.toggle('so-cores', g === 'paredes'); painel.classList.toggle('alto', g === 'paredes'); if (g === 'paredes') { mostrarParedes(); carregarMarca().then(() => grupoAberto === 'paredes' && mostrarParedes(), () => {}); return encaixarLente(); } encaixarLente();
    c.innerHTML = Object.entries(PECAS).filter(([, p]) => p.grupo === g && !p.preso).map(([k, p]) => `<button type="button" class="of-cartao" data-por="${k}"><img src="${mini(k)}" alt="" width="96" height="96" loading="lazy"><span>${p.nome}</span></button>`).join('');
  }
  // ---------- paredes ----------
  let qualParede = 'todas', aviva = null; const ladosEscolhidos = () => (qualParede === 'todas' ? LADOS.map(([l]) => l) : [qualParede]);
  const bolinha = (atr, k, nome, atual) => `<button type="button" class="of-cor${k === 'suave' ? ' suave' : ''}" ${atr}="${k}" style="--c:${k}" title="${nome}" aria-label="${nome}" ${atual ? 'aria-current' : ''}></button>`;
  const outraCor = (atr, valor, atual) => `<label class="of-cor of-outra" title="Escolher outra cor" ${atual ? 'aria-current="true"' : ''}><input type="color" ${atr} value="${valor}" aria-label="Escolher outra cor"></label>`;
  function mostrarParedes() {
    if (!mob) return; const c = $('#of-cartoes'), L = ladosEscolhidos(), p = mob.estado.paredes[L[0]], mesma = (f) => L.every((l) => f(mob.estado.paredes[l]) === f(p)), cor = mesma((w) => w.cor) ? p.cor : '', papel = mesma((w) => w.papel || '') ? p.papel || '' : null, tinta = mesma(tintaDe) ? tintaDe(p) : '', y = c.scrollTop, rolos = [...c.querySelectorAll('.of-fila')].map((f) => f.scrollLeft);
    c.innerHTML = `<h3>Qual parede</h3><div class="of-fila of-lados">${[['todas', 'Todas'], ...LADOS].map(([k, n]) => `<button type="button" data-lado="${k}" ${k === qualParede ? 'aria-current' : ''}>${n}</button>`).join('')}</div>
      <h3>Papel de parede</h3><div class="of-fila of-papeis">${PAPEIS.map(([k, n]) => `<button type="button" class="of-cartao" data-papel="${k}" ${k === papel ? 'aria-current' : ''}><img src="${amostra({ ...p, papel: k })}" alt=""><span>${n}</span></button>`).join('')}</div>
      ${L.some((l) => mob.estado.paredes[l].papel) ? `<h3>Cor da logo</h3><div class="of-fila of-cores">${outraCor('data-tintalivre', /^#/.test(tintaDe(p)) ? tintaDe(p) : '#643719', tinta && !TINTAS.some(([k]) => k === tinta) && p.tinta)}${TINTAS.map(([k, n]) => bolinha('data-tinta', k, n, k === tinta)).join('')}</div>` : ''}
      <h3>Cor da parede</h3><div class="of-fila of-cores">${outraCor('data-livre', p.cor, cor && !PAREDES.includes(cor))}${PAREDES.map((k, i) => bolinha('data-parede', k, `Cor de parede ${i + 1}`, k === cor)).join('')}</div>`;
    c.scrollTop = y; c.querySelectorAll('.of-fila').forEach((f, i) => { f.scrollLeft = rolos[i] || 0; });
  }
  const VISTA = { f: 24, e: 62, d: -62, i: 156 }; // de onde se vê bem cada parede
  function escolherParede(l, girar = true) { qualParede = l; mostrarParedes(); if (l === 'todas') return; if (girar && !visiveis[l]) orb.alvo = VISTA[l]; aviva = { l, t: performance.now() }; }
  const pintar = (m) => aplicar((e) => { for (const l of ladosEscolhidos()) { Object.assign(e.paredes[l], m); for (const k of ['papel', 'tinta']) if (!e.paredes[l][k]) delete e.paredes[l][k]; } }).then(mostrarParedes);
  // seletor de cor do navegador: mostra ao vivo e só guarda (e entra no desfazer) ao fechar
  let antesDaCor = null, vez = 0;
  raiz.addEventListener('input', (e) => {
    const i = e.target; if (i.type !== 'color') return; antesDaCor ??= foto(); cancelAnimationFrame(vez);
    vez = requestAnimationFrame(() => { if (i.dataset.pecalivre !== undefined) { const d = mob.item(sel); if (d) { d.cor = i.value; mob.redesenhar(); marcar(); } return; } for (const l of ladosEscolhidos()) mob.estado.paredes[l][i.dataset.livre !== undefined ? 'cor' : 'tinta'] = i.value; mob.pintarParede(); });
  });
  raiz.addEventListener('change', (e) => {
    const i = e.target; if (i.type !== 'color') return; cancelAnimationFrame(vez); const antes = antesDaCor; antesDaCor = null; const peca = i.dataset.pecalivre !== undefined;
    if (peca) { const d = mob.item(sel); if (d) d.cor = i.value; mob.redesenhar(); marcar(); } else { for (const l of ladosEscolhidos()) mob.estado.paredes[l][i.dataset.livre !== undefined ? 'cor' : 'tinta'] = i.value; mob.pintarParede(); }
    if (antes && antes !== foto()) lembrar(antes); guardar(); if (peca) mostrarBarra(); else mostrarParedes();
  });

  function mostrarBarra() {
    const d = sel && mob.item(sel); barra.hidden = !d; if (!d) return; const P = PECAS[d.p], t = trocas(d.p), b = (a, i, n) => `<button type="button" data-a="${a}" aria-label="${n}" title="${n}" ${a === gaveta ? 'aria-expanded="true"' : ''}>${ic(i)}</button>`;
    let extra = ''; if (gaveta === 'troca') extra = `<div class="of-gaveta">${t.map((k) => `<button type="button" class="of-cartao" data-troca="${k}" ${k === d.p ? 'aria-current' : ''}><img src="${mini(k)}" alt="" width="72" height="72"><span>${PECAS[k].nome}</span></button>`).join('')}</div>`;
    if (gaveta === 'cor' && P.cor) extra = `<div class="of-gaveta">${P.cor[1].map((k, i) => `<button type="button" class="of-cor" data-cor="${k}" style="--c:${k}" aria-label="Cor ${i + 1}" ${(d.cor || P.cor[1][0]) === k ? 'aria-current' : ''}></button>`).join('')}${outraCor('data-pecalivre', d.cor || P.cor[1][0], d.cor && !P.cor[1].includes(d.cor))}</div>`;
    barra.innerHTML = `${extra}<strong>${P.nome}</strong><div class="of-acoes">${d.lado || P.onde === 'cadeira' ? '' : b('esq', 'esq', 'Girar para a esquerda') + b('dir', 'dir', 'Girar para a direita')}${t.length > 1 ? b('troca', 'troca', 'Trocar por outro modelo') : ''}${P.cor ? b('cor', 'cor', 'Mudar a cor') : ''}${P.liga ? b('liga', 'liga', d.on ? 'Desligar' : 'Ligar') : ''}${P.preso || P.onde === 'cadeira' ? '' : b('copia', 'copia', 'Duplicar')}${b('lixo', 'lixo', 'Tirar da sala')}</div>`;
  }

  // ---------- marcação da peça escolhida ----------
  const marca = new THREE.Group(), matMarca = new THREE.MeshBasicMaterial({ color: '#f07d32', depthTest: false, transparent: true, opacity: .95 }), lados = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), matMarca); m.renderOrder = 50; m.raycast = () => {}; marca.add(m); return m; });
  function marcar() {
    marca.removeFromParent(); const i = sel && mob.inst.get(sel); if (!i) return; const [a, b] = i.meta.caixa, parede = i.dado.lado, f = .015, x0 = a[0] - f, x1 = b[0] + f, p0 = (parede ? a[2] : a[1]) - f, p1 = (parede ? b[2] : b[1]) + f, e = Math.min(.016, Math.max(.0045, (x1 - x0) * .02)), altura = PECAS[i.dado.p].onde === 'cadeira' ? .8 : .012;
    const por = (m, x, p, w, h) => { if (parede) { m.position.set(x, p, .012); m.scale.set(w, h, .002); } else { m.position.set(x, altura, -p); m.scale.set(w, .002, h); } };
    por(lados[0], (x0 + x1) / 2, p0, x1 - x0 + e, e); por(lados[1], (x0 + x1) / 2, p1, x1 - x0 + e, e); por(lados[2], x0, (p0 + p1) / 2, e, p1 - p0); por(lados[3], x1, (p0 + p1) / 2, e, p1 - p0); i.raiz.add(marca);
  }
  function escolher(id) { sel = id; gaveta = null; marcar(); mostrarBarra(); raiz.classList.toggle('com-peca', !!id); }

  // ---------- mudanças ----------
  const foto = () => JSON.stringify(mob.estado), lembrar = (f = foto()) => { if (historia[historia.length - 1] !== f) historia.push(f); if (historia.length > 60) historia.shift(); $('[data-a=desfazer]').disabled = false; };
  function guardar() { if (!mob.salvar() && !avisou) { avisou = true; avisar('Este navegador não deixa guardar a arrumação. Ela some ao fechar a página.'); } }
  async function aplicar(muda, { escolha, aviso } = {}) { // muda(estado) altera uma cópia; se falhar, nada muda
    if (ocupado) return false; ocupado = true; const antes = foto(), novo = JSON.parse(antes); raiz.classList.add('ocupada');
    try { muda(novo); await mob.trocarEstado(novo); } catch (e) { console.error(e); avisar('Não deu para carregar essa peça. Confira a internet e tente de novo.'); return false; } finally { ocupado = false; raiz.classList.remove('ocupada'); }
    lembrar(antes); if (escolha !== undefined) escolher(escolha); else if (sel && !mob.item(sel)) escolher(null); else { marcar(); mostrarBarra(); } guardar(); if (aviso) avisar(aviso); return true;
  }
  /** Depois de mexer direto num item: encaixa, refaz a sombra e guarda. */
  function firmar(d) { mob.conter(d); const i = mob.inst.get(d.id); mob.encaixar(i); mob.sombrear(i); i.raiz.updateMatrixWorld(true); }
  const mexer = (f) => { const d = mob.item(sel); if (!d) return; lembrar(); f(d); firmar(d); marcar(); guardar(); };

  // lugar livre para uma peça nova: testa vários pontos e fica com o que menos encosta nas outras
  function lugarLivre(p) {
    const P = PECAS[p], E = mob.estado.itens, caixa = (d) => { const f = mob.pegada(d); return [d.x + f.x0, d.y + f.y0, d.x + f.x1, d.y + f.y1]; }, bate = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    const d = { id: mob.novoId(), p, x: 0, y: 0, g: 0 }; if (P.onde === 'cadeira') { const c = E.find((i) => PECAS[i.p].grupo === 'cadeiras' && !E.some((j) => j.em === i.id)); if (!c) return null; return { ...d, em: c.id }; }
    let melhor = null, nota = Infinity; const ver = (c, n) => { if (n < nota - 1e-6) { nota = n; melhor = c; } };
    if (P.onde === 'parede') { for (const lado of ['f', 'e', 'd']) { const L = lado === 'f' ? mob.W : mob.D, f = mob.pegada(d), m = f.lx / 2 + .03; for (let x = m; x <= L - m + .01; x += .1) { const eu = [x - f.lx / 2, P.z, x + f.lx / 2, P.z + f.alto]; let n = (lado === PORTA.lado && P.z < PORTA.alto && Math.abs(x - PORTA.x) < PORTA.meia + f.lx / 2 ? 50 : 0) + Math.abs(x - L / 2) * .02 + (lado === 'd' ? .05 : 0); for (const o of E) if (o.lado === lado) { const q = mob.pegada(o); n += 5 * bate(eu, [o.x - q.lx / 2, o.z, o.x + q.lx / 2, o.z + q.alto]); } ver({ ...d, lado, x, z: P.z }, n); } } return melhor; }
    if (P.onde === 'mesa') { const mesas = E.filter((i) => PECAS[i.p].grupo === 'mesas' || ['armario', 'gaveteiro'].includes(i.p)); for (const m of mesas) { const pol = PECAS[m.p].topo[1], xs = pol.map((q) => q[0]), ys = pol.map((q) => q[1]), g = -m.g + (orb ? Math.round(orb.a / 90) * 90 : 0); for (let x = Math.min(...xs) + .05; x < Math.max(...xs); x += .05) for (let y = Math.min(...ys) + .05; y < Math.max(...ys); y += .05) { const c = { ...d, em: m.id, x, y, g }, eu = caixa(c); let n = [[eu[0], eu[1]], [eu[2], eu[1]], [eu[2], eu[3]], [eu[0], eu[3]]].some((q) => !dentro(pol, ...q)) ? .05 : 0; for (const o of mob.filhos(m.id)) n += bate(eu, caixa(o)); if (PECAS[m.p].grupo !== 'mesas') n += .03; ver(c, n + Math.hypot(x, y) * .0005); } } if (melhor) return melhor; }
    for (const g of [0, 90]) { const f = mob.pegada({ ...d, g }); for (let x = .03 - f.x0; x <= mob.W - .03 - f.x1; x += .1) for (let y = .03 - f.y0; y <= mob.D - .03 - f.y1; y += .1) { const c = { ...d, g, x, y }, eu = caixa(c); let n = bate(eu, [mob.W - .75, PORTA.x - .45, mob.W, PORTA.x + .45]) * .8; for (const o of E) if (!o.em && !o.lado && !PECAS[o.p].rente) n += bate(eu, caixa(o)); if (P.rente) n = Math.hypot(x - mob.W / 2, y - mob.D / 2) * .1; ver(c, n + (P.grupo === 'cadeiras' ? 0 : Math.min(x + f.x0, mob.W - x - f.x1) * .01 + (mob.D - y - f.y1) * .01)); } } return melhor || { ...d, x: mob.W / 2, y: mob.D / 2 };
  }
  async function por(p) { if (ocupado) return; raiz.classList.add('ocupada'); try { await mob.ter(pacoteDe(p)); } catch { avisar('Não deu para carregar essa peça. Confira a internet e tente de novo.'); return; } finally { raiz.classList.remove('ocupada'); } const d = lugarLivre(p); if (!d) return avisar('O casaco fica no encosto: coloque uma cadeira primeiro.'); if (await aplicar((e) => { e.itens.push(d); }, { escolha: d.id })) { const i = mob.item(d.id); firmar(i); marcar(); guardar(); som?.('clique'); } }
  function trocar(p) {
    const d = mob.item(sel); if (!d || d.p === p) return; const id = d.id;
    aplicar((e) => { const x = e.itens.find((i) => i.id === id); x.p = p; delete x.cor; const pol = PECAS[p].topo?.[1]; if (!pol) { const fora = new Set(e.itens.filter((i) => i.em === id && PECAS[i.p].onde !== 'cadeira').map((i) => i.id)); for (const i of e.itens) if (fora.has(i.id)) { delete i.em; const [a, b] = mob.girar(i.x, i.y, x.g); i.x = x.x + a; i.y = x.y + b; } } }).then((ok) => { if (!ok) return; const f = mob.item(id); firmar(f); for (const i of mob.estado.itens) if (i.em === id || !i.em) firmar(i); gaveta = 'troca'; marcar(); mostrarBarra(); guardar(); });
  }
  function tirar() {
    const d = mob.item(sel); if (!d) return; const some = new Set(mob.familia(d.id)), n = some.size - 1;
    aplicar((e) => { e.itens = e.itens.filter((i) => !some.has(i.id)); }, { escolha: null, aviso: n ? `${PECAS[d.p].nome}: saiu com o que estava em cima. Para voltar, toque em desfazer.` : '' });
  }
  function duplicar() {
    const d = mob.item(sel); if (!d) return; const ids = mob.familia(d.id), base = mob.novoId(), mapa = new Map(ids.map((k, i) => [k, base + i]));
    aplicar((e) => { for (const k of ids) { const c = { ...e.itens.find((i) => i.id === k), id: mapa.get(k) }; if (k === d.id) { c.x += d.em ? .08 : .35; c.y -= d.em ? .04 : 0; } else c.em = mapa.get(c.em); e.itens.push(c); } }, { escolha: base }).then((ok) => { if (ok) { firmar(mob.item(base)); marcar(); guardar(); } });
  }
  async function desfazer() { if (ocupado || !historia.length) return; const e = JSON.parse(historia.pop()); ocupado = true; try { await mob.trocarEstado(e); } finally { ocupado = false; } $('[data-a=desfazer]').disabled = !historia.length; escolher(sel && mob.item(sel) ? sel : null); if (grupoAberto === 'paredes') mostrarParedes(); guardar(); }
  /** Volta tudo ao que era no início: móveis, paredes e ponto de vista. */
  async function restaurar() { if (ocupado) return; if (await aplicar((e) => { Object.assign(e, daArrumacao('hoje')); }, { escolha: null, aviso: 'Sala restaurada como no início. Se mudou de ideia, toque em desfazer.' })) { qualParede = 'todas'; Object.assign(orb, { a: ((orb.a % 360) + 360) % 360, alvo: 24, e: 44, mexeu: false }); if (orb.a > 204) orb.a -= 360; encaixarLente(); if (grupoAberto === 'paredes') mostrarParedes(); } }

  // ---------- cliques ----------
  const ACOES = {
    desfazer, restaurar, pronto: () => fechar(), prontas: () => { prontas.hidden = !prontas.hidden; $('[data-a=prontas]').setAttribute('aria-expanded', String(!prontas.hidden)); },
    esq: () => mexer((d) => { d.g = (d.g + 15) % 360; }), dir: () => mexer((d) => { d.g = (d.g - 15) % 360; }), copia: duplicar, lixo: tirar,
    troca: () => { gaveta = gaveta === 'troca' ? null : 'troca'; mostrarBarra(); }, cor: () => { gaveta = gaveta === 'cor' ? null : 'cor'; mostrarBarra(); },
    liga: () => { lembrar(); const d = mob.item(sel); d.on = !d.on; guardar(); mostrarBarra(); },
  };
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const s = b.dataset; if (b === botao) return abrir(); if (!s.a?.startsWith('prontas')) fecharProntas();
    if (s.a) ACOES[s.a](); else if (s.g) abrirGrupo(s.g); else if (s.por) por(s.por); else if (s.troca) trocar(s.troca); else if (s.cor) aplicar((x) => { x.itens.find((i) => i.id === sel).cor = s.cor; });
    else if (s.lado) escolherParede(s.lado); else if (s.parede) pintar({ cor: s.parede }); else if (s.papel !== undefined) pintar({ papel: s.papel }); else if (s.tinta) pintar({ tinta: s.tinta }); else if (s.arr) aplicar((x) => { x.itens = daArrumacao(s.arr).itens; }, { escolha: null, aviso: s.arr === 'sonho' ? 'Uma sugestão para começar. Mude o que quiser.' : '' });
  });
  function fecharProntas() { prontas.hidden = true; $('[data-a=prontas]').setAttribute('aria-expanded', 'false'); }

  // ---------- câmera ----------
  function encaixarLente() { // deixa a sala no espaço que sobra ao lado (ou acima) do catálogo
    if (!ativa) return; const w = innerWidth, h = innerHeight, r = painel.getBoundingClientRect(), lado = r.height > h * .6, fx = lado ? r.right : 0, fy = lado ? 0 : h - r.top; cam.setViewOffset(w, h, -fx / 2, fy / 2 - (lado ? 0 : 18), w, h);
    if (cam.fov !== LENTE) { lenteAntes = cam.fov; cam.fov = LENTE; cam.updateProjectionMatrix(); } const abre = Math.tan(LENTE / 2 * graus) * Math.min((w - fx) / h, (h - fy - (lado ? 0 : 60)) / h); orb.base = limitar(2.14 / abre, 4, 26); if (!orb.mexeu) orb.r = orb.base;
  }
  function olhar() {
    if (cam.fov !== LENTE) encaixarLente(); // o palco refaz a lente quando a janela muda
    if (orb.alvo !== undefined) { const f = orb.alvo - orb.a; if (calmo() || Math.abs(f) < .5) { orb.a = orb.alvo; delete orb.alvo; } else orb.a += f * .12; }
    if (aviva) { const w = mob.paredes[aviva.l]?.m, k = 1 - (performance.now() - aviva.t) / 900; if (w) { w.emissive.set('#f07d32'); w.emissiveIntensity = Math.max(0, k) * .3; } if (k <= 0) aviva = null; }
    const e = orb.e * graus, a = orb.a * graus, c = v3.set(mob.W / 2, .62, -mob.D / 2); cam.position.set(c.x + Math.sin(a) * Math.cos(e) * orb.r, c.y + Math.sin(e) * orb.r, c.z + Math.cos(a) * Math.cos(e) * orb.r); cam.lookAt(c); cam.updateMatrixWorld();
    const x = cam.position.x, y = -cam.position.z, ve = { e: x > -.02, d: x < mob.W + .02, i: y > -.02, f: y < mob.D + .02 }; for (const k of 'edif') if (partes[k]) partes[k].visible = ve[k]; if (partes.teto) partes.teto.visible = cam.position.y < mob.ALT;
    for (const i of mob.inst.values()) if (i.dado.lado) i.raiz.visible = ve[i.dado.lado]; visiveis = ve;
  }
  let partes = {}, visiveis = {};
  const mirar = (e) => { pt.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); raio.setFromCamera(pt, cam); return raio.ray; };
  function pegarPeca(e) { mirar(e); for (const h of raio.intersectObject(mob.grupo, true)) { let o = h.object, ve = true; for (let q = o; q; q = q.parent) ve &&= q.visible; if (!ve) continue; while (o && !o.userData.item) o = o.parent; if (o) return o.userData.item; } return null; }
  const noPlano = (r, h) => { plano.set(v3.set(0, 1, 0), -h); const q = r.intersectPlane(plano, new THREE.Vector3()); return q && [q.x, -q.z]; };
  const alturaDe = (i) => i.raiz.getWorldPosition(new THREE.Vector3()).y;
  function naParede(r) { let m = null, k = Infinity; for (const [l, n, p] of [['f', [0, 0, 1], [0, 0, -mob.D]], ['i', [0, 0, -1], [0, 0, 0]], ['e', [1, 0, 0], [0, 0, 0]], ['d', [-1, 0, 0], [mob.W, 0, 0]]]) { if (!visiveis[l]) continue; const N = new THREE.Vector3(...n); if (r.direction.dot(N) >= -.02) continue; plano.setFromNormalAndCoplanarPoint(N, new THREE.Vector3(...p)); const q = r.intersectPlane(plano, new THREE.Vector3()); if (!q) continue; const a = 'fi'.includes(l) ? q.x : -q.z, L = 'fi'.includes(l) ? mob.W : mob.D, fora = Math.max(0, -a, a - L), t = q.distanceTo(r.origin) + fora * 20; if (t < k) { k = t; m = { lado: l, x: a, z: q.y }; } } return m; }

  function arrastar(e) {
    const d = mob.item(sel), i = mob.inst.get(sel), P = PECAS[d.p], r = mirar(e); if (P.preso) return;
    if (P.onde === 'parede') { const q = naParede(r); if (!q) return; if (arrasto.dx === undefined) { arrasto.dx = d.lado === q.lado ? d.x - q.x : 0; arrasto.dz = d.lado === q.lado ? d.z - q.z : 0; } if (q.lado !== d.lado) { arrasto.dx = 0; arrasto.dz = -(i.meta.caixa[0][2] + i.meta.caixa[1][2]) / 2; } d.lado = q.lado; d.x = q.x + arrasto.dx; d.z = q.z + arrasto.dz; }
    else if (P.onde === 'cadeira') { const q = noPlano(r, .8); if (!q) return; let m = null, k = .6; for (const c of mob.estado.itens) if (PECAS[c.p].grupo === 'cadeiras' && !mob.estado.itens.some((o) => o.em === c.id && o.id !== d.id)) { const n = Math.hypot(c.x - q[0], c.y - q[1]); if (n < k) { k = n; m = c; } } if (m) d.em = m.id; }
    else {
      let mae = null, alvo = null; if (P.onde === 'mesa') { const minha = new Set(mob.familia(d.id)); let alto = -1; for (const o of mob.inst.values()) { const T = PECAS[o.dado.p].topo; if (!T || minha.has(o.dado.id)) continue; const h = alturaDe(o) + T[0], q = noPlano(r, h); if (!q || h <= alto) continue; const l = o.raiz.worldToLocal(new THREE.Vector3(q[0], h, -q[1])); if (dentro(T[1], l.x, -l.z)) { alto = h; mae = o; alvo = [l.x, -l.z]; } } }
      if (!alvo) alvo = noPlano(r, 0); if (!alvo) return; const id = mae?.dado.id, giroDe = (o) => { let g = 0; for (let x = o; x; x = x.em && mob.item(x.em)) g += x.g; return g; };
      if (arrasto.em === undefined) { arrasto.em = id; const mesma = (d.em || undefined) === id; arrasto.dx = mesma ? d.x - alvo[0] : 0; arrasto.dy = mesma ? d.y - alvo[1] : 0; if (Math.hypot(arrasto.dx, arrasto.dy) > .5) arrasto.dx = arrasto.dy = 0; }
      if (arrasto.em !== id) { arrasto.em = id; arrasto.dx = arrasto.dy = 0; } if ((d.em || undefined) !== id) { const g = giroDe(d); if (id) d.em = id; else delete d.em; d.g = (g - (id ? giroDe(mob.item(id)) : 0)) % 360; }
      d.x = alvo[0] + arrasto.dx; d.y = alvo[1] + arrasto.dy;
    }
    firmar(d); if (P.onde === 'parede') i.raiz.visible = true; marcar();
  }
  tela.addEventListener('pointerdown', (e) => {
    if (!ativa || ocupado) return; fecharProntas(); ponteiros.set(e.pointerId, [e.clientX, e.clientY]); tela.setPointerCapture(e.pointerId); if (ponteiros.size === 2) { if (arrasto?.peca && arrasto.andou >= 6) guardar(); arrasto = { pinca: dist(), r: orb.r }; return; } if (ponteiros.size > 2) return;
    const id = pegarPeca(e); arrasto = { x: e.clientX, y: e.clientY, andou: 0, peca: id, antes: foto() };
  });
  const dist = () => { const [a, b] = [...ponteiros.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
  tela.addEventListener('pointermove', (e) => {
    if (!ativa) return; if (!ponteiros.has(e.pointerId)) { if (e.pointerType === 'mouse' && !ocupado) tela.style.cursor = pegarPeca(e) ? 'pointer' : 'grab'; return; }
    ponteiros.set(e.pointerId, [e.clientX, e.clientY]); if (!arrasto || ocupado) return; if (arrasto.pinca) { if (ponteiros.size >= 2) { orb.r = limitar(arrasto.r * arrasto.pinca / dist(), 2.6, orb.base * 1.4); orb.mexeu = true; } return; }
    const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y; arrasto.x = e.clientX; arrasto.y = e.clientY; arrasto.andou += Math.abs(dx) + Math.abs(dy); if (arrasto.andou < 6) return;
    if (arrasto.peca) { if (sel !== arrasto.peca) escolher(arrasto.peca); tela.style.cursor = 'grabbing'; arrastar(e); } else { delete orb.alvo; orb.a -= dx * .35; orb.e = limitar(orb.e + dy * .25, 12, 86); tela.style.cursor = 'grabbing'; }
  });
  const soltar = (e) => {
    if (!ponteiros.delete(e.pointerId) || !ativa) return; const a = arrasto; if (a?.pinca) { if (!ponteiros.size) arrasto = null; return; } arrasto = null; tela.style.cursor = 'grab'; if (!a) return;
    if (a.andou < 6) { if (e.type === 'pointerup') { escolher(a.peca); if (!a.peca && grupoAberto === 'paredes') { const q = naParede(mirar(e)); if (q && q.z > 0 && q.z < mob.ALT && q.x > 0 && q.x < ('fi'.includes(q.lado) ? mob.W : mob.D)) escolherParede(q.lado, false); } } } else if (a.peca && a.antes !== foto()) { lembrar(a.antes); guardar(); if (sel) { for (const id of mob.familia(sel)) mob.sombrear(mob.inst.get(id)); mostrarBarra(); } }
  };
  tela.addEventListener('pointerup', soltar); tela.addEventListener('pointercancel', soltar);
  tela.addEventListener('wheel', (e) => { if (!ativa) return; e.preventDefault(); orb.r = limitar(orb.r * (1 + Math.sign(e.deltaY) * .08), 2.6, orb.base * 1.4); orb.mexeu = true; }, { passive: false });
  addEventListener('resize', () => requestAnimationFrame(encaixarLente));
  const passo = (x, y) => { const g = (orb.a + 45) / 90 | 0, v = [[x, y], [-y, x], [-x, -y], [y, -x]][((g % 4) + 4) % 4]; mexer((d) => { if (d.lado) { d.x += x * ({ f: 1, e: 1, d: -1, i: -1 })[d.lado]; d.z += y; } else { const m = d.em && mob.item(d.em), [a, b] = m ? mob.girar(...v, -m.g) : v; d.x += a; d.y += b; } }); };
  function tecla(e) { // devolve true quando a tecla foi usada
    if (e.ctrlKey || e.metaKey) { if (e.code === 'KeyZ') { desfazer(); return true; } return false; }
    if (e.code === 'Escape') { if (!prontas.hidden) fecharProntas(); else if (sel) escolher(null); else fechar(); return true; }
    if (!sel || ocupado) return false; const m = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, .02], ArrowDown: [0, -.02] }[e.code]; const d = mob.item(sel);
    if (m && !PECAS[d.p].preso && PECAS[d.p].onde !== 'cadeira') { passo(...m); return true; } if (e.code === 'KeyR' && !d.lado) { ACOES[e.shiftKey ? 'dir' : 'esq'](); return true; } if (e.code === 'Delete' || e.code === 'Backspace') { tirar(); return true; } return false;
  }

  // ---------- abrir e fechar ----------
  function abrir() {
    if (ativa || !mob) return; ativa = true; aoAbrir(); historia = []; $('[data-a=desfazer]').disabled = true; document.body.classList.add('personalizando'); botao.hidden = true; topo.hidden = painel.hidden = false; partes = {}; sala.grupo.traverse((o) => { const k = /^casca_(\w+)$/.exec(o.name)?.[1]; if (k) partes[k] = o; });
    fundoAntes = palco.scene.background; palco.scene.background = new THREE.Color('#cdb796'); orb = { a: 24, e: 44, r: 4, base: 4, mexeu: false }; abrirGrupo(grupoAberto); encaixarLente(); escolher(null); avisar(matchMedia('(pointer: coarse)').matches ? 'Toque numa peça e arraste. Arraste o fundo para girar a sala.' : 'Arraste uma peça para mover. Arraste o fundo para girar a sala.');
  }
  function fechar() {
    if (!ativa) return; escolher(null); ativa = false; arrasto = null; ponteiros.clear(); fecharProntas(); document.body.classList.remove('personalizando'); topo.hidden = painel.hidden = true; botao.hidden = false; cam.fov = lenteAntes; cam.clearViewOffset(); cam.updateProjectionMatrix(); palco.scene.background = fundoAntes;
    for (const p of Object.values(partes)) p.visible = true; for (const i of mob.inst.values()) i.raiz.visible = true; tela.style.cursor = 'grab'; guardar(); aoFechar();
  }
  return {
    get ativa() { return ativa; }, abrir, fechar, tecla, quadro() { olhar(); matMarca.opacity = calmo() ? .95 : .75 + .2 * Math.sin(performance.now() / 260); },
    /** Chamado a cada troca de sala. */
    entrar(s) { sala = s; mob = s.mobilia || null; botao.hidden = !mob; },
    escolher, por, trocar, get orb() { return orb; }, get sel() { return sel; },
  };
}
