// Algoritmo do sorteio. Não toca no banco: recebe os ids e as restrições, devolve quem tirou quem.
// Aleatoriedade segura (crypto.randomInt). Garante: ninguém tira a si mesmo, cada um tira um e é tirado uma vez.
import { randomInt } from 'node:crypto';

function embaralhar(lista, sortear) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = sortear(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * @param {string[]} ids participantes
 * @param {Array<[string,string]>} restricoes pares [quem, naoTira]
 * @returns {Map<string,string>|null} quem -> tirou, ou null se não existe distribuição possível
 */
export function sortear(ids, restricoes = [], sorteador = randomInt) {
  if (new Set(ids).size !== ids.length) throw new Error('Participantes repetidos.');
  if (ids.length < 2) return null;
  const proibido = new Set(restricoes.map(([a, b]) => a + '>' + b));
  const opcoes = new Map(ids.map((q) => [q, embaralhar(ids.filter((t) => t !== q && !proibido.has(q + '>' + t)), sorteador)]));
  const resultado = new Map();
  const usados = new Set();
  // Ordem aleatória, mas quem tem menos opções escolhe primeiro (acha a solução rápido mesmo com restrições).
  const tentar = () => {
    if (resultado.size === ids.length) return true;
    let melhor = null, livresMelhor = null;
    for (const q of embaralhar(ids, sorteador)) {
      if (resultado.has(q)) continue;
      const livres = opcoes.get(q).filter((t) => !usados.has(t));
      if (!livresMelhor || livres.length < livresMelhor.length) { melhor = q; livresMelhor = livres; }
      if (!livres.length) return false;
    }
    for (const t of livresMelhor) {
      resultado.set(melhor, t); usados.add(t);
      if (tentar()) return true;
      resultado.delete(melhor); usados.delete(t);
    }
    return false;
  };
  return tentar() ? resultado : null;
}

export function validar(ids, resultado, restricoes = []) {
  if (!resultado || resultado.size !== ids.length) return false;
  const tirados = new Set(resultado.values());
  if (tirados.size !== ids.length) return false;
  const proibido = new Set(restricoes.map(([a, b]) => a + '>' + b));
  for (const q of ids) {
    const t = resultado.get(q);
    if (!t || t === q || !ids.includes(t) || proibido.has(q + '>' + t)) return false;
  }
  return true;
}
