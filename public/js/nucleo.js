// Peças comuns da interface: pedidos ao servidor, painéis de papel, avisos e ícones.
import { som } from './audio.js';
import { emDemo, respostaDemo } from './demo.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const reais = (v) => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 });

export async function api(metodo, caminho, corpo) {
  if (emDemo()) return respostaDemo(metodo, caminho, corpo); // modo teste: nada vai para o servidor
  let r;
  try { r = await fetch(caminho, { method: metodo, headers: corpo ? { 'Content-Type': 'application/json' } : {}, body: corpo ? JSON.stringify(corpo) : undefined, credentials: 'same-origin' }); }
  catch { throw new Error('Sem conexão. Confira a internet e tente de novo.'); }
  let dados = {}; try { dados = await r.json(); } catch { /* resposta vazia */ }
  if (!r.ok) { const e = new Error(dados.erro || 'Não foi possível concluir agora.'); e.status = r.status; throw e; }
  return dados;
}

/** Aviso no rodapé. `tipo` dá um pequeno símbolo animado: 'selo' (lacre dourado carimbado), 'carta' (envelope deslizando) ou 'presente'. */
export function avisar(texto, ruim = false, tipo = '') {
  const d = document.createElement('div'); d.className = 'aviso' + (ruim ? ' ruim' : '') + (tipo ? ' com-' + tipo : '');
  if (tipo) { const i = document.createElement('span'); i.className = 'aviso-icone i-' + tipo; i.setAttribute('aria-hidden', 'true'); d.append(i); if (tipo === 'selo') som.efeito('carimbo'); }
  d.append(document.createTextNode(texto)); $('#avisos').append(d);
  setTimeout(() => d.remove(), 3800);
}

const telas = () => $('#telas');
export function limparTelas() { telas().replaceChildren(); }
/** Abre uma folha de papel sobre o cenário. Devolve { el, fechar }. */
export function painel(html, { classe = '', aoFechar, semFechar = false, veu = true } = {}) {
  limparTelas();
  if (veu) { const v = document.createElement('div'); v.className = 'veu'; telas().append(v); if (!semFechar) v.onclick = () => fechar(); }
  const el = document.createElement('section'); el.className = 'folha ' + classe; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = (semFechar ? '' : '<button class="fechar" aria-label="Fechar">×</button>') + html; telas().append(el);
  let fechado = false;
  function fechar() { if (fechado) return; fechado = true; document.removeEventListener('keydown', tecla); limparTelas(); aoFechar?.(); }
  function tecla(e) { if (e.key === 'Escape' && !semFechar) fechar(); }
  document.addEventListener('keydown', tecla);
  $('.fechar', el)?.addEventListener('click', fechar);
  som.efeito('papel');
  setTimeout(() => (el.querySelector('input,textarea,select,button:not(.fechar)') || el).focus?.({ preventScroll: true }), 60);
  return { el, fechar };
}
/** Liga um formulário: mostra erros e evita envio duplo. */
export function aoEnviar(form, fn) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); const b = form.querySelector('[type=submit]'), erro = form.querySelector('.erro');
    if (b) b.disabled = true; if (erro) erro.textContent = '';
    try { await fn(Object.fromEntries(new FormData(form))); } catch (err) { if (erro) erro.textContent = err.message; else avisar(err.message, true); }
    if (b) b.disabled = false;
  });
}
export function confirmar(titulo, texto, rotulo = 'Confirmar') {
  return new Promise((ok) => {
    const anterior = [...telas().children]; // guarda a tela de baixo
    const v = document.createElement('div'); v.className = 'veu'; v.style.zIndex = 30;
    const el = document.createElement('section'); el.className = 'folha estreita'; el.style.zIndex = 31; el.style.position = 'fixed';
    el.innerHTML = `<h2>${esc(titulo)}</h2><p>${esc(texto)}</p><div class="linha fim"><button class="btn claro" data-r="0">Voltar</button><button class="btn" data-r="1">${esc(rotulo)}</button></div>`;
    telas().append(v, el); void anterior;
    el.addEventListener('click', (e) => { const r = e.target.closest('[data-r]'); if (!r) return; v.remove(); el.remove(); ok(r.dataset.r === '1'); });
  });
}

const I = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const icone = {
  cabide: I('<path d="M12 7a2 2 0 1 1 2-2M12 7v2l9 6a1.5 1.5 0 0 1-1 2.7H4A1.5 1.5 0 0 1 3 15l9-6"/>'),
  presente: I('<rect x="3" y="9" width="18" height="11" rx="1.5"/><path d="M2 9h20M12 9v11M12 9c-2-4-7-4-6-1s4 1 6 1zm0 0c2-4 7-4 6-1s-4 1-6 1z"/>'),
  arvore: I('<path d="M12 2l4 6h-2l4 5h-2l4 5H4l4-5H6l4-5H8zM12 18v4"/>'),
  carta: I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/>'),
  relogio: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  pessoa: I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'),
  livro: I('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7"/>'),
  camera: I('<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>'),
  porta: I('<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18M14.5 12.5h.01"/>'),
  escudo: I('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
  ajustes: I('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'),
  rosto: I('<circle cx="12" cy="12" r="9"/><path d="M8.5 10h.01M15.5 10h.01M8.5 14.5c2 2 5 2 7 0"/>'),
  cabelo: I('<path d="M5 13c-1-6 3-10 7-10s8 4 7 10M5 13c0 5 3 8 7 8s7-3 7-8M5 13c3-1 5-3 6-6 2 3 5 5 8 6"/>'),
  corpo: I('<circle cx="12" cy="5" r="2.5"/><path d="M8 21v-6l-2-5 4-2h4l4 2-2 5v6"/>'),
  camisa: I('<path d="M8 3l4 2 4-2 5 4-3 3-2-1v11H8V9l-2 1-3-3z"/>'),
  calca: I('<path d="M6 3h12l1 18h-5l-2-11-2 11H5z"/>'),
  sapato: I('<path d="M3 17v-5l5 1 4-4 2 3c3 1 7 1 7 5z"/><path d="M3 17h18"/>'),
  oculos: I('<circle cx="7" cy="13" r="3.5"/><circle cx="17" cy="13" r="3.5"/><path d="M10.5 13h3M3.5 12L5 6M20.5 12L19 6"/>'),
  pose: I('<circle cx="12" cy="4.5" r="2"/><path d="M4 8l8 2 8-2M12 10v6l-4 5M12 16l4 5"/>'),
  desfazer: I('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  refazer: I('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>'),
  dados: I('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01"/>'),
  coracao: I('<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>'),
  lupa: I('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 8v5M8 10.5h5"/>'),
  som: I('<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'),
  estrela: I('<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>'),
  olho: I('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
};
