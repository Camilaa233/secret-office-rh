// Sorteio fictício: demonstração que acontece só neste navegador. Não fala com o servidor e não altera o sorteio oficial.
import { $, $$, esc, painel } from './nucleo.js';
import { som } from './audio.js';

const acaso = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
function embaralhar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) { const j = acaso(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Devolve Map quem -> tirou, com as regras do sorteio real (ninguém tira a si mesmo), ou null se não achar uma distribuição. */
export function sortearFicticio(ids, restricoes = []) {
  if (ids.length < 2) return null;
  const proibido = new Set(restricoes.map(([a, b]) => a + '>' + b));
  for (let k = 0; k < 5000; k++) {
    const t = embaralhar(ids);
    if (ids.every((q, i) => q !== t[i] && !proibido.has(q + '>' + t[i]))) return new Map(ids.map((q, i) => [q, t[i]]));
  }
  return null;
}

/** `pessoas`: [{ id, nome }]. Com `eu` e `aoAbrir(idSorteado)`, mostra também o botão para abrir o presente. */
export function painelFicticio({ pessoas, restricoes = [], eu = null, aoAbrir = null, aoFechar }) {
  const nome = (id) => pessoas.find((p) => p.id === id)?.nome || '?';
  const { el } = painel(`<p class="sub">Só para testar</p><h1>Sorteio fictício</h1><p>É uma simulação: ninguém é avisado e o sorteio oficial não muda. Pode repetir quantas vezes quiser.</p>
    <div class="ficticio" aria-live="polite">${pessoas.map((p) => `<div class="par" data-q="${esc(p.id)}"><b>${esc(p.nome)}</b><span aria-hidden="true">→</span><em>?</em></div>`).join('')}</div>
    <p class="erro" role="alert"></p><div class="linha fim"><button class="btn claro" id="abrir" hidden>Abrir o meu presente</button><button class="btn" id="rodar">Sortear agora (fictício)</button></div>`, { aoFechar });
  const rodar = $('#rodar', el), abrir = $('#abrir', el), erro = $('.erro', el), pares = $$('.par', el);
  let resultado = null;
  rodar.onclick = async () => {
    erro.textContent = ''; resultado = sortearFicticio(pessoas.map((p) => p.id), restricoes);
    if (!resultado) { erro.textContent = pessoas.length < 2 ? 'São necessárias pelo menos duas pessoas na lista.' : 'Não encontrei um sorteio possível com essas restrições.'; return; }
    rodar.disabled = true; abrir.hidden = true; som.efeito('tambor'); pares.forEach((p) => p.classList.remove('pronto'));
    for (let k = 0; k < 14; k++) { for (const p of pares) $('em', p).textContent = pessoas[acaso(pessoas.length)].nome; await espera(80); }
    for (const p of pares) { $('em', p).textContent = nome(resultado.get(p.dataset.q)); p.classList.add('pronto'); await espera(110); }
    som.efeito('sino'); rodar.disabled = false; rodar.textContent = 'Sortear de novo'; abrir.hidden = !(aoAbrir && eu);
  };
  abrir.onclick = () => aoAbrir(resultado.get(eu));
}
