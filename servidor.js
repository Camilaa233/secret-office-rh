// The Secret Office — servidor. Entrega o site (pasta public/) e a API (/api/...).
// Toda regra de segurança mora aqui: o navegador nunca recebe dados de outra pessoa nem o resultado do sorteio alheio.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync, readdirSync } from 'node:fs';
import { join, normalize, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, createHash, scrypt as scryptCb, timingSafeEqual, randomUUID, randomInt } from 'node:crypto';
import { promisify } from 'node:util';
import pg from 'pg';
import { sortear, validar } from './sorteio.js';

const scrypt = promisify(scryptCb);
const RAIZ = dirname(fileURLToPath(import.meta.url));
const PORTA = Number(process.env.PORT || 3000);
const PRODUCAO = process.env.NODE_ENV === 'production';
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 6, application_name: 'secret-office' });
pool.on('error', (e) => console.error('[banco] conexão caiu', e.message));
const q = async (sql, p = []) => (await pool.query(sql, p)).rows;

// ---------- utilidades ----------
class Erro extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const sha = (s) => createHash('sha256').update(s).digest('hex');
const novoToken = () => randomBytes(24).toString('base64url');
async function hashSenha(senha) {
  const sal = randomBytes(16);
  const h = await scrypt(senha.normalize('NFKC'), sal, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return `s1$${sal.toString('base64')}$${h.toString('base64')}`;
}
async function conferirSenha(senha, guardado) {
  const [v, sal, h] = String(guardado || '').split('$');
  if (v !== 's1') return false;
  const esperado = Buffer.from(h, 'base64');
  const obtido = await scrypt(senha.normalize('NFKC'), Buffer.from(sal, 'base64'), 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return esperado.length === obtido.length && timingSafeEqual(esperado, obtido);
}
const texto = (v, max, obrigatorio = false) => {
  const s = typeof v === 'string' ? v.trim().slice(0, max) : '';
  if (obrigatorio && !s) throw new Erro(400, 'Preencha os campos obrigatórios.');
  return s;
};
const ehUuid = (s) => typeof s === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '').slice(0, 40);
function validarSenha(s) {
  if (typeof s !== 'string' || s.length < 8 || s.length > 200) throw new Erro(400, 'A senha precisa ter pelo menos 8 caracteres.');
  return s;
}

// Limite simples por IP nas rotas de entrada (contra tentativa e erro).
const tentativas = new Map();
function limitar(req, chave, max = 20, janelaMs = 60_000) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',').pop().trim(); // o último é o que o proxy da plataforma viu
  const k = chave + ip, agora = Date.now();
  const r = tentativas.get(k) || { n: 0, ate: agora + janelaMs };
  if (agora > r.ate) { r.n = 0; r.ate = agora + janelaMs; }
  r.n++; tentativas.set(k, r);
  if (tentativas.size > 5000) for (const [kk, v] of tentativas) if (agora > v.ate) tentativas.delete(kk);
  if (r.n > max) throw new Erro(429, 'Muitas tentativas. Espere um minuto e tente de novo.');
}

// ---------- sessão ----------
const COOKIE = 'so_sessao';
const DIAS = 30;
function lerCookie(req) {
  const m = String(req.headers.cookie || '').match(new RegExp('(?:^|; )' + COOKIE + '=([A-Za-z0-9_-]+)'));
  return m ? m[1] : null;
}
async function abrirSessao(res, participanteId) {
  const t = novoToken() + novoToken();
  await q(`insert into so_sessao (token_hash, participante_id, expira_em) values ($1,$2, now() + interval '${DIAS} days')`, [sha(t), participanteId]);
  await q(`update so_participante set primeiro_acesso_em = coalesce(primeiro_acesso_em, now()), ultimo_acesso_em = now() where id = $1`, [participanteId]);
  res.setHeader('Set-Cookie', `${COOKIE}=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${DIAS * 86400}${PRODUCAO ? '; Secure' : ''}`);
}
async function quemSou(req) {
  const t = lerCookie(req);
  if (!t) return null;
  const [p] = await q(`select p.* from so_sessao s join so_participante p on p.id = s.participante_id where s.token_hash = $1 and s.expira_em > now()`, [sha(t)]);
  return p || null;
}
async function exigir(req, admin = false) {
  const eu = await quemSou(req);
  if (!eu) throw new Erro(401, 'Entre no escritório para continuar.');
  if (admin && !eu.admin) throw new Erro(403, 'Área restrita à organização.');
  return eu;
}
const evento = async () => (await q('select * from so_evento where id = 1'))[0];
async function exigirPrazo() {
  const e = await evento();
  if (e.prazo_preenchimento && new Date(e.prazo_preenchimento) < new Date()) throw new Erro(409, 'O prazo para alterar suas respostas já terminou.');
  return e;
}

// ---------- avatar: só aceita as chaves conhecidas ----------
const CHAVES_AVATAR = ['pele', 'rosto', 'olhos', 'corOlhos', 'sobrancelha', 'nariz', 'boca', 'sardas', 'blush', 'batom', 'barba', 'corpo', 'altura',
  'cabelo', 'corCabelo', 'mechas', 'cima', 'corCima', 'estampaCima', 'baixo', 'corBaixo', 'estampaBaixo', 'pes', 'corPes',
  'oculos', 'cabeca', 'pescoco', 'brincos', 'pose', 'avental', 'objeto', 'expressao', 'frase', 'relogio'];
function limparAvatar(a) {
  if (!a || typeof a !== 'object') throw new Erro(400, 'Personagem inválido.');
  const limpo = {};
  for (const k of CHAVES_AVATAR) {
    const v = a[k];
    if (typeof v === 'string' && v.length <= 24 && /^[#\w-]*$/.test(v)) limpo[k] = v;
    else if (typeof v === 'boolean') limpo[k] = v;
  }
  return limpo;
}

const CATEGORIAS = ['Beleza', 'Perfumes', 'Roupas', 'Acessórios', 'Tecnologia', 'Decoração', 'Gastronomia', 'Livros', 'Papelaria', 'Experiências', 'Outros'];
function limparPresente(b, e) {
  const valor = Math.round(Number(b.valor));
  if (!Number.isFinite(valor) || valor < e.valor_min || valor > e.valor_max) throw new Erro(400, `O valor precisa ficar entre R$ ${e.valor_min} e R$ ${e.valor_max}.`);
  let link = texto(b.link, 500);
  if (link && !/^https:\/\/[^\s<>"']+$/i.test(link)) throw new Erro(400, 'O link precisa começar com https://');
  return {
    nome: texto(b.nome, 80, true), categoria: CATEGORIAS.includes(b.categoria) ? b.categoria : 'Outros', valor,
    descricao: texto(b.descricao, 300), cor: texto(b.cor, 40), tamanho: texto(b.tamanho, 40), link,
    ordem: Math.max(0, Math.min(99, Math.round(Number(b.ordem) || 0))), adoraria: b.adoraria === true,
  };
}
const publico = (p) => ({ id: p.id, nome: p.nome, avatar: p.avatar });

// Rodadas do jogo "Quem será?" ficam na memória do servidor (a resposta certa nunca vai para o navegador antes do palpite).
const rodadas = new Map();

// ---------- rotas ----------
const rotas = [];
const rota = (metodo, caminho, fn) => rotas.push({ metodo, re: new RegExp('^' + caminho.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn });

rota('GET', '/api/saude', async () => ({ ok: true, banco: (await q('select 1 as um'))[0].um === 1 }));

rota('GET', '/api/estado', async ({ req }) => {
  const eu = await quemSou(req);
  const e = await evento();
  const temAdmin = (await q('select 1 from so_participante where admin limit 1')).length > 0;
  const ev = {
    nome: e.nome, data_revelacao: e.data_revelacao, prazo_preenchimento: e.prazo_preenchimento, valor_min: e.valor_min, valor_max: e.valor_max,
    sorteado: !!e.sorteado_em, prazo_encerrado: !!(e.prazo_preenchimento && new Date(e.prazo_preenchimento) < new Date()),
  };
  if (!eu) return { eu: null, evento: { nome: ev.nome }, precisaConfigurar: !temAdmin };
  await q('update so_participante set ultimo_acesso_em = now() where id = $1', [eu.id]);
  const colegas = await q('select id, nome, avatar from so_participante where participa and id <> $1 and primeiro_acesso_em is not null order by nome', [eu.id]);
  const presentes = await q('select id, nome, categoria, valor, descricao, cor, tamanho, link, ordem, adoraria from so_presente where participante_id = $1 order by ordem, criado_em', [eu.id]);
  const [par] = await q('select visto_em from so_par where quem = $1', [eu.id]);
  return {
    eu: {
      id: eu.id, nome: eu.nome, usuario: eu.usuario, admin: eu.admin, participa: eu.participa, avatar: eu.avatar, curiosidades: eu.curiosidades,
      curiosidades_jogo: eu.curiosidades_jogo, nao_quero: eu.nao_quero, cores: eu.cores, tamanhos: eu.tamanhos, integrado: !!eu.integrado_em,
    },
    evento: ev, colegas, presentes, categorias: CATEGORIAS,
    segredo: { disponivel: !!par, visto: !!(par && par.visto_em) },
  };
});

// --- entrada ---
rota('POST', '/api/convite', async ({ req, res, corpo }) => {
  limitar(req, 'convite');
  const t = texto(corpo.convite, 80, true);
  const [p] = await q('select * from so_participante where convite_hash = $1', [sha(t)]);
  if (!p) throw new Erro(404, 'Este convite não vale mais. Peça um novo para a organização.');
  if (corpo.senha === undefined) return { nome: p.nome, usuario: p.usuario };
  const senha = validarSenha(corpo.senha);
  await q('update so_participante set senha_hash = $1, convite_hash = null, falhas_login = 0, bloqueado_ate = null where id = $2', [await hashSenha(senha), p.id]);
  await q('delete from so_sessao where participante_id = $1', [p.id]);
  await abrirSessao(res, p.id);
  return { ok: true };
});

rota('POST', '/api/entrar', async ({ req, res, corpo }) => {
  limitar(req, 'entrar');
  const usuario = texto(corpo.usuario, 60, true).toLowerCase();
  const senha = typeof corpo.senha === 'string' ? corpo.senha.slice(0, 200) : '';
  const [p] = await q('select * from so_participante where usuario = $1', [usuario]);
  const falha = new Erro(401, 'Usuário ou senha não conferem.');
  if (!p || !p.senha_hash) { await hashSenha(senha || 'x'); throw falha; }
  if (p.bloqueado_ate && new Date(p.bloqueado_ate) > new Date()) throw new Erro(429, 'Muitas tentativas. Tente de novo em 10 minutos.');
  if (!(await conferirSenha(senha, p.senha_hash))) {
    await q(`update so_participante set falhas_login = falhas_login + 1, bloqueado_ate = case when falhas_login + 1 >= 5 then now() + interval '10 minutes' else bloqueado_ate end where id = $1`, [p.id]);
    throw falha;
  }
  await q('update so_participante set falhas_login = 0, bloqueado_ate = null where id = $1', [p.id]);
  await abrirSessao(res, p.id);
  return { ok: true };
});

rota('POST', '/api/sair', async ({ req, res }) => {
  const t = lerCookie(req);
  if (t) await q('delete from so_sessao where token_hash = $1', [sha(t)]);
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
  return { ok: true };
});

// Primeira configuração: cria a conta da organizadora. Só funciona enquanto não existir nenhuma e com o código do servidor.
rota('POST', '/api/configurar', async ({ req, res, corpo }) => {
  limitar(req, 'config', 8);
  const codigo = process.env.CODIGO_ADMIN || '';
  const dado = typeof corpo.codigo === 'string' ? corpo.codigo : '';
  const a = Buffer.from(sha(codigo)), b = Buffer.from(sha(dado));
  if (!codigo || !timingSafeEqual(a, b)) throw new Erro(403, 'Código de configuração incorreto.');
  if ((await q('select 1 from so_participante where admin limit 1')).length) throw new Erro(409, 'A organização já foi configurada.');
  const nome = texto(corpo.nome, 80, true);
  const usuario = slug(texto(corpo.usuario, 40) || nome);
  const senha = validarSenha(corpo.senha);
  const [p] = await q('insert into so_participante (nome, usuario, senha_hash, admin, participa) values ($1,$2,$3,true,$4) returning id', [nome, usuario, await hashSenha(senha), corpo.participa !== false]);
  await abrirSessao(res, p.id);
  return { ok: true, usuario };
});

// --- meus dados ---
rota('PUT', '/api/eu/avatar', async ({ req, corpo }) => {
  const eu = await exigir(req);
  await q('update so_participante set avatar = $1 where id = $2', [JSON.stringify(limparAvatar(corpo.avatar)), eu.id]);
  return { ok: true };
});
rota('PUT', '/api/eu/curiosidades', async ({ req, corpo }) => {
  const eu = await exigir(req); await exigirPrazo();
  const lista = Array.isArray(corpo.curiosidades) ? corpo.curiosidades.map((c) => texto(c, 160)) : [];
  if (lista.length !== 3 || lista.some((c) => c.length < 3)) throw new Erro(400, 'Escreva exatamente três curiosidades.');
  await q('update so_participante set curiosidades = $1, curiosidades_jogo = $2 where id = $3', [JSON.stringify(lista), corpo.jogo === true, eu.id]);
  return { ok: true };
});
rota('PUT', '/api/eu/preferencias', async ({ req, corpo }) => {
  const eu = await exigir(req); await exigirPrazo();
  await q('update so_participante set nao_quero = $1, cores = $2, tamanhos = $3 where id = $4', [texto(corpo.nao_quero, 400), texto(corpo.cores, 120), texto(corpo.tamanhos, 120), eu.id]);
  return { ok: true };
});
rota('POST', '/api/eu/integrado', async ({ req }) => {
  const eu = await exigir(req);
  await q('update so_participante set integrado_em = coalesce(integrado_em, now()) where id = $1', [eu.id]);
  return { ok: true };
});
rota('POST', '/api/eu/presentes', async ({ req, corpo }) => {
  const eu = await exigir(req); const e = await exigirPrazo();
  if ((await q('select count(*)::int n from so_presente where participante_id = $1', [eu.id]))[0].n >= 12) throw new Erro(409, 'Você já tem 12 sugestões. Remova uma para adicionar outra.');
  const p = limparPresente(corpo, e);
  const [r] = await q('insert into so_presente (participante_id, nome, categoria, valor, descricao, cor, tamanho, link, ordem, adoraria) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id',
    [eu.id, p.nome, p.categoria, p.valor, p.descricao, p.cor, p.tamanho, p.link, p.ordem, p.adoraria]);
  return { id: r.id };
});
rota('PUT', '/api/eu/presentes/:id', async ({ req, corpo, params }) => {
  const eu = await exigir(req); const e = await exigirPrazo();
  if (!ehUuid(params.id)) throw new Erro(404, 'Sugestão não encontrada.');
  const p = limparPresente(corpo, e);
  const r = await q('update so_presente set nome=$3, categoria=$4, valor=$5, descricao=$6, cor=$7, tamanho=$8, link=$9, ordem=$10, adoraria=$11 where id=$1 and participante_id=$2 returning id',
    [params.id, eu.id, p.nome, p.categoria, p.valor, p.descricao, p.cor, p.tamanho, p.link, p.ordem, p.adoraria]);
  if (!r.length) throw new Erro(404, 'Sugestão não encontrada.');
  return { ok: true };
});
rota('DELETE', '/api/eu/presentes/:id', async ({ req, params }) => {
  const eu = await exigir(req); await exigirPrazo();
  if (!ehUuid(params.id)) throw new Erro(404, 'Sugestão não encontrada.');
  await q('delete from so_presente where id = $1 and participante_id = $2', [params.id, eu.id]);
  return { ok: true };
});

// --- meu segredo: só o próprio resultado ---
rota('GET', '/api/segredo', async ({ req }) => {
  const eu = await exigir(req);
  const [par] = await q('select tirou, visto_em, notas from so_par where quem = $1', [eu.id]);
  if (!par) throw new Erro(404, 'O sorteio ainda não aconteceu.');
  const [p] = await q('select id, nome, avatar, curiosidades, nao_quero, cores, tamanhos from so_participante where id = $1', [par.tirou]);
  const presentes = await q('select nome, categoria, valor, descricao, cor, tamanho, link, adoraria from so_presente where participante_id = $1 order by adoraria desc, ordem, criado_em', [par.tirou]);
  if (!par.visto_em) await q('update so_par set visto_em = now() where quem = $1', [eu.id]);
  const e = await evento();
  return { pessoa: { nome: p.nome, avatar: p.avatar, curiosidades: p.curiosidades, nao_quero: p.nao_quero, cores: p.cores, tamanhos: p.tamanhos }, presentes, notas: par.notas, primeiraVez: !par.visto_em, valor_min: e.valor_min, valor_max: e.valor_max };
});
rota('PUT', '/api/segredo/notas', async ({ req, corpo }) => {
  const eu = await exigir(req);
  await q('update so_par set notas = $1 where quem = $2', [texto(corpo.notas, 2000), eu.id]);
  return { ok: true };
});

// --- correio secreto ---
const PAPEIS = ['creme', 'verde', 'vermelho', 'kraft'], SELOS = ['estrela', 'pinheiro', 'sino', 'coracao', 'croissant'];
rota('GET', '/api/correio', async ({ req }) => {
  const eu = await exigir(req);
  const ler = async (parQuem, souSecreto) => (await q('select id, do_secreto, texto, papel, selo, criado_em from so_mensagem where par_quem = $1 and not oculta order by criado_em', [parQuem]))
    .map((m) => ({ id: m.id, minha: m.do_secreto === souSecreto, texto: m.texto, papel: m.papel, selo: m.selo, criado_em: m.criado_em }));
  const [meu] = await q('select quem from so_par where quem = $1', [eu.id]);
  const [deMim] = await q('select quem from so_par where tirou = $1', [eu.id]);
  return { disponivel: !!meu, paraQuemTirei: meu ? await ler(eu.id, true) : [], deQuemMeTirou: deMim ? await ler(deMim.quem, false) : [] };
});
rota('POST', '/api/correio', async ({ req, corpo }) => {
  limitar(req, 'correio', 15);
  const eu = await exigir(req);
  const souSecreto = corpo.fio === 'paraQuemTirei';
  const [par] = souSecreto ? await q('select quem from so_par where quem = $1', [eu.id]) : await q('select quem from so_par where tirou = $1', [eu.id]);
  if (!par) throw new Erro(404, 'O correio abre depois do sorteio.');
  if (!souSecreto && !(await q('select 1 from so_mensagem where par_quem = $1 and do_secreto limit 1', [par.quem])).length) throw new Erro(409, 'Você poderá responder quando receber a primeira carta.');
  await q('insert into so_mensagem (par_quem, do_secreto, texto, papel, selo) values ($1,$2,$3,$4,$5)',
    [par.quem, souSecreto, texto(corpo.texto, 500, true), PAPEIS.includes(corpo.papel) ? corpo.papel : 'creme', SELOS.includes(corpo.selo) ? corpo.selo : 'estrela']);
  return { ok: true };
});
rota('POST', '/api/correio/:id/denunciar', async ({ req, params }) => {
  const eu = await exigir(req);
  if (!ehUuid(params.id)) throw new Erro(404, 'Carta não encontrada.');
  const r = await q(`update so_mensagem m set denunciada = true from so_par p where m.id = $1 and p.quem = m.par_quem
    and ((p.quem = $2 and not m.do_secreto) or (p.tirou = $2 and m.do_secreto)) returning m.id`, [params.id, eu.id]);
  if (!r.length) throw new Erro(404, 'Carta não encontrada.');
  return { ok: true };
});

// --- jogo Quem será? (independente do sorteio) ---
rota('GET', '/api/quem-sera', async ({ req }) => {
  const eu = await exigir(req);
  const todos = await q('select id, nome, avatar, curiosidades, curiosidades_jogo from so_participante where participa and id <> $1', [eu.id]);
  const candidatos = todos.filter((p) => p.curiosidades_jogo && Array.isArray(p.curiosidades));
  if (!candidatos.length || todos.length < 2) return { vazio: true };
  const alvo = candidatos[randomInt(candidatos.length)];
  const outros = todos.filter((p) => p.id !== alvo.id).sort(() => randomInt(3) - 1).slice(0, 3);
  const opcoes = [alvo, ...outros].map((p) => ({ id: p.id, nome: p.nome, avatar: p.avatar })).sort((a, b) => a.nome.localeCompare(b.nome));
  const rodada = randomUUID();
  rodadas.set(rodada, { alvo: alvo.id, de: eu.id, ate: Date.now() + 10 * 60_000 });
  if (rodadas.size > 500) for (const [k, v] of rodadas) if (v.ate < Date.now()) rodadas.delete(k);
  return { rodada, curiosidades: alvo.curiosidades, opcoes };
});
rota('POST', '/api/quem-sera', async ({ req, corpo }) => {
  const eu = await exigir(req);
  const r = rodadas.get(corpo.rodada);
  if (!r || r.de !== eu.id) throw new Erro(404, 'Rodada encerrada. Comece outra.');
  rodadas.delete(corpo.rodada);
  const [p] = await q('select nome, avatar from so_participante where id = $1', [r.alvo]);
  return { acertou: corpo.palpite === r.alvo, pessoa: p };
});

// --- interações entre colegas (coração, presente virtual, dança, recado, aceno) ---
const TIPOS_INTERACAO = ['coracao', 'presente', 'danca', 'aceno', 'cumprimento', 'abraco', 'recado', 'foto', 'brincadeira'];
const ITENS = ['presente', 'cafe', 'croissant', 'biscoito', 'flor'];
rota('POST', '/api/interacoes', async ({ req, corpo }) => {
  limitar(req, 'interacao', 30);
  const eu = await exigir(req);
  if (!ehUuid(corpo.para) || corpo.para === eu.id) throw new Erro(400, 'Escolha um colega.');
  if (!TIPOS_INTERACAO.includes(corpo.tipo)) throw new Erro(400, 'Interação desconhecida.');
  const [p] = await q('select id from so_participante where id = $1 and primeiro_acesso_em is not null', [corpo.para]);
  if (!p) throw new Erro(404, 'Essa pessoa ainda não entrou no escritório.');
  const msg = corpo.tipo === 'recado' ? texto(corpo.texto, 200, true) : '';
  const recentes = (await q(`select count(*)::int n from so_interacao where de = $1 and para = $2 and criado_em > now() - interval '1 minute'`, [eu.id, p.id]))[0].n;
  if (recentes >= 6) throw new Erro(429, 'Calma! Espere um pouquinho antes de mandar mais.');
  await q('insert into so_interacao (de, para, tipo, item, texto) values ($1,$2,$3,$4,$5)', [eu.id, p.id, corpo.tipo, ITENS.includes(corpo.item) ? corpo.item : '', msg]);
  return { ok: true };
});
rota('GET', '/api/interacoes', async ({ req }) => {
  const eu = await exigir(req);
  const lista = await q(`select i.id, i.tipo, i.item, i.texto, i.lida, i.criado_em, p.id as de_id, p.nome as de_nome from so_interacao i join so_participante p on p.id = i.de
    where i.para = $1 order by i.criado_em desc limit 40`, [eu.id]);
  await q('update so_interacao set lida = true where para = $1 and not lida', [eu.id]);
  return { lista };
});
// Brincadeira entre colegas: qual destas é a curiosidade da pessoa? (só com quem liberou as curiosidades para jogos)
rota('GET', '/api/brincadeira/:id', async ({ req, params }) => {
  const eu = await exigir(req);
  if (!ehUuid(params.id) || params.id === eu.id) throw new Erro(404, 'Colega não encontrado.');
  const [alvo] = await q('select id, nome, curiosidades, curiosidades_jogo from so_participante where id = $1', [params.id]);
  if (!alvo || !alvo.curiosidades_jogo || !Array.isArray(alvo.curiosidades)) throw new Erro(409, 'Essa pessoa ainda não liberou curiosidades para brincadeiras.');
  const outros = (await q('select curiosidades from so_participante where id <> $1 and curiosidades_jogo and curiosidades is not null', [alvo.id])).flatMap((r) => r.curiosidades || []);
  if (outros.length < 2) throw new Erro(409, 'Ainda não há curiosidades suficientes de outras pessoas para a brincadeira.');
  const certa = alvo.curiosidades[randomInt(alvo.curiosidades.length)];
  const erradas = []; while (erradas.length < 2) { const c = outros[randomInt(outros.length)]; if (!erradas.includes(c) && c !== certa) erradas.push(c); if (outros.length < 3 && erradas.length === outros.length) break; }
  const opcoes = [certa, ...erradas].sort(() => randomInt(3) - 1);
  const rodada = randomUUID(); rodadas.set(rodada, { alvo: opcoes.indexOf(certa), de: eu.id, ate: Date.now() + 10 * 60_000 });
  return { rodada, nome: alvo.nome, opcoes };
});
rota('POST', '/api/brincadeira', async ({ req, corpo }) => {
  const eu = await exigir(req);
  const r = rodadas.get(corpo.rodada);
  if (!r || r.de !== eu.id) throw new Erro(404, 'Rodada encerrada. Comece outra.');
  rodadas.delete(corpo.rodada);
  return { acertou: Number(corpo.escolha) === r.alvo, certa: r.alvo };
});

// --- organização ---
rota('GET', '/api/admin/painel', async ({ req }) => {
  await exigir(req, true);
  const e = await evento();
  // Atenção: nunca selecionar a coluna "tirou" aqui. A organização vê só QUEM JÁ VIU o próprio resultado.
  const participantes = await q(`select p.id, p.nome, p.usuario, p.admin, p.participa, p.primeiro_acesso_em is not null as acessou, p.ultimo_acesso_em,
      p.senha_hash is not null as tem_senha, p.convite_hash is not null as convite_pendente, p.avatar is not null as personagem,
      p.curiosidades is not null as curiosidades, (select count(*)::int from so_presente s where s.participante_id = p.id) as presentes,
      (select visto_em is not null from so_par r where r.quem = p.id) as viu_resultado
    from so_participante p order by p.nome`);
  const restricoes = await q('select quem, nao_tira from so_restricao');
  const denuncias = await q('select id, texto, criado_em, oculta from so_mensagem where denunciada order by criado_em desc');
  return { evento: { ...e, sorteado: !!e.sorteado_em }, participantes, restricoes, denuncias };
});
rota('POST', '/api/admin/participantes', async ({ req, corpo }) => {
  await exigir(req, true);
  if ((await evento()).sorteado_em) throw new Erro(409, 'O sorteio já foi oficializado: não é possível incluir pessoas.');
  const nome = texto(corpo.nome, 80, true);
  let usuario = slug(texto(corpo.usuario, 40) || nome);
  if (!usuario) throw new Erro(400, 'Informe um nome válido.');
  if ((await q('select 1 from so_participante where usuario = $1', [usuario])).length) usuario += '.' + randomInt(10, 99);
  const convite = novoToken();
  const [p] = await q('insert into so_participante (nome, usuario, convite_hash) values ($1,$2,$3) returning id', [nome, usuario, sha(convite)]);
  return { id: p.id, usuario, convite };
});
rota('POST', '/api/admin/participantes/:id/convite', async ({ req, params }) => {
  await exigir(req, true);
  if (!ehUuid(params.id)) throw new Erro(404, 'Pessoa não encontrada.');
  const convite = novoToken();
  const r = await q('update so_participante set convite_hash = $1 where id = $2 returning usuario', [sha(convite), params.id]);
  if (!r.length) throw new Erro(404, 'Pessoa não encontrada.');
  return { convite, usuario: r[0].usuario };
});
rota('PUT', '/api/admin/participantes/:id', async ({ req, corpo, params }) => {
  await exigir(req, true);
  if (!ehUuid(params.id)) throw new Erro(404, 'Pessoa não encontrada.');
  const sorteado = !!(await evento()).sorteado_em;
  const [p] = await q('select participa from so_participante where id = $1', [params.id]);
  if (!p) throw new Erro(404, 'Pessoa não encontrada.');
  const participa = typeof corpo.participa === 'boolean' ? corpo.participa : p.participa;
  if (sorteado && participa !== p.participa) throw new Erro(409, 'Depois do sorteio não dá para mudar quem participa.');
  await q('update so_participante set nome = $1, participa = $2 where id = $3', [texto(corpo.nome, 80, true), participa, params.id]);
  return { ok: true };
});
rota('DELETE', '/api/admin/participantes/:id', async ({ req, params }) => {
  const eu = await exigir(req, true);
  if (!ehUuid(params.id) || params.id === eu.id) throw new Erro(400, 'Não é possível remover esta pessoa.');
  if ((await evento()).sorteado_em) throw new Erro(409, 'Depois do sorteio não dá para remover pessoas.');
  await q('delete from so_participante where id = $1 and not admin', [params.id]);
  return { ok: true };
});
rota('PUT', '/api/admin/evento', async ({ req, corpo }) => {
  await exigir(req, true);
  const data = (v) => { if (!v) return null; const d = new Date(v); if (isNaN(d)) throw new Erro(400, 'Data inválida.'); return d.toISOString(); };
  const min = Math.round(Number(corpo.valor_min)), max = Math.round(Number(corpo.valor_max));
  if (!(min > 0 && max >= min && max < 100000)) throw new Erro(400, 'Confira os valores mínimo e máximo.');
  await q('update so_evento set data_revelacao = $1, prazo_preenchimento = $2, valor_min = $3, valor_max = $4 where id = 1', [data(corpo.data_revelacao), data(corpo.prazo_preenchimento), min, max]);
  return { ok: true };
});
const lerRestricoes = (corpo) => (Array.isArray(corpo.lista) ? corpo.lista : []).filter((r) => Array.isArray(r) && ehUuid(r[0]) && ehUuid(r[1]) && r[0] !== r[1]).slice(0, 500);
rota('PUT', '/api/admin/restricoes', async ({ req, corpo }) => {
  await exigir(req, true);
  if ((await evento()).sorteado_em) throw new Erro(409, 'O sorteio já foi oficializado.');
  const lista = lerRestricoes(corpo);
  const ids = (await q('select id from so_participante where participa')).map((r) => r.id);
  const possivel = !!sortear(ids, lista);
  if (!possivel && ids.length >= 2) throw new Erro(409, 'Com essas restrições não existe sorteio possível. Remova alguma.');
  const c = await pool.connect();
  try {
    await c.query('begin'); await c.query('delete from so_restricao');
    for (const [a, b] of lista) await c.query('insert into so_restricao (quem, nao_tira) values ($1,$2) on conflict do nothing', [a, b]);
    await c.query('commit');
  } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
  return { ok: true };
});
rota('POST', '/api/admin/sortear', async ({ req, corpo }) => {
  await exigir(req, true);
  const c = await pool.connect();
  try {
    await c.query('begin');
    await c.query(`select pg_advisory_xact_lock(hashtext('secret-office-sorteio'))`); // duas execuções ao mesmo tempo: a segunda espera
    const { rows: [e] } = await c.query('select sorteado_em from so_evento where id = 1 for update');
    if (e.sorteado_em) throw new Erro(409, 'O sorteio já foi oficializado e não pode ser refeito.');
    const ids = (await c.query('select id from so_participante where participa order by id for update')).rows.map((r) => r.id);
    if (ids.length < 2) throw new Erro(409, 'São necessárias pelo menos duas pessoas.');
    if (Number(corpo.total) !== ids.length) throw new Erro(409, `A lista mudou: agora são ${ids.length} participantes. Confira e confirme de novo.`);
    const restricoes = (await c.query('select quem, nao_tira from so_restricao')).rows.map((r) => [r.quem, r.nao_tira]);
    const resultado = sortear(ids, restricoes);
    if (!validar(ids, resultado, restricoes)) throw new Erro(409, 'Não existe distribuição possível com as restrições atuais.');
    for (const [quem, tirou] of resultado) await c.query('insert into so_par (quem, tirou) values ($1,$2)', [quem, tirou]);
    await c.query('update so_evento set sorteado_em = now() where id = 1');
    await c.query('commit');
    return { ok: true, total: ids.length };
  } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
});
rota('POST', '/api/admin/denuncias/:id', async ({ req, corpo, params }) => {
  await exigir(req, true);
  if (!ehUuid(params.id)) throw new Erro(404, 'Carta não encontrada.');
  await q('update so_mensagem set oculta = $1 where id = $2 and denunciada', [corpo.ocultar === true, params.id]);
  return { ok: true };
});

// ---------- arquivos ----------
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.glb': 'model/gltf-binary',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.ico': 'image/x-icon' };
const PASTAS = [
  ['/vendor/three/', join(RAIZ, 'node_modules/three/')],
  ['/vendor/fraunces/', join(RAIZ, 'node_modules/@fontsource/fraunces/files/')],
  ['/vendor/nunito/', join(RAIZ, 'node_modules/@fontsource/nunito/files/')],
  ['/', join(RAIZ, 'public/')],
];
const VERSAO = Date.now().toString(36);
const INDEX = readFileSync(join(RAIZ, 'public/index.html'), 'utf8').replaceAll('__V__', VERSAO);
async function arquivo(req, res, caminho) {
  if (caminho === '/' || !extname(caminho)) {
    const nonce = randomBytes(12).toString('base64');
    res.writeHead(200, { 'Content-Type': TIPOS['.html'], 'Cache-Control': 'no-store',
      'Content-Security-Policy': `default-src 'self'; script-src 'self' 'nonce-${nonce}' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' data: blob:; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'` });
    return res.end(INDEX.replaceAll('__NONCE__', nonce));
  }
  for (const [prefixo, pasta] of PASTAS) {
    if (!caminho.startsWith(prefixo)) continue;
    const alvo = normalize(join(pasta, decodeURIComponent(caminho.slice(prefixo.length))));
    if (!alvo.startsWith(pasta)) break;
    try {
      const s = await stat(alvo);
      if (!s.isFile()) break;
      const vendor = prefixo !== '/' || /\.(glb|jpg|png|woff2)$/.test(alvo);
      res.writeHead(200, { 'Content-Type': TIPOS[extname(alvo)] || 'application/octet-stream', 'Content-Length': s.size, 'Cache-Control': vendor ? 'public, max-age=604800' : 'no-cache' });
      return res.end(await readFile(alvo));
    } catch { break; }
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Não encontrado');
}

async function lerCorpo(req) {
  if (req.method === 'GET' || req.method === 'DELETE') return {};
  let tamanho = 0; const partes = [];
  for await (const p of req) { tamanho += p.length; if (tamanho > 64_000) throw new Erro(413, 'Conteúdo grande demais.'); partes.push(p); }
  if (!tamanho) return {};
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) throw new Erro(415, 'Formato não aceito.');
  try { const o = JSON.parse(Buffer.concat(partes).toString('utf8') || '{}'); return o && typeof o === 'object' ? o : {}; } catch { throw new Erro(400, 'Conteúdo inválido.'); }
}

const servidor = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  const url = new URL(req.url, 'http://x');
  if (!url.pathname.startsWith('/api/')) return arquivo(req, res, url.pathname).catch(() => { res.writeHead(500); res.end(); });
  try {
    // Pedidos que alteram dados só valem se vierem do próprio site.
    if (req.method !== 'GET') {
      const origem = req.headers.origin;
      if (origem && new URL(origem).host !== (req.headers['x-forwarded-host'] || req.headers.host)) throw new Erro(403, 'Origem não permitida.');
    }
    for (const r of rotas) {
      if (r.metodo !== req.method) continue;
      const m = url.pathname.match(r.re);
      if (!m) continue;
      const corpo = await lerCorpo(req);
      const saida = await r.fn({ req, res, corpo, params: m.groups || {} });
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify(saida));
    }
    throw new Erro(404, 'Rota não encontrada.');
  } catch (e) {
    const status = e.status || (e.code === '23505' ? 409 : 500);
    if (status === 500) console.error('[api]', req.method, url.pathname, e);
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ erro: e.status ? e.message : status === 409 ? 'Já existe um registro igual.' : 'Não foi possível concluir agora. Tente de novo em instantes.' }));
  }
});

// ---------- migrações e partida ----------
async function migrar() {
  const c = await pool.connect();
  try {
    await c.query(`select pg_advisory_lock(hashtext('secret-office-migracoes'))`);
    await c.query('create table if not exists so_migracoes (nome text primary key, aplicada_em timestamptz not null default now())');
    const feitas = new Set((await c.query('select nome from so_migracoes')).rows.map((r) => r.nome));
    for (const f of readdirSync(join(RAIZ, 'banco')).filter((f) => f.endsWith('.sql')).sort()) {
      if (feitas.has(f)) continue;
      await c.query('begin');
      try { await c.query(readFileSync(join(RAIZ, 'banco', f), 'utf8')); await c.query('insert into so_migracoes (nome) values ($1)', [f]); await c.query('commit'); console.log('[migrações] aplicada', f); }
      catch (e) { await c.query('rollback'); throw e; }
    }
    await c.query(`select pg_advisory_unlock(hashtext('secret-office-migracoes'))`);
  } finally { c.release(); }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await migrar();
  setInterval(() => q('delete from so_sessao where expira_em < now()').catch(() => {}), 6 * 3600_000).unref();
  servidor.listen(PORTA, () => console.log(`The Secret Office no ar na porta ${PORTA}`));
}
export { servidor, migrar, pool };
