// Área da organização: separada do escritório. Nunca mostra quem tirou quem.
import { $, $$, esc, api, avisar, limparTelas, aoEnviar, confirmar } from './nucleo.js';
import { painelFicticio } from './ficticio.js';

const local = (iso) => { if (!iso) return ''; const d = new Date(iso); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
export async function abrirAdmin(ctx, aoSair) {
  let d; try { d = await api('GET', '/api/admin/painel'); } catch (e) { avisar(e.message, true); return aoSair(); }
  limparTelas();
  const el = document.createElement('div'); el.className = 'admin'; $('#telas').append(el);
  const ps = d.participantes, ativos = ps.filter((p) => p.participa), ev = d.evento, nome = (id) => ps.find((p) => p.id === id)?.nome || '?';
  const pend = { acesso: ativos.filter((p) => !p.acessou), personagem: ativos.filter((p) => !p.personagem), curiosidades: ativos.filter((p) => !p.curiosidades), presentes: ativos.filter((p) => !p.presentes) };
  const chip = (ok, t) => `<span class="${ok ? 'ok' : ''}">${ok ? '✓' : '·'} ${t}</span>`;
  el.innerHTML = `<header><h1>Organização · The Secret Office</h1><button class="btn claro mini" id="sair" style="color:#F5EBDD;box-shadow:inset 0 0 0 2px #F5EBDD">Voltar ao escritório</button></header>
  <section><div class="resumo"><div><b>${ativos.length}</b>participantes</div><div><b>${ativos.length - pend.acesso.length}</b>já acessaram</div><div><b>${ativos.length - pend.personagem.length}</b>com personagem</div><div><b>${ativos.length - pend.curiosidades.length}</b>com curiosidades</div><div><b>${ativos.length - pend.presentes.length}</b>com sugestões</div>${ev.sorteado ? `<div><b>${ativos.filter((p) => p.viu_resultado).length}</b>viram o resultado</div>` : ''}</div></section>
  <section><div class="bloco"><h2>Sorteio</h2>${ev.sorteado
    ? `<p><span class="etiqueta ouro">Oficializado</span> em ${new Date(ev.sorteado_em).toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' })}. O resultado é definitivo e cada pessoa vê apenas o próprio.</p><p class="pequeno">Por segurança, esta área não mostra quem tirou quem.</p>`
    : `<p>O sorteio acontece uma única vez, para todos ao mesmo tempo, e não pode ser desfeito.</p>
       <ul class="limpa"><li>${ativos.length} participante(s) na lista${ativos.length < 2 ? ' — são necessários pelo menos 2' : ''}</li>${Object.entries({ acesso: 'ainda não acessaram', personagem: 'sem personagem', curiosidades: 'sem curiosidades', presentes: 'sem sugestões de presente' }).filter(([k]) => pend[k].length).map(([k, t]) => `<li>${pend[k].length} ${t}: <span class="pequeno">${esc(pend[k].map((p) => p.nome).join(', '))}</span></li>`).join('') || '<li>Nenhuma pendência. Tudo pronto!</li>'}</ul>
       <div class="linha fim"><button class="btn claro" id="ficticio">Testar com sorteio fictício</button><button class="btn" id="sortear" ${ativos.length < 2 ? 'disabled' : ''}>Oficializar o sorteio</button></div>`}</div></section>
  <section><div class="bloco"><h2>Participantes</h2>
    ${ev.sorteado ? '' : `<form id="novo" class="linha"><input name="nome" type="text" placeholder="Nome completo" maxlength="80" required style="flex:1;min-width:200px" aria-label="Nome da pessoa"><button class="btn verde mini" type="submit">Cadastrar e gerar convite</button></form><div id="convite"></div>`}
    ${ps.map((p) => `<div class="pessoa"><div><b>${esc(p.nome)}</b> ${p.admin ? '<span class="etiqueta">organização</span>' : ''} ${p.participa ? '' : '<span class="etiqueta verm">não participa</span>'}<br><span class="pequeno">usuário: ${esc(p.usuario)}${p.convite_pendente ? ' · convite pendente' : ''}</span></div>
      <div class="estado">${chip(p.acessou, 'acessou')}${chip(p.personagem, 'personagem')}${chip(p.curiosidades, 'curiosidades')}${chip(p.presentes > 0, p.presentes + ' sugestões')}${ev.sorteado && p.participa ? chip(p.viu_resultado, 'viu o resultado') : ''}</div>
      <div class="linha"><button class="link" data-a="convite" data-id="${p.id}">Novo convite</button>${ev.sorteado ? '' : `<button class="link" data-a="participa" data-id="${p.id}">${p.participa ? 'Tirar do sorteio' : 'Incluir no sorteio'}</button>${p.admin ? '' : `<button class="link" data-a="remover" data-id="${p.id}">Remover</button>`}`}</div></div>`).join('')}</div></section>
  <section><div class="bloco"><h2>Evento</h2><form id="evento"><div class="grade2">
    <div><label>Data e horário da revelação</label><input type="datetime-local" name="data_revelacao" value="${local(ev.data_revelacao)}"></div>
    <div><label>Prazo para preencher curiosidades e presentes</label><input type="datetime-local" name="prazo_preenchimento" value="${local(ev.prazo_preenchimento)}"></div>
    <div><label>Valor mínimo (R$)</label><input type="number" name="valor_min" min="1" value="${ev.valor_min}" required></div><div><label>Valor máximo (R$)</label><input type="number" name="valor_max" min="1" value="${ev.valor_max}" required></div></div>
    <p class="erro" role="alert"></p><div class="linha fim"><button class="btn verde mini" type="submit">Guardar</button></div></form></div></section>
  ${ev.sorteado ? '' : `<section><div class="bloco"><h2>Restrições do sorteio (opcional)</h2><p class="pequeno">Use se alguém não deve tirar uma pessoa específica. O sistema confere se ainda existe um sorteio possível.</p>
    <form id="restr" class="linha"><select name="quem" aria-label="Quem">${ativos.map((p) => `<option value="${p.id}">${esc(p.nome)}</option>`).join('')}</select><span>não tira</span><select name="nao" aria-label="Não tira">${ativos.map((p) => `<option value="${p.id}">${esc(p.nome)}</option>`).join('')}</select><button class="btn verde mini" type="submit">Adicionar</button></form>
    <ul class="limpa">${d.restricoes.map((r, i) => `<li>${esc(nome(r.quem))} não tira ${esc(nome(r.nao_tira))} <button class="link" data-a="tirar-restr" data-i="${i}">remover</button></li>`).join('') || '<li>Nenhuma restrição.</li>'}</ul></div></section>`}
  <section><div class="bloco"><h2>Cartas denunciadas</h2>${d.denuncias.length ? d.denuncias.map((m) => `<div class="pessoa"><div style="grid-column:1/3">“${esc(m.texto)}”<br><span class="pequeno">${new Date(m.criado_em).toLocaleString('pt-BR')} · remetente não identificado</span></div><button class="link" data-a="ocultar" data-id="${m.id}" data-v="${m.oculta ? 0 : 1}">${m.oculta ? 'Mostrar de novo' : 'Ocultar carta'}</button></div>`).join('') : '<p class="pequeno">Nenhuma denúncia.</p>'}</div></section>`;
  const recarregar = () => abrirAdmin(ctx, aoSair);
  const tentar = async (fn) => { try { await fn(); await recarregar(); } catch (e) { avisar(e.message, true); } };
  const mostrarConvite = (r, n) => { const link = `${location.origin}/#convite=${r.convite}`; const c = document.createElement('div'); c.className = 'bloco'; c.style.margin = '12px 0'; c.innerHTML = `<p><b>Convite de ${esc(n)}</b> (usuário: ${esc(r.usuario)}). Envie este link só para a pessoa. Ele vale uma vez e não aparece de novo.</p><code class="codigo">${esc(link)}</code><button class="btn verde mini">Copiar link</button>`; $('button', c).onclick = async () => { try { await navigator.clipboard.writeText(link); avisar('Link copiado.'); } catch { avisar('Selecione e copie o link manualmente.'); } }; ($('#convite', el) || $('.bloco', el)).prepend(c); c.scrollIntoView({ block: 'center' }); };
  $('#sair', el).onclick = async () => { await ctx.recarregar(); aoSair(); };
  if ($('#novo', el)) aoEnviar($('#novo', el), async (f) => { const r = await api('POST', '/api/admin/participantes', { nome: f.nome }); mostrarConviteDepois = [r, f.nome]; await recarregar(); });
  aoEnviar($('#evento', el), async (f) => { await api('PUT', '/api/admin/evento', { ...f, data_revelacao: f.data_revelacao ? new Date(f.data_revelacao).toISOString() : null, prazo_preenchimento: f.prazo_preenchimento ? new Date(f.prazo_preenchimento).toISOString() : null }); avisar('Evento atualizado.'); await recarregar(); });
  if ($('#restr', el)) aoEnviar($('#restr', el), async (f) => { if (f.quem === f.nao) throw new Error('Escolha duas pessoas diferentes.'); await api('PUT', '/api/admin/restricoes', { lista: [...d.restricoes.map((r) => [r.quem, r.nao_tira]), [f.quem, f.nao]] }); await recarregar(); });
  $('#ficticio', el)?.addEventListener('click', () => painelFicticio({ pessoas: ativos, restricoes: d.restricoes.map((r) => [r.quem, r.nao_tira]), aoFechar: recarregar }));
  $('#sortear', el)?.addEventListener('click', async () => {
    const txt = `Serão sorteadas ${ativos.length} pessoas. ${Object.values(pend).some((l) => l.length) ? 'Ainda há pendências de preenchimento (veja a lista). ' : ''}Depois de confirmar, o resultado é definitivo.`;
    if (await confirmar('Oficializar o sorteio?', txt, 'Sortear agora')) tentar(async () => { await api('POST', '/api/admin/sortear', { total: ativos.length }); avisar('Sorteio oficializado! Cada pessoa já pode abrir o seu presente.'); });
  });
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, id = b.dataset.id, p = ps.find((x) => x.id === id);
    if (a === 'convite' && await confirmar('Gerar novo convite?', `${p.nome} vai precisar criar uma senha nova com o link. O convite anterior deixa de valer.`, 'Gerar')) { try { mostrarConvite(await api('POST', `/api/admin/participantes/${id}/convite`), p.nome); } catch (err) { avisar(err.message, true); } }
    if (a === 'participa') tentar(() => api('PUT', '/api/admin/participantes/' + id, { nome: p.nome, participa: !p.participa }));
    if (a === 'remover' && await confirmar('Remover pessoa?', `${p.nome} e tudo o que preencheu serão apagados. Isso não pode ser desfeito.`, 'Remover')) tentar(() => api('DELETE', '/api/admin/participantes/' + id));
    if (a === 'tirar-restr') tentar(() => api('PUT', '/api/admin/restricoes', { lista: d.restricoes.filter((_, i) => i !== Number(b.dataset.i)).map((r) => [r.quem, r.nao_tira]) }));
    if (a === 'ocultar') tentar(() => api('POST', '/api/admin/denuncias/' + id, { ocultar: b.dataset.v === '1' }));
  });
  if (mostrarConviteDepois) { const [r, n] = mostrarConviteDepois; mostrarConviteDepois = null; mostrarConvite(r, n); }
}
let mostrarConviteDepois = null;
