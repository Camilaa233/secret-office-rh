// Salas salvas pela pessoa e histórico automático, guardados neste aparelho. Cada registro = { id, nome, data, foto, e: estado da sala, boa }.
const CHAVE = 'sala-reuniao-salvas', MAX_SALVAS = 40, MAX_HIST = 24;
let dados = null;
function ler() { if (dados) return dados; try { const d = JSON.parse(localStorage.getItem(CHAVE)); dados = { salvas: [], hist: [], ...d }; if (!Array.isArray(dados.salvas) || !Array.isArray(dados.hist)) throw 0; const ok = (r) => r && Number.isFinite(r.id) && r.e && Array.isArray(r.e.itens); dados.salvas = dados.salvas.filter(ok); dados.hist = dados.hist.filter(ok); } catch { dados = { salvas: [], hist: [] }; } return dados; }
/** Grava; se faltar espaço, abre mão do histórico mais antigo antes de desistir. */
function gravar() { for (;;) { try { localStorage.setItem(CHAVE, JSON.stringify(dados)); return true; } catch { if (!dados.hist.length) return false; dados.hist.pop(); } } }
const novoId = () => { const d = ler(); return Math.max(Date.now(), ...[...d.salvas, ...d.hist].map((r) => r.id + 1)); };

export const salvas = () => [...ler().salvas].sort((a, b) => (b.boa ? 1 : 0) - (a.boa ? 1 : 0) || b.id - a.id);
export const historico = () => ler().hist;
export const achar = (id) => [...ler().salvas, ...ler().hist].find((r) => r.id === id);
/** Devolve o registro, 'cheio' (limite de salas) ou null (o navegador não deixou guardar). */
export function salvarSala(nome, e, foto) { const d = ler(); if (d.salvas.length >= MAX_SALVAS) return 'cheio'; const r = { id: novoId(), nome: nome.trim().slice(0, 40) || `Sala ${d.salvas.length + 1}`, data: Date.now(), foto, e: JSON.parse(JSON.stringify(e)) }; d.salvas.push(r); if (gravar()) return r; d.salvas.pop(); return null; }
/** Entra no histórico só se for diferente da última versão. A foto só é tirada se precisar. */
export function registrar(e, fotografar) { const d = ler(), t = JSON.stringify(e); if (d.hist[0] && JSON.stringify(d.hist[0].e) === t) return; d.hist = d.hist.filter((r) => JSON.stringify(r.e) !== t); d.hist.unshift({ id: novoId(), data: Date.now(), foto: fotografar(), e: JSON.parse(t) }); d.hist.length = Math.min(d.hist.length, MAX_HIST); gravar(); }
export function apagar(id) { const d = ler(); d.salvas = d.salvas.filter((r) => r.id !== id); d.hist = d.hist.filter((r) => r.id !== id); gravar(); }
export function favoritar(id) { const r = ler().salvas.find((s) => s.id === id); if (r) { r.boa = !r.boa; gravar(); } }
export function quando(ms) { const d = new Date(ms), h = new Date(), hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === h.toDateString() ? `Hoje, ${hora}` : `${d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}, ${hora}`; }
