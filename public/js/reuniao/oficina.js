// Modo de personalizar a sala de reunião: vê a sala de cima (ou o teto, de baixo), arrasta, gira, aumenta, troca, pinta, rabisca e guarda.
import * as THREE from 'three';
import { GRUPOS, PECAS, PAREDES, CLIMAS, ARRUMACOES, PORTA, LADOS, pacoteDe } from './catalogo.js';
import { TETOS, coresDoTeto, corAoTrocar } from './forro.js';
import { PAPEIS, TINTAS, tintaDe, temTinta, carregarMarca, amostra } from './papel.js';
import { daArrumacao, dentro, GIRO_PAREDE, TAMANHO, ESTICA } from './mobilia.js';
import { cheio } from './rabisco.js';
import { salvas, historico, achar, salvarSala, registrar, apagar, favoritar, quando } from './salvas.js';
import { PASTA, REV } from '../v7/config.js';

const limitar = THREE.MathUtils.clamp, graus = Math.PI / 180;
const FAMILIAS = [/^mesa_/, /^cad_/, /^monitor|^tudo_em_um/, /^note_(?!fechado)|^tablet/, /^teclado/, /^mouse_/, /^quadro|^espelho|^calendario|^cortica/, /^lousa/, /^pend_|^lustre_|^trilho|^plafon|^vent_teto/, /^neon_|^arandela|^varal/, /^abajur|^luminaria_mesa|^lava$/, /^luminaria_piso|^luz_anel/, /^planta_piso|^zamia|^arvore/, /^gaveteiro|^estante|^armario/];
const trocas = (p) => { const f = FAMILIAS.find((r) => r.test(p)); return f ? Object.keys(PECAS).filter((k) => f.test(k) && PECAS[k].onde === PECAS[p].onde) : []; };
const ICONE = { esq: 'M4 5v6h6M5 11a8 8 0 1 1 1 6', dir: 'M20 5v6h-6M19 11a8 8 0 1 0-1 6', troca: 'M4 8h14l-4-4M20 16H6l4 4', cor: 'M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z', copia: 'M9 9h11v11H9zM5 15H4V4h11v1', lixo: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', desfaz: 'M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-2', liga: 'M12 3v9M6 7a8 8 0 1 0 12 0', refaz: 'M15 5l5 5-5 5M20 10H10a6 6 0 0 0 0 12h2', mais: 'M12 5v14M5 12h14', menos: 'M5 12h14', luz: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.700 1-2.500A6 6 0 0 0 12 3z', estrela: 'M12 3l2.700 5.800 6.300.800-4.600 4.400 1.200 6.300L12 17.200 6.400 20.300l1.200-6.300L3 9.600l6.300-.800z', fecha: 'M6 6l12 12M18 6L6 18' };
const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONE[k]}"/></svg>`;

/** avisar(texto), aoFechar() e som são do passeio. */
export function criarOficina({ palco, avisar, aoAbrir, aoFechar, som, calmo }) {
  const cam = palco.camera, tela = palco.renderer.domElement, raio = new THREE.Raycaster(), pt = new THREE.Vector2(), plano = new THREE.Plane(), v3 = new THREE.Vector3();
  const LENTE = 34; let lenteAntes = 0; // graus: lente mais fechada, para ver a sala sem distorção
  let sala = null, mob = null, ativa = false, sel = null, grupoAberto = 'mesas', historia = [], futuro = [], orb = null, ponteiros = new Map(), arrasto = null, gaveta = null, ocupado = false, fundoAntes = null, avisou = false;

  // ---------- painel ----------
  const raiz = document.createElement('div'); raiz.id = 'oficina';
  raiz.innerHTML = `<div id="na-sala" hidden><button type="button" data-a="cima">Olhar para cima</button><button type="button" data-a="porta">Abrir a porta</button><button type="button" id="personalizar">Personalizar a sala</button></div>
  <div id="of-topo" hidden><button type="button" data-a="desfazer" aria-label="Desfazer" title="Desfazer">${ic('desfaz')}</button><button type="button" data-a="refazer" aria-label="Refazer" title="Refazer">${ic('refaz')}</button><button type="button" data-a="restaurar" title="Volta a sala ao que era no início">Restaurar</button><button type="button" data-a="salas" aria-expanded="false" aria-label="Minhas salas"><span><span class="of-longo">Minhas </span><span class="of-sala">salas</span></span></button><button type="button" data-a="pronto" class="of-forte">Pronto</button></div>
  <section id="of-salas" aria-label="Minhas salas" hidden></section>
  <section id="of-painel" aria-label="Catálogo de móveis" hidden><div id="of-abas"></div><div id="of-cartoes"></div></section>
  <div id="of-barra" role="toolbar" aria-label="Peça escolhida" hidden></div>`;
  document.body.append(raiz); const $ = (s) => raiz.querySelector(s), botao = $('#personalizar'), naSala = $('#na-sala'), topo = $('#of-topo'), painel = $('#of-painel'), barra = $('#of-barra'), painelSalas = $('#of-salas');
  $('#of-abas').innerHTML = [...GRUPOS.slice(0, 5), ['paredes', 'Paredes e porta'], ['teto', 'Teto e luz'], ['riscar', 'Rabiscar'], ...GRUPOS.slice(5)].map(([k, n]) => `<button type="button" data-g="${k}">${n}</button>`).join('');
  const mini = (p) => `${PASTA}mini/${p}.webp${REV}`;
  const DE_COR = { paredes: () => mostrarParedes(), teto: () => mostrarTeto(), riscar: () => mostrarRisco() }, remostrar = () => DE_COR[grupoAberto]?.();
  function abrirGrupo(g) {
    const antes = grupoAberto; grupoAberto = g; for (const b of raiz.querySelectorAll('[data-g]')) { b.toggleAttribute('aria-current', b.dataset.g === g); if (b.dataset.g === g && ativa) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    const c = $('#of-cartoes'); c.scrollTop = c.scrollLeft = 0; c.innerHTML = ''; c.classList.toggle('so-cores', !!DE_COR[g]); painel.classList.toggle('alto', g === 'paredes' || g === 'teto'); painel.classList.toggle('riscando', g === 'riscar'); encaixarLente();
    if (DE_COR[g]) { remostrar(); carregarMarca().then(() => grupoAberto === g && remostrar(), () => {}); }
    else c.innerHTML = Object.entries(PECAS).filter(([, p]) => p.grupo === g && !p.preso).map(([k, p]) => `<button type="button" class="of-cartao" data-por="${k}"><img src="${mini(k)}" alt="" width="96" height="96" loading="lazy"><span>${p.nome}</span></button>`).join('');
    if (DE_COR[g]) escolher(null);
    if (g === 'riscar') mirarRisco(risco.onde); else if (g === 'teto') ir({ a: 24, e: -58 }); else if (antes === 'riscar' || antes === 'teto') ir({ a: 24, e: 44 });
  }
  // ---------- paredes, teto e luz ----------
  let qualParede = 'todas', aviva = null; const ladosEscolhidos = () => (qualParede === 'todas' ? LADOS.map(([l]) => l) : [qualParede]);
  const alvos = (e) => (grupoAberto === 'teto' ? [e.teto] : ladosEscolhidos().map((l) => e.paredes[l])); // o que as cores e papéis do painel pintam
  const bolinha = (atr, k, nome, atual) => `<button type="button" class="of-cor${k === 'suave' ? ' suave' : ''}" ${atr}="${k}" style="--c:${k}" title="${nome}" aria-label="${nome}" ${atual ? 'aria-current' : ''}></button>`;
  const outraCor = (atr, valor, atual) => `<label class="of-cor of-outra" title="Escolher outra cor" ${atual ? 'aria-current="true"' : ''}><input type="color" ${atr} value="${valor}" aria-label="Escolher outra cor"></label>`;
  const botoes = (atr, lista, atual) => `<div class="of-fila of-lados">${lista.map(([k, n]) => `<button type="button" ${atr}="${k}" ${k === atual ? 'aria-current' : ''}>${n}</button>`).join('')}</div>`;
  const encher = (html) => { const c = $('#of-cartoes'), y = c.scrollTop, rolos = [...c.querySelectorAll('.of-fila')].map((f) => f.scrollLeft); c.innerHTML = html; c.scrollTop = y; c.querySelectorAll('.of-fila').forEach((f, i) => { f.scrollLeft = rolos[i] || 0; }); };
  function coresDe(A, papeis, titulo, cores, foto = null) { // papéis, cor da estampa e cor do fundo
    const p = A[0], mesma = (f) => A.every((w) => f(w) === f(p)), cor = mesma((w) => w.cor) ? p.cor : '', papel = mesma((w) => w.papel || '') ? p.papel || '' : null, tinta = mesma(tintaDe) ? tintaDe(p) : '';
    return `<div class="of-fila of-papeis">${papeis.map(([k, n]) => `<button type="button" class="of-cartao" data-papel="${k}" ${k === papel ? 'aria-current' : ''}><img src="${foto ? foto(k) : amostra({ ...p, papel: k, tinta: p.tinta })}" alt=""><span>${n}</span></button>`).join('')}</div>
      ${!foto && A.some((w) => temTinta(w.papel)) ? `<h3>Cor da estampa</h3><div class="of-fila of-cores">${outraCor('data-tintalivre', /^#/.test(tintaDe(p)) ? tintaDe(p) : '#643719', tinta && !TINTAS.some(([k]) => k === tinta) && p.tinta)}${TINTAS.map(([k, n]) => bolinha('data-tinta', k, n, k === tinta)).join('')}</div>` : ''}
      <h3>${titulo}</h3><div class="of-fila of-cores">${outraCor('data-livre', p.cor, cor && !cores.includes(cor))}${cores.map((k, i) => bolinha('data-parede', k, `Cor ${i + 1}`, k === cor)).join('')}</div>`;
  }
  function mostrarParedes() {
    if (!mob) return; encher(`<h3>Qual parede</h3>${botoes('data-lado', [['todas', 'Todas'], ...LADOS], qualParede)}<h3>Papel de parede</h3>${coresDe(alvos(mob.estado), PAPEIS, 'Cor da parede', PAREDES)}<h3>Porta</h3>${botoes('data-porta', [['', 'Fechada'], ['1', 'Aberta']], mob.estado.porta ? '1' : '')}`);
  }
  function mostrarTeto() {
    if (!mob) return; const T = mob.estado.teto, L = mob.estado.itens.filter((i) => PECAS[i.p].luz); if (T.papel === 'sanca') L.push(T);
    encher(`<h3>Luz da sala</h3>${botoes('data-clima', CLIMAS, mob.estado.clima)}${L.length ? `<h3>Lâmpadas e lustres</h3>${botoes('data-lampadas', [['1', 'Acender todos'], ['', 'Apagar todos']], L.every((i) => !i.off) ? '1' : L.every((i) => i.off) ? '' : null)}` : ''}<h3>Acabamento do teto</h3>${coresDe([T], TETOS, T.papel === 'madeira' ? 'Tom da madeira' : T.papel === 'concreto' ? 'Tom do concreto' : 'Cor do teto', coresDoTeto(T.papel), (k) => mini('forro-' + (k || 'gesso')))}`);
  }
  const pintarTeto = (papel) => aplicar((e) => { const T = e.teto; T.cor = corAoTrocar(T.papel, papel, T.cor); if (papel) T.papel = papel; else delete T.papel; delete T.off; }).then((ok) => { if (ok) { for (const i of mob.estado.itens) if (i.lado && !PECAS[i.p].preso) firmar(i); guardar(); } });
  const VISTA = { f: 24, e: 62, d: -62, i: 156 }; // de onde se vê bem cada parede
  function escolherParede(l, girar = true) { qualParede = l; mostrarParedes(); if (l === 'todas') return; if (girar && !visiveis[l]) ir({ a: VISTA[l] }); aviva = { l, t: performance.now() }; }
  const pintar = (m) => aplicar((e) => { for (const w of alvos(e)) { Object.assign(w, m); for (const k of ['papel', 'tinta']) if (!w[k]) delete w[k]; } });

  // ---------- rabiscar: o traço vai para a parede ou a lousa em que começa ----------
  const CANETAS = [['#1b1c1f', 'Preto'], ['#d8342b', 'Vermelho'], ['#2456b0', 'Azul'], ['#2c9a55', 'Verde'], ['#f07d32', 'Laranja'], ['#f0c832', 'Amarelo'], ['#e4577a', 'Rosa'], ['#8a4fb0', 'Roxo'], ['#643719', 'Marrom'], ['#ffffff', 'Branco, giz']], GROSSURAS = [[6, 'Fina'], [14, 'Média'], [34, 'Grossa']];
  const risco = { onde: 'f', cor: '#d8342b', e: 14, apaga: false }, lousas = () => mob.estado.itens.filter((i) => PECAS[i.p].risca), folhaDe = (k) => (typeof k === 'string' ? mob.paredes[k]?.folha : mob.inst.get(k)?.folha), donoDe = (k, e = mob.estado) => (typeof k === 'string' ? e.paredes[k] : e.itens.find((i) => i.id === k));
  function mostrarRisco() {
    if (!mob) return; if (!donoDe(risco.onde)) risco.onde = 'f'; const B = lousas();
    encher(`<h3>Onde rabiscar</h3><div class="of-fila of-lados">${[...LADOS, ...B.map((i) => { const iguais = B.filter((o) => o.p === i.p); return [i.id, PECAS[i.p].nome + (iguais.length > 1 ? ` ${iguais.indexOf(i) + 1}` : '')]; })].map(([k, n]) => `<button type="button" data-risconde="${k}" ${k === risco.onde ? 'aria-current' : ''}>${n}</button>`).join('')}${B.length ? '' : '<button type="button" data-a="porlousa">Pôr uma lousa</button>'}</div>
      <h3>Caneta</h3><div class="of-fila of-lados">${GROSSURAS.map(([k, n]) => `<button type="button" data-grossura="${k}" ${k === risco.e ? 'aria-current' : ''}><i class="of-ponta" style="--p:${Math.round(4 + k * .5)}px"></i>${n}</button>`).join('')}<button type="button" data-a="borracha" aria-pressed="${risco.apaga}" ${risco.apaga ? 'aria-current' : ''}>Borracha</button><button type="button" data-a="limpar">Apagar tudo</button></div>
      <h3>Cor</h3><div class="of-fila of-cores">${outraCor('data-riscolivre', risco.cor, !risco.apaga && !CANETAS.some(([k]) => k === risco.cor))}${CANETAS.map(([k, n]) => bolinha('data-caneta', k, n, !risco.apaga && k === risco.cor)).join('')}</div>`);
  }
  /** Leva a câmera para a frente da parede ou da lousa. */
  function mirarRisco(k) {
    if (!donoDe(k)) k = 'f'; risco.onde = k; mostrarRisco(); const f = folhaDe(k); if (!f) return; f.malha.updateWorldMatrix(true, false); const c = new THREE.Vector3().setFromMatrixPosition(f.malha.matrixWorld), n = new THREE.Vector3(0, 0, 1).transformDirection(f.malha.matrixWorld), s = f.malha.getWorldScale(new THREE.Vector3());
    ir({ a: Math.atan2(n.x, n.z) / graus, e: Math.asin(limitar(n.y, -1, 1)) / graus + 2, c, meia: [f.w * s.x / 2 + .08, f.h * s.y / 2 + .08] });
  }
  /** Onde o ponteiro toca a folha, em milímetros. */
  function naFolha(f, r) { const M = new THREE.Matrix4().copy(f.malha.matrixWorld).invert(), o = r.origin.clone().applyMatrix4(M), d = r.direction.clone().transformDirection(M); if (d.z >= -.02) return null; const t = -o.z / d.z; return t > 0 ? [(o.x + d.x * t + f.w / 2) * 1000, (o.y + d.y * t + f.h / 2) * 1000, f.malha.localToWorld(new THREE.Vector3(o.x + d.x * t, o.y + d.y * t, 0)).distanceTo(r.origin)] : null; }
  function comecarRisco(e) {
    const r = mirar(e); let m = null; for (const k of [...LADOS.map(([l]) => l).filter((l) => visiveis[l]), ...lousas().filter((i) => mob.inst.get(i.id).raiz.visible).map((i) => i.id)]) { const f = folhaDe(k), q = f && naFolha(f, r); if (q && q[0] >= 0 && q[1] >= 0 && q[0] <= f.w * 1000 && q[1] <= f.h * 1000 && (!m || q[2] < m.q[2])) m = { k, f, q }; } if (!m) return null;
    const dono = donoDe(m.k); if (cheio(dono.r || [])) { avisar('Aqui já tem rabisco demais. Toque em "Apagar tudo" para continuar.'); return {}; }
    if (risco.apaga && !dono.r?.length) { avisar(dono.p === 'lousa' ? 'O que já veio escrito na lousa sai com "Apagar tudo".' : 'Aqui não tem rabisco para apagar.'); return {}; }
    if (risco.onde !== m.k) { risco.onde = m.k; mostrarRisco(); } const peq = typeof m.k === 'string' ? 1 : .6, t = { c: risco.apaga ? '' : risco.cor, e: Math.round(risco.e * peq * (risco.apaga ? 3 : 1)), p: [Math.round(m.q[0]), Math.round(m.q[1])] }; m.f.continuar(t, 0); return { risco: t, f: m.f, k: m.k };
  }
  function continuarRisco(e) {
    const t = arrasto.risco, de = t.p.length; for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const q = naFolha(arrasto.f, mirar(x)); if (!q) continue; const a = Math.round(limitar(q[0], -60, arrasto.f.w * 1000 + 60)), b = Math.round(limitar(q[1], -60, arrasto.f.h * 1000 + 60)), n = t.p.length; if (Math.hypot(a - t.p[n - 2], b - t.p[n - 1]) >= 4) t.p.push(a, b); }
    if (t.p.length > de) arrasto.f.continuar(t, de);
  }
  function acabarRisco(a, vale = true) { const d = donoDe(a.k); if (vale) { lembrar(a.antes); (d.r ??= []).push(a.risco); } a.f.desenhar(d.r || []); if (vale) guardar(); }
  function limparRisco() { const k = risco.onde, d = donoDe(k); if (!d.r?.length && d.p !== 'lousa') return avisar('Aqui não tem rabisco para apagar.'); aplicar((e) => { const x = donoDe(k, e); delete x.r; if (x.p === 'lousa') x.p = 'lousa_limpa'; }, { aviso: 'Apagado. Se mudou de ideia, toque em desfazer.' }); } // a lousa que já vem escrita vira uma limpa
  async function porLousa() { await por('lousa_limpa'); const b = lousas().pop(); if (b) { escolher(null); mirarRisco(b.id); } }

  // seletor de cor do navegador: mostra ao vivo e só guarda (e entra no desfazer) ao fechar
  let antesDaCor = null, vez = 0;
  raiz.addEventListener('input', (e) => {
    const i = e.target; if (i.type !== 'color') return; antesDaCor ??= foto(); cancelAnimationFrame(vez);
    if (i.dataset.riscolivre !== undefined) { antesDaCor = null; risco.cor = i.value; risco.apaga = false; return; }
    vez = requestAnimationFrame(() => { if (i.dataset.pecalivre !== undefined) { const d = mob.item(sel); if (d) { d.cor = i.value; mob.redesenhar(); marcar(); } return; } for (const w of alvos(mob.estado)) w[i.dataset.livre !== undefined ? 'cor' : 'tinta'] = i.value; mob.pintarParede(); });
  });
  raiz.addEventListener('change', (e) => {
    const i = e.target; if (i.type !== 'color') return; cancelAnimationFrame(vez); if (i.dataset.riscolivre !== undefined) return mostrarRisco(); const antes = antesDaCor; antesDaCor = null; const peca = i.dataset.pecalivre !== undefined;
    if (peca) { const d = mob.item(sel); if (d) d.cor = i.value; mob.redesenhar(); marcar(); } else { for (const w of alvos(mob.estado)) w[i.dataset.livre !== undefined ? 'cor' : 'tinta'] = i.value; mob.pintarParede(); }
    if (antes && antes !== foto()) lembrar(antes); guardar(); if (peca) mostrarBarra(); else remostrar();
  });

  function mostrarBarra() {
    const d = sel && mob.item(sel); barra.hidden = !d; if (!d) return; const P = PECAS[d.p], t = trocas(d.p), b = (a, i, n) => `<button type="button" data-a="${a}" aria-label="${n}" title="${n}" ${a === gaveta ? 'aria-expanded="true"' : ''}>${ic(i)}</button>`;
    let extra = ''; if (gaveta === 'troca') extra = `<div class="of-gaveta">${t.map((k) => `<button type="button" class="of-cartao" data-troca="${k}" ${k === d.p ? 'aria-current' : ''}><img src="${mini(k)}" alt="" width="72" height="72"><span>${PECAS[k].nome}</span></button>`).join('')}</div>`;
    if (gaveta === 'cor' && P.cor) extra = `<div class="of-gaveta">${P.cor[1].map((k, i) => `<button type="button" class="of-cor" data-cor="${k}" style="--c:${k}" aria-label="Cor ${i + 1}" ${(d.cor || P.cor[1][0]) === k ? 'aria-current' : ''}></button>`).join('')}${outraCor('data-pecalivre', d.cor || P.cor[1][0], d.cor && !P.cor[1].includes(d.cor))}</div>`;
    const solta = estica(d); barra.innerHTML = `${extra}<strong>${P.nome}${solta ? ` <small>${medidas(d)}</small>` : ''}</strong>${solta && (d.e || d.s) ? '<button type="button" class="of-real" data-a="real">Tamanho original</button>' : ''}<div class="of-acoes">${d.lado || P.onde === 'cadeira' ? '' : b('esq', 'esq', 'Girar para a esquerda') + b('dir', 'dir', 'Girar para a direita')}${solta ? b('menos', 'menos', 'Diminuir') + b('mais', 'mais', 'Aumentar') : ''}${P.luz ? b('luz', 'luz', d.off ? 'Acender' : 'Apagar') : ''}${t.length > 1 ? b('troca', 'troca', 'Trocar por outro modelo') : ''}${P.cor ? b('cor', 'cor', 'Mudar a cor') : ''}${P.liga ? b('liga', 'liga', d.on ? 'Desligar' : 'Ligar') : ''}${solta ? b('copia', 'copia', 'Duplicar') : ''}${b('lixo', 'lixo', 'Tirar da sala')}</div>`;
  }

  // ---------- marcação da peça escolhida ----------
  const marca = new THREE.Group(), matMarca = new THREE.MeshBasicMaterial({ color: '#f07d32', depthTest: false, transparent: true, opacity: .95 }), lados = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), matMarca); m.renderOrder = 50; m.raycast = () => {}; marca.add(m); return m; });
  function marcar() {
    marca.removeFromParent(); const i = sel && mob.inst.get(sel); if (!i) return; const [a, b] = i.meta.caixa, parede = i.dado.lado, f = .015, x0 = a[0] - f, x1 = b[0] + f, p0 = (parede ? a[2] : a[1]) - f, p1 = (parede ? b[2] : b[1]) + f, e = Math.min(.016, Math.max(.0045, (x1 - x0) * .02)), altura = planoDe(i);
    const por = (m, x, p, w, h) => { if (parede) { m.position.set(x, p, .012); m.scale.set(w, h, .002); } else { m.position.set(x, altura, -p); m.scale.set(w, .002, h); } };
    por(lados[0], (x0 + x1) / 2, p0, x1 - x0 + e, e); por(lados[1], (x0 + x1) / 2, p1, x1 - x0 + e, e); por(lados[2], x0, (p0 + p1) / 2, e, p1 - p0); por(lados[3], x1, (p0 + p1) / 2, e, p1 - p0); i.raiz.add(marca);
  }
  // ---------- alças: bolinhas nas quinas e nos lados para esticar a peça ----------
  const estica = (d) => !PECAS[d.p].preso && PECAS[d.p].onde !== 'cadeira', medidas = (d) => { const [a, b] = mob.inst.get(d.id).meta.caixa; return [0, 1, 2].filter((j) => !(d.lado && j === 1)).map((j) => Math.max(1, Math.round((b[j] - a[j]) * 100))).join(' × ') + ' cm'; };
  /** Altura em que ficam o contorno e as alças: no tampo das mesas, no chão para o resto. */
  const planoDe = (i) => { const P = PECAS[i.dado.p]; return P.onde === 'cadeira' ? .8 : P.onde === 'teto' ? i.meta.caixa[0][2] - .01 : P.topo ? mob.topoDe(i)[0] + .004 : .012; };
  const bolinhaDe = (desenho) => { const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), g = c.getContext('2d'); g.beginPath(); g.arc(32, 32, 25, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#f07d32'; g.stroke(); if (desenho) { g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#643719'; g.stroke(new Path2D('M32 18V46M25 25l7-7 7 7M25 39l7 7 7-7')); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, sizeAttenuation: false, toneMapped: false }); };
  const matBola = bolinhaDe(false), matAltura = bolinhaDe(true), dedo = matchMedia('(pointer: coarse)'), alcas = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [1, 0], [0, 1], [-1, 0], [0, 0, 1]].map(([u, v, h = 0]) => { const s = new THREE.Sprite(h ? matAltura : matBola); s.renderOrder = 60; s.raycast = () => {}; s.userData.vai = [u, v, h]; s.visible = false; return s; });
  const naTela = (v) => { v.project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, v.z]; };
  /** A cada quadro: alças do mesmo tamanho na tela e, nas peças pequenas, afastadas para sobrar onde pegar a peça. */
  function porAlcas() {
    const i = sel && mob.inst.get(sel), ok = i && estica(i.dado) && i.raiz.visible && grupoAberto !== 'riscar'; for (const s of alcas) { s.visible = !!ok; if (ok && s.parent !== i.raiz) i.raiz.add(s); else if (!ok) s.removeFromParent(); } if (!ok) return;
    const [a, b] = i.meta.caixa, parede = i.dado.lado, q = parede ? 2 : 1, h = parede ? .013 : planoDe(i), c = [(a[0] + b[0]) / 2, (a[q] + b[q]) / 2], px = 2 * Math.tan(LENTE / 2 * graus) / innerHeight, m = cam.position.distanceTo(i.raiz.getWorldPosition(v3)) * px, largo = dedo.matches ? 25 : 21;
    const meia = [0, q].map((j) => Math.max((b[j] - a[j]) / 2 + .015, m * (dedo.matches ? 44 : 32))), teto = PECAS[i.dado.p].onde === 'teto', fina = b[2] - a[2] < .03;
    for (const s of alcas) {
      const [u, v, alto] = s.userData.vai; s.scale.setScalar((alto ? largo * 1.25 : u && v ? largo : largo * .74) * px); if (alto) { s.visible = !parede && !fina && Math.abs(orb.e) < 78; s.position.set(c[0], teto ? a[2] - m * 40 : b[2] + m * 34, -c[1]); continue; }
      if (!u || !v) s.visible = meia[u ? 1 : 0] > m * 44; const x = c[0] + u * meia[0], y = c[1] + v * meia[1]; if (parede) s.position.set(x, y, h); else s.position.set(x, h, -y);
    }
  }
  function pegarAlca(e) {
    if (!sel) return null; porAlcas(); let m = null, k = e.pointerType === 'mouse' ? 15 : 26; for (const s of alcas) if (s.visible) { const [x, y] = naTela(s.getWorldPosition(new THREE.Vector3())), d = Math.hypot(x - e.clientX, y - e.clientY); if (d < k) { k = d; m = s; } } return m;
  }
  function setaDe(s) { // cursor na direção em que a alça puxa
    const i = mob.inst.get(sel), [u, v, alto] = s.userData.vai; if (alto) return 'ns-resize'; const p = s.position, f = i.dado.lado ? [p.x - u * .05, p.y - v * .05, p.z] : [p.x - u * .05, p.y, p.z + v * .05], A = naTela(i.raiz.localToWorld(new THREE.Vector3(...p))), B = naTela(i.raiz.localToWorld(new THREE.Vector3(...f))), g = (Math.atan2(A[1] - B[1], A[0] - B[0]) / graus + 360 + 22.5) % 180; return ['ew-resize', 'nwse-resize', 'ns-resize', 'nesw-resize'][Math.floor(g / 45)];
  }
  /** Onde o ponteiro toca o plano da alça, nas medidas da peça [largura, fundo ou altura na parede, altura]. */
  function noPuxador(A, e) {
    const r = mirar(e).clone().applyMatrix4(A.inv), q = r.intersectPlane(A.plano, new THREE.Vector3()); return q && q.length() < 12 ? (A.parede ? [q.x, 0, q.y] : [q.x, -q.z, q.y]) : null;
  }
  function comecarPuxao(s, e) {
    const i = mob.inst.get(sel), d = i.dado, [u, v, alto] = s.userData.vai, parede = !!d.lado; i.raiz.updateMatrixWorld(true);
    const A = { vai: parede ? [u, 0, v] : [u, v, alto && (PECAS[d.p].onde === 'teto' ? -1 : 1)], parede, inv: i.raiz.matrixWorld.clone().invert(), d: JSON.parse(JSON.stringify(d)), k: mob.escalaDe(d), caixa: i.meta.caixa.map((c) => [...c]), filhos: mob.filhos(d.id).filter((f) => PECAS[f.p].onde !== 'cadeira').map((f) => [f.id, f.x, f.y]), cursor: setaDe(s) };
    const n = new THREE.Vector3(0, parede ? 0 : 1, parede ? 1 : 0); if (alto) { n.copy(cam.position).applyMatrix4(A.inv).sub(s.position).setY(0).normalize(); } A.plano = new THREE.Plane().setFromNormalAndCoplanarPoint(n, s.position); A.q = noPuxador(A, e); return A.q && A;
  }
  /** A peça cresce só para o lado puxado: o lado oposto fica parado. */
  function puxar(A, e) {
    const q = noPuxador(A, e), d = mob.item(sel); if (!q || !d) return; const [a, b] = A.caixa, f = [1, 1, 1], s = d.s || 1;
    const aplicado = (f) => { // dado com as medidas novas e a origem corrigida para o lado oposto não sair do lugar
      const o = [0, 1, 2].map((j) => (A.vai[j] ? (A.vai[j] > 0 ? a[j] : b[j]) * (1 - f[j]) : 0)), n = { ...A.d, e: A.k.map((k, j) => Math.round(k * f[j] / s * 1e4) / 1e4) }; if (n.e.every((k) => k === 1)) delete n.e;
      if (A.parede) { n.x += o[0] * ({ f: 1, i: -1, e: 1, d: -1 })[n.lado]; n.z += o[2]; } else { const [x, y] = mob.girar(o[0], o[1], n.g); n.x += x; n.y += y; } return [n, o];
    };
    const cabe = (f) => { const [n] = aplicado(f), c = { ...n }; mob.conter(c); return Math.hypot(c.x - n.x, c.y - n.y, (c.z || 0) - (n.z || 0)) < .002 && c.lado === n.lado; }, jaCabia = cabe(f);
    for (const j of [0, 1, 2]) if (A.vai[j]) {
      const L = b[j] - a[j]; if (L < 1e-4) continue; const lim = (v) => limitar(v, Math.min(1, Math.max(ESTICA[0] / A.k[j], .01 / L)), Math.max(1, ESTICA[1] / A.k[j])); f[j] = lim((Math.round((L + A.vai[j] * (q[j] - A.q[j])) * 100) / 100) / L); const teto = PECAS[d.p].onde === 'teto'; if (j === 2 && !A.parede) { const livre = teto ? mob.ALT - .3 : mob.ALT - (d.em ? mob.inst.get(sel).raiz.getWorldPosition(v3).y : 0) - .02; f[j] = Math.min(f[j], Math.max(1, livre / L)); }
      if (jaCabia && f[j] > 1 && !cabe(f)) { let x = 1, y = f[j]; for (let n = 0; n < 9; n++) { f[j] = (x + y) / 2; if (cabe(f)) x = f[j]; else y = f[j]; } f[j] = x; } // bateu na parede ou na porta: para ali
    }
    const [n, o] = aplicado(f); delete d.e; Object.assign(d, n); firmar(d); // o que está em cima fica onde estava, a não ser que o tampo acabe
    for (const [id, x, y] of A.filhos) { const c = mob.item(id); if (c) { c.x = x - o[0]; c.y = y - o[1]; firmar(c); } } for (const id of mob.familia(sel).slice(1)) if (!A.filhos.some(([k]) => k === id)) firmar(mob.item(id)); marcar(); mostrarBarra();
  }
  /** Volta a peça às medidas de verdade. */
  function tamanhoReal() { const d = mob.item(sel); if (!d) return; const k = mob.escalaDe(d); mexer((x) => { delete x.e; delete x.s; mob.encaixar(mob.inst.get(x.id)); for (const f of mob.filhos(x.id)) if (PECAS[f.p].onde !== 'cadeira') { f.x /= k[0]; f.y /= k[1]; } }); for (const id of mob.familia(sel).slice(1)) firmar(mob.item(id)); guardar(); mostrarBarra(); }

  let ensinou = false; function escolher(id) { if (id && !ensinou && mob.item(id) && estica(mob.item(id))) { ensinou = true; avisar('Puxe as bolinhas para esticar a peça para o lado que quiser.'); } sel = id; gaveta = null; marcar(); mostrarBarra(); raiz.classList.toggle('com-peca', !!id); }

  // ---------- mudanças ----------
  const foto = () => JSON.stringify(mob.estado), lembrar = (f = foto()) => { if (historia[historia.length - 1] !== f) historia.push(f); if (historia.length > 60) historia.shift(); futuro = []; setas(); };
  const setas = () => { $('[data-a=desfazer]').disabled = !historia.length; $('[data-a=refazer]').disabled = !futuro.length; };
  function guardar() { if (!mob.salvar() && !avisou) { avisou = true; avisar('Este navegador não deixa guardar a arrumação. Ela some ao fechar a página.'); } clearTimeout(anotar.t); if (Date.now() - ultimaNota > 9e4) anotar.t = setTimeout(anotar, 900); }
  /** Guarda a sala de agora no histórico (no máximo uma vez a cada minuto e meio enquanto se mexe, e sempre ao sair). */
  let ultimaNota = 0; function anotar() { clearTimeout(anotar.t); if (!ativa || arrasto) return; ultimaNota = Date.now(); registrar(mob.estado, fotografar); }
  async function aplicar(muda, { escolha, aviso } = {}) { // muda(estado) altera uma cópia; se falhar, nada muda
    if (ocupado) return false; ocupado = true; const antes = foto(), novo = JSON.parse(antes); raiz.classList.add('ocupada');
    try { muda(novo); await mob.trocarEstado(novo); } catch (e) { console.error(e); avisar('Não deu para carregar essa peça. Confira a internet e tente de novo.'); return false; } finally { ocupado = false; raiz.classList.remove('ocupada'); }
    lembrar(antes); if (escolha !== undefined) escolher(escolha); else if (sel && !mob.item(sel)) escolher(null); else { marcar(); mostrarBarra(); } remostrar(); guardar(); if (aviso) avisar(aviso); return true;
  }
  /** Depois de mexer direto num item: encaixa, refaz a sombra e guarda. */
  function firmar(d) { mob.conter(d); const i = mob.inst.get(d.id); mob.encaixar(i); mob.sombrear(i); i.raiz.updateMatrixWorld(true); if (mob.familia(d.id).some((k) => PECAS[mob.item(k).p].luz)) mob.iluminar(); }
  const mexer = (f) => { const d = mob.item(sel); if (!d) return; lembrar(); f(d); firmar(d); marcar(); guardar(); };

  /** Aumenta ou diminui; o que está em cima acompanha a superfície. */
  function dimensionar(k) { mexer((d) => { const antes = d.s || 1, s = limitar(Math.round(antes * 10 + k) / 10, ...TAMANHO); if (s === antes) return; if (s === 1) delete d.s; else d.s = s; mob.encaixar(mob.inst.get(d.id)); for (const f of mob.filhos(d.id)) if (PECAS[f.p].onde !== 'cadeira') { f.x *= s / antes; f.y *= s / antes; } }); for (const id of mob.familia(sel).slice(1)) firmar(mob.item(id)); guardar(); mostrarBarra(); }

  // lugar livre para uma peça nova: testa vários pontos e fica com o que menos encosta nas outras
  function lugarLivre(p) {
    const P = PECAS[p], E = mob.estado.itens, caixa = (d) => { const f = mob.pegada(d); return [d.x + f.x0, d.y + f.y0, d.x + f.x1, d.y + f.y1]; }, bate = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    const d = { id: mob.novoId(), p, x: 0, y: 0, g: 0 }; if (P.onde === 'cadeira') { const c = E.find((i) => PECAS[i.p].grupo === 'cadeiras' && !PECAS[i.p].liso && !E.some((j) => j.em === i.id)); if (!c) return null; return { ...d, em: c.id }; }
    let melhor = null, nota = Infinity; const ver = (c, n) => { if (n < nota - 1e-6) { nota = n; melhor = c; } };
    if (P.onde === 'parede') { for (const lado of ['f', 'e', 'd']) { const L = lado === 'f' ? mob.W : mob.D, f = mob.pegada(d), m = f.lx / 2 + .03; for (let x = m; x <= L - m + .01; x += .1) { const eu = [x - f.lx / 2, P.z, x + f.lx / 2, P.z + f.alto]; let n = (lado === PORTA.lado && P.z < PORTA.alto && Math.abs(x - PORTA.x) < PORTA.meia + f.lx / 2 ? 50 : 0) + Math.abs(x - L / 2) * .02 + (lado === 'd' ? .05 : 0); for (const o of E) if (o.lado === lado) { const q = mob.pegada(o); n += 5 * bate(eu, [o.x - q.lx / 2, o.z, o.x + q.lx / 2, o.z + q.alto]); } ver({ ...d, lado, x, z: P.z }, n); } } return melhor; }
    if (P.onde === 'teto') { for (let x = .3; x <= mob.W - .3; x += .1) for (let y = .3; y <= mob.D - .3; y += .1) { const c = { ...d, x, y }, eu = caixa(c); let n = Math.hypot(x - .7, y - 1.95) * .02; for (const o of E) if (PECAS[o.p].onde === 'teto') n += 5 * bate(eu, caixa(o)); ver(c, n); } return melhor; }
    if (P.onde === 'mesa') { const mesas = E.filter((i) => PECAS[i.p].grupo === 'mesas' || ['armario', 'gaveteiro', 'prateleira'].includes(i.p)); for (const m of mesas) { const pol = mob.topoDe(mob.inst.get(m.id))[1], xs = pol.map((q) => q[0]), ys = pol.map((q) => q[1]), g = m.lado ? 0 : -m.g + (orb ? Math.round(orb.a / 90) * 90 : 0); for (let x = Math.min(...xs) + .05; x < Math.max(...xs); x += .05) for (let y = Math.min(...ys) + .05; y < Math.max(...ys); y += .05) { const c = { ...d, em: m.id, x, y, g }, eu = caixa(c); let n = [[eu[0], eu[1]], [eu[2], eu[1]], [eu[2], eu[3]], [eu[0], eu[3]]].some((q) => !dentro(pol, ...q)) ? .05 : 0; for (const o of mob.filhos(m.id)) n += bate(eu, caixa(o)); if (PECAS[m.p].grupo !== 'mesas') n += .03; ver(c, n + Math.hypot(x, y) * .0005); } } if (melhor) return melhor; }
    for (const g of [0, 90]) { const f = mob.pegada({ ...d, g }); for (let x = .03 - f.x0; x <= mob.W - .03 - f.x1; x += .1) for (let y = .03 - f.y0; y <= mob.D - .03 - f.y1; y += .1) { const c = { ...d, g, x, y }, eu = caixa(c); let n = bate(eu, [mob.W - .75, PORTA.x - .45, mob.W, PORTA.x + .45]) * .8; for (const o of E) if (!o.em && !o.lado && PECAS[o.p].onde !== 'teto' && !PECAS[o.p].rente) n += bate(eu, caixa(o)); if (P.rente) n = Math.hypot(x - mob.W / 2, y - mob.D / 2) * .1; ver(c, n + (P.grupo === 'cadeiras' ? 0 : Math.min(x + f.x0, mob.W - x - f.x1) * .01 + (mob.D - y - f.y1) * .01)); } } return melhor || { ...d, x: mob.W / 2, y: mob.D / 2 };
  }
  async function por(p) { if (ocupado) return; raiz.classList.add('ocupada'); try { await mob.ter(pacoteDe(p)); } catch { avisar('Não deu para carregar essa peça. Confira a internet e tente de novo.'); return; } finally { raiz.classList.remove('ocupada'); } const d = lugarLivre(p); if (!d) return avisar('O casaco fica no encosto: coloque uma cadeira primeiro.'); if (await aplicar((e) => { e.itens.push(d); }, { escolha: d.id })) { const i = mob.item(d.id); firmar(i); marcar(); guardar(); som?.('clique'); } }
  function trocar(p) {
    const d = mob.item(sel); if (!d || d.p === p) return; const id = d.id;
    aplicar((e) => { const x = e.itens.find((i) => i.id === id); x.p = p; delete x.cor; delete x.r; const pol = PECAS[p].topo?.[1]; if (!pol) { const fora = new Set(e.itens.filter((i) => i.em === id && PECAS[i.p].onde !== 'cadeira').map((i) => i.id)); for (const i of e.itens) if (fora.has(i.id)) { delete i.em; const [a, b] = mob.girar(i.x, i.y, x.g); i.x = x.x + a; i.y = x.y + b; } } }).then((ok) => { if (!ok) return; const f = mob.item(id); firmar(f); for (const i of mob.estado.itens) if (i.em === id || !i.em) firmar(i); gaveta = 'troca'; marcar(); mostrarBarra(); guardar(); });
  }
  function tirar() {
    const d = mob.item(sel); if (!d) return; const some = new Set(mob.familia(d.id)), n = some.size - 1;
    aplicar((e) => { e.itens = e.itens.filter((i) => !some.has(i.id)); }, { escolha: null, aviso: n ? `${PECAS[d.p].nome}: saiu com o que estava em cima. Para voltar, toque em desfazer.` : '' });
  }
  function duplicar() {
    const d = mob.item(sel); if (!d) return; const ids = mob.familia(d.id), base = mob.novoId(), mapa = new Map(ids.map((k, i) => [k, base + i]));
    aplicar((e) => { for (const k of ids) { const c = { ...e.itens.find((i) => i.id === k), id: mapa.get(k) }; if (k === d.id) { c.x += d.em ? .08 : .35; c.y -= d.em ? .04 : 0; } else c.em = mapa.get(c.em); e.itens.push(c); } }, { escolha: base }).then((ok) => { if (ok) { firmar(mob.item(base)); marcar(); guardar(); } });
  }
  async function voltarNoTempo(de, para) { if (ocupado || arrasto || !de.length) return; ocupado = true; const agora = foto(), e = JSON.parse(de.pop()); try { await mob.trocarEstado(e); para.push(agora); } catch { avisar('Não deu para carregar uma das peças. Confira a internet e tente de novo.'); } finally { ocupado = false; } setas(); escolher(sel && mob.item(sel) ? sel : null); remostrar(); guardar(); }
  const desfazer = () => voltarNoTempo(historia, futuro), refazer = () => voltarNoTempo(futuro, historia);
  /** Volta tudo ao que era no início: móveis, paredes e ponto de vista. */
  async function restaurar() { if (ocupado) return; anotar(); if (await aplicar((e) => { Object.assign(e, daArrumacao('hoje')); }, { escolha: null, aviso: 'Sala restaurada como no início. Se mudou de ideia, toque em desfazer.' })) { qualParede = 'todas'; orb.mexeu = false; if (grupoAberto !== 'teto' && grupoAberto !== 'riscar') ir({ a: 24, e: 44 }); remostrar(); } }

  // ---------- minhas salas ----------
  /** Foto pequena da sala, sempre do mesmo ângulo. */
  function fotografar() {
    const R = palco.renderer, c2 = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, .1, 60), guardada = { ...orb, c: orb.c.clone() }, abre = Math.tan(17 * graus) * Math.min(1, innerWidth / innerHeight / 1.5); marca.visible = false; const bolas = alcas.filter((s) => s.visible); for (const s of bolas) s.visible = false;
    try { posicionar(c2, { a: 24, e: 40, r: 2.0 / abre, c: new THREE.Vector3(mob.W / 2, .9, -mob.D / 2) }, false); R.render(palco.scene, c2); const C = R.domElement, h = Math.min(C.height, C.width / 1.5), w = h * 1.5, t = Object.assign(document.createElement('canvas'), { width: 264, height: 176 }); t.getContext('2d').drawImage(C, (C.width - w) / 2, (C.height - h) / 2, w, h, 0, 0, 264, 176); return t.toDataURL('image/jpeg', .78); }
    catch { return ''; } finally { marca.visible = true; for (const s of bolas) s.visible = true; Object.assign(orb, guardada); posicionar(cam, orb); }
  }
  const limpo = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), retrato = (r) => (/^data:image\/jpeg;base64,[\w+/=]+$/.test(r.foto) ? `<img src="${r.foto}" alt="" width="132" height="88">` : '<span class="of-semfoto"></span>');
  let apagando = null;
  function mostrarSalas(recado = '') {
    const S = salvas(), H = historico(), nome = $('#of-nome')?.value || '', y = painelSalas.scrollTop;
    painelSalas.innerHTML = `<header><h2>Minhas salas</h2><button type="button" data-a="salas" aria-label="Fechar" title="Fechar">${ic('fecha')}</button></header>
      <form id="of-salvar"><input id="of-nome" type="text" maxlength="40" placeholder="Nome para esta sala" aria-label="Nome para esta sala" autocomplete="off" value="${limpo(nome)}"><button type="submit" class="of-forte">Salvar</button></form><p role="status">${recado}</p>
      ${S.length ? `<h3>Salvas</h3><div class="of-grade">${S.map((r) => `<div class="of-registro"><button type="button" class="of-abrir" data-abrir="${r.id}" title="Abrir ${limpo(r.nome)}">${retrato(r)}<strong>${limpo(r.nome)}</strong><span>${quando(r.data)}</span></button><div><button type="button" data-boa="${r.id}" aria-pressed="${!!r.boa}" aria-label="Marcar ${limpo(r.nome)} como favorita" title="Favorita">${ic('estrela')}</button><button type="button" data-apagar="${r.id}" aria-label="Apagar ${limpo(r.nome)}" title="Apagar" ${apagando === r.id ? 'class="certeza"' : ''}>${apagando === r.id ? 'Apagar?' : ic('lixo')}</button></div></div>`).join('')}</div>` : ''}
      <h3>Ideias prontas</h3><div class="of-fila of-lados">${Object.entries(ARRUMACOES).filter(([k]) => k !== 'hoje').map(([k, a]) => `<button type="button" data-arr="${k}">${a.nome}</button>`).join('')}</div>
      <h3>Histórico</h3>${H.length ? `<div class="of-grade">${H.map((r) => `<div class="of-registro"><button type="button" class="of-abrir" data-abrir="${r.id}">${retrato(r)}<span>${quando(r.data)}</span></button></div>`).join('')}</div>` : '<p>Suas mudanças aparecem aqui sozinhas, com foto e horário.</p>'}
      <p class="of-nota">As salas ficam guardadas neste aparelho e neste navegador.</p>`; painelSalas.scrollTop = y;
  }
  function fecharSalas() { painelSalas.hidden = true; apagando = null; $('[data-a=salas]').setAttribute('aria-expanded', 'false'); }
  function alternarSalas() { if (!painelSalas.hidden) return fecharSalas(); escolher(null); anotar(); painelSalas.hidden = false; painelSalas.scrollTop = 0; mostrarSalas(); $('[data-a=salas]').setAttribute('aria-expanded', 'true'); }
  raiz.addEventListener('submit', (e) => { e.preventDefault(); const r = salvarSala($('#of-nome').value, mob.estado, fotografar()); if (r && r !== 'cheio') $('#of-nome').value = ''; document.activeElement?.blur(); mostrarSalas(r === 'cheio' ? 'Você já tem 40 salas salvas. Apague uma para salvar outra.' : r ? `"${limpo(r.nome)}" foi salva.` : 'Este navegador não deixou salvar. Apague alguma sala antiga e tente de novo.'); });
  async function abrirSala(novo, aviso) { if (ocupado) return; if (!novo) return avisar('Não deu para abrir essa sala.'); anotar(); fecharSalas(); if (await aplicar((e) => { Object.assign(e, novo); }, { escolha: null, aviso })) { qualParede = 'todas'; remostrar(); } }


  // ---------- cliques ----------
  const ACOES = {
    desfazer, refazer, restaurar, pronto: () => fechar(), salas: alternarSalas, cima: () => { olhandoCima = !olhandoCima; ligar.olhar?.(olhandoCima); nomes(); }, porta: () => { const e = mob.estado; e.porta = !e.porta; mob.salvar(); nomes(); ligar.porta?.(e.porta); },
    real: tamanhoReal, mais: () => dimensionar(1), menos: () => dimensionar(-1), luz: () => aplicar((e) => { const d = e.itens.find((i) => i.id === sel); if (d.off) delete d.off; else d.off = true; }),
    borracha: () => { risco.apaga = !risco.apaga; mostrarRisco(); }, limpar: limparRisco, porlousa: porLousa,
    esq: () => mexer((d) => { d.g = (d.g + 15) % 360; }), dir: () => mexer((d) => { d.g = (d.g - 15) % 360; }), copia: duplicar, lixo: tirar,
    troca: () => { gaveta = gaveta === 'troca' ? null : 'troca'; mostrarBarra(); }, cor: () => { gaveta = gaveta === 'cor' ? null : 'cor'; mostrarBarra(); },
    liga: () => { lembrar(); const d = mob.item(sel); d.on = !d.on; guardar(); mostrarBarra(); },
  };
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const s = b.dataset; if (b === botao) return abrir(); b.blur(); if (apagando && +s.apagar !== apagando) { apagando = null; if (!painelSalas.hidden) mostrarSalas(); }
    if (s.a) ACOES[s.a](); else if (s.g) abrirGrupo(s.g); else if (s.por) por(s.por); else if (s.troca) trocar(s.troca); else if (s.cor) aplicar((x) => { x.itens.find((i) => i.id === sel).cor = s.cor; });
    else if (s.lado) escolherParede(s.lado); else if (s.parede) pintar({ cor: s.parede }); else if (s.papel !== undefined) { if (grupoAberto === 'teto') pintarTeto(s.papel); else pintar({ papel: s.papel }); } else if (s.tinta) pintar({ tinta: s.tinta });
    else if (s.porta !== undefined) aplicar((x) => { x.porta = !!s.porta; }).then(() => { if (!visiveis.d) ir({ a: -50 }); }); else if (s.clima) aplicar((x) => { x.clima = s.clima; }); else if (s.lampadas !== undefined) aplicar((x) => { for (const i of x.itens) if (PECAS[i.p].luz) { if (s.lampadas) delete i.off; else i.off = true; } if (x.teto.papel === 'sanca') { if (s.lampadas) delete x.teto.off; else x.teto.off = true; } });
    else if (s.risconde) mirarRisco(+s.risconde || s.risconde); else if (s.grossura) { risco.e = +s.grossura; mostrarRisco(); } else if (s.caneta) { risco.cor = s.caneta; risco.apaga = false; mostrarRisco(); }
    else if (s.abrir) abrirSala(mob.validar(JSON.parse(JSON.stringify(achar(+s.abrir)?.e || null))), 'Sala aberta. A que estava antes ficou no histórico.'); else if (s.boa) { favoritar(+s.boa); mostrarSalas(); } else if (s.apagar) { if (apagando === +s.apagar) { apagar(apagando); apagando = null; } else apagando = +s.apagar; mostrarSalas(); }
    else if (s.arr) abrirSala(daArrumacao(s.arr), s.arr === 'vazia' ? '' : 'Uma ideia para começar. Mude o que quiser.');
  });

  // ---------- câmera ----------
  function encaixarLente() { // deixa a sala no espaço que sobra ao lado (ou acima) do catálogo
    if (!ativa) return; const w = innerWidth, h = innerHeight, r = painel.getBoundingClientRect(), lado = r.height > h * .6, fx = lado ? r.right : 0, fy = lado ? 0 : h - r.top; cam.setViewOffset(w, h, -fx / 2, fy / 2 - (lado ? 0 : 18), w, h);
    if (cam.fov !== LENTE) { lenteAntes = cam.fov; cam.fov = LENTE; cam.updateProjectionMatrix(); } orb.ax = Math.tan(LENTE / 2 * graus) * (w - fx) / h; orb.ay = Math.tan(LENTE / 2 * graus) * (h - fy - (lado ? 0 : 60)) / h; orb.base = limitar(2.14 / Math.min(orb.ax, orb.ay), 4, 26); if (!orb.mexeu) { orb.r = raioDe(); delete orb.alvoR; }
  }
  const raioDe = () => (orb.meia ? Math.max(.7, orb.meia[0] / orb.ax, orb.meia[1] / orb.ay) : orb.base);
  /** Leva a câmera com calma: a = volta, e = altura (negativa olha de baixo), c = para onde olha, meia = [largura, altura] que precisa caber. */
  function ir({ a, e, c = null, meia = null }) { if (!orb) return; if (a !== undefined) orb.alvo = orb.a + ((a - orb.a) % 360 + 540) % 360 - 180; if (e !== undefined) orb.alvoE = e; orb.foco = c; orb.meia = meia; orb.mexeu = false; orb.alvoR = raioDe(); }
  const perto = (k, alvo, fim) => { if (orb[alvo] === undefined) return; const f = orb[alvo] - orb[k]; if (calmo() || Math.abs(f) < fim) { orb[k] = orb[alvo]; delete orb[alvo]; } else orb[k] += f * .12; };
  function olhar() {
    if (cam.fov !== LENTE) encaixarLente(); // o palco refaz a lente quando a janela muda
    perto('a', 'alvo', .5); perto('e', 'alvoE', .4); perto('r', 'alvoR', .02);
    if (aviva) { const w = mob.paredes[aviva.l]?.m, k = 1 - (performance.now() - aviva.t) / 900; if (w) { w.emissive.set('#f07d32'); w.emissiveIntensity = Math.max(0, k) * .3; } if (k <= 0) aviva = null; }
    const c = orb.foco || v3.set(mob.W / 2, .62 + limitar(-orb.e / 40, 0, 1) * 1.1, -mob.D / 2); orb.c.lerp(c, calmo() ? 1 : .14); posicionar(cam, orb);
  }
  /** Põe a câmera no lugar e esconde o que ficaria na frente: paredes de costas, o teto visto de cima, o chão visto de baixo. */
  function posicionar(cam, orb, riscando = grupoAberto === 'riscar') {
    const e = orb.e * graus, a = orb.a * graus, c = orb.c; cam.position.set(c.x + Math.sin(a) * Math.cos(e) * orb.r, c.y + Math.sin(e) * orb.r, c.z + Math.cos(a) * Math.cos(e) * orb.r); cam.lookAt(c); cam.updateMatrixWorld();
    const x = cam.position.x, y = -cam.position.z, baixo = cam.position.y < .02, ve = { e: x > -.02, d: x < mob.W + .02, i: y > -.02, f: y < mob.D + .02 }; for (const k of 'edif') if (partes[k]) partes[k].visible = ve[k]; if (partes.teto) partes.teto.visible = cam.position.y < mob.ALT; if (partes.piso) partes.piso.visible = !baixo;
    mob.porta.grupo.visible = ve.d; mob.porta.costas.visible = !ve.i && mob.porta.g > 44; for (const v of sala.vaos) { v.grupo.visible = mob.estado.porta && ve.d; v.limpa.visible = false; }
    for (const i of mob.inst.values()) { const d = i.dado; if (d.lado) i.raiz.visible = ve[d.lado]; else if (!d.em) i.raiz.visible = riscando ? risco.onde === d.id : PECAS[d.p].onde === 'teto' || !baixo; } visiveis = ve;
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
    else if (P.onde === 'cadeira') { const q = noPlano(r, .8); if (!q) return; let m = null, k = .6; for (const c of mob.estado.itens) if (PECAS[c.p].grupo === 'cadeiras' && !PECAS[c.p].liso && !mob.estado.itens.some((o) => o.em === c.id && o.id !== d.id)) { const n = Math.hypot(c.x - q[0], c.y - q[1]); if (n < k) { k = n; m = c; } } if (m) d.em = m.id; }
    else if (P.onde === 'teto') { const q = noPlano(r, mob.ALT); if (!q) return; arrasto.dx ??= d.x - q[0]; arrasto.dy ??= d.y - q[1]; d.x = q[0] + arrasto.dx; d.y = q[1] + arrasto.dy; }
    else {
      let mae = null, alvo = null; if (P.onde === 'mesa') { const minha = new Set(mob.familia(d.id)); let alto = -1; for (const o of mob.inst.values()) { const T = mob.topoDe(o); if (!T || minha.has(o.dado.id) || !o.raiz.visible) continue; const h = alturaDe(o) + T[0], q = noPlano(r, h); if (!q || h <= alto) continue; const l = o.raiz.worldToLocal(new THREE.Vector3(q[0], h, -q[1])); if (dentro(T[1], l.x, -l.z)) { alto = h; mae = o; alvo = [l.x, -l.z]; } } }
      if (!alvo) alvo = noPlano(r, 0); if (!alvo) return; const id = mae?.dado.id, giroDe = (o) => { let g = 0; for (let x = o; x; x = x.em && mob.item(x.em)) g += x.lado ? GIRO_PAREDE[x.lado] : x.g; return g; };
      if (arrasto.em === undefined) { arrasto.em = id; const mesma = (d.em || undefined) === id; arrasto.dx = mesma ? d.x - alvo[0] : 0; arrasto.dy = mesma ? d.y - alvo[1] : 0; if (Math.hypot(arrasto.dx, arrasto.dy) > .5) arrasto.dx = arrasto.dy = 0; }
      if (arrasto.em !== id) { arrasto.em = id; arrasto.dx = arrasto.dy = 0; } if ((d.em || undefined) !== id) { const g = giroDe(d); if (id) d.em = id; else delete d.em; d.g = (g - (id ? giroDe(mob.item(id)) : 0)) % 360; }
      d.x = alvo[0] + arrasto.dx; d.y = alvo[1] + arrasto.dy;
    }
    firmar(d); if (P.onde === 'parede') i.raiz.visible = true; marcar();
  }
  tela.addEventListener('pointerdown', (e) => {
    if (!ativa || ocupado) return; if (!painelSalas.hidden) { fecharSalas(); return; } document.activeElement?.blur(); ponteiros.set(e.pointerId, [e.clientX, e.clientY]); tela.setPointerCapture(e.pointerId); if (ponteiros.size === 2) { if (arrasto?.risco) acabarRisco(arrasto, false); delete orb.alvoR; if ((arrasto?.peca && arrasto.andou >= 6 || arrasto?.alca) && arrasto.antes !== foto()) { lembrar(arrasto.antes); guardar(); } arrasto = { pinca: dist(), r: orb.r }; return; } if (ponteiros.size > 2) return;
    if (grupoAberto === 'riscar' && e.button === 0) { const antes = foto(), m = comecarRisco(e); if (m) { arrasto = { ...m, antes, nada: !m.risco }; return; } }
    const bola = grupoAberto !== 'riscar' && e.button === 0 && pegarAlca(e), puxao = bola && comecarPuxao(bola, e); if (puxao) { arrasto = { x: e.clientX, y: e.clientY, andou: 0, alca: puxao, antes: foto() }; tela.style.cursor = puxao.cursor; return; }
    const id = grupoAberto === 'riscar' ? null : pegarPeca(e); arrasto = { x: e.clientX, y: e.clientY, andou: 0, peca: id, antes: foto() };
  });
  const dist = () => { const [a, b] = [...ponteiros.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
  tela.addEventListener('pointermove', (e) => {
    if (!ativa) return; if (!ponteiros.has(e.pointerId)) { if (e.pointerType === 'mouse' && !ocupado) { const bola = grupoAberto !== 'riscar' && pegarAlca(e); tela.style.cursor = grupoAberto === 'riscar' ? 'crosshair' : bola ? setaDe(bola) : pegarPeca(e) ? 'pointer' : 'grab'; } return; }
    ponteiros.set(e.pointerId, [e.clientX, e.clientY]); if (!arrasto || ocupado || arrasto.nada) return; if (arrasto.risco) return continuarRisco(e); if (arrasto.pinca) { if (ponteiros.size >= 2) { orb.r = limitar(arrasto.r * arrasto.pinca / dist(), orb.meia ? .6 : 2.6, orb.base * 1.4); orb.mexeu = true; } return; }
    const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y; arrasto.x = e.clientX; arrasto.y = e.clientY; arrasto.andou += Math.abs(dx) + Math.abs(dy); if (arrasto.alca) { if (arrasto.andou >= 3) puxar(arrasto.alca, e); return; } if (arrasto.andou < 6) return;
    if (arrasto.peca) { if (sel !== arrasto.peca) escolher(arrasto.peca); tela.style.cursor = 'grabbing'; arrastar(e); } else { delete orb.alvo; delete orb.alvoE; orb.a -= dx * .35; orb.e = limitar(orb.e + dy * .25, -84, 86); tela.style.cursor = 'grabbing'; }
  });
  const soltar = (e) => {
    if (!ponteiros.delete(e.pointerId) || !ativa) return; const a = arrasto; if (a?.pinca) { if (!ponteiros.size) arrasto = null; return; } arrasto = null; tela.style.cursor = 'grab'; if (!a || a.nada) return; if (a.risco) return acabarRisco(a); if (a.alca) { if (a.antes !== foto()) { lembrar(a.antes); guardar(); mostrarBarra(); } return; }
    if (a.andou < 6) { if (e.type === 'pointerup') { escolher(a.peca); if (!a.peca && grupoAberto === 'paredes') { const q = naParede(mirar(e)); if (q && q.z > 0 && q.z < mob.ALT && q.x > 0 && q.x < ('fi'.includes(q.lado) ? mob.W : mob.D)) escolherParede(q.lado, false); } } } else if (a.peca && a.antes !== foto()) { lembrar(a.antes); guardar(); if (sel) { for (const id of mob.familia(sel)) mob.sombrear(mob.inst.get(id)); mostrarBarra(); } }
  };
  tela.addEventListener('pointerup', soltar); tela.addEventListener('pointercancel', soltar);
  tela.addEventListener('wheel', (e) => { if (!ativa) return; e.preventDefault(); delete orb.alvoR; orb.r = limitar(orb.r * (1 + Math.sign(e.deltaY) * .08), orb.meia ? .6 : 2.6, orb.base * 1.4); orb.mexeu = true; }, { passive: false });
  addEventListener('resize', () => requestAnimationFrame(encaixarLente));
  const passo = (x, y) => { const g = (orb.a + 45) / 90 | 0, v = [[x, y], [-y, x], [-x, -y], [y, -x]][((g % 4) + 4) % 4]; mexer((d) => { if (d.lado) { d.x += x * ({ f: 1, e: 1, d: -1, i: -1 })[d.lado]; d.z += y; } else { const m = d.em && mob.item(d.em), [a, b] = m ? mob.girar(...v, -m.g) : v; d.x += a; d.y += b; } }); };
  function tecla(e) { // devolve true quando a tecla foi usada
    if (e.ctrlKey || e.metaKey) { if (e.code === 'KeyZ') { if (e.shiftKey) refazer(); else desfazer(); return true; } if (e.code === 'KeyY') { refazer(); return true; } return false; }
    if (e.code === 'Escape') { if (!painelSalas.hidden) fecharSalas(); else if (sel) escolher(null); else fechar(); return true; }
    if (!sel || ocupado) return false; const m = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, .02], ArrowDown: [0, -.02] }[e.code]; const d = mob.item(sel);
    if (m && !PECAS[d.p].preso && PECAS[d.p].onde !== 'cadeira') { passo(...m); return true; } if (/^(Equal|NumpadAdd|Minus|NumpadSubtract)$/.test(e.code) && !PECAS[d.p].preso && PECAS[d.p].onde !== 'cadeira') { dimensionar(/Equal|Add/.test(e.code) ? 1 : -1); return true; } if (e.code === 'KeyR' && !d.lado) { ACOES[e.shiftKey ? 'dir' : 'esq'](); return true; } if (e.code === 'Delete' || e.code === 'Backspace') { tirar(); return true; } return false;
  }

  // ---------- abrir e fechar ----------
  function abrir() {
    if (ativa || !mob) return; ativa = true; aoAbrir(); historia = []; futuro = []; setas(); ultimaNota = Date.now(); mob.assentarPorta(); document.body.classList.add('personalizando'); naSala.hidden = true; topo.hidden = painel.hidden = false; partes = {}; sala.grupo.traverse((o) => { const k = /^casca_([fedi]|teto|piso)$/.exec(o.name)?.[1]; if (k) partes[k] = o; });
    fundoAntes = palco.scene.background; palco.scene.background = new THREE.Color('#cdb796'); orb = { a: 24, e: 44, r: 4, base: 4, mexeu: false, foco: null, meia: null, c: new THREE.Vector3(mob.W / 2, .62, -mob.D / 2) }; encaixarLente(); abrirGrupo(DE_COR[grupoAberto] ? 'mesas' : grupoAberto); escolher(null); registrar(mob.estado, fotografar); avisar(matchMedia('(pointer: coarse)').matches ? 'Toque numa peça e arraste. Arraste o fundo para girar a sala.' : 'Arraste uma peça para mover. Arraste o fundo para girar a sala.');
  }
  function fechar() {
    if (!ativa) return; if (arrasto?.risco) acabarRisco(arrasto); arrasto = null; escolher(null); porAlcas(); anotar(); ativa = false; ponteiros.clear(); fecharSalas(); document.body.classList.remove('personalizando'); topo.hidden = painel.hidden = true; naSala.hidden = false; olhandoCima = false; nomes(); cam.fov = lenteAntes; cam.clearViewOffset(); cam.updateProjectionMatrix(); palco.scene.background = fundoAntes;
    for (const p of Object.values(partes)) p.visible = true; for (const i of mob.inst.values()) i.raiz.visible = true; mob.porta.grupo.visible = true; mob.porta.costas.visible = false; tela.style.cursor = 'grab'; guardar(); aoFechar();
  }
  // ---------- botões de quem está andando na sala ----------
  let olhandoCima = false; const ligar = {};
  function nomes() { $('[data-a=cima]').textContent = olhandoCima ? 'Olhar para a frente' : 'Olhar para cima'; $('[data-a=porta]').textContent = mob?.estado.porta ? 'Fechar a porta' : 'Abrir a porta'; }
  return {
    /** O passeio preenche: olhar(paraCima) e porta(aberta). */
    ligar, olhando(cima) { if (cima !== olhandoCima) { olhandoCima = cima; nomes(); } },
    get ativa() { return ativa; }, abrir, fechar, tecla, quadro() { olhar(); porAlcas(); matMarca.opacity = calmo() ? .95 : .75 + .2 * Math.sin(performance.now() / 260); },
    /** Chamado a cada troca de sala. */
    entrar(s) { sala = s; mob = s.mobilia || null; naSala.hidden = !mob; olhandoCima = false; nomes(); },
    escolher, por, trocar, abrirGrupo, get orb() { return orb; }, get sel() { return sel; },
  };
}
