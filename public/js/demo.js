// Modo teste: entra no escritório sem login, com dados de exemplo que ficam só neste navegador.
// Nada daqui vai para o servidor, e nenhum dado real de participante aparece.
const CHAVE = 'so_demo', CHAVE_DADOS = 'so_demo_dados';

export const emDemo = () => { try { return sessionStorage.getItem(CHAVE) === '1'; } catch { return false; } };
export function ligarDemo() { try { sessionStorage.setItem(CHAVE, '1'); sessionStorage.removeItem(CHAVE_DADOS); } catch { /* navegador sem armazenamento */ } }
export function desligarDemo() { try { sessionStorage.removeItem(CHAVE); sessionStorage.removeItem(CHAVE_DADOS); } catch { /* idem */ } }

const COLEGAS = [
  ['demo-marcia', 'Márcia', ['Coleciona canecas de viagem.', 'Já fez bolo para 200 pessoas.', 'Adora caminhar no parque aos domingos.']],
  ['demo-diego', 'Diego', ['Toma pelo menos cinco cafés por dia.', 'Já tocou bateria numa banda.', 'Torce para o time desde criança.']],
  ['demo-camila', 'Camila', ['Programa sistemas para o RH.', 'Ama séries de suspense.', 'Faz pão de fermentação natural.']],
  ['demo-debora', 'Débora', ['Conhece todos os tamanhos de uniforme de cabeça.', 'Gosta de plantas.', 'Faz crochê nas horas vagas.']],
  ['demo-joao', 'João', ['Monta computadores.', 'Gosta de jogos antigos.', 'Já foi ao show da banda favorita três vezes.']],
  ['demo-samyra', 'Samyra', ['Já leu mais de mil currículos num mês.', 'Ama dançar.', 'Coleciona livros de romance.']],
  ['demo-werica', 'Wérica', ['Sabe todos os benefícios de cor.', 'Adora chocolate.', 'Faz trilhas nas férias.']],
];
const EU = { id: 'demo-eu', nome: 'Visitante Teste', usuario: 'teste', admin: false, participa: true, avatar: null,
  curiosidades: ['Estou testando o escritório.', 'Adoro o Natal.', 'Gosto de café.'], curiosidades_jogo: true, nao_quero: '', cores: '', tamanhos: '', integrado: true };

function inicial() {
  const alvo = COLEGAS[Math.floor(Math.random() * COLEGAS.length)];
  const revelacao = new Date(); revelacao.setDate(revelacao.getDate() + 5); revelacao.setHours(18, 0, 0, 0);
  return {
    eu: EU, avatares: {}, presentes: [{ id: 'demo-p1', nome: 'Caneca térmica', categoria: 'Gastronomia', valor: 60, descricao: 'Exemplo de sugestão.', cor: 'Marrom', tamanho: '', link: '', ordem: 0, adoraria: true }],
    alvo: alvo[0], visto: false, notas: '', cartas: [], recebidas: [{ id: 'demo-i1', tipo: 'coracao', item: '', texto: '', lida: false, criado_em: new Date().toISOString(), de_id: 'demo-diego', de_nome: 'Diego' }],
    revelacao: revelacao.toISOString(), rodadas: {}, seq: 1,
  };
}
function ler() { try { const s = JSON.parse(sessionStorage.getItem(CHAVE_DADOS) || 'null'); if (s) return s; } catch { /* recomeça */ } const s = inicial(); gravar(s); return s; }
function gravar(s) { try { sessionStorage.setItem(CHAVE_DADOS, JSON.stringify(s)); } catch { /* sem armazenamento: vale só até recarregar */ } }
const erro = (msg, status = 400) => { const e = new Error(msg); e.status = status; return e; };
const colega = (id) => COLEGAS.find((c) => c[0] === id);
const pub = (s, c) => ({ id: c[0], nome: c[1], avatar: s.avatares[c[0]] || null });

/** Quem aparece no sorteio fictício do modo teste, e o resultado do visitante. */
export const pessoasDemo = () => [{ id: EU.id, nome: 'Você' }, ...COLEGAS.map((c) => ({ id: c[0], nome: c[1] }))];
export function definirAlvoDemo(id) { const s = ler(); s.alvo = id; s.visto = false; s.notas = ''; gravar(s); }

/** Responde como o servidor responderia, mas com dados de exemplo. */
export async function respostaDemo(metodo, caminho, corpo = {}) {
  await new Promise((r) => setTimeout(r, 120));
  const s = ler(), rota = `${metodo} ${caminho.replace(/\/demo-[\w-]+/g, '/:id')}`, id = (caminho.match(/demo-[\w-]+/) || [])[0];
  const salvar = (r) => { gravar(s); return r; };
  switch (rota) {
    case 'GET /api/estado': return {
      eu: { ...s.eu }, colegas: COLEGAS.map((c) => pub(s, c)), presentes: s.presentes,
      categorias: ['Beleza', 'Perfumes', 'Roupas', 'Acessórios', 'Tecnologia', 'Decoração', 'Gastronomia', 'Livros', 'Papelaria', 'Experiências', 'Outros'],
      evento: { nome: 'Amigo Secreto RH 2026 (teste)', data_revelacao: s.revelacao, prazo_preenchimento: null, valor_min: 50, valor_max: 100, sorteado: true, prazo_encerrado: false },
      segredo: { disponivel: true, visto: s.visto }, demo: true,
    };
    case 'POST /api/sair': return { ok: true };
    case 'PUT /api/eu/avatar': s.eu.avatar = corpo.avatar; return salvar({ ok: true });
    case 'PUT /api/eu/curiosidades': if (!Array.isArray(corpo.curiosidades) || corpo.curiosidades.length !== 3) throw erro('Escreva exatamente três curiosidades.'); s.eu.curiosidades = corpo.curiosidades; s.eu.curiosidades_jogo = corpo.jogo === true; return salvar({ ok: true });
    case 'PUT /api/eu/preferencias': Object.assign(s.eu, { nao_quero: corpo.nao_quero || '', cores: corpo.cores || '', tamanhos: corpo.tamanhos || '' }); return salvar({ ok: true });
    case 'POST /api/eu/integrado': s.eu.integrado = true; return salvar({ ok: true });
    case 'POST /api/eu/presentes': { if (s.presentes.length >= 12) throw erro('Você já tem 12 sugestões.', 409); const n = { ...corpo, id: 'demo-p' + ++s.seq, valor: Math.round(Number(corpo.valor) || 0) }; s.presentes.push(n); return salvar({ id: n.id }); }
    case 'PUT /api/eu/presentes/:id': { const i = s.presentes.findIndex((p) => p.id === id); if (i < 0) throw erro('Sugestão não encontrada.', 404); s.presentes[i] = { ...corpo, id }; return salvar({ ok: true }); }
    case 'DELETE /api/eu/presentes/:id': s.presentes = s.presentes.filter((p) => p.id !== id); return salvar({ ok: true });
    case 'GET /api/segredo': {
      const c = colega(s.alvo), primeira = !s.visto; s.visto = true; salvar();
      return { pessoa: { nome: c[1] + ' (exemplo)', avatar: s.avatares[c[0]] || null, curiosidades: c[2], nao_quero: 'Nada de perfume forte.', cores: 'Tons terrosos', tamanhos: 'M' },
        presentes: [{ nome: 'Kit de chocolates', categoria: 'Gastronomia', valor: 70, descricao: 'Sugestão de exemplo.', cor: '', tamanho: '', link: '', adoraria: true }, { nome: 'Livro de receitas', categoria: 'Livros', valor: 80, descricao: '', cor: '', tamanho: '', link: '', adoraria: false }],
        notas: s.notas, primeiraVez: primeira, valor_min: 50, valor_max: 100 };
    }
    case 'PUT /api/segredo/notas': s.notas = String(corpo.notas || '').slice(0, 2000); return salvar({ ok: true });
    case 'GET /api/correio': return { disponivel: true, paraQuemTirei: s.cartas.filter((m) => m.fio === 'paraQuemTirei'), deQuemMeTirou: [{ id: 'demo-c0', minha: false, texto: 'Oi! Sou seu amigo secreto de teste. Feliz Natal!', papel: 'vermelho', selo: 'sino', criado_em: new Date().toISOString() }, ...s.cartas.filter((m) => m.fio !== 'paraQuemTirei')] };
    case 'POST /api/correio': if (!String(corpo.texto || '').trim()) throw erro('Escreva a carta.'); s.cartas.push({ id: 'demo-c' + ++s.seq, fio: corpo.fio, minha: true, texto: String(corpo.texto).slice(0, 500), papel: corpo.papel || 'creme', selo: corpo.selo || 'estrela', criado_em: new Date().toISOString() }); return salvar({ ok: true });
    case 'POST /api/correio/:id/denunciar': return { ok: true };
    case 'GET /api/quem-sera': {
      const alvo = COLEGAS[Math.floor(Math.random() * COLEGAS.length)], outros = COLEGAS.filter((c) => c !== alvo).sort(() => Math.random() - 0.5).slice(0, 3);
      const rodada = 'demo-r' + ++s.seq; s.rodadas[rodada] = alvo[0]; salvar();
      return { rodada, curiosidades: alvo[2], opcoes: [alvo, ...outros].map((c) => pub(s, c)).sort((a, b) => a.nome.localeCompare(b.nome)) };
    }
    case 'POST /api/quem-sera': { const alvo = s.rodadas[corpo.rodada]; if (!alvo) throw erro('Rodada encerrada. Comece outra.', 404); delete s.rodadas[corpo.rodada]; salvar(); const c = colega(alvo); return { acertou: corpo.palpite === alvo, pessoa: { nome: c[1], avatar: s.avatares[c[0]] || null } }; }
    case 'POST /api/interacoes': if (!colega(corpo.para)) throw erro('Escolha um colega.'); return { ok: true };
    case 'GET /api/interacoes': { const lista = s.recebidas.map((i) => ({ ...i })); s.recebidas.forEach((i) => { i.lida = true; }); salvar(); return { lista }; }
    case 'GET /api/brincadeira/:id': {
      const c = colega(id); if (!c) throw erro('Colega não encontrado.', 404);
      const certa = c[2][Math.floor(Math.random() * 3)], outras = COLEGAS.filter((o) => o !== c).flatMap((o) => o[2]).sort(() => Math.random() - 0.5).slice(0, 2);
      const opcoes = [certa, ...outras].sort(() => Math.random() - 0.5), rodada = 'demo-r' + ++s.seq; s.rodadas[rodada] = opcoes.indexOf(certa); salvar();
      return { rodada, nome: c[1], opcoes };
    }
    case 'POST /api/brincadeira': { const certa = s.rodadas[corpo.rodada]; if (certa === undefined) throw erro('Rodada encerrada. Comece outra.', 404); delete s.rodadas[corpo.rodada]; salvar(); return { acertou: Number(corpo.escolha) === certa, certa }; }
    default: throw erro('No modo teste isso não está disponível. Entre com seu login para usar.', 403);
  }
}
