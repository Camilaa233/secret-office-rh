// Camarim: catálogo à esquerda, personagem em destaque no cenário, troca de peças em tempo real.
// Cada pessoa do RH começa com o próprio personagem oficial e pode mudar roupas, acessórios, objetos e expressões
// sem perder a identidade (rosto, cabelo, óculos) — e pode sempre restaurar o visual original.
import { criarBoneco, PADRAO, OPCOES, FRASES, COLECOES, IDENTIDADE, estampasPara, NOME_ESTAMPA, aleatorio, avatarDe, oficialPorNome } from './v7/boneco.js';
import { som } from './audio.js';
import { $, $$, esc, api, avisar, limparTelas, confirmar, icone } from './nucleo.js';

const ABAS = [
  ['colecoes', 'Coleções', 'estrela', [['Coleções', null, 'colecoes']]],
  ['roupas', 'Roupas', 'camisa', [['Parte de cima', 'cima', 'pecas', 'cima'], ['Cor', 'corCima', 'cores', OPCOES.cores], ['Estampa', 'estampaCima', 'estampa'], ['Avental', null, 'marcas', [['avental', 'Avental Dona Deôla']]], ['Parte de baixo', 'baixo', 'pecas', 'baixo'], ['Cor da parte de baixo', 'corBaixo', 'cores', OPCOES.cores], ['Estampa da saia', 'estampaBaixo', 'estampaSaia']]],
  ['pes', 'Calçados', 'sapato', [['Calçado', 'pes', 'pecas', 'pes'], ['Cor', 'corPes', 'cores', ['#6b3a1f', '#5a2e16', '#3a2a20', '#22252b', '#F5EBDD', '#A33D3D', '#34483C', '#D8BD8B', '#f07d32']]]],
  ['acess', 'Acessórios', 'oculos', [['Óculos', 'oculos', 'pecas', 'rosto'], ['Na cabeça', 'cabeca', 'pecas', 'cabeca'], ['No pescoço', 'pescoco', 'pecas', 'cima'], ['Brincos', 'brincos', 'chips'], ['Relógio', null, 'marcas', [['relogio', 'Relógio no pulso']]]]],
  ['objetos', 'Objetos', 'presente', [['O que você segura', 'objeto', 'pecas', 'cima']]],
  ['expressoes', 'Expressões', 'rosto', [['Expressão', 'expressao', 'pecas', 'rosto'], ['Frase divertida', 'frase', 'frases']]],
  ['pose', 'Poses', 'pose', [['Pose', 'pose', 'chips'], ['Animações', null, 'acoes', [['danca', 'Dançar'], ['acenar', 'Acenar'], ['rir', 'Rir'], ['comemorar', 'Comemorar'], ['beijo', 'Mandar beijo'], ['girar', 'Giro 360°']]]]],
  ['cabelo', 'Penteado', 'cabelo', [['Penteado', 'cabelo', 'pecas', 'cabeca'], ['Cor', 'corCabelo', 'cores', OPCOES.corCabelo], ['Mechas', null, 'marcas', [['mechas', 'Mechas iluminadas']]]]],
  ['rosto', 'Rosto', 'corpo', [['Tom de pele', 'pele', 'cores', OPCOES.pele], ['Formato do rosto', 'rosto', 'chips'], ['Olhos', 'olhos', 'chips'], ['Cor dos olhos', 'corOlhos', 'cores', OPCOES.corOlhos], ['Sobrancelhas', 'sobrancelha', 'chips'], ['Nariz', 'nariz', 'chips'], ['Boca', 'boca', 'chips'], ['Detalhes', null, 'marcas', [['sardas', 'Sardas'], ['blush', 'Bochechas rosadas'], ['batom', 'Batom']]], ['Barba e bigode', 'barba', 'chips'], ['Biotipo', 'corpo', 'chips'], ['Altura', 'altura', 'chips']]],
];
const ROUPAS = ['cima', 'baixo', 'pes', 'cabeca', 'oculos', 'pescoco', 'avental', 'objeto', 'brincos', 'relogio'];
const lerFav = () => { try { return JSON.parse(localStorage.getItem('so_favoritos') || '[]'); } catch { return []; } };

export function abrirCamarim(ctx, { cabecalho = '', aoSalvar, aoSair } = {}) {
  const { palco, camarim } = ctx; limparTelas(); ctx.mostrarCena('camarim');
  const eu = ctx.estado.eu, oficial = oficialPorNome(eu.nome), original = avatarDe({ nome: eu.nome });
  let atual = { ...PADRAO, ...avatarDe(eu) }, historia = [], futuro = [], aba = 'colecoes', zoom = 0, giro = 0.35, salvo = JSON.stringify(atual);
  const movel = () => innerWidth <= 820, lateral = () => (movel() ? 0 : 0.95);
  const camera = (dur = 0.7) => palco.voar(...camarim.vista(zoom, lateral()), dur);
  function montar(reagir) {
    const antigo = ctx.boneco; if (antigo) { camarim.grupo.remove(antigo.grupo); antigo.descartar(); }
    const b = ctx.boneco = criarBoneco(atual); b.grupo.position.copy(camarim.palco); b.grupo.rotation.y = giro; camarim.grupo.add(b.grupo);
    if (reagir) { // o personagem reage à roupa nova: olha a roupa, gira ou faz pose
      const r = ['olharRoupa', 'girar', 'comemorar', 'olharRoupa'][Math.floor(Math.random() * 4)];
      b.tocar(r); b.expressar(Math.random() < 0.5 ? 'animado' : 'rindo', 2.4); som.efeito('troca');
    }
  }
  montar(false); palco.posicionar(...camarim.vista(0, lateral()));

  const el = document.createElement('div'); el.className = 'camarim';
  el.innerHTML = `<div class="cam-topo"><div class="marca"><b>Camarim</b><span>${esc(oficial ? oficial.nome + ' · ' + oficial.cargo : 'Crie o seu personagem')}</span></div>${cabecalho ? `<div class="marca" style="padding:.5em .8em">${cabecalho.replace('margin:0 0 1.1em', '')}</div>` : ''}${aoSair ? '<button class="pilula" id="sair">De volta ao caos!</button>' : '<span></span>'}</div>
    <aside class="catalogo"><div class="abas" role="tablist">${ABAS.map(([id, nome, ic]) => `<button role="tab" data-aba="${id}" aria-selected="${id === aba}">${icone[ic]}${nome}</button>`).join('')}</div><div class="opcoes" role="tabpanel"></div></aside>
    <div class="cam-lado"><button class="redondo" id="desf" title="Desfazer" aria-label="Desfazer">${icone.desfazer}</button><button class="redondo" id="ref" title="Refazer" aria-label="Refazer">${icone.refazer}</button>
      <button class="redondo" id="sorte" title="Me surpreenda, estilista! (combinação aleatória)" aria-label="Me surpreenda, estilista! Combinação aleatória">${icone.dados}</button><button class="redondo" id="zoom" title="Zoom no rosto / corpo inteiro" aria-label="Zoom no rosto ou corpo inteiro">${icone.lupa}</button>
      <button class="redondo" id="fav" title="Salvar nos favoritos" aria-label="Salvar nos favoritos">${icone.coracao}</button></div>
    <div class="cam-base"><span class="pilula" style="cursor:default">Arraste para girar · role para aproximar</span>${oficial ? '<button class="btn claro mini" id="restaurar" style="background:#fffcf8">Restaurar meu visual</button>' : ''}<button class="btn" id="salvar">Nasci para brilhar!</button></div>`;
  $('#telas').append(el); $('.trilha', el)?.style.setProperty('margin', '0');
  const painelOp = $('.opcoes', el);

  function aplicarVarios(pecas, reagir = true) { historia.push({ ...atual }); futuro = []; atual = { ...atual, ...pecas }; if (!estampasPara(atual.cima).includes(atual.estampaCima)) atual.estampaCima = estampasPara(atual.cima)[0]; montar(reagir); desenhar(); }
  function mudar(chave, valor) {
    if (atual[chave] === valor) return;
    if (chave === 'expressao') { historia.push({ ...atual }); futuro = []; atual = { ...atual, expressao: valor }; ctx.boneco.expressao = valor; ctx.boneco.dados.expressao = valor; som.efeito('clique'); zoom = Math.max(zoom, 0.75); camera(0.5); return desenhar(); }
    if (chave === 'frase') { historia.push({ ...atual }); futuro = []; atual = { ...atual, frase: valor }; if (valor !== 'nenhuma') ctx.boneco.falar(FRASES[valor]); som.efeito('clique'); return desenhar(); }
    aplicarVarios({ [chave]: valor }, ROUPAS.includes(chave));
    if (!ROUPAS.includes(chave)) som.efeito('clique');
  }
  function desenhar() {
    $('#desf', el).disabled = !historia.length; $('#ref', el).disabled = !futuro.length;
    $$('.abas button', el).forEach((b) => b.setAttribute('aria-selected', b.dataset.aba === aba));
    const secoes = ABAS.find((a) => a[0] === aba)[3], fila = [];
    painelOp.innerHTML = secoes.map(([titulo, chave, tipo, extra]) => {
      let corpo = '';
      if (tipo === 'colecoes') corpo = `<div class="pecas colecoes">${COLECOES.map((c) => { fila.push(['colecao', c.id, 'corpo', c.pecas]); return `<button data-col="${c.id}"><span class="vazio" data-mini="colecao|${c.id}"></span>${esc(c.nome)}</button>`; }).join('')}</div>`;
      else if (tipo === 'cores') corpo = `<div class="cores">${extra.map((c) => `<button data-k="${chave}" data-v="${c}" style="background:${c}" aria-label="Cor ${c}" aria-pressed="${atual[chave] === c}"></button>`).join('')}</div>`;
      else if (tipo === 'chips') corpo = `<div class="chips">${Object.entries(OPCOES[chave]).map(([k, n]) => `<button data-k="${chave}" data-v="${k}" aria-pressed="${atual[chave] === k}">${n}</button>`).join('')}</div>`;
      else if (tipo === 'frases') corpo = `<div class="chips">${Object.entries(FRASES).map(([k, n]) => `<button data-k="frase" data-v="${k}" aria-pressed="${(atual.frase || 'nenhuma') === k}">${esc(n)}</button>`).join('')}</div>`;
      else if (tipo === 'estampa' || tipo === 'estampaSaia') { const lista = tipo === 'estampa' ? estampasPara(atual.cima) : atual.baixo === 'saia' ? ['liso', 'xadrez'] : ['liso']; if (lista.length < 2) return ''; corpo = `<div class="chips">${lista.map((k) => `<button data-k="${chave}" data-v="${k}" aria-pressed="${atual[chave] === k}">${NOME_ESTAMPA[k]}</button>`).join('')}</div>`; }
      else if (tipo === 'marcas') corpo = extra.map(([k, n]) => `<label class="marcar"><input type="checkbox" data-m="${k}" ${atual[k] ? 'checked' : ''}> ${n}</label>`).join('');
      else if (tipo === 'acoes') corpo = `<div class="chips">${extra.map(([k, n]) => `<button data-acao="${k}">${n}</button>`).join('')}</div>`;
      else if (tipo === 'pecas') corpo = `<div class="pecas">${Object.entries(OPCOES[chave]).map(([k, n]) => { fila.push([chave, k, extra]); return `<button data-k="${chave}" data-v="${k}" aria-pressed="${atual[chave] === k}"><span class="vazio" data-mini="${chave}|${k}"></span>${n}</button>`; }).join('')}</div>`;
      return `<h3>${titulo}</h3>${corpo}`;
    }).join('') + (aba === 'pose' ? `<h3>Favoritos</h3><div class="chips" id="favs">${lerFav().map((f, i) => `<button data-fav="${i}">Combinação ${i + 1}</button>`).join('') || '<span class="pequeno">Toque no coração para guardar uma combinação.</span>'}</div>` : '');
    // miniaturas 3D de cada peça, desenhadas aos poucos para não travar
    const passo = () => {
      const item = fila.shift(); if (!item || !el.isConnected) return; const [chave, k, quadro, pecas] = item, alvo = painelOp.querySelector(`[data-mini="${chave}|${k}"]`);
      if (alvo) { const av = chave === 'colecao' ? { ...atual, ...pecas, pose: 'parado', expressao: 'feliz' } : { ...atual, [chave]: k, pose: 'parado' }; const url = ctx.retrato(av, quadro, 144, chave === 'colecao' ? 180 : 144); if (url) { const img = new Image(); img.alt = ''; img.src = url; alvo.replaceWith(img); } }
      setTimeout(passo, 16);
    };
    setTimeout(passo, 30);
  }
  painelOp.addEventListener('click', (e) => {
    const c = e.target.closest('[data-col]'); if (c) { const col = COLECOES.find((x) => x.id === c.dataset.col); aplicarVarios(col.pecas); avisar(`Coleção “${col.nome}” aplicada.`); return; }
    const b = e.target.closest('[data-k]'); if (b) return mudar(b.dataset.k, b.dataset.v);
    const a = e.target.closest('[data-acao]'); if (a) { const n = a.dataset.acao; if (n === 'danca') { ctx.boneco.loop = ctx.boneco.loop === 'danca' ? null : 'danca'; ctx.boneco.expressar('rindo', 6); } else ctx.boneco.tocar(n); return; }
    const f = e.target.closest('[data-fav]'); if (f) { const fav = lerFav()[Number(f.dataset.fav)]; if (fav) aplicarVarios(fav); }
  });
  painelOp.addEventListener('change', (e) => { const m = e.target.dataset.m; if (m) mudar(m, e.target.checked); });
  $('.abas', el).addEventListener('click', (e) => { const b = e.target.closest('[data-aba]'); if (!b) return; aba = b.dataset.aba; som.efeito('clique'); const perto = ['rosto', 'cabelo', 'expressoes'].includes(aba) ? 0.78 : aba === 'acess' ? 0.6 : 0; if (perto !== zoom) { zoom = perto; camera(); } desenhar(); });
  $('#desf', el).onclick = () => { if (!historia.length) return; futuro.push({ ...atual }); atual = historia.pop(); montar(true); desenhar(); };
  $('#ref', el).onclick = () => { if (!futuro.length) return; historia.push({ ...atual }); atual = futuro.pop(); montar(true); desenhar(); };
  $('#sorte', el).onclick = () => { const manter = Object.fromEntries(IDENTIDADE.map((k) => [k, atual[k]])); aplicarVarios(aleatorio(manter)); };
  $('#zoom', el).onclick = () => { zoom = zoom > 0.4 ? 0 : 0.85; camera(); };
  $('#fav', el).onclick = () => { const f = lerFav(); f.unshift({ ...atual }); try { localStorage.setItem('so_favoritos', JSON.stringify(f.slice(0, 6))); avisar('Combinação guardada nos favoritos (aba Poses).'); } catch { avisar('Não foi possível guardar neste aparelho.', true); } if (aba === 'pose') desenhar(); };
  $('#restaurar', el)?.addEventListener('click', () => { aplicarVarios(Object.fromEntries(IDENTIDADE.map((k) => [k, original[k]]))); avisar('Rosto, cabelo e acessórios originais restaurados.'); });

  // girar e aproximar com mouse ou toque
  const tela = palco.renderer.domElement; let arrasto = null;
  const baixo = (e) => { arrasto = { x: e.clientX, g: giro }; }, cima = () => { arrasto = null; };
  const move = (e) => { if (!arrasto || !ctx.boneco) return; giro = arrasto.g + (e.clientX - arrasto.x) * 0.012; ctx.boneco.grupo.rotation.y = giro; };
  const roda = (e) => { e.preventDefault(); zoom = Math.max(0, Math.min(1, zoom - e.deltaY * 0.0012)); palco.posicionar(...camarim.vista(zoom, lateral())); };
  const tecla = (e) => { if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return; if (e.key === 'ArrowLeft') { giro -= 0.3; ctx.boneco.grupo.rotation.y = giro; } if (e.key === 'ArrowRight') { giro += 0.3; ctx.boneco.grupo.rotation.y = giro; } if (e.key === '+' || e.key === '=') { zoom = Math.min(1, zoom + 0.2); camera(0.3); } if (e.key === '-') { zoom = Math.max(0, zoom - 0.2); camera(0.3); } };
  tela.addEventListener('pointerdown', baixo); addEventListener('pointerup', cima); addEventListener('pointermove', move); tela.addEventListener('wheel', roda, { passive: false }); addEventListener('keydown', tecla);
  function sair(depois) {
    tela.removeEventListener('pointerdown', baixo); removeEventListener('pointerup', cima); removeEventListener('pointermove', move); tela.removeEventListener('wheel', roda); removeEventListener('keydown', tecla);
    if (ctx.boneco) { camarim.grupo.remove(ctx.boneco.grupo); ctx.boneco.descartar(); ctx.boneco = null; }
    el.remove(); ctx.mostrarCena('escritorio'); depois?.();
  }
  $('#sair', el)?.addEventListener('click', async () => { if (JSON.stringify(atual) !== salvo && !(await confirmar('Sair sem salvar?', 'As mudanças no personagem serão perdidas.', 'Sair sem salvar'))) return; sair(aoSair); });
  $('#salvar', el).onclick = async (e) => {
    e.target.disabled = true;
    try { await api('PUT', '/api/eu/avatar', { avatar: atual }); await ctx.recarregar(); salvo = JSON.stringify(atual); }
    catch (err) { e.target.disabled = false; return avisar(err.message, true); }
    zoom = 0; camera(0.6); ctx.boneco.loop = null; ctx.boneco.tocar('comemorar'); ctx.boneco.falar('Ficou incrível!', 2.2); som.efeito('magia'); avisar('Seu look foi oficialmente aprovado pelo Polo Norte.', false, 'selo');
    setTimeout(() => sair(aoSalvar), 2400);
  };
  desenhar();
}
