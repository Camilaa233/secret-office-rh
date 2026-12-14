// Camarim: catálogo à esquerda, personagem em destaque no cenário, troca de peças em tempo real.
import { criarBoneco, PADRAO, OPCOES, estampasPara, NOME_ESTAMPA, aleatorio } from './boneco.js';
import { som } from './audio.js';
import { $, $$, esc, api, avisar, limparTelas, icone } from './nucleo.js';

const ABAS = [
  ['rosto', 'Rosto', 'rosto', [['Tom de pele', 'pele', 'cores', OPCOES.pele], ['Formato do rosto', 'rosto', 'chips'], ['Olhos', 'olhos', 'chips'], ['Cor dos olhos', 'corOlhos', 'cores', OPCOES.corOlhos], ['Sobrancelhas', 'sobrancelha', 'chips'], ['Nariz', 'nariz', 'chips'], ['Boca', 'boca', 'chips'], ['Detalhes', null, 'marcas', [['sardas', 'Sardas'], ['blush', 'Bochechas rosadas'], ['batom', 'Batom']]], ['Barba e bigode', 'barba', 'chips']]],
  ['cabelo', 'Cabelo', 'cabelo', [['Penteado', 'cabelo', 'pecas', 'cabeca'], ['Cor', 'corCabelo', 'cores', OPCOES.corCabelo], ['Mechas', null, 'marcas', [['mechas', 'Mechas iluminadas']]]]],
  ['corpo', 'Corpo', 'corpo', [['Biotipo', 'corpo', 'chips'], ['Altura', 'altura', 'chips']]],
  ['cima', 'Roupas', 'camisa', [['Parte de cima', 'cima', 'pecas', 'cima'], ['Cor', 'corCima', 'cores', OPCOES.cores], ['Estampa', 'estampaCima', 'estampa']]],
  ['baixo', 'Calças', 'calca', [['Parte de baixo', 'baixo', 'pecas', 'baixo'], ['Cor', 'corBaixo', 'cores', OPCOES.cores], ['Estampa da saia', 'estampaBaixo', 'estampaSaia']]],
  ['pes', 'Calçados', 'sapato', [['Calçado', 'pes', 'pecas', 'pes'], ['Cor', 'corPes', 'cores', ['#9a6638', '#3a2a20', '#22252b', '#F5EBDD', '#A33D3D', '#34483C', '#D8BD8B', '#5b7fa6']]]],
  ['acess', 'Acessórios', 'oculos', [['Óculos', 'oculos', 'pecas', 'rosto'], ['Na cabeça', 'cabeca', 'pecas', 'cabeca'], ['No pescoço', 'pescoco', 'pecas', 'cima'], ['Brincos', null, 'marcas', [['brincos', 'Brincos dourados']]]]],
  ['pose', 'Poses', 'pose', [['Pose', 'pose', 'chips'], ['Animações', null, 'acoes', [['acenar', 'Acenar'], ['comemorar', 'Comemorar'], ['espreguicar', 'Espreguiçar'], ['danca', 'Dançar'], ['girar', 'Giro 360°']]]]],
];
const lerFav = () => { try { return JSON.parse(localStorage.getItem('so_favoritos') || '[]'); } catch { return []; } };

export function abrirCamarim(ctx, { cabecalho = '', aoSalvar, aoSair } = {}) {
  const { palco, camarim } = ctx; limparTelas(); ctx.mostrarCena('camarim');
  let atual = { ...PADRAO, ...(ctx.estado.eu.avatar || {}) }, historia = [], futuro = [], aba = 'rosto', zoom = 0, giro = 0.35, salvo = JSON.stringify(atual);
  const movel = () => innerWidth <= 820, lateral = () => (movel() ? 0 : 0.95);
  const camera = (dur = 0.7) => palco.voar(...camarim.vista(zoom, lateral()), dur);
  function montar(efeito) {
    const antigo = ctx.boneco; if (antigo) { camarim.grupo.remove(antigo.grupo); antigo.descartar(); }
    const b = ctx.boneco = criarBoneco(atual); b.grupo.position.copy(camarim.palco); b.grupo.rotation.y = giro; camarim.grupo.add(b.grupo);
    if (efeito) { b.tocar('girar'); som.efeito('troca'); }
  }
  montar(false); palco.posicionar(...camarim.vista(0, lateral()));

  const el = document.createElement('div'); el.className = 'camarim';
  el.innerHTML = `<div class="cam-topo"><div class="marca"><b>Camarim</b><span>Crie o seu personagem</span></div>${cabecalho ? `<div class="marca" style="padding:.5em .8em">${cabecalho.replace('margin:0 0 1.1em', '')}</div>` : ''}${aoSair ? '<button class="pilula" id="sair">Voltar ao escritório</button>' : '<span></span>'}</div>
    <aside class="catalogo"><div class="abas" role="tablist">${ABAS.map(([id, nome, ic]) => `<button role="tab" data-aba="${id}" aria-selected="${id === aba}">${icone[ic]}${nome}</button>`).join('')}</div><div class="opcoes" role="tabpanel"></div></aside>
    <div class="cam-lado"><button class="redondo" id="desf" title="Desfazer" aria-label="Desfazer">${icone.desfazer}</button><button class="redondo" id="ref" title="Refazer" aria-label="Refazer">${icone.refazer}</button>
      <button class="redondo" id="sorte" title="Combinação aleatória" aria-label="Combinação aleatória">${icone.dados}</button><button class="redondo" id="zoom" title="Aproximar o rosto" aria-label="Aproximar o rosto">${icone.lupa}</button>
      <button class="redondo" id="fav" title="Salvar nos favoritos" aria-label="Salvar nos favoritos">${icone.coracao}</button></div>
    <div class="cam-base"><span class="pilula" style="cursor:default">Arraste para girar · role para aproximar</span><button class="btn" id="salvar">Salvar aparência</button></div>`;
  $('#telas').append(el); $('.trilha', el)?.style.setProperty('margin', '0');
  const painelOp = $('.opcoes', el);

  function mudar(chave, valor) {
    if (atual[chave] === valor) return;
    historia.push({ ...atual }); futuro = []; atual = { ...atual, [chave]: valor };
    if (chave === 'cima' && !estampasPara(valor).includes(atual.estampaCima)) atual.estampaCima = estampasPara(valor)[0];
    const troca = ['cima', 'baixo', 'pes', 'cabelo', 'cabeca', 'oculos', 'pescoco'].includes(chave);
    montar(troca); if (!troca) som.efeito('clique'); desenhar();
  }
  function desenhar() {
    $('#desf', el).disabled = !historia.length; $('#ref', el).disabled = !futuro.length;
    $$('.abas button', el).forEach((b) => b.setAttribute('aria-selected', b.dataset.aba === aba));
    const secoes = ABAS.find((a) => a[0] === aba)[3], fila = [];
    painelOp.innerHTML = secoes.map(([titulo, chave, tipo, extra]) => {
      let corpo = '';
      if (tipo === 'cores') corpo = `<div class="cores">${extra.map((c) => `<button data-k="${chave}" data-v="${c}" style="background:${c}" aria-label="Cor ${c}" aria-pressed="${atual[chave] === c}"></button>`).join('')}</div>`;
      else if (tipo === 'chips') corpo = `<div class="chips">${Object.entries(OPCOES[chave]).map(([k, n]) => `<button data-k="${chave}" data-v="${k}" aria-pressed="${atual[chave] === k}">${n}</button>`).join('')}</div>`;
      else if (tipo === 'estampa' || tipo === 'estampaSaia') { const lista = tipo === 'estampa' ? estampasPara(atual.cima) : atual.baixo === 'saia' ? ['liso', 'xadrez'] : ['liso']; if (lista.length < 2) return ''; corpo = `<div class="chips">${lista.map((k) => `<button data-k="${chave}" data-v="${k}" aria-pressed="${atual[chave] === k}">${NOME_ESTAMPA[k]}</button>`).join('')}</div>`; }
      else if (tipo === 'marcas') corpo = extra.map(([k, n]) => `<label class="marcar"><input type="checkbox" data-m="${k}" ${atual[k] ? 'checked' : ''}> ${n}</label>`).join('');
      else if (tipo === 'acoes') corpo = `<div class="chips">${extra.map(([k, n]) => `<button data-acao="${k}">${n}</button>`).join('')}</div>`;
      else if (tipo === 'pecas') corpo = `<div class="pecas">${Object.entries(OPCOES[chave]).map(([k, n]) => { fila.push([chave, k, extra]); return `<button data-k="${chave}" data-v="${k}" aria-pressed="${atual[chave] === k}"><span class="vazio" data-mini="${chave}|${k}"></span>${n}</button>`; }).join('')}</div>`;
      return `<h3>${titulo}</h3>${corpo}`;
    }).join('') + (aba === 'pose' ? `<h3>Favoritos</h3><div class="chips" id="favs">${lerFav().map((f, i) => `<button data-fav="${i}">Combinação ${i + 1}</button>`).join('') || '<span class="pequeno">Toque no coração para guardar uma combinação.</span>'}</div>` : '');
    // miniaturas 3D de cada peça, desenhadas aos poucos para não travar
    const passo = () => { const item = fila.shift(); if (!item || !el.isConnected) return; const [chave, k, quadro] = item, alvo = painelOp.querySelector(`[data-mini="${chave}|${k}"]`);
      if (alvo) { const url = ctx.retrato({ ...atual, [chave]: k, pose: 'parado' }, quadro, 144, 144); if (url) { const img = new Image(); img.alt = ''; img.src = url; alvo.replaceWith(img); } } setTimeout(passo, 16); };
    setTimeout(passo, 30);
  }
  painelOp.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]'); if (b) return mudar(b.dataset.k, b.dataset.v);
    const a = e.target.closest('[data-acao]'); if (a) { const n = a.dataset.acao; if (n === 'danca') { ctx.boneco.loop = ctx.boneco.loop === 'danca' ? null : 'danca'; } else ctx.boneco.tocar(n); return; }
    const f = e.target.closest('[data-fav]'); if (f) { const fav = lerFav()[Number(f.dataset.fav)]; if (fav) { historia.push({ ...atual }); futuro = []; atual = { ...PADRAO, ...fav }; montar(true); desenhar(); } }
  });
  painelOp.addEventListener('change', (e) => { const m = e.target.dataset.m; if (m) mudar(m, e.target.checked); });
  $('.abas', el).addEventListener('click', (e) => { const b = e.target.closest('[data-aba]'); if (!b) return; aba = b.dataset.aba; som.efeito('clique'); const perto = ['rosto', 'cabelo', 'acess'].includes(aba) ? 0.75 : 0; if (perto !== zoom) { zoom = perto; camera(); } desenhar(); });
  $('#desf', el).onclick = () => { if (!historia.length) return; futuro.push({ ...atual }); atual = historia.pop(); montar(true); desenhar(); };
  $('#ref', el).onclick = () => { if (!futuro.length) return; historia.push({ ...atual }); atual = futuro.pop(); montar(true); desenhar(); };
  $('#sorte', el).onclick = () => { historia.push({ ...atual }); futuro = []; atual = { ...aleatorio(), pele: atual.pele }; montar(true); desenhar(); };
  $('#zoom', el).onclick = () => { zoom = zoom > 0.4 ? 0 : 0.85; camera(); };
  $('#fav', el).onclick = () => { const f = lerFav(); f.unshift({ ...atual }); try { localStorage.setItem('so_favoritos', JSON.stringify(f.slice(0, 6))); avisar('Combinação guardada nos favoritos (aba Poses).'); } catch { avisar('Não foi possível guardar neste aparelho.', true); } if (aba === 'pose') desenhar(); };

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
  $('#sair', el)?.addEventListener('click', async () => { if (JSON.stringify(atual) !== salvo) { const { confirmar } = await import('./nucleo.js'); if (!(await confirmar('Sair sem salvar?', 'As mudanças no personagem serão perdidas.', 'Sair sem salvar'))) return; } sair(aoSair); });
  $('#salvar', el).onclick = async (e) => {
    e.target.disabled = true;
    try { await api('PUT', '/api/eu/avatar', { avatar: atual }); await ctx.recarregar(); salvo = JSON.stringify(atual); }
    catch (err) { e.target.disabled = false; return avisar(err.message, true); }
    zoom = 0; camera(0.6); ctx.boneco.loop = null; ctx.boneco.tocar('comemorar'); som.efeito('magia'); avisar('Visual salvo! Ficou incrível.');
    setTimeout(() => sair(aoSalvar), 2300);
  };
  desenhar();
}
