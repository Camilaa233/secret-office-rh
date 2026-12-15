// A gincana do amigo secreto: mapa do escritório, passaporte de selos, croissants dourados e a atividade de cada sala.
import { som } from './audio.js';
import { $, $$, esc, reais, api, avisar, painel, icone } from './nucleo.js';
import { prefs } from './palco.js';
import { SALAS, criarAmbientes } from './v7/ambientes.js';
import { avatarDe, OFICIAIS } from './v7/boneco.js';

const ORDEM = ['rh', 'recepcao', 'corredor', 'treinamento', 'copa', 'lab', 'administrativo', 'reservada'];
const MISSOES = {
  rh: ['RH', 'Monte o seu personagem no camarim', 'cabide'], recepcao: ['Recepção', SALAS.recepcao.missao, 'relogio'], corredor: ['Corredor', SALAS.corredor.missao, 'porta'], treinamento: ['Treinamento', SALAS.treinamento.missao, 'lupa'],
  copa: ['Copa', SALAS.copa.missao, 'coracao'], lab: ['Lab de Pessoas', SALAS.lab.missao, 'presente'], administrativo: ['Administrativo', SALAS.administrativo.missao, 'livro'], reservada: ['Sala reservada', SALAS.reservada.missao, 'escudo'],
};
const ATIVIDADE = { rh: 'Camarim e árvore', recepcao: 'Calendário do Advento', corredor: 'Ponto natalino', treinamento: 'Quem será? e memória', copa: 'Cafezinho da equipe', lab: 'Oficina de presentes', administrativo: 'Mural de curiosidades', reservada: 'Cofre do segredo' };
const TITULOS = [[0, 'Estagiário(a) do Noel'], [20, 'Ajudante de embrulho'], [45, 'Duende júnior'], [70, 'Duende pleno'], [95, 'Duende sênior'], [120, 'Chefe de RH do Polo Norte']];
const ADVENTO = ['Desafio: elogie alguém da equipe antes do almoço.', 'Dica: olhe as três curiosidades de quem você tirou. A resposta quase sempre está lá.', 'Desafio: dê bom dia cantando o final.', 'Presente bom não precisa ser caro. Precisa ter cara da pessoa.', 'Desafio: ofereça um café para quem você menos conversa.', 'Dica: confira o tamanho e a cor preferida antes de comprar.', 'Desafio: deixe um recado gentil na mesa de alguém.', 'Dica: guarde a nota de troca dentro do embrulho.', 'Desafio: descubra a música de Natal favorita de um colega.', 'Cartão escrito à mão vale metade do presente.', 'Desafio: conte uma história engraçada de um Natal seu.', 'Dica: compre com uma semana de folga e fuja do shopping lotado.', 'Desafio: aprenda o nome do pet de alguém.', 'Dica: mande uma carta anônima perguntando o que a pessoa prefere.', 'Desafio: agradeça a quem te ajudou neste ano.', 'Nada de spoiler! Guarde o nome até o grande dia.', 'Desafio: use algo vermelho ou verde hoje.', 'Dica: caixa pequena dentro de caixa grande rende ótimas risadas.', 'Desafio: tire uma selfie com o escritório enfeitado.', 'Dica: ensaie a frase de revelação. “O meu amigo secreto é...”', 'Desafio: leve um docinho para dividir.', 'Dica: confira se o presente está com etiqueta e sem preço.', 'Desafio: abrace alguém bem apertado.', 'Chegou o grande dia! Feliz Natal, com carinho, do nosso RH.'];
const SORTE = ['Alguém do escritório vai te surpreender com um café.', 'O seu presente já está a caminho. Ou ainda no carrinho.', 'Meias não são um presente ruim. São um presente quentinho.', 'Cuidado: quem tirou você é ótimo em disfarçar.', 'Um elogio seu vai salvar o dia de alguém hoje.', 'A próxima reunião poderia ter sido um panetone.', 'Você vai acertar em cheio no presente.', 'Desconfie de quem perguntar o tamanho do seu pé.', 'Um colega está de olho na sua lista agora mesmo.', 'Quem come o último croissant lava a louça.'];
const IDEIAS = { Caneca: 'Uma caneca com a cara da pessoa, com um pacotinho de café junto.', Livro: 'Um livro do assunto que ela não para de comentar.', Chocolate: 'Uma caixa de bombons artesanais. Não tem erro.', Planta: 'Uma suculenta ou um vasinho fácil de cuidar.', Vela: 'Uma vela perfumada para relaxar depois do expediente.', Meias: 'Meias divertidas. Sim, é um clássico.', Jogo: 'Um jogo de cartas para jogar com a família.', Perfume: 'Um sabonete ou hidratante com um cheirinho bom.', Caderno: 'Um caderno bonito e uma caneta gostosa de escrever.', Garrafa: 'Uma garrafa térmica para a mesa de trabalho.', Cesta: 'Uma cestinha com pães, geleia e croissants.', Surpresa: 'Pergunte pelo correio anônimo. Quem não arrisca não petisca!' };
const FRASES = {
  arvoreDica: ['Etiqueta nº 1: nunca conte quem você tirou. Nem para o seu melhor amigo.', 'Etiqueta nº 2: se errar o tamanho, sorria e ofereça a troca.', 'Etiqueta nº 3: presente se entrega olhando no olho.'], agua: ['Glub, glub. Hidratação é tudo, até no Natal.'], uniformes: ['Uniformes P, M, G e GG. Para o Noel, só XG.'], casinha: ['Croc! Alguém já mordeu a chaminé...', 'A casinha resiste. Por enquanto.'], sanduicheira: ['Misto quente saindo em 3 minutos!'],
  geladeira: ['Dentro: panetone, pernil e um pote sem nome. Não abra o pote.', 'Bilhete na porta: “Quem pegou meu iogurte está na lista dos levados”.'], pacote: ['Chac, chac... parece uma caneca. Ou um mistério.', 'Está leve demais. Será um vale-abraço?'], ventilador: ['Vuuuuum! Voaram três etiquetas de presente.'], pilha: ['Contei 47. Ou 48. Um deles se mexeu.'], meias: ['Dentro da meia: uma bala, um clipe e um bilhete escrito “psiu”.'], planta: ['Espada-de-são-jorge em dia. Amigo secreto protegido.'], cadeira: ['Pode sentar. A entrevista com o Papai Noel começa em 5 minutos.'], microfone: ['“Alô, som! Feliz Natal, equipe Dona Deôla!”'],
  retrato: ['Ele está de olhos vendados, mas viu tudo no dia do sorteio.', 'O quadro sussurra: “é alguém que gosta de café”.', 'O quadro jurou segredo. E leva o trabalho a sério.'],
};
const sorteado = (l) => l[Math.floor(Math.random() * l.length)], embaralhar = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

export function criarJogo(ctx, { acionar, voltar, vistaGeral }) {
  ctx.amb = ctx.palco ? criarAmbientes(ctx.palco) : null; if (ctx.amb) ctx.palco.scene.add(ctx.amb.grupo);
  // ---------- progresso (guardado neste aparelho, separado por pessoa) ----------
  const chave = () => 'so_gincana_' + (ctx.estado?.eu?.id || 'visita'); let dadosDe = null, dados = null;
  function ler() { const k = chave(); if (dadosDe !== k) { dadosDe = k; try { dados = JSON.parse(localStorage.getItem(k)) || {}; } catch { dados = {}; } dados = { feitas: {}, achados: {}, gavetas: {}, pontos: {}, ...dados }; } return dados; }
  function gravar() { try { localStorage.setItem(chave(), JSON.stringify(dados)); } catch { /* sem armazenamento */ } }
  function feita(id) {
    const e = ctx.estado, d = ler(); if (!e?.eu) return false;
    if (id === 'rh') return !!(e.eu.avatar && Object.keys(e.eu.avatar).length);
    if (id === 'lab') return (e.presentes || []).length >= 3;
    if (id === 'administrativo') return (e.eu.curiosidades || []).filter((c) => c?.trim()).length >= 3;
    if (id === 'reservada') return !!e.segredo?.visto;
    return !!d.feitas[id];
  }
  const selos = () => ORDEM.filter(feita).length, achados = () => Object.keys(ler().achados).length, pontos = () => selos() * 12 + achados() * 3 + Math.min(24, Object.keys(ler().gavetas).length) + Math.min(24, Object.keys(ler().pontos).length);
  const titulo = () => TITULOS.filter(([p]) => pontos() >= p).pop()[1];
  function marcar(id) { const d = ler(); if (feita(id)) return false; d.feitas[id] = 1; gravar(); setTimeout(() => { avisar(`Selo “${MISSOES[id][0]}” carimbado no seu passaporte!`, false, 'selo'); ctx.amb?.eu()?.tocar('comemorar'); atualizarHud(); if (selos() === ORDEM.length) final(); }, 500); return true; }
  function final() { som.efeito('magia'); setTimeout(() => painel(`<p class="sub">Passaporte completo</p><h1>Você carimbou todas as salas!</h1><p>Título conquistado: <b>${esc(titulo())}</b>. A equipe inteira agradece a visita.</p><div class="linha fim"><button class="btn" id="ok">Feliz Natal!</button></div>`, { classe: 'estreita', aoFechar: voltar }).el.querySelector('#ok').addEventListener('click', voltar), 1600); }

  // ---------- entrar e sair das salas ----------
  let indo = false;
  async function entrarSala(nome, { rapido = false } = {}) {
    if (nome === 'rh' || !ctx.amb) { ctx.salaAtual = null; ctx.amb?.sair(); return ctx.hub(); }
    if (indo) return; indo = true; const porta = document.createElement('div'); let demora;
    if (!rapido) { porta.className = 'passagem'; porta.innerHTML = `<div><b>${esc(SALAS[nome].nome)}</b><span>Abrindo a porta…</span></div>`; document.body.append(porta); som.efeito('papel'); await new Promise((r) => { demora = setTimeout(r, prefs.reduzido ? 30 : 380); }); }
    try {
      if (!rapido || ctx.amb.nome !== nome) await ctx.amb.entrar(nome, ctx.esc3d.pessoas.map((p) => ({ id: p.id, nome: p.nome, eu: p.eu, chave: p.chave, real: p.real, cargo: p.cargo, avatar: p.avatar, fraseTexto: p.fraseTexto })), !!ler().achados[nome]);
      ctx.salaAtual = nome; $('#telas').replaceChildren(); ctx.mostrarCena('sala'); ctx.amb.zerarGiro();
      if (rapido) ctx.palco.voar(...ctx.amb.vista(), .9); else ctx.palco.posicionar(...ctx.amb.vista());
      hud(); ctx.liberar();
    } catch (e) { console.error(e); avisar('Esta sala não abriu agora. Tente de novo em instantes.', true); if (!ctx.salaAtual) ctx.hub(); } finally { clearTimeout(demora); porta.classList.add('aberta'); setTimeout(() => porta.remove(), 600); indo = false; }
  }
  function hud() {
    const nome = ctx.salaAtual, S = SALAS[nome], ui = $('#ui'), doca = [], vistos = new Set(); for (const [id, r] of S.pts) if (!vistos.has(id) && (id.startsWith('ir:') ? false : !FRASES[id] && id !== 'sino' && id !== 'porta')) { vistos.add(id); doca.push([id, r]); }
    const IC = { advento: 'relogio', ponto: 'relogio', sos: 'presente', quemsera: 'lupa', memoria: 'dados', cafezinho: 'coracao', biscoito: 'estrela', presentes: 'escudo', correio: 'carta', computador: 'pessoa', arvore: 'presente', roleta: 'dados', estante: 'livro', recados: 'carta', mapa: 'lupa' };
    ui.innerHTML = `<div class="topo"><div class="marca"><img src="/marca/icone.png" alt=""><div><b>${esc(S.nome)}</b><span>The Secret Office · Dona Deôla</span></div></div>
      <div class="pilulas"><button class="pilula" data-id="passaporte">Passaporte <b class="selos-n">${selos()}/${ORDEM.length}</b></button><button class="pilula" data-id="ir:rh">Voltar ao RH</button></div></div>
      <div class="missao ${feita(nome) ? 'ok' : ''}"><span class="carimbo" aria-hidden="true">${icone[MISSOES[nome][2]]}</span><div><span class="rot">${feita(nome) ? 'Missão cumprida' : 'Missão desta sala'}</span><p>${esc(S.missao)}</p></div></div>
      <nav class="doca" aria-label="O que fazer nesta sala">${doca.map(([id, r]) => `<button data-id="${id}">${icone[IC[id] || 'estrela']}${esc(r.replace('Placas do Polo Norte', 'Mapa'))}</button>`).join('')}${doca.some(([id]) => id === 'mapa') ? '' : `<button data-id="mapa">${icone.porta}Outras salas</button>`}</nav>`;
    ui.onclick = (ev) => { const b = ev.target.closest('[data-id]'); if (!b) return; som.efeito('clique'); acionar({ id: b.dataset.id }, ctx.amb.pontos.find((p) => p.userData.ponto?.id === b.dataset.id)); };
    if (!ler().dicaSala) { avisar('Arraste para olhar em volta e clique nos objetos da sala.'); ler().dicaSala = 1; gravar(); }
  }
  function atualizarHud() { if (ctx.salaAtual && ctx.cena === 'sala' && $('#ui .missao')) hud(); else for (const n of $$('.selos-n')) n.textContent = `${selos()}/${ORDEM.length}`; }

  // ---------- mapa e passaporte ----------
  function painelMapa() {
    const aqui = ctx.salaAtual || 'rh', sala = (id) => `<button class="comodo c-${id} ${id === aqui ? 'aqui' : ''} ${feita(id) ? 'feito' : ''}" data-s="${id}"><span class="ic">${icone[MISSOES[id][2]]}</span><b>${esc(MISSOES[id][0])}</b><span>${esc(ATIVIDADE[id])}</span>${feita(id) ? '<i class="selo-mini">Selo</i>' : ''}${id === aqui ? '<em>Você está aqui</em>' : ''}</button>`;
    const { el } = painel(`<p class="sub">Planta do escritório</p><h1>Para onde vamos?</h1><div class="planta">${ORDEM.map(sala).join('')}</div>
      <div class="linha entre"><p class="pequeno" style="margin:0">${selos()} de ${ORDEM.length} selos · ${achados()} de ${Object.keys(SALAS).length} croissants dourados</p><button class="btn claro mini" id="pp">Abrir passaporte</button></div>`, { classe: 'larga', aoFechar: voltar });
    $('.planta', el).onclick = (ev) => { const b = ev.target.closest('[data-s]'); if (!b) return; if (b.dataset.s === aqui) return voltar(); entrarSala(b.dataset.s); }; $('#pp', el).onclick = painelPassaporte;
  }
  function painelPassaporte() {
    const n = pontos(), prox = TITULOS.find(([p]) => p > n), nomes = Object.keys(SALAS);
    const { el } = painel(`<p class="sub">Passaporte natalino</p><div class="linha entre"><h1 style="margin:0">${esc(titulo())}</h1><div class="pontos"><b>${n}</b><span>pontos</span></div></div>
      <div class="barra"><i style="width:${Math.min(100, n / 120 * 100)}%"></i></div><p class="pequeno">${prox ? `Faltam ${prox[0] - n} pontos para “${prox[1]}”.` : 'Você chegou ao topo da carreira natalina!'}</p>
      <div class="paginas">${ORDEM.map((id) => `<button class="visto ${feita(id) ? 'feito' : ''}" data-s="${id}"><span class="carimbo">${icone[MISSOES[id][2]]}</span><div><b>${esc(MISSOES[id][0])}</b><span>${esc(MISSOES[id][1])}</span></div></button>`).join('')}</div>
      <h3>Caça ao croissant dourado</h3><p class="pequeno">Há um escondido em cada sala nova. Cada um vale 3 pontos.</p><div class="croissants">${nomes.map((s) => `<span class="${ler().achados[s] ? 'tem' : ''}" title="${esc(SALAS[s].nome)}">🥐</span>`).join('')}</div>
      <p class="pequeno">O passaporte fica guardado neste aparelho. Suas curiosidades, presentes e cartas continuam guardados no site.</p>`, { classe: 'larga', aoFechar: voltar });
    $('.paginas', el).onclick = (ev) => { const b = ev.target.closest('[data-s]'); if (b) entrarSala(b.dataset.s); };
  }

  // ---------- recepção ----------
  function painelAdvento() {
    const d = new Date(), ano = 2026, liberado = d.getFullYear() > ano ? 24 : d.getFullYear() < ano || d.getMonth() < 11 ? 0 : Math.min(24, d.getDate()), abertas = ler().gavetas, cores = ['v', 'g', 'o', 'c', 'm'], ordem = [13, 4, 20, 8, 1, 17, 11, 23, 6, 15, 3, 19, 22, 9, 14, 2, 18, 7, 24, 12, 5, 21, 10, 16];
    const { el } = painel(`<p class="sub">Recepção</p><h1>Calendário do Advento</h1><p>${liberado ? 'Uma gaveta por dia até o Natal. Abra a de hoje e as que ficaram para trás.' : 'As gavetas destrancam no dia 1º de dezembro.'}</p>
      <div class="advento">${ordem.map((n, i) => `<button class="${cores[(i * 7 + (i >> 2)) % 5]} ${abertas[n] ? 'aberta' : ''} ${n === liberado ? 'hoje' : ''}" data-n="${n}" ${n > liberado ? 'disabled' : ''} aria-label="Gaveta ${n}${n > liberado ? ', trancada' : ''}">${n}</button>`).join('')}</div><div class="bilhete" id="bil" role="status">${liberado ? 'Toque em uma gaveta.' : ''}</div>`, { aoFechar: voltar });
    $('.advento', el).onclick = (ev) => { const b = ev.target.closest('[data-n]'); if (!b || b.disabled) return; const n = Number(b.dataset.n); b.classList.add('aberta'); som.efeito(abertas[n] ? 'papel' : 'magia'); $('#bil', el).innerHTML = `<b>Dia ${n}</b><p>${esc(ADVENTO[n - 1])}</p>`; abertas[n] = 1; gravar(); if (n === liberado) marcar('recepcao'); else atualizarHud(); };
  }
  // ---------- corredor ----------
  function painelPonto() {
    const p = ler().pontos, h = hoje(), ja = !!p[h]; let seq = 0; for (const d = new Date(); ; d.setDate(d.getDate() - 1)) { if (p[`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`]) seq++; else if (seq || d.toDateString() !== new Date().toDateString()) break; else if (!ja) { const o = new Date(); o.setDate(o.getDate() - 1); if (!p[`${o.getFullYear()}-${o.getMonth() + 1}-${o.getDate()}`]) break; } }
    const { el } = painel(`<p class="sub">Ponto natalino</p><h1>${ja ? 'Ponto de hoje batido!' : 'Bateu o espírito de Natal?'}</h1><div class="relogio-ponto"><b>${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</b><span>${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span></div>
      <p style="text-align:center">${seq ? `Sequência de <b>${seq} ${seq === 1 ? 'dia' : 'dias'}</b> no espírito natalino.` : 'Comece hoje a sua sequência.'}</p><div class="linha fim" style="justify-content:center"><button class="btn" id="bater" ${ja ? 'disabled' : ''}>${ja ? 'Volte amanhã' : 'Bater o ponto'}</button></div>`, { classe: 'estreita', aoFechar: voltar });
    $('#bater', el).onclick = () => { p[h] = 1; gravar(); som.efeito('carimbo'); if (!marcar('corredor')) avisar('Ponto batido. Bom trabalho e boas festas!', false, 'selo'); painelPonto(); };
  }
  function painelSOS() {
    const ev = ctx.estado.evento; const { el } = painel(`<p class="sub">Kit de primeiros socorros</p><h1>Socorro, estou sem ideia!</h1><ol class="sos"><li><b>Respire.</b> O presente precisa custar entre ${reais(ev.valor_min)} e ${reais(ev.valor_max)}, nada além disso.</li><li><b>Investigue.</b> Leia as curiosidades e a lista de quem você tirou no cofre.</li><li><b>Pergunte sem se entregar.</b> O correio anônimo existe para isso.</li><li><b>Gire a roleta.</b> Ela fica no Lab de Pessoas e sempre tem uma sugestão.</li></ol>
      <div class="linha fim"><button class="btn claro mini" data-s="reservada">Ir ao cofre</button><button class="btn mini" data-s="lab">Ir à roleta</button></div>`, { classe: 'estreita', aoFechar: voltar });
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) entrarSala(b.dataset.s); });
  }
  // ---------- treinamento: jogo da memória com a equipe ----------
  function painelMemoria() {
    const base = embaralhar(OFICIAIS).slice(0, 6), cartas = embaralhar([...base, ...base]); let abertas = [], pares = 0, jogadas = 0, trava = false;
    const { el } = painel(`<p class="sub">Caixas misteriosas</p><div class="linha entre"><h1 style="margin:0">Memória da equipe</h1><span class="pilula" id="jog" style="cursor:default">0 jogadas</span></div><p>Encontre os pares. Cada caixa esconde alguém do RH.</p>
      <div class="memoria">${cartas.map((c, i) => `<button data-i="${i}" aria-label="Caixa ${i + 1}"><span class="frente">${icone.presente}</span><span class="verso"><img alt="${esc(c.nome)}" src="${ctx.retrato(avatarDe({ nome: c.nome, avatar: c.avatar }), 'rosto', 200, 200)}"><b>${esc(c.nome.split(' ')[0])}</b></span></button>`).join('')}</div><div id="fim"></div>`, { classe: 'larga', aoFechar: voltar });
    $('.memoria', el).onclick = (ev) => {
      const b = ev.target.closest('[data-i]'); if (!b || trava || b.classList.contains('virada')) return; b.classList.add('virada'); som.efeito('papel'); abertas.push(b); if (abertas.length < 2) return;
      jogadas++; $('#jog', el).textContent = `${jogadas} ${jogadas === 1 ? 'jogada' : 'jogadas'}`; const [x, y] = abertas; abertas = [];
      if (cartas[x.dataset.i] === cartas[y.dataset.i]) { x.classList.add('par'); y.classList.add('par'); pares++; som.efeito('troca'); if (pares === base.length) { som.efeito('magia'); const d = ler(); const rec = !d.recorde || jogadas < d.recorde; if (rec) d.recorde = jogadas; gravar(); $('#fim', el).innerHTML = `<div class="linha entre"><p><b>Equipe completa em ${jogadas} jogadas!</b> ${rec ? 'É o seu recorde.' : `Seu recorde é ${d.recorde}.`}</p><button class="btn" id="dn">Jogar de novo</button></div>`; $('#dn', el).onclick = painelMemoria; marcar('treinamento'); } }
      else { trava = true; setTimeout(() => { x.classList.remove('virada'); y.classList.remove('virada'); trava = false; }, 850); }
    };
  }
  // ---------- copa ----------
  function painelCafezinho() {
    const reaisP = ctx.esc3d.pessoas.filter((p) => !p.eu), itens = [['cafe', '☕', 'Cafezinho'], ['croissant', '🥐', 'Croissant'], ['biscoito', '🍪', 'Biscoito de Natal']]; let item = 'cafe';
    const { el, fechar } = painel(`<p class="sub">Copa</p><h1>Cafezinho da equipe</h1><p>Escolha um agrado e quem vai receber. A pessoa vê o seu nome e ganha um aviso no escritório.</p><div class="chips" id="it">${itens.map(([k, e, n], i) => `<button data-k="${k}" aria-pressed="${!i}">${e} ${n}</button>`).join('')}</div>
      <div class="silhuetas equipe">${reaisP.map((p) => `<button data-p="${esc(p.id)}"><img alt="" src="${ctx.retrato(p.avatar, 'rosto', 180, 200)}"><span>${esc(p.nome.split(' ')[0])}</span></button>`).join('')}</div>`, { classe: 'larga', aoFechar: voltar });
    $('#it', el).onclick = (ev) => { const b = ev.target.closest('[data-k]'); if (!b) return; item = b.dataset.k; $$('button', $('#it', el)).forEach((x) => x.setAttribute('aria-pressed', x === b)); };
    $('.equipe', el).onclick = async (ev) => {
      const b = ev.target.closest('[data-p]'); if (!b) return; const p = reaisP.find((x) => x.id === b.dataset.p), nome = p.nome.split(' ')[0], que = itens.find(([k]) => k === item)[2];
      try { if (p.real) await api('POST', '/api/interacoes', { para: p.id, tipo: 'presente', item }); } catch (e) { return avisar(e.message, true); }
      fechar(); ctx.amb.eu()?.tocar('entregar'); ctx.amb.falar(p.real ? `${que} para ${nome}? Deixa comigo!` : `${nome} ainda não chegou. Guardo na garrafa térmica!`); som.efeito('magia'); avisar(p.real ? `${que} a caminho de ${nome}!` : `${nome} ainda não entrou no site. O ${que.toLowerCase()} fica guardado na copa.`, false, 'presente'); marcar('copa');
    };
  }
  function painelBiscoito() {
    const { el } = painel(`<p class="sub">Copa</p><h1>Biscoito da sorte</h1><button class="biscoito" aria-label="Quebrar o biscoito"><i></i><i></i></button><div class="bilhete" id="bil" role="status">Toque no biscoito para quebrar.</div>`, { classe: 'estreita', aoFechar: voltar });
    $('.biscoito', el).onclick = (ev) => { const b = ev.currentTarget; b.classList.remove('quebrado'); void b.offsetWidth; b.classList.add('quebrado'); som.efeito('papel'); $('#bil', el).innerHTML = `<p>“${esc(sorteado(SORTE))}”</p>`; };
  }
  // ---------- lab: roleta de ideias ----------
  function painelRoleta() {
    const nomes = Object.keys(IDEIAS), cores = ['#a3242a', '#f5ebdd', '#2f6b45', '#d6a64a'], ev = ctx.estado.evento; let ang = 0, girando = false;
    const pt = (a, r) => [150 + Math.sin(a) * r, 150 - Math.cos(a) * r].map((v) => v.toFixed(1)).join(' '), fat = nomes.map((n, i) => { const a = (i - .5) * Math.PI / 6, b = (i + .5) * Math.PI / 6; return `<path d="M150 150L${pt(a, 144)}A144 144 0 0 1 ${pt(b, 144)}Z" fill="${cores[i % 4]}" stroke="#5d3220" stroke-width="1.5"/><text transform="rotate(${i * 30} 150 150)" x="150" y="38" text-anchor="middle" fill="${i % 2 ? '#4a2a16' : '#fff6ea'}">${n}</text>`; }).join('');
    const { el } = painel(`<p class="sub">Lab de Pessoas</p><h1>Roleta de ideias</h1><div class="roleta"><b aria-hidden="true"></b><svg viewBox="0 0 300 300" role="img" aria-label="Roleta com ideias de presente"><g>${fat}</g><circle cx="150" cy="150" r="17" fill="#d6a64a" stroke="#5d3220" stroke-width="3"/></svg></div><div class="bilhete" id="bil" role="status">Presentes entre ${reais(ev.valor_min)} e ${reais(ev.valor_max)}.</div><div class="linha fim" style="justify-content:center"><button class="btn" id="gir">Girar</button></div>`, { classe: 'estreita', aoFechar: voltar });
    $('#gir', el).onclick = () => {
      if (girando) return; girando = true; const k = Math.floor(Math.random() * 12), g = $('.roleta g', el), alvo = ang - ((ang % 360) + 360) % 360 + 360 * (prefs.reduzido ? 1 : 5) + (360 - k * 30) % 360 + (Math.random() - .5) * 18; ang = alvo; g.style.transform = `rotate(${alvo}deg)`; som.efeito('tambor');
      setTimeout(() => { girando = false; som.efeito('magia'); const b = $('#bil', el); if (b) b.innerHTML = `<b>${nomes[k]}</b><p>${esc(IDEIAS[nomes[k]])}</p>`; }, prefs.reduzido ? 100 : 4200);
    };
  }
  // ---------- administrativo: recados recebidos ----------
  async function painelRecados() {
    let l = []; try { l = (await api('GET', '/api/interacoes')).lista || []; } catch (e) { return avisar(e.message, true); }
    const T = { coracao: 'te mandou um coração', presente: 'te mandou um agrado', danca: 'te chamou para dançar', aceno: 'acenou para você', cumprimento: 'te cumprimentou', abraco: 'te mandou um abraço', foto: 'tirou uma foto com você', brincadeira: 'brincou de adivinhar suas curiosidades' };
    painel(`<p class="sub">Administrativo</p><h1>O que chegou para você</h1>${l.length ? `<ul class="limpa recados">${l.slice(0, 20).map((i) => `<li><b>${esc(i.de_nome.split(' ')[0])}</b> ${i.tipo === 'recado' ? `escreveu: “${esc(i.texto)}”` : esc(T[i.tipo] || 'interagiu com você')}</li>`).join('')}</ul>` : '<p>Nada por aqui ainda. Que tal mandar o primeiro? Clique em um colega no RH ou passe na copa.</p>'}`, { classe: 'estreita', aoFechar: voltar });
  }

  function achou(obj) { const n = ctx.salaAtual, d = ler(); if (d.achados[n]) return; d.achados[n] = 1; gravar(); ctx.amb.pegarAchado(); som.efeito('magia'); ctx.amb.eu()?.tocar('comemorar'); void obj; const k = achados(), t = Object.keys(SALAS).length; avisar(k === t ? 'Você achou todos os croissants dourados! A Dona Deôla está orgulhosa.' : `Croissant dourado encontrado! ${k} de ${t}.`, false, 'selo'); atualizarHud(); }

  /** Trata os objetos das salas novas. Devolve true quando o clique foi resolvido aqui. */
  async function tratar(ponto, obj) {
    const id = ponto.id;
    if (id.startsWith('ir:')) { entrarSala(id.slice(3)); return true; }
    if (id === 'mapa') { painelMapa(); return true; } if (id === 'passaporte') { painelPassaporte(); return true; }
    if (!ctx.salaAtual) return false;
    if (id === 'achado') { achou(obj); return true; }
    if (id === 'sino') { som.efeito('sino'); for (const p of ctx.amb.pessoas) p.b.tocar('acenar'); return true; }
    if (id === 'pessoa') { if (ponto.pessoa.eu) ctx.amb.eu()?.tocar(sorteado(['acenar', 'rir', 'comemorar'])); else { ctx.amb.falar(sorteado(SALAS[ctx.salaAtual].falas)); ctx.amb.dono()?.b.tocar('acenar'); } return true; }
    if (FRASES[id]) { const f = sorteado(FRASES[id]); som.efeito(id === 'pacote' ? 'troca' : 'clique'); if (id === 'microfone') { ctx.amb.eu()?.falar(f, 4); som.efeito('sino'); } else avisar(f); if (id === 'agua') ctx.amb.eu()?.tocar('cafe'); return true; }
    const A = { advento: painelAdvento, ponto: painelPonto, sos: painelSOS, memoria: painelMemoria, cafezinho: painelCafezinho, biscoito: painelBiscoito, roleta: painelRoleta, recados: painelRecados }[id]; if (!A) return false;
    const v = obj && ctx.amb.foco(obj); if (v) { ctx.travar(); await ctx.palco.voar(...v, .9); } A(); return true;
  }
  void vistaGeral;
  return { entrarSala, tratar, marcar, hud, selos, total: ORDEM.length, painelMapa };
}
