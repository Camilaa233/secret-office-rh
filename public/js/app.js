// The Secret Office — fluxo principal: abertura, entrada, integração, escritório e painéis.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { criarPalco, prefs } from './palco.js';
import { carregarTudo, recursos } from './v7/sala.js';
import { criarEscritorio } from './v7/escritorio.js';
import { criarCamarim, criarSalaSorteio } from './v7/cenarios.js';
import { criarBoneco, PADRAO, OPCOES, OFICIAIS, FRASES, avatarDe, oficialPorNome } from './v7/boneco.js';
import { som, montarControleSom } from './audio.js';
import { criarNeve } from './neve.js';
import { $, $$, esc, reais, api, avisar, painel, limparTelas, aoEnviar, confirmar, icone } from './nucleo.js';
import { abrirCamarim } from './camarim.js';
import { abrirAdmin } from './admin.js';
import { emDemo, ligarDemo, desligarDemo, pessoasDemo, definirAlvoDemo } from './demo.js';
import { painelFicticio } from './ficticio.js';
import { criarJogo } from './salas.js';

const ui = $('#ui'), rotulo = $('#rotulo');
const lembrar = { ler: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, gravar: (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } } };
const espera = (ms) => new Promise((r) => setTimeout(r, prefs.reduzido ? Math.min(ms, 60) : ms));
const FRASES_RH = ['Em reunião desde 9h.', 'Movido a café e planilhas.', 'Mais uma vaga para ontem.', 'Até o Papai Noel precisa passar pelo processo seletivo.'];

const ctx = { estado: null, palco: null, esc3d: null, camarim: null, sala: null, cena: 'escritorio', boneco: null, recarregar, mostrarCena, retrato, hub, vistaGeral, tween, salaAtual: null, amb: null, jogo: null, travar: () => { bloqueado = true; }, liberar: () => { bloqueado = false; } };
let destaque = null, bloqueado = true;

// ---------- 3D ----------
async function iniciar3d(aoAndar) {
  const palco = criarPalco($('#palco'));
  if (!palco) { document.body.classList.add('sem3d'); return; }
  palco.scene.background = new THREE.Color('#2a1a10');
  await carregarTudo(palco, aoAndar); ctx.palco = palco;
  ctx.esc3d = criarEscritorio(palco); ctx.camarim = criarCamarim(palco); ctx.sala = criarSalaSorteio(palco);
  palco.scene.add(ctx.esc3d.grupo, ctx.camarim.grupo, ctx.sala.grupo);
  ctx.jogo = criarJogo(ctx, { acionar, voltar, vistaGeral });
  mostrarCena('escritorio'); palco.posicionar(...vistaGeral('intro'));
  addEventListener('resize', () => { if (ctx.cena === 'sala' && !$('#telas').children.length) palco.posicionar(...ctx.amb.vista()); if (ctx.cena === 'escritorio' && !$('#telas').children.length) palco.posicionar(...vistaGeral(ctx.naEntrada ? 'entrada' : 'geral')); });
  if (new URLSearchParams(location.search).has('depurar')) Object.assign(window, { __palco: palco, __THREE: THREE, __vista: () => vistaGeral(), __ctx: ctx }); // só para testes visuais
  palco.aoQuadro((t, dt) => {
    const red = prefs.reduzido;
    if (ctx.cena === 'escritorio') {
      ctx.esc3d.atualizar(t, dt, red);
      ctx.esc3d.destacar(destaque, dt);
    } else if (ctx.cena === 'sala') { ctx.amb.atualizar(t, dt, red); ctx.amb.destacar(destaque, dt); } else if (ctx.cena === 'camarim') ctx.boneco?.atualizar(t, dt, { reduzido: red });
    else { ctx.sala.atualizar(t, dt); ctx.boneco?.atualizar(t, dt, { reduzido: red }); }
    for (const f of tweens) f(dt);
  });
  const raio = new THREE.Raycaster(), ponteiro = new THREE.Vector2(), tela = palco.renderer.domElement;
  const achar = (e) => {
    const cena3d = ctx.cena === 'escritorio' ? ctx.esc3d : ctx.cena === 'sala' ? ctx.amb : null; if (bloqueado || !cena3d || $('#telas').children.length) return null;
    ponteiro.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); raio.setFromCamera(ponteiro, palco.camera);
    const h = raio.intersectObjects(cena3d.pontos.filter((p) => !p.userData.ponto.fora), true)[0]; if (!h) return null;
    let o = h.object; while (o && !o.userData.ponto) o = o.parent; return o;
  };
  let arrasto = null; // nas salas, arrastar olha em volta
  tela.addEventListener('pointerdown', (e) => { arrasto = ctx.cena === 'sala' && !bloqueado && !$('#telas').children.length ? { x: e.clientX, y: e.clientY, andou: 0 } : null; });
  addEventListener('pointerup', () => { if (arrasto) { const a = arrasto.andou; arrasto = null; girou = a > 7; tela.style.cursor = ''; } });
  let girou = false;
  tela.addEventListener('pointermove', (e) => {
    if (arrasto && (e.buttons || e.pointerType === 'touch')) { const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y; arrasto.x = e.clientX; arrasto.y = e.clientY; arrasto.andou += Math.abs(dx) + Math.abs(dy); if (arrasto.andou > 7) { ctx.amb.girar(dx, dy); rotulo.hidden = true; destaque = null; tela.style.cursor = 'grabbing'; return; } }
    if (e.pointerType === 'touch') return;
    destaque = achar(e); tela.style.cursor = destaque ? 'pointer' : '';
    if (destaque) { const p = destaque.userData.ponto; rotulo.innerHTML = `<b>${esc(p.rotulo)}</b><span>${esc(p.dica)}</span>`; rotulo.style.left = e.clientX + 'px'; rotulo.style.top = e.clientY + 'px'; rotulo.hidden = false; } else rotulo.hidden = true;
  });
  tela.addEventListener('pointerleave', () => { destaque = null; rotulo.hidden = true; });
  tela.addEventListener('click', (e) => { if (girou) { girou = false; return; } const o = achar(e); if (o) { rotulo.hidden = true; destaque = null; acionar(o.userData.ponto, o); } });
}
const tweens = new Set();
/** Anima um valor de 0 a 1 durante "dur" segundos. */
function tween(dur, fn) {
  return new Promise((ok) => { if (prefs.reduzido) { fn(1); return ok(); } let t = 0; const f = (dt) => { t += dt / dur; fn(Math.min(1, t)); if (t >= 1) { tweens.delete(f); ok(); } }; tweens.add(f); });
}
function vistaGeral(qual = 'geral') {
  return ctx.esc3d.vista(qual);
}
// Neve de cada ambiente: densidade, cor da luz e quanto ela some sobre o interior (máscara).
const AMBIENTE_NEVE = {
  abertura: { densidade: 1, mascara: 0.35, tom: '#fff3e6', brilho: 1 },
  escritorio: { densidade: 0.8, mascara: 0.62, tom: '#fff1df', brilho: 1 },
  noite: { densidade: 0.8, mascara: 0.62, tom: '#d4e0ff', brilho: 0.8 },
  camarim: { densidade: 0.22, mascara: 0.9, tom: '#fff0dc', brilho: 0.9 },
  sorteio: { densidade: 0.14, mascara: 0.75, tom: '#ffd9a0', brilho: 0.7 },
  sala: { densidade: 0.3, mascara: 0.85, tom: '#fff0dc', brilho: 0.9 },
  sem3d: { densidade: 0.9, mascara: 0, tom: '#ffffff', brilho: 1 },
};
function neveDaCena(nome) {
  if (!ctx.neve) return;
  if (!ctx.palco) return ctx.neve.ambiente(AMBIENTE_NEVE.sem3d);
  ctx.neve.ambiente(nome === 'escritorio' && ctx.noite ? AMBIENTE_NEVE.noite : AMBIENTE_NEVE[nome] || AMBIENTE_NEVE.escritorio);
}
function mostrarCena(nome) {
  document.body.dataset.cena = nome; neveDaCena(nome);
  if (nome !== 'sorteio') som.abaixarMusica(false);
  if (!ctx.palco) return;
  ctx.cena = nome; ctx.esc3d.grupo.visible = nome === 'escritorio'; ctx.camarim.grupo.visible = nome === 'camarim'; ctx.sala.grupo.visible = nome === 'sorteio'; if (ctx.amb) ctx.amb.grupo.visible = nome === 'sala';
  const { scene, renderer, sala } = ctx.palco, escritorio = nome === 'escritorio' || nome === 'sala';
  scene.background.set(nome === 'sorteio' ? '#0f1512' : '#2a1a10'); scene.environment = nome === 'sala' ? ctx.amb.ambiente : escritorio ? recursos.ambiente : sala; scene.environmentIntensity = escritorio ? 0.75 : nome === 'camarim' ? 0.3 : 0.16;
  renderer.toneMapping = nome === 'sorteio' ? THREE.NeutralToneMapping : THREE.LinearToneMapping;
  document.body.classList.toggle('escuro', nome === 'sorteio');
}

// Retratos 3D pequenos (miniaturas do catálogo, carta do perfil, cofre): um segundo renderizador fora da tela.
let mini = null; const retratos = new Map();
const QUADROS = { corpo: [0.9, 6.0, 20], rosto: [1.36, 2.3, 20], cima: [0.92, 3.1, 20], baixo: [0.42, 3.3, 20], pes: [0.09, 1.7, 20], cabeca: [1.47, 2.6, 20] };
function retrato(avatar, tipo = 'corpo', w = 320, h = 400) {
  const chave = tipo + w + JSON.stringify(avatar || {}); if (retratos.has(chave)) return retratos.get(chave);
  try {
    if (!mini) {
      const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NeutralToneMapping;
      const s = new THREE.Scene(); s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.55;
      const d = new THREE.DirectionalLight('#fff1dc', 2.4); d.position.set(1.6, 3, 2.6); s.add(d);
      mini = { r, s, c: new THREE.PerspectiveCamera(20, 1, 0.1, 20) };
    }
    const [y, dist, fov] = QUADROS[tipo] || QUADROS.corpo, b = criarBoneco(avatar || {}, { sombra: false });
    b.atualizar(0, 0, { reduzido: true }); b.grupo.rotation.y = tipo === 'corpo' ? 0.25 : 0.3; mini.s.add(b.grupo);
    mini.r.setSize(w, h, false); mini.c.fov = fov; mini.c.aspect = w / h; mini.c.updateProjectionMatrix(); mini.c.position.set(0, y + 0.1, dist); mini.c.lookAt(0, y, 0);
    mini.r.render(mini.s, mini.c); const url = mini.r.domElement.toDataURL('image/png');
    mini.s.remove(b.grupo); b.descartar(); retratos.set(chave, url); if (retratos.size > 160) retratos.delete(retratos.keys().next().value);
    return url;
  } catch { return ''; }
}

// ---------- estado ----------
// Elenco do escritório: os sete personagens oficiais do RH sempre presentes; quem já entrou aparece com o próprio visual.
function montarElenco(e) {
  const lista = [], usados = new Set();
  for (const p of [{ ...e.eu, eu: true }, ...e.colegas]) {
    const o = oficialPorNome(p.nome); if (o) usados.add(o.chave);
    const av = avatarDe(p);
    lista.push({ id: p.id, nome: p.nome, eu: !!p.eu, real: true, chave: o?.chave, cargo: o?.cargo || '', especial: o?.especial, avatar: av, fraseTexto: av.frase && av.frase !== 'nenhuma' ? FRASES[av.frase] : '' });
  }
  for (const o of OFICIAIS) if (!usados.has(o.chave)) lista.push({ id: 'oficial-' + o.chave, nome: o.nome, real: false, chave: o.chave, cargo: o.cargo, especial: o.especial, avatar: { ...PADRAO, ...o.avatar } });
  return lista;
}
async function recarregar() {
  ctx.estado = await api('GET', '/api/estado');
  const e = ctx.estado;
  if (e.eu) som.usuario(e.eu.id);
  if (e.eu && ctx.esc3d) { const elenco = montarElenco(e), assinatura = JSON.stringify(elenco.map((p) => [p.id, p.avatar])); if (assinatura !== ctx.assinaturaElenco) { ctx.assinaturaElenco = assinatura; ctx.esc3d.definirPessoas(elenco); } }
  return e;
}

// ---------- abertura cinematográfica ----------
async function abertura() {
  bloqueado = true; ui.replaceChildren(); limparTelas(); if (ctx.palco) ctx.neve?.ambiente(AMBIENTE_NEVE.abertura);
  const el = document.createElement('div'); el.className = 'abertura';
  el.innerHTML = `<button class="pilula pular">Pular abertura</button><div class="meio"></div>`; $('#telas').append(el);
  let pulou = false; const fim = () => { if (pulou) return; pulou = true; lembrar.gravar('so_intro', '1'); el.remove(); document.body.classList.remove('escuro'); ctx.palco?.posicionar(...vistaGeral()); ctx.esc3d?.acenderLuzes(1); seguir(); };
  $('.pular', el).onclick = fim;
  const meio = $('.meio', el);
  if (ctx.palco) { ctx.esc3d.acenderLuzes(0); ctx.palco.posicionar(...vistaGeral('intro')); const voo = ctx.palco.voar(...vistaGeral(), 5.5); await espera(2200); if (pulou) return; tween(2.5, (k) => ctx.esc3d.acenderLuzes(k)); som.efeito('sino'); await voo; }
  if (pulou) return;
  meio.innerHTML = `<button class="envelope" aria-label="Abrir o convite"><div class="corpo"></div><div class="aba"></div><div class="selo">SO</div></button><p class="convite-texto pequeno" style="margin-top:14px;color:#f5ebdd">Toque na carta para abrir</p>`;
  som.efeito('papel');
  const abrir = async () => {
    $('.envelope', meio).classList.add('aberto'); som.efeito('magia'); await espera(900); if (pulou) return; document.body.classList.add('escuro');
    const titulo = 'The Secret Office';
    meio.innerHTML = `<div class="convite-texto"><p class="pequeno" style="letter-spacing:.3em;text-transform:uppercase;color:#d8bd8b">RH Christmas Experience 2026</p>
      <h1>${[...titulo].map((l, i) => `<span class="letra" style="animation-delay:${i * 0.06}s">${l === ' ' ? '&nbsp;' : l}</span>`).join('')}</h1>
      <p class="lema">“Todo presente guarda um segredo.”</p><p>Um Natal diferente. Pessoas especiais. Segredos que só o nosso RH conhece.</p>
      <button class="btn" style="margin-top:10px">Abre a porta, RH!</button></div>`;
    $('.btn', meio).onclick = fim;
  };
  $('.envelope', meio).onclick = abrir;
}

// ---------- entrada ----------
function telaEntrada() {
  bloqueado = true; ui.replaceChildren();
  const { el } = painel(`<p class="sub">The Secret Office · RH 2026</p><h1>Bem-vindo de volta</h1><p>Entre com o usuário que veio no seu convite e a senha que você criou.</p>
    <form><label for="u">Usuário</label><input id="u" name="usuario" type="text" autocomplete="username" autocapitalize="none" required>
    <label for="s">Senha</label><input id="s" name="senha" type="password" autocomplete="current-password" required>
    <p class="erro" role="alert"></p><div class="linha fim"><button class="btn" type="submit">Abre a porta, RH!</button></div></form>
    <p class="pequeno" style="margin-top:1em">Primeiro acesso? Use o link de convite enviado pela organização. Esqueceu a senha? Peça um novo convite.</p>
    ${ctx.estado.precisaConfigurar ? '<p><button class="link" id="cfg">Sou da organização: fazer a primeira configuração</button></p>' : ''}
    <div class="teste-entrada"><b>Só quer conhecer?</b><span>Entre no modo teste, sem login. Os dados são de exemplo e nada fica salvo.</span><button class="btn claro" type="button" id="teste">Entrar sem login (teste)</button><button class="btn" type="button" id="ficticio">Fazer um sorteio fictício</button></div>
    <p><button class="link" id="rever">Rever a abertura</button></p>`, { classe: 'estreita', semFechar: true, veu: false });
  $('#teste', el).onclick = async () => { ligarDemo(); avisar('Modo teste: os dados são de exemplo e nada é salvo.'); await entrar(); };
  $('#ficticio', el).onclick = async () => { ligarDemo(); await entrar(); sorteioFicticio(); };
  aoEnviar($('form', el), async (d) => { await api('POST', '/api/entrar', d); await entrar(); });
  $('#cfg', el)?.addEventListener('click', telaConfigurar); $('#rever', el).onclick = abertura;
}
function telaConfigurar() {
  const { el } = painel(`<p class="sub">Primeira configuração</p><h1>Conta da organização</h1><p>Isto acontece uma única vez. Use o código de configuração que você recebeu junto com o site.</p>
    <form><label>Código de configuração</label><input name="codigo" type="password" autocomplete="off" required>
    <label>Seu nome</label><input name="nome" type="text" maxlength="80" required><label>Crie uma senha (mínimo 8 caracteres)</label><input name="senha" type="password" minlength="8" autocomplete="new-password" required>
    <label class="marcar"><input type="checkbox" name="participa" checked> Também vou participar do amigo secreto</label>
    <p class="erro" role="alert"></p><div class="linha fim"><button class="btn claro" type="button" id="voltar">Voltar</button><button class="btn" type="submit">Criar conta</button></div></form>`, { classe: 'estreita', semFechar: true, veu: false });
  $('#voltar', el).onclick = telaEntrada;
  aoEnviar($('form', el), async (d) => { const r = await api('POST', '/api/configurar', { ...d, participa: d.participa === 'on' }); avisar(`Conta criada. Seu usuário é “${r.usuario}”.`); await entrar(); });
}
async function telaConvite(token) {
  bloqueado = true; ui.replaceChildren(); history.replaceState(null, '', location.pathname);
  let info; try { info = await api('POST', '/api/convite', { convite: token }); } catch (e) { avisar(e.message, true); return telaEntrada(); }
  const { el } = painel(`<p class="sub">Um convite especial</p><h1>Olá, ${esc(info.nome.split(' ')[0])}!</h1><p>Você foi convidado(a) para o amigo secreto do RH. Crie sua senha para entrar no escritório.</p>
    <p>Seu usuário é <b>${esc(info.usuario)}</b>. Guarde-o: você vai precisar dele para voltar.</p>
    <form><input type="text" name="usuario" value="${esc(info.usuario)}" autocomplete="username" hidden><label>Crie uma senha (mínimo 8 caracteres)</label><input name="senha" type="password" minlength="8" autocomplete="new-password" required>
    <label>Repita a senha</label><input name="senha2" type="password" minlength="8" autocomplete="new-password" required>
    <p class="erro" role="alert"></p><div class="linha fim"><button class="btn" type="submit">Topo! Aceitar o convite</button></div></form>`, { classe: 'estreita', semFechar: true, veu: false });
  aoEnviar($('form', el), async (d) => { if (d.senha !== d.senha2) throw new Error('As senhas não são iguais.'); await api('POST', '/api/convite', { convite: token, senha: d.senha }); await entrar(); });
}
async function seguir() { if (ctx.estado.eu) return entrar(); telaEntrada(); }
async function entrar() { await recarregar(); limparTelas(); if (!ctx.estado.eu) return telaEntrada(); if (!ctx.estado.eu.integrado) return integracao(0); hub(); }

// ---------- integração (primeiro acesso) ----------
const PASSOS = ['Convite', 'Personagem', 'Curiosidades', 'Presentes', 'Escritório'];
const trilha = (n) => `<ol class="trilha" aria-label="Progresso">${PASSOS.map((p, i) => `<li class="${i < n ? 'feito' : i === n ? 'atual' : ''}"><span class="pacote"></span>${p}</li>`).join('')}</ol>`;
async function integracao(passo) {
  bloqueado = true; ui.replaceChildren(); const eu = ctx.estado.eu;
  if (passo === 0) {
    const { el } = painel(`${trilha(0)}<p class="sub">Seu convite chegou</p><h1>${esc(eu.nome.split(' ')[0])}, o escritório está esperando por você</h1>
      <p>Em poucos passos você cria seu personagem, conta três curiosidades e deixa dicas de presente para quem tirar o seu nome.</p><p class="pequeno">Leva uns 5 minutos. Dá para mudar tudo depois.</p>
      <div class="linha fim">${eu.admin ? '<button class="btn claro" id="org">Organização: convites e sorteio</button>' : ''}<button class="btn" id="ir">Bora virar bonequinho!</button></div>`, { semFechar: true, veu: false });
    $('#ir', el).onclick = () => integracao(1);
    if (eu.admin) $('#org', el).onclick = () => abrirAdmin(ctx, entrar);
  } else if (passo === 1) {
    if (!ctx.palco) return integracao(2);
    abrirCamarim(ctx, { cabecalho: trilha(1), aoSalvar: () => integracao(2) });
  } else if (passo === 2) painelCuriosidades({ cabecalho: trilha(2), semFechar: true, aoSalvar: () => integracao(3) });
  else if (passo === 3) painelPresentes({ cabecalho: trilha(3), semFechar: true, aoContinuar: () => integracao(4) });
  else { await api('POST', '/api/eu/integrado'); await recarregar(); hub(); avisar('Tudo pronto. Bem-vindo(a) ao escritório!'); som.efeito('magia'); ctx.esc3d?.festejar(); }
}

// ---------- escritório (tela principal) ----------
function hub() {
  ctx.salaAtual = null; ctx.amb?.sair(); limparTelas(); mostrarCena('escritorio'); bloqueado = false; const e = ctx.estado, eu = e.eu;
  ctx.naEntrada = false; ctx.palco?.voar(...vistaGeral(), 1.2);
  const itens = [...(emDemo() ? [['ficticio', 'estrela', 'Sorteio fictício', true]] : []), ...(ctx.palco ? [['mapa', 'porta', 'Explorar salas']] : []), ['guarda-roupa', 'cabide', 'Personagem'], ['arvore', 'arvore', 'Presentes'], ['estante', 'livro', 'Curiosidades'], ['presentes', 'presente', 'Meu segredo', e.segredo.disponivel && !e.segredo.visto], ['correio', 'carta', 'Correio'], ['relogio', 'relogio', 'Contagem'], ['computador', 'pessoa', 'Perfil'], ['camera', 'camera', 'Foto'], ['modos', 'estrela', 'Modos'], ['porta', 'porta', 'Sair']];
  if (!ctx.palco) {
    const { el } = painel(`<p class="sub">The Secret Office · RH 2026</p><h1>Olá, ${esc(eu.nome.split(' ')[0])}</h1><p class="pequeno">Seu aparelho não conseguiu abrir o escritório em 3D, então aqui está o menu direto. Tudo funciona do mesmo jeito.</p>
      <div class="menu-simples">${itens.filter(([id]) => id !== 'guarda-roupa' && id !== 'camera').map(([id, ic, n]) => `<button data-id="${id}">${icone[ic]}${n}</button>`).join('')}${eu.admin ? `<button data-id="admin">${icone.escudo}Organização</button>` : ''}</div>`, { semFechar: true, veu: false });
    el.addEventListener('click', (ev) => { const b = ev.target.closest('[data-id]'); if (b) acionar({ id: b.dataset.id }); });
    return;
  }
  ui.innerHTML = `<div class="topo"><div class="marca"><img src="/marca/icone.png" alt=""><div><b>The Secret Office</b><span>Amigo Secreto RH · Dona Deôla</span></div></div>
    <div class="pilulas">${emDemo() ? '<button class="pilula teste" data-id="porta" title="Sair do modo teste">Modo teste · sair</button>' : ''}<span class="pilula" style="cursor:default">Olá, ${esc(eu.nome.split(' ')[0])}</span>${eu.admin ? `<button class="pilula" data-id="admin">Organização</button>` : ''}<button class="pilula" data-id="passaporte">Passaporte <b class="selos-n">${ctx.jogo.selos()}/${ctx.jogo.total}</b></button><button class="pilula" data-id="vista">${ctx.naEntrada ? 'Visão geral' : 'Vista da entrada'}</button><button class="pilula" data-id="ajustes" aria-label="Som e ajustes">Som e ajustes</button></div></div>
    <nav class="doca" aria-label="Menu do escritório">${itens.map(([id, ic, n, novo]) => `<button data-id="${id}" class="${novo ? 'novo' : ''}">${icone[ic]}${n}</button>`).join('')}</nav>`;
  ui.onclick = (ev) => { const b = ev.target.closest('[data-id]'); if (!b) return; som.efeito('clique'); const o = ctx.esc3d.pontos.find((p) => p.userData.ponto.id === b.dataset.id); acionar({ id: b.dataset.id }, o); };
  if (!lembrar.ler('so_dica')) { avisar('Passe o mouse pelos objetos do escritório: muitos deles respondem.'); lembrar.gravar('so_dica', '1'); }
}
function voltar() { if (!ctx.estado?.eu) return; if (ctx.salaAtual) ctx.jogo.entrarSala(ctx.salaAtual, { rapido: true }); else hub(); }
/** Volta para o cenário de onde a pessoa saiu: a sala aberta ou o RH. */
function cenarioBase() { if (ctx.salaAtual) { mostrarCena('sala'); ctx.palco?.posicionar(...ctx.amb.vista()); } else { mostrarCena('escritorio'); ctx.palco?.posicionar(...vistaGeral()); } }
async function aproximar(obj) { if (ctx.cena === 'sala') { const v = obj && ctx.amb.foco(obj); if (v) { bloqueado = true; await ctx.palco.voar(...v, 0.9); } return; } if (obj && ctx.palco && ctx.cena === 'escritorio') { bloqueado = true; await ctx.palco.voar(...ctx.esc3d.foco(obj), 0.9); } }
const eu3d = () => ctx.esc3d?.pessoas.find((p) => p.eu)?.b;

async function acionar(ponto, obj) {
  const id = ponto.id, e3 = ctx.esc3d;
  if (ctx.jogo && await ctx.jogo.tratar(ponto, obj)) return;
  // surpresas do escritório
  if (id === 'janela') { const n = e3.alternarNoite(); ctx.noite = n; neveDaCena('escritorio'); return avisar(n ? 'Boa noite, escritório.' : 'Bom dia, escritório!'); }
  if (id === 'luminaria') { e3.alternarLuminaria(); return som.efeito('clique'); }
  if (id === 'caneca') { eu3d()?.tocar('cafe'); return avisar(FRASES_RH[Math.floor(Math.random() * FRASES_RH.length)]); }
  if (id === 'croissant') { eu3d()?.tocar('cafe'); return avisar('Croissant fresquinho da Dona Deôla. Hmm!'); }
  if (id === 'radio') { const on = som.alternarMusica(); return avisar(on ? 'Música natalina ligada.' : 'Música desligada.'); }
  if (id === 'sino') { som.efeito('sino'); e3.todosOlham(); return; }
  if (id === 'trem') { som.efeito('apito'); e3.apitar(); return avisar('Piuí! O trenzinho do RH passou entregando os presentes.'); }
  if (id === 'pessoa') return ponto.pessoa.eu ? painelEu() : painelColega(ponto.pessoa);
  if (id === 'vista') { ctx.naEntrada = !ctx.naEntrada; ctx.palco.voar(...vistaGeral(ctx.naEntrada ? 'entrada' : 'geral'), 2.2); const b = $('[data-id=vista]', ui); if (b) b.textContent = ctx.naEntrada ? 'Visão geral' : 'Vista da entrada'; return; }
  if (id === 'ficticio') return sorteioFicticio();
  if (id === 'modos') return painelModos();
  if (id === 'ajustes') return painelAjustes();
  if (id === 'admin') { ui.replaceChildren(); bloqueado = true; return abrirAdmin(ctx, voltar); }
  if (id === 'porta') { if (emDemo()) { if (await confirmar('Sair do modo teste?', 'Os dados de exemplo serão apagados. Para entrar de verdade, use seu usuário e senha.', 'Sair do teste')) { desligarDemo(); ctx.assinaturaElenco = null; await recarregar(); telaEntrada(); } return; }
    if (await confirmar('Sair do escritório?', 'Você poderá voltar quando quiser com seu usuário e senha.', 'Sair')) { await api('POST', '/api/sair'); await recarregar(); telaEntrada(); } return; }
  await aproximar(obj);
  if (id === 'guarda-roupa') { if (!ctx.palco) return avisar('O camarim precisa do modo 3D, que não abriu neste aparelho.', true); ui.replaceChildren(); return abrirCamarim(ctx, { aoSalvar: voltar, aoSair: voltar }); }
  if (id === 'quemsera') return painelQuemSera();
  if (id === 'arvore') { e3?.festejar(); return painelPresentes({ aoFechar: voltar }); }
  if (id === 'estante') return painelCuriosidades({ aoFechar: voltar });
  if (id === 'computador') return painelPerfil();
  if (id === 'relogio') return painelRelogio();
  if (id === 'correio') return painelCorreio();
  if (id === 'camera') return painelFoto();
  if (id === 'presentes') return abrirSegredo();
}

// ---------- curiosidades ----------
function painelCuriosidades({ cabecalho = '', semFechar = false, aoSalvar, aoFechar } = {}) {
  const eu = ctx.estado.eu, c = eu.curiosidades || ['', '', ''], travado = ctx.estado.evento.prazo_encerrado;
  const ideias = ['Um hobby', 'Uma mania engraçada', 'Um talento escondido', 'Algo que poucas pessoas sabem', 'Uma comida favorita', 'Uma paixão', 'Uma frase que costumo repetir'];
  const { el, fechar } = painel(`${cabecalho}<p class="sub">Estante de arquivos</p><h1>Três curiosidades sobre você</h1>
    <p>Elas ajudam quem tirou o seu nome a acertar no presente. Escreva do seu jeito.</p>
    <form><div class="envelopes">${[0, 1, 2].map((i) => `<div class="env"><div class="num">${i + 1}</div><textarea name="c${i}" maxlength="160" required minlength="3" aria-label="Curiosidade ${i + 1}" placeholder="${['Tenho uma coleção de canecas.', 'Não consigo começar o dia sem café.', 'Meu filme favorito é uma comédia romântica.'][i]}" ${travado ? 'disabled' : ''}>${esc(c[i])}</textarea></div>`).join('')}</div>
    <p class="pequeno">Sem ideias? Que tal:</p><div class="ideias">${ideias.map((t) => `<button type="button">${t}</button>`).join('')}</div>
    <label class="marcar"><input type="checkbox" name="jogo" ${eu.curiosidades_jogo ? 'checked' : ''} ${travado ? 'disabled' : ''}> Minhas curiosidades podem aparecer no jogo “Quem será?” (se desmarcar, só seu amigo secreto verá)</label>
    <p class="erro" role="alert"></p><div class="linha fim">${semFechar ? '' : '<button class="btn claro" type="button" id="jogar">Quem será, hein?</button>'}${travado ? '<span class="etiqueta verm">Prazo encerrado</span>' : `<button class="btn" type="submit">${semFechar ? 'Guardar e seguir' : 'Três coisas sobre mim: guardar'}</button>`}</div></form>`, { classe: 'larga', semFechar, aoFechar });
  $$('.ideias button', el).forEach((b) => (b.onclick = () => { const t = $$('textarea', el).find((x) => !x.value.trim()) || $('textarea', el); t.placeholder = b.textContent + '…'; t.focus(); }));
  $('#jogar', el)?.addEventListener('click', () => { painelQuemSera(); });
  aoEnviar($('form', el), async (d) => { await api('PUT', '/api/eu/curiosidades', { curiosidades: [d.c0, d.c1, d.c2], jogo: d.jogo === 'on' }); await recarregar(); som.efeito('troca'); if (aoSalvar) aoSalvar(); else { avisar('Mais uma curiosidade para o arquivo confidencial.', false, 'selo'); fechar(); } });
}
async function painelQuemSera() {
  let r; try { r = await api('GET', '/api/quem-sera'); } catch (e) { return avisar(e.message, true); }
  if (r.vazio) { avisar('Ainda não há curiosidades liberadas para o jogo.'); return painelCuriosidades({ aoFechar: voltar }); }
  const { el } = painel(`<p class="sub">Um jogo de adivinhação</p><h1>Quem será?</h1><p>Três curiosidades de alguém do escritório. Este jogo não tem relação com o sorteio.</p>
    <div class="envelopes">${r.curiosidades.map((c, i) => `<div class="env virar" style="animation-delay:${i * 0.2}s"><div class="num">${i + 1}</div><p>${esc(c)}</p></div>`).join('')}</div>
    <p class="pequeno">Quem é? Os personagens estão escondidos: escolha uma silhueta.</p><div class="silhuetas" id="op">${r.opcoes.map((o) => `<button data-id="${esc(o.id)}"><img alt="" src="${retrato(avatarDe(o), 'corpo', 160, 200)}"><span>${esc(o.nome.split(' ')[0])}</span></button>`).join('')}</div><div id="res" style="margin-top:1em"></div>`, { classe: 'larga', aoFechar: voltar });
  $('#op', el).onclick = async (ev) => {
    const b = ev.target.closest('[data-id]'); if (!b) return; $$('#op button', el).forEach((x) => (x.disabled = true));
    try { const p = await api('POST', '/api/quem-sera', { rodada: r.rodada, palpite: b.dataset.id }); som.efeito(p.acertou ? 'magia' : 'clique'); if (p.acertou && ctx.salaAtual === 'treinamento') ctx.jogo.marcar('treinamento');
      const certo = r.opcoes.find((o) => o.nome === p.pessoa.nome); $$('#op button', el).forEach((x) => { x.classList.toggle('revelado', x.dataset.id === certo?.id); x.classList.toggle('errou', x === b && x.dataset.id !== certo?.id); });
      $('#res', el).innerHTML = `<div class="carta-perfil"><div class="retrato"><img alt="" src="${retrato(avatarDe(p.pessoa))}"></div><div><p class="sub">${p.acertou ? 'Você acertou!' : 'Quase!'}</p><div class="faixa-nome">${esc(p.pessoa.nome)}</div><button class="btn verde" id="outra">Outra rodada</button></div></div>`;
      $('#outra', el).onclick = painelQuemSera;
    } catch (e) { avisar(e.message, true); }
  };
}

// ---------- sugestões de presentes ----------
function painelPresentes({ cabecalho = '', semFechar = false, aoContinuar, aoFechar } = {}) {
  const e = ctx.estado, ev = e.evento, travado = ev.prazo_encerrado;
  const form = (p = {}) => `<form class="cartao" style="grid-column:1/-1" data-id="${esc(p.id || '')}"><h3>${p.id ? 'Editar sugestão' : 'Nova sugestão'}</h3><div class="grade2">
    <div><label>Nome do presente</label><input name="nome" type="text" maxlength="80" required value="${esc(p.nome || '')}"></div>
    <div><label>Categoria</label><select name="categoria">${e.categorias.map((c) => `<option ${c === p.categoria ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
    <div><label>Valor aproximado (R$ ${ev.valor_min} a ${ev.valor_max})</label><input name="valor" type="number" min="${ev.valor_min}" max="${ev.valor_max}" step="1" required value="${esc(p.valor || '')}"></div>
    <div><label>Ordem de preferência</label><input name="ordem" type="number" min="1" max="99" value="${esc(p.ordem || e.presentes.length + 1)}"></div>
    <div><label>Cor preferida</label><input name="cor" type="text" maxlength="40" value="${esc(p.cor || '')}"></div>
    <div><label>Tamanho ou numeração</label><input name="tamanho" type="text" maxlength="40" value="${esc(p.tamanho || '')}"></div></div>
    <label>Descrição</label><textarea name="descricao" maxlength="300">${esc(p.descricao || '')}</textarea>
    <label>Link do produto (opcional, começando com https://)</label><input name="link" type="url" maxlength="500" value="${esc(p.link || '')}">
    <label class="marcar"><input type="checkbox" name="adoraria" ${p.adoraria ? 'checked' : ''}> Eu adoraria ganhar isso!</label>
    <p class="erro" role="alert"></p><div class="linha fim"><button class="btn claro mini" type="button" data-a="cancelar">Cancelar</button><button class="btn mini" type="submit">Embrulha pra mim!</button></div></form>`;
  const { el, fechar } = painel(`${cabecalho}<p class="sub">Debaixo da árvore</p><h1>Minhas sugestões de presentes</h1>
    <div class="regra"><span style="font-size:1.6rem">🎁</span><div>Cada presente deve custar <b>entre ${reais(ev.valor_min)} e ${reais(ev.valor_max)}</b></div></div>
    <div class="cartoes" id="lista"></div>
    <form id="prefs"><h2>Preferências</h2><label>O que prefiro não receber?</label><textarea name="nao_quero" maxlength="400" ${travado ? 'disabled' : ''}>${esc(e.eu.nao_quero)}</textarea>
    <div class="grade2"><div><label>Cores favoritas (opcional)</label><input name="cores" type="text" maxlength="120" value="${esc(e.eu.cores)}" ${travado ? 'disabled' : ''}></div><div><label>Tamanhos (roupa, calçado), se quiser</label><input name="tamanhos" type="text" maxlength="120" value="${esc(e.eu.tamanhos)}" ${travado ? 'disabled' : ''}></div></div>
    <p class="erro" role="alert"></p><div class="linha fim">${travado ? '<span class="etiqueta verm">Prazo encerrado</span>' : `<button class="btn" type="submit">${aoContinuar ? 'Anota aí, Noel! E seguir' : 'Anota aí, Noel!'}</button>`}</div></form>
    <p class="pequeno">Aqui não há compra nem pagamento: são só dicas para o seu amigo secreto.</p>`, { classe: 'larga', semFechar, aoFechar });
  const lista = $('#lista', el);
  const desenhar = (editando) => {
    const ps = ctx.estado.presentes;
    lista.innerHTML = ps.map((p) => editando === p.id ? form(p) : `<article class="cartao ${p.adoraria ? 'adoraria' : ''}"><span class="etiqueta">${esc(p.categoria)}</span>${p.adoraria ? ' <span class="etiqueta ouro">Adoraria!</span>' : ''}
      <h3>${esc(p.nome)}</h3><div class="preco">${reais(p.valor)}</div><p class="pequeno">${esc(p.descricao)}${p.cor ? `<br>Cor: ${esc(p.cor)}` : ''}${p.tamanho ? `<br>Tamanho: ${esc(p.tamanho)}` : ''}</p>
      ${p.link ? `<p class="pequeno"><a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">Ver produto</a></p>` : ''}
      ${travado ? '' : `<div class="linha"><button class="link" data-a="editar" data-id="${esc(p.id)}">Editar</button><button class="link" data-a="remover" data-id="${esc(p.id)}">Remover</button></div>`}</article>`).join('')
      + (travado ? '' : editando === 'novo' ? form() : `<button class="cartao" data-a="novo" style="cursor:pointer;border-style:dashed;display:grid;place-items:center;min-height:120px;color:var(--pinheiro);font-weight:800">+ Adicionar sugestão</button>`);
    const f = $('form.cartao', lista);
    if (f) aoEnviar(f, async (d) => { const corpo = { ...d, adoraria: d.adoraria === 'on' }; if (f.dataset.id) await api('PUT', '/api/eu/presentes/' + f.dataset.id, corpo); else await api('POST', '/api/eu/presentes', corpo); await recarregar(); som.efeito('troca'); desenhar(); avisar(corpo.adoraria ? 'Embrulhado! Se ganhar isso, vai acertar em cheio.' : 'Embrulhado e guardado na prateleira do Noel.', false, 'presente'); });
  };
  lista.onclick = async (ev) => {
    const b = ev.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'novo') desenhar('novo'); if (a === 'cancelar') desenhar(); if (a === 'editar') desenhar(b.dataset.id);
    if (a === 'remover' && await confirmar('Remover sugestão?', 'Ela sai da sua lista de presentes.', 'Remover')) { try { await api('DELETE', '/api/eu/presentes/' + b.dataset.id); await recarregar(); desenhar(); } catch (e) { avisar(e.message, true); } }
  };
  desenhar();
  aoEnviar($('#prefs', el), async (d) => { await api('PUT', '/api/eu/preferencias', d); await recarregar(); if (aoContinuar) aoContinuar(); else { avisar('Papai Noel já anotou suas preferências.', false, 'selo'); fechar(); } });
}

// ---------- perfil, relógio, ajustes ----------
function fichaPessoa(p, presentes) {
  return `<div class="carta-perfil"><div class="retrato"><img alt="Personagem de ${esc(p.nome)}" src="${retrato(avatarDe(p))}"></div><div>
    <div class="faixa-nome segredo-nome">${esc(p.nome)}</div><h3>Três curiosidades</h3>
    ${p.curiosidades ? `<ul class="limpa">${p.curiosidades.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : '<p class="pequeno">Ainda não preenchidas.</p>'}
    <h3>Sugestões de presentes</h3>${presentes.length ? `<ul class="limpa">${presentes.map((x) => `<li><b>${esc(x.nome)}</b> · ${reais(x.valor)} ${x.adoraria ? '<span class="etiqueta ouro">Adoraria!</span>' : ''}<br><span class="pequeno">${esc([x.categoria, x.descricao, x.cor && 'cor ' + x.cor, x.tamanho && 'tam. ' + x.tamanho].filter(Boolean).join(' · '))}</span>${x.link ? ` <a class="pequeno" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">ver produto</a>` : ''}</li>`).join('')}</ul>` : '<p class="pequeno">Nenhuma sugestão cadastrada.</p>'}
    ${p.cores ? `<p><b>Cores favoritas:</b> ${esc(p.cores)}</p>` : ''}${p.tamanhos ? `<p><b>Tamanhos:</b> ${esc(p.tamanhos)}</p>` : ''}${p.nao_quero ? `<p><b>Prefere não receber:</b> ${esc(p.nao_quero)}</p>` : ''}</div></div>`;
}
function painelPerfil() {
  const e = ctx.estado; eu3d()?.tocar('acenar');
  const { el } = painel(`<p class="sub">Carta do participante</p>${fichaPessoa(e.eu, e.presentes)}
    <div class="linha fim"><button class="btn claro mini" data-id="estante">Três coisas sobre mim</button><button class="btn claro mini" data-id="arvore">Editar presentes</button><button class="btn mini" data-id="guarda-roupa">Hoje eu vim de look novo!</button></div>
    ${(ctx.recados || []).length ? `<h3>Recados e carinhos que você recebeu</h3><ul class="limpa">${ctx.recados.slice(0, 8).map((i) => `<li><b>${esc(i.de_nome.split(' ')[0])}</b> ${esc(NOME_TIPO[i.tipo] || '')}${i.tipo === 'recado' ? `: “${esc(i.texto)}”` : ''}</li>`).join('')}</ul>` : ''}
    <p class="pequeno">${e.evento.prazo_preenchimento ? `Você pode atualizar suas respostas até ${new Date(e.evento.prazo_preenchimento).toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' })}.` : ''}</p>`, { classe: 'larga', aoFechar: voltar });
  el.addEventListener('click', (ev) => { const b = ev.target.closest('[data-id]'); if (b) acionar({ id: b.dataset.id }); });
}
function painelRelogio() {
  const d = ctx.estado.evento.data_revelacao; let timer;
  const { el } = painel(`<p class="sub">Relógio natalino</p><h1>Contagem para a revelação</h1>${d ? `<div class="contagem" aria-live="off"></div><p style="text-align:center">${new Date(d).toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' })}</p>` : '<p>A organização ainda vai anunciar a data da confraternização.</p>'}
    <p class="pequeno" style="text-align:center">Presentes entre ${reais(ctx.estado.evento.valor_min)} e ${reais(ctx.estado.evento.valor_max)}.</p>`, { classe: 'estreita', aoFechar: () => { clearInterval(timer); voltar(); } });
  if (!d) return;
  const tic = () => { let s = Math.max(0, Math.floor((new Date(d) - Date.now()) / 1000)); const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    $('.contagem', el).innerHTML = s === 0 ? '<p class="sub" style="font-size:1.4rem">Chegou o grande dia!</p>' : ['dias', 'horas', 'min', 'seg'].map((n, i) => `<div><b>${String(v[i]).padStart(2, '0')}</b><span>${n}</span></div>`).join(''); };
  tic(); timer = setInterval(tic, 1000);
}
function painelAjustes() {
  const { el } = painel(`<p class="sub">Do seu jeito</p><h1>Som e ajustes</h1><label class="marcar"><input type="checkbox" id="mus" ${som.musicaLigada ? 'checked' : ''}> Música natalina</label>
    <label for="volm">Volume da música</label><input id="volm" type="range" min="0" max="1" step="0.01" value="${som.volumeMusica}">
    <label for="vol">Volume dos efeitos</label><input id="vol" type="range" min="0" max="1" step="0.05" value="${som.volume}">
    <label class="marcar"><input type="checkbox" id="red" ${prefs.reduzido ? 'checked' : ''}> Reduzir movimentos e animações</label>
    <div class="linha fim"><button class="btn claro mini" id="rever">Rever a abertura</button></div>`, { classe: 'estreita' });
  $('#vol', el).oninput = (ev) => { som.definirVolume(Number(ev.target.value)); }; $('#vol', el).onchange = () => som.efeito('clique');
  $('#mus', el).onchange = (ev) => { if (ev.target.checked !== som.musicaLigada) som.alternarMusica(); };
  $('#volm', el).oninput = (ev) => { som.definirVolumeMusica(Number(ev.target.value)); $('#mus', el).checked = som.musicaLigada; };
  $('#red', el).onchange = (ev) => { prefs.reduzido = ev.target.checked; document.body.classList.toggle('calmo', ev.target.checked); };
  $('#rever', el).onclick = abertura;
}

// ---------- sorteio e cofre ----------
/** Modo teste: sorteia entre os personagens de exemplo e deixa o visitante abrir o próprio presente. */
function sorteioFicticio() {
  bloqueado = true; ui.replaceChildren();
  painelFicticio({ pessoas: pessoasDemo(), eu: ctx.estado.eu.id, aoFechar: voltar, aoAbrir: async (id) => { definirAlvoDemo(id); await recarregar(); abrirSegredo(); } });
}
async function abrirSegredo() {
  const s = ctx.estado.segredo;
  if (!s.disponivel) { const { el } = painel(`<p class="sub">Presentes sob a árvore</p><h1>O sorteio ainda não aconteceu</h1><p>${ctx.estado.eu.participa ? 'Assim que a organização oficializar o sorteio, um presente especial vai aparecer aqui para você abrir.' : 'Você não está na lista de participantes deste sorteio.'}</p><div class="linha fim"><button class="btn verde" id="ok">Combinado</button></div>`, { classe: 'estreita', aoFechar: voltar }); $('#ok', el).onclick = voltar; return; }
  if (s.visto || !ctx.palco) return cofre(!s.visto);
  revelacao();
}
async function revelacao() {
  bloqueado = true; ui.replaceChildren(); limparTelas(); const { palco, sala } = ctx;
  sala.reiniciar(); mostrarCena('sorteio'); palco.posicionar(...sala.vistas.longe);
  const t = document.createElement('div'); t.className = 'cena-texto'; $('#telas').append(t);
  t.innerHTML = `<p class="frase">“Entre todas as pessoas deste escritório, alguém foi escolhido especialmente para você.”</p><button class="btn">Pode abrir o presente?</button> <button class="pilula" id="depois" style="display:inline-flex;margin-left:8px">Agora não</button>`;
  $('#depois', t).onclick = hub;
  $('.btn', t).onclick = async () => {
    let d; $('.btn', t).disabled = true; som.abaixarMusica(true);
    try { d = await api('GET', '/api/segredo'); } catch (e) { avisar(e.message, true); return hub(); } // o resultado já está gravado no servidor; a animação só revela
    t.innerHTML = '<button class="pilula" id="pular" style="display:inline-flex">Pular animação</button>'; let pulou = false; $('#pular', t).onclick = () => { pulou = true; };
    const u = sala.caixa.userData; som.efeito('tambor');
    palco.voar(...sala.vistas.perto, 2.6); await tween(2.4, (k) => { sala.amb.intensity = 0.32 - 0.22 * k; sala.foco.intensity = 60 - 30 * k; });
    if (!pulou) await tween(1.5, (k) => { sala.caixa.rotation.z = Math.sin(k * 26) * 0.05 * Math.sin(k * Math.PI); sala.caixa.position.y = sala.alturaCaixa + Math.abs(Math.sin(k * 13)) * 0.03 * Math.sin(k * Math.PI); });
    som.efeito('papel'); if (!pulou) await tween(0.9, (k) => sala.soltarLaco(k)); sala.soltarLaco(0);
    som.efeito('magia'); const subir = tween(2.2, (k) => sala.abrirTampa(k));
    await espera(600); sala.soltarParticulas(); await subir;
    ctx.boneco?.descartar(); if (ctx.boneco) sala.grupo.remove(ctx.boneco.grupo);
    const b = ctx.boneco = criarBoneco(avatarDe(d.pessoa)); sala.grupo.add(b.grupo); b.grupo.position.set(0, 1.2, 0); b.grupo.scale.setScalar(0.01);
    palco.voar(...sala.vistas.revela, 2.0);
    await tween(1.6, (k) => { const s = 0.01 + 0.68 * (1 - Math.pow(1 - k, 3)); b.grupo.scale.setScalar(s); b.grupo.position.y = 1.2 + 0.62 * k; sala.feixe.material.opacity = 0.9 * (1 - k * 0.6); sala.dentro.intensity = 7 - 5.4 * k; sala.foco.intensity = 30 + 30 * k; sala.amb.intensity = 0.1 + 0.9 * k; b.grupo.rotation.y = (1 - k) * Math.PI * 2; });
    b.tocar('comemorar'); som.efeito('sino');
    t.className = 'cena-texto alto'; t.innerHTML = `<p class="sub" style="color:#f5ebdd;margin:0">Você tirou…</p><h1 class="nome-revelado">${[...d.pessoa.nome].map((l, i) => `<span class="letra" style="animation-delay:${0.3 + i * 0.07}s">${l === ' ' ? '&nbsp;' : esc(l)}</span>`).join('')}</h1>`;
    await espera(2600); b.tocar('acenar');
    const r = document.createElement('div'); r.className = 'revelado';
    r.innerHTML = `${d.pessoa.curiosidades ? `<div class="envelopes">${d.pessoa.curiosidades.map((c, i) => `<div class="env virar" style="animation-delay:${i * 0.35}s"><div class="num">${i + 1}</div><p>${esc(c)}</p></div>`).join('')}</div>` : ''}
      <p class="frase" style="color:#f5ebdd;font-weight:700;font-size:1.15rem;text-align:center;margin:0;text-shadow:0 2px 12px #000">“Agora você tem uma missão: surpreender alguém especial.”</p><button class="btn">Meu segredinho</button>`;
    $('#telas').append(r); som.efeito('papel'); setTimeout(() => som.abaixarMusica(false), 2200);
    $('.btn', r).onclick = async () => { await recarregar(); cofre(false, d); };
  };
}
async function cofre(primeira, dados) {
  let d = dados; try { d = d || await api('GET', '/api/segredo'); } catch (e) { avisar(e.message, true); return hub(); }
  if (ctx.boneco && ctx.cena === 'sorteio') { ctx.sala.grupo.remove(ctx.boneco.grupo); ctx.boneco.descartar(); ctx.boneco = null; }
  cenarioBase(); if (primeira) await recarregar();
  let timer;
  const { el } = painel(`<div class="cofre-porta" aria-hidden="true"></div><p class="sub" style="text-align:center">Meu segredo</p>
    <div class="linha entre"><h1 style="margin:0">Você tirou</h1><button class="btn claro mini" id="ocultar" aria-pressed="false">${icone.olho ? '' : ''}Ocultar nome</button></div>
    <div id="conteudo">${fichaPessoa(d.pessoa, d.presentes)}</div>
    <div class="regra" style="position:static"><span style="font-size:1.6rem">🎁</span><div>Presente <b>entre ${reais(d.valor_min)} e ${reais(d.valor_max)}</b></div></div>
    <label for="notas">Minhas anotações (só você vê)</label><textarea id="notas" maxlength="2000" placeholder="Ideias, lojas, o que já comprei…">${esc(d.notas)}</textarea><p class="pequeno" id="salvo">&nbsp;</p>
    <div class="linha fim">${ctx.palco ? '<button class="btn claro mini" id="rever">Rever a revelação</button>' : ''}<button class="btn verde" id="correio">Tenho algo a dizer...</button></div>
    <p class="pequeno">Atalho: aperte a tecla H para esconder o nome rapidamente se alguém estiver olhando.</p>`, { classe: 'larga', aoFechar: () => { document.removeEventListener('keydown', tecla); voltar(); } });
  const alternar = () => { const o = el.classList.toggle('oculto'); $('#ocultar', el).textContent = o ? 'Mostrar nome' : 'Ocultar nome'; $('#ocultar', el).setAttribute('aria-pressed', o); };
  function tecla(e) { if (e.key.toLowerCase() === 'h' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'INPUT') alternar(); }
  document.addEventListener('keydown', tecla); $('#ocultar', el).onclick = alternar;
  $('#notas', el).oninput = (ev) => { clearTimeout(timer); $('#salvo', el).textContent = 'Guardando…'; timer = setTimeout(async () => { try { await api('PUT', '/api/segredo/notas', { notas: ev.target.value }); $('#salvo', el).textContent = 'Anotações guardadas.'; } catch (e) { $('#salvo', el).textContent = e.message; } }, 700); };
  $('#correio', el).onclick = () => { document.removeEventListener('keydown', tecla); painelCorreio('paraQuemTirei'); };
  $('#rever', el)?.addEventListener('click', () => { document.removeEventListener('keydown', tecla); revelacao(); });
}

// ---------- correio secreto ----------
const SELOS = { estrela: '⭐', pinheiro: '🌲', sino: '🔔', coracao: '❤️', croissant: '🥐' };
async function painelCorreio(fio = 'paraQuemTirei') {
  let c; try { c = await api('GET', '/api/correio'); } catch (e) { return avisar(e.message, true); }
  if (!c.disponivel && !c.deQuemMeTirou.length) { const p = painel(`<p class="sub">Correio natalino</p><h1>O correio abre depois do sorteio</h1><p>Quando cada pessoa souber quem tirou, vocês poderão trocar cartas anônimas por aqui.</p>`, { classe: 'estreita', aoFechar: voltar }); return p; }
  const lista = c[fio], souSecreto = fio === 'paraQuemTirei', podeEscrever = souSecreto ? c.disponivel : lista.some((m) => !m.minha);
  const { el } = painel(`<p class="sub">Correio natalino</p><h1>Cartas anônimas</h1>
    <div class="chips" role="tablist"><button data-f="paraQuemTirei" aria-pressed="${souSecreto}">Para quem eu tirei</button><button data-f="deQuemMeTirou" aria-pressed="${!souSecreto}">De quem me tirou${c.deQuemMeTirou.some((m) => !m.minha) ? ' ✉' : ''}</button></div>
    <p class="pequeno" style="margin-top:.8em">${souSecreto ? 'Sua identidade não aparece. Pergunte o que quiser para acertar no presente.' : 'Alguém tirou você! Responda sem saber quem é.'}</p>
    <div class="cartas">${lista.length ? lista.map((m) => `<div class="carta ${m.minha ? 'minha' : ''} ${esc(m.papel)}"><span class="selinho">${SELOS[m.selo] || '⭐'}</span>${esc(m.texto)}<div class="rodape"><span>${m.minha ? 'Você' : souSecreto ? 'Resposta' : 'Seu amigo secreto'} · ${new Date(m.criado_em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</span>${m.minha ? '' : `<button class="link" data-d="${esc(m.id)}">Denunciar</button>`}</div></div>`).join('') : `<p class="pequeno">${souSecreto ? 'Nenhuma carta ainda. Que tal começar?' : 'Nenhuma carta por enquanto.'}</p>`}</div>
    ${podeEscrever ? `<form><label for="tx">${souSecreto ? 'Escrever carta' : 'Responder'}</label><textarea id="tx" name="texto" maxlength="500" required placeholder="${souSecreto ? 'Você prefere algo útil ou uma surpresa?' : 'Sua resposta…'}"></textarea>
    <div class="grade2"><div><label>Papel</label><div class="chips" id="papel">${['creme', 'verde', 'vermelho', 'kraft'].map((p, i) => `<button type="button" data-v="${p}" aria-pressed="${i === 0}">${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}</div></div>
    <div><label>Selo</label><div class="chips" id="selo">${Object.entries(SELOS).map(([k, v], i) => `<button type="button" data-v="${k}" aria-pressed="${i === 0}" aria-label="${k}">${v}</button>`).join('')}</div></div></div>
    <p class="erro" role="alert"></p><div class="linha fim"><button class="btn" type="submit">Solta a cartinha!</button></div></form>` : ''}`, { aoFechar: voltar });
  el.addEventListener('click', async (ev) => {
    const f = ev.target.closest('[data-f]'); if (f) return painelCorreio(f.dataset.f);
    const v = ev.target.closest('[data-v]'); if (v) { $$('button', v.parentElement).forEach((b) => b.setAttribute('aria-pressed', b === v)); return; }
    const d = ev.target.closest('[data-d]'); if (d && await confirmar('Denunciar esta carta?', 'A organização verá o texto (sem saber quem escreveu) e poderá ocultá-la.', 'Denunciar')) { try { await api('POST', `/api/correio/${d.dataset.d}/denunciar`); avisar('Denúncia enviada à organização.'); } catch (e) { avisar(e.message, true); } }
  });
  const form = $('form', el);
  if (form) aoEnviar(form, async (d) => { await api('POST', '/api/correio', { fio, texto: d.texto, papel: $('#papel [aria-pressed=true]', el).dataset.v, selo: $('#selo [aria-pressed=true]', el).dataset.v }); som.efeito('papel'); avisar('Cartinha no correio! Ela já está a caminho.', false, 'carta'); painelCorreio(fio); });
}

// ---------- cabine de fotos ----------
function painelFoto() {
  if (!ctx.palco) return avisar('A cabine de fotos precisa do modo 3D.', true);
  const { el } = painel(`<p class="sub">Cabine de fotos</p><h1>Uma lembrança do escritório</h1>
    <label>Cenário</label><div class="chips" id="cen"><button data-v="camarim" aria-pressed="true">Meu personagem</button><button data-v="escritorio" aria-pressed="false">Todo o escritório</button></div>
    <label>Pose</label><div class="chips" id="pose">${Object.entries(OPCOES.pose).map(([k, v], i) => `<button data-v="${k}" aria-pressed="${i === 0}">${v}</button>`).join('')}</div>
    <label>Moldura</label><div class="chips" id="mol"><button data-v="natal" aria-pressed="true">Natalina</button><button data-v="polaroid" aria-pressed="false">Instantânea</button><button data-v="nenhuma" aria-pressed="false">Sem moldura</button></div>
    <div class="linha fim"><button class="btn" id="tirar">Todo mundo sorrindo!</button></div><div id="saida" style="text-align:center;margin-top:1em"></div>`, { aoFechar: voltar });
  el.addEventListener('click', (ev) => { const v = ev.target.closest('.chips [data-v]'); if (v) $$('button', v.parentElement).forEach((b) => b.setAttribute('aria-pressed', b === v)); });
  const val = (id) => $(`#${id} [aria-pressed=true]`, el).dataset.v;
  $('#tirar', el).onclick = async () => {
    const { palco } = ctx, cenario = val('cen'), moldura = val('mol'); let b = null;
    if (cenario === 'camarim') { mostrarCena('camarim'); b = criarBoneco({ ...avatarDe(ctx.estado.eu), pose: val('pose') }); b.atualizar(0, 0, { reduzido: true }); ctx.camarim.grupo.add(b.grupo); palco.posicionar(...ctx.camarim.vista(0.12, 0)); }
    else { mostrarCena('escritorio'); palco.posicionar(...vistaGeral()); }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const img = new Image(); img.src = palco.foto(); await img.decode();
    if (b) { ctx.camarim.grupo.remove(b.grupo); b.descartar(); } mostrarCena('escritorio'); palco.posicionar(...ctx.esc3d.foco(ctx.esc3d.pontos.find((p) => p.userData.ponto.id === 'camera')));
    const W = 1200, H = 1500, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), m = moldura === 'nenhuma' ? 0 : 70, base = moldura === 'polaroid' ? 250 : moldura === 'natal' ? 190 : 0;
    x.fillStyle = moldura === 'natal' ? '#643719' : '#fffcf8'; x.fillRect(0, 0, W, H);
    const aw = W - m * 2, ah = H - m - Math.max(m, base), k = Math.max(aw / img.width, ah / img.height), sw = aw / k, sh = ah / k;
    x.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, m, m, aw, ah);
    if (moldura !== 'nenhuma') { x.strokeStyle = '#D5B47B'; x.lineWidth = 4; x.strokeRect(m - 12, m - 12, aw + 24, ah + 24); x.textAlign = 'center'; x.fillStyle = moldura === 'natal' ? '#F5EBDD' : '#643719';
      x.font = '700 66px "VTC Marsha", "Arial Black", sans-serif'; x.fillText('THE SECRET OFFICE', W / 2, H - base + 92); x.font = '500 28px Wigrum, Arial, sans-serif'; x.fillStyle = moldura === 'natal' ? '#f9b487' : '#a84a14'; x.fillText('AMIGO SECRETO RH · DONA DEÔLA · 2026', W / 2, H - base + 142); }
    som.efeito('clique'); const url = c.toDataURL('image/png');
    $('#saida', el).innerHTML = `<img class="moldura-foto" alt="Sua foto" src="${url}" style="max-height:52vh"><div class="linha fim" style="justify-content:center;margin-top:.8em"><a class="btn verde" download="secret-office-2026.png" href="${url}">Essa vai para o álbum! (PNG)</a></div>`;
  };
}


// ---------- foto com moldura da marca (usada pela cabine, pela selfie coletiva e pela foto com um colega) ----------
async function fotografar(titulo = 'THE SECRET OFFICE', W = 1600, H = 1100) {
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const img = new Image(); img.src = ctx.palco.foto(); await img.decode();
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), m = 60, base = 170;
  x.fillStyle = '#643719'; x.fillRect(0, 0, W, H);
  const aw = W - m * 2, ah = H - m - base, k = Math.max(aw / img.width, ah / img.height), sw = aw / k, sh = ah / k;
  x.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, m, m, aw, ah);
  x.strokeStyle = '#D5B47B'; x.lineWidth = 4; x.strokeRect(m - 12, m - 12, aw + 24, ah + 24);
  x.textAlign = 'center'; x.fillStyle = '#F5EBDD'; x.font = '700 60px "VTC Marsha", "Arial Black", sans-serif'; x.fillText(titulo, W / 2, H - base + 88);
  x.font = '500 26px Wigrum, Arial, sans-serif'; x.fillStyle = '#f9b487'; x.fillText('AMIGO SECRETO RH · DONA DEÔLA · NATAL 2026', W / 2, H - base + 132);
  som.efeito('clique');
  return c.toDataURL('image/png');
}
function mostrarFoto(url, titulo, nome) {
  const { el } = painel(`<p class="sub">Foto do escritório</p><h1>${esc(titulo)}</h1><img class="moldura-foto" alt="Foto" src="${url}" style="width:100%;max-height:58vh;object-fit:contain"><div class="linha fim"><a class="btn verde" download="${esc(nome)}.png" href="${url}">Essa vai para o álbum! (PNG)</a></div>`, { classe: 'larga', aoFechar: voltar });
  void el;
}

// ---------- modos coletivos ----------
const MODOS = [
  ['festa', 'Modo festa', 'Todos se reúnem perto da árvore e dançam juntos, com confete e luzes piscando.'],
  ['cafe', 'Modo café', 'A equipe se encontra no cantinho do café para uma pausa.'],
  ['surpresa', 'Modo surpresa', 'Seu personagem entrega um presente virtual para um colega.'],
  ['fofoca', 'Modo fofoca', 'Dois colegas cochicham num canto... e os outros ficam desconfiados.'],
  ['selfie', 'Modo selfie', 'Todo mundo se posiciona para uma foto coletiva, que você pode salvar.'],
  ['descanso', 'Modo descanso', 'Todos tiram um cochilo nas mesas. Também acontece sozinho depois de um tempo sem mexer.'],
  ['visita', 'Modo visita', 'Clique em qualquer colega no escritório para visitar a mesa e interagir.'],
];
function painelModos() {
  const { el, fechar } = painel(`<p class="sub">Para animar o escritório</p><h1>Modos especiais</h1><div class="modos">${MODOS.map(([id, nome, txt]) => `<button data-modo="${id}"><b>${nome}</b><span>${txt}</span></button>`).join('')}</div>`, { classe: 'larga', aoFechar: voltar });
  el.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-modo]'); if (!b) return; const id = b.dataset.modo; fechar();
    const e3 = ctx.esc3d; if (!e3) return;
    if (id === 'visita') return avisar('Clique em um colega no escritório para visitar e interagir.');
    som.efeito(id === 'festa' ? 'magia' : 'clique');
    if (id === 'festa') { ctx.palco.voar(...vistaGeral('festa'), 2.4); }
    if (id === 'cafe') ctx.palco.voar(...vistaGeral('cafe'), 2.4);
    if (id === 'fofoca') ctx.palco.voar(...vistaGeral('fofoca'), 2.4);
    if (id === 'selfie') {
      avisar('Todo mundo para a foto! Sorriam!');
      ctx.palco.voar(...vistaGeral('selfie'), 2.2);
      await e3.modo('selfie'); const url = await fotografar('EQUIPE RH · NATAL 2026'); mostrarFoto(url, 'Selfie da equipe', 'selfie-equipe-rh-2026'); return;
    }
    if (id === 'surpresa') { const alvo = e3.pessoas.filter((p) => !p.eu)[Math.floor(Math.random() * (e3.pessoas.length - 1))]; e3.modo('surpresa', { para: alvo?.id }); if (alvo?.real) api('POST', '/api/interacoes', { para: alvo.id, tipo: 'presente', item: 'presente' }).catch(() => {}); avisar(`Você vai surpreender ${alvo?.nome.split(' ')[0]}!`); return; }
    e3.modo(id);
  });
}

// ---------- interações com colegas ----------
const ITENS = { presente: ['Presente', 'presente'], cafe: ['Cafezinho', 'cafe'], croissant: ['Croissant', 'presente'], biscoito: ['Biscoito de Natal', 'presente'], flor: ['Flor', 'presente'] };
const NOME_TIPO = { coracao: 'te mandou um coração', presente: 'te mandou um presente virtual', danca: 'te chamou para dançar', aceno: 'acenou para você', cumprimento: 'te cumprimentou', abraco: 'te mandou um abraço', recado: 'te deixou um recado', foto: 'tirou uma foto com você', brincadeira: 'brincou de adivinhar suas curiosidades' };
function painelColega(p) {
  const e3 = ctx.esc3d, eu = e3?.eu(), primeiro = p.nome.split(' ')[0];
  e3?.pararPara(p.id); if (ctx.palco && e3) { const c = e3.pessoa(p.id); if (c) ctx.palco.voar(...e3.focoMesa(c), 1.1); }
  const so = p.real ? '' : 'disabled title="Disponível quando a pessoa entrar no escritório"';
  const { el, fechar } = painel(`<div class="carta-perfil"><div class="retrato"><img alt="" src="${retrato(p.avatar)}"></div><div>
    <p class="sub">${esc(p.cargo || 'Equipe RH')}</p><div class="faixa-nome">${esc(p.nome)}</div>
    ${p.real ? '' : `<p class="pequeno">${esc(primeiro)} ainda não entrou no escritório. Algumas interações ficam disponíveis quando entrar.</p>`}
    <div class="acoes-colega">
      <button data-a="acenar">Acenar</button><button data-a="cumprimentar">Cumprimentar</button><button data-a="abraco">Abraçar</button>
      <button data-a="coracao" ${so}>Enviar coração</button><button data-a="dancar">Convidar para dançar</button><button data-a="foto">Tirar uma foto</button>
      <button data-a="presente" ${so}>Enviar presente virtual</button><button data-a="mensagem" ${so}>Enviar recado</button><button data-a="brincadeira" ${so}>Brincadeira</button>
      <button data-a="perfil">Ver perfil</button><button data-a="visitar">Visitar a mesa</button>
    </div><div id="extra"></div></div></div>`, { classe: 'larga', aoFechar: voltar });
  const enviar = (tipo, extra = {}) => p.real ? api('POST', '/api/interacoes', { para: p.id, tipo, ...extra }) : Promise.resolve();
  el.addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, ex = $('#extra', el);
    try {
      if (['acenar', 'cumprimentar', 'abraco', 'coracao', 'dancar'].includes(a)) {
        await enviar({ acenar: 'aceno', cumprimentar: 'cumprimento', abraco: 'abraco', coracao: 'coracao', dancar: 'danca' }[a]);
        fechar(); e3?.interagir(a, eu?.id, p.id); avisar({ acenar: `Você acenou para ${primeiro}.`, cumprimentar: `Você foi cumprimentar ${primeiro}.`, abraco: `Abraço apertado em ${primeiro}!`, coracao: `Coração enviado para ${primeiro}! ♥`, dancar: `${primeiro} aceitou dançar com você!` }[a]);
        if (ctx.palco) ctx.palco.voar(...vistaGeral(), 1.2); som.efeito(a === 'coracao' ? 'magia' : 'clique'); return;
      }
      if (a === 'presente') { ex.innerHTML = `<h3>Escolha o presente</h3><div class="chips">${Object.entries(ITENS).map(([k, [n]]) => `<button data-item="${k}">${n}</button>`).join('')}</div>`; return; }
      if (a === 'mensagem') { ex.innerHTML = `<form><label for="rec">Recado para ${esc(primeiro)} (com o seu nome)</label><textarea id="rec" name="texto" maxlength="200" required placeholder="Bom dia! Bora um café?"></textarea><p class="erro" role="alert"></p><div class="linha fim"><button class="btn mini" type="submit">Enviar recado</button></div></form>`;
        aoEnviar($('form', ex), async (d) => { await enviar('recado', { texto: d.texto }); fechar(); e3?.interagir('mensagem', eu?.id, p.id); avisar(`Recado enviado para ${primeiro}.`); }); return; }
      if (a === 'perfil') { ex.innerHTML = `<h3>Perfil</h3><ul class="limpa"><li><b>Função:</b> ${esc(p.cargo || 'Equipe RH')}</li>${p.fraseTexto ? `<li><b>Frase:</b> “${esc(p.fraseTexto)}”</li>` : ''}<li><b>Look de hoje:</b> ${esc(OPCOES.cima[p.avatar.cima] || '')}${p.avatar.avental ? ' com avental Dona Deôla' : ''}</li></ul>`; return; }
      if (a === 'visitar') { fechar(); if (ctx.palco && e3) { const c = e3.pessoa(p.id); setTimeout(() => ctx.palco.voar(...e3.focoMesa(c), 1.4), 60); avisar(`Você está visitando a mesa de ${primeiro}. Clique nos objetos ou em ${primeiro} de novo.`); } return; }
      if (a === 'foto') {
        fechar(); avisar(`Foto com ${primeiro}! Posicionando...`); await enviar('foto');
        ctx.palco.voar(...vistaGeral('dupla'), 2);
        await e3.posar([eu.id, p.id]); const url = await fotografar(`EU E ${primeiro.toUpperCase()}`); mostrarFoto(url, `Foto com ${primeiro}`, `foto-com-${primeiro.toLowerCase()}`); return;
      }
      if (a === 'brincadeira') {
        const r = await api('GET', '/api/brincadeira/' + p.id); e3?.interagir('brincadeira', eu?.id, p.id);
        ex.innerHTML = `<h3>Qual destas é uma curiosidade de ${esc(primeiro)}?</h3><div class="opcoes-brinc">${r.opcoes.map((o, i) => `<button data-esc="${i}">${esc(o)}</button>`).join('')}</div><p id="resb"></p>`;
        ex.querySelector('.opcoes-brinc').onclick = async (e2) => { const k = e2.target.closest('[data-esc]'); if (!k) return; const res = await api('POST', '/api/brincadeira', { rodada: r.rodada, escolha: Number(k.dataset.esc) }); $$('[data-esc]', ex).forEach((x) => { x.disabled = true; x.classList.toggle('certa', Number(x.dataset.esc) === res.certa); }); $('#resb', ex).textContent = res.acertou ? 'Acertou! Você conhece bem a equipe.' : 'Quase! A certa está destacada.'; som.efeito(res.acertou ? 'magia' : 'clique'); enviar('brincadeira').catch(() => {}); };
        return;
      }
    } catch (err) { avisar(err.message, true); }
  });
  el.addEventListener('click', async (ev) => {
    const it = ev.target.closest('[data-item]'); if (!it) return;
    try { await enviar('presente', { item: it.dataset.item }); fechar(); e3?.interagir('presente', eu?.id, p.id, { item: ITENS[it.dataset.item][1] }); avisar(`${ITENS[it.dataset.item][0]} a caminho de ${primeiro}!`); if (ctx.palco) ctx.palco.voar(...vistaGeral(), 1.2); } catch (err) { avisar(err.message, true); }
  });
}
function painelEu() {
  const eu = ctx.esc3d?.eu(), b = eu?.b;
  const { el, fechar } = painel(`<p class="sub">Seu personagem</p><h1>O que vamos fazer?</h1>
    <h3>Animações</h3><div class="chips">${[['danca', 'Dançar'], ['acenar', 'Acenar'], ['rir', 'Rir'], ['comemorar', 'Comemorar'], ['beijo', 'Mandar beijo'], ['espreguicar', 'Espreguiçar']].map(([k, n]) => `<button data-anim="${k}">${n}</button>`).join('')}</div>
    <h3>Expressão de agora</h3><div class="chips">${Object.entries(OPCOES.expressao).map(([k, n]) => `<button data-ex="${k}">${n}</button>`).join('')}</div>
    <div class="linha fim"><button class="btn claro mini" data-id="guarda-roupa">Hoje eu vim de look novo!</button></div>`, { classe: 'estreita', aoFechar: voltar });
  el.addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-anim]'), x = ev.target.closest('[data-ex]'), g = ev.target.closest('[data-id]');
    if (a && eu) { fechar(); if (a.dataset.anim === 'danca') eu.fazer([{ tipo: 'levantar' }, { tipo: 'expressar', e: 'rindo', seg: 8 }, { tipo: 'loop', loop: 'danca', dur: 8 }]); else eu.fazer([{ tipo: 'olhar', alvo: ctx.palco.camera.position.clone() }, { tipo: 'acao', nome: a.dataset.anim, dur: 2.6 }]); }
    if (x && b) { b.expressar(x.dataset.ex, 6); som.efeito('clique'); }
    if (g) { fechar(); acionar({ id: 'guarda-roupa' }, ctx.esc3d.pontos.find((p) => p.userData.ponto.id === 'guarda-roupa')); }
  });
}

// ---------- o que chegou dos colegas (corações, presentes, recados) e o modo descanso ----------
let vistos = null;
async function verNovidades() {
  if (!ctx.estado?.eu) return;
  let r; try { r = await api('GET', '/api/interacoes'); } catch { return; }
  ctx.recados = r.lista;
  const novas = r.lista.filter((i) => !i.lida && (!vistos || !vistos.has(i.id)));
  vistos = new Set(r.lista.map((i) => i.id));
  for (const i of novas.slice(0, 3).reverse()) {
    avisar(`${i.de_nome.split(' ')[0]} ${NOME_TIPO[i.tipo] || 'interagiu com você'}${i.tipo === 'recado' ? `: “${i.texto}”` : '!'}`, false, i.tipo === 'recado' ? 'carta' : 'presente');
    const e3 = ctx.esc3d, eu = e3?.eu(); if (eu && ctx.cena === 'escritorio') e3.interagir('recebido', i.de_id, eu.id, { icone: i.tipo === 'coracao' ? 'coracao' : i.tipo === 'presente' ? 'presente' : 'exclamacao' });
  }
}
let ultimoMovimento = performance.now();
function acordou() { ultimoMovimento = performance.now(); if (ctx.esc3d?.modoAtual === 'descanso') ctx.esc3d.acordar(); }
for (const ev of ['pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(ev, acordou, { passive: true });
setInterval(() => {
  const e3 = ctx.esc3d;
  if (e3 && ctx.cena === 'escritorio' && !$('#telas').children.length && e3.modoAtual === 'livre' && performance.now() - ultimoMovimento > 90_000) e3.modo('descanso');
}, 5000);
setInterval(async () => { if (!ctx.estado?.eu || document.hidden) return; try { if (ctx.cena === 'escritorio' || ctx.cena === 'sala') await recarregar(); } catch { /* sem conexão */ } verNovidades(); }, 25_000);

// ---------- partida ----------
(async () => {
  document.body.classList.toggle('calmo', prefs.reduzido); document.body.dataset.cena = 'escritorio';
  try { ctx.neve = criarNeve($('#neve')); } catch (e) { console.error(e); }
  som.preparar(); montarControleSom();
  const carga = document.createElement('div'); carga.id = 'carga'; carga.setAttribute('role', 'status'); carga.innerHTML = '<b>The Secret Office</b><span>Arrumando o escritório…</span><i><u></u></i>'; document.body.append(carga);
  try { await iniciar3d((k) => { carga.querySelector('u').style.transform = `scaleX(${k})`; }); } catch (e) { console.error(e); document.body.classList.add('sem3d'); ctx.palco = ctx.esc3d = null; }
  carga.classList.add('pronta'); setTimeout(() => carga.remove(), 700);
  ctx.neve?.ambiente(ctx.palco ? AMBIENTE_NEVE.abertura : AMBIENTE_NEVE.sem3d, true);
  try { await recarregar(); } catch (e) { painel(`<h1>Não foi possível abrir o escritório</h1><p>${esc(e.message)}</p><div class="linha fim"><button class="btn" id="denovo">Tentar de novo</button></div>`, { semFechar: true, veu: false }); $('#denovo').onclick = () => location.reload(); return; }
  const convite = new URLSearchParams(location.hash.slice(1)).get('convite');
  if (convite) return telaConvite(convite);
  if (!lembrar.ler('so_intro')) return abertura();
  ctx.palco?.posicionar(...vistaGeral()); seguir();
  setTimeout(verNovidades, 4000);
})();
