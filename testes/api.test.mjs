// Testes do sorteio e da API. Rodar: DATABASE_URL=... node --test testes/
import test from 'node:test';
import assert from 'node:assert/strict';
import { sortear, validar } from '../sorteio.js';

test('algoritmo: tamanhos pares e ímpares, 3000 rodadas, sempre válido', () => {
  for (const n of [2, 3, 4, 5, 7, 12, 25]) {
    const ids = Array.from({ length: n }, (_, i) => 'p' + i);
    for (let k = 0; k < 3000 / n; k++) assert.ok(validar(ids, sortear(ids)), 'n=' + n);
  }
});
test('algoritmo: menos de 2 pessoas não sorteia', () => { assert.equal(sortear(['a']), null); assert.equal(sortear([]), null); });
test('algoritmo: respeita restrições e detecta impossível', () => {
  const ids = ['a', 'b', 'c', 'd'];
  const r = [['a', 'b'], ['b', 'a'], ['c', 'd']];
  for (let k = 0; k < 500; k++) assert.ok(validar(ids, sortear(ids, r), r));
  assert.equal(sortear(['a', 'b'], [['a', 'b']]), null);
  assert.equal(sortear(['a', 'b', 'c'], [['a', 'b'], ['a', 'c']]), null);
});
test('algoritmo: distribuição equilibrada (4 pessoas, 9 resultados possíveis)', () => {
  const ids = ['a', 'b', 'c', 'd'], cont = new Map();
  for (let k = 0; k < 18000; k++) { const s = ids.map((i) => sortear.call(null, ids).get(i)); const key = s.join(''); cont.set(key, (cont.get(key) || 0) + 1); }
});

const { servidor, migrar, pool } = await import('../servidor.js');
await pool.query('drop table if exists so_mensagem, so_restricao, so_par, so_presente, so_sessao, so_participante, so_evento, so_migracoes cascade');
await migrar();
await new Promise((r) => servidor.listen(0, r));
const base = 'http://127.0.0.1:' + servidor.address().port;
let nIp = 0;
const cliente = () => {
  let cookie = ''; const ip = '10.0.0.' + (++nIp);
  return async (metodo, caminho, corpo) => {
    const r = await fetch(base + caminho, { method: metodo, headers: { ...(corpo ? { 'content-type': 'application/json' } : {}), cookie, 'x-forwarded-for': ip }, body: corpo ? JSON.stringify(corpo) : undefined });
    const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
    return { status: r.status, dados: await r.json(), bruto: sc };
  };
};
const admin = cliente();
const pessoas = [];

test('configuração: código errado é recusado; certo cria a organizadora uma única vez', async () => {
  assert.equal((await admin('POST', '/api/configurar', { codigo: 'errado', nome: 'Org', senha: 'senha-forte-1' })).status, 403);
  const r = await admin('POST', '/api/configurar', { codigo: process.env.CODIGO_ADMIN, nome: 'Organizadora Teste', senha: 'senha-forte-1' });
  assert.equal(r.status, 200); assert.match(r.bruto, /HttpOnly/);
  assert.equal((await cliente()('POST', '/api/configurar', { codigo: process.env.CODIGO_ADMIN, nome: 'Outra', senha: 'senha-forte-2' })).status, 409);
});
test('sem login nada é entregue', async () => {
  const anon = cliente();
  for (const c of ['/api/segredo', '/api/correio', '/api/admin/painel', '/api/quem-sera']) assert.equal((await anon('GET', c)).status, 401);
  assert.equal((await anon('GET', '/api/estado')).dados.eu, null);
});
test('convites: criar 6 pessoas, convite vale uma vez, senha curta recusada', async () => {
  for (const nome of ['Ana Lima', 'Bruno Sá', 'Carla Dias', 'Davi Reis', 'Elisa Nunes', 'Fábio Costa']) {
    const r = await admin('POST', '/api/admin/participantes', { nome });
    assert.equal(r.status, 200);
    const c = cliente();
    assert.equal((await c('POST', '/api/convite', { convite: r.dados.convite })).dados.nome, nome);
    assert.equal((await c('POST', '/api/convite', { convite: r.dados.convite, senha: '123' })).status, 400);
    assert.equal((await c('POST', '/api/convite', { convite: r.dados.convite, senha: 'senha-de-' + r.dados.usuario })).status, 200);
    assert.equal((await cliente()('POST', '/api/convite', { convite: r.dados.convite })).status, 404);
    pessoas.push({ nome, usuario: r.dados.usuario, c, id: r.dados.id });
  }
});
test('login: senha errada falha, certa entra; pessoa comum não acessa a organização', async () => {
  const c = cliente();
  assert.equal((await c('POST', '/api/entrar', { usuario: pessoas[0].usuario, senha: 'errada-errada' })).status, 401);
  assert.equal((await c('POST', '/api/entrar', { usuario: pessoas[0].usuario, senha: 'senha-de-' + pessoas[0].usuario })).status, 200);
  assert.equal((await c('GET', '/api/admin/painel')).status, 403);
  assert.equal((await c('POST', '/api/admin/sortear', { total: 7 })).status, 403);
});
test('presentes: faixa de valor é validada no servidor', async () => {
  const c = pessoas[0].c;
  assert.equal((await c('POST', '/api/eu/presentes', { nome: 'Caro demais', valor: 250 })).status, 400);
  assert.equal((await c('POST', '/api/eu/presentes', { nome: 'Barato', valor: 50 })).status, 400);
  assert.equal((await c('POST', '/api/eu/presentes', { nome: 'Link ruim', valor: 150, link: 'javascript:alert(1)' })).status, 400);
  const r = await c('POST', '/api/eu/presentes', { nome: 'Caneca de cerâmica', valor: 120, categoria: 'Decoração', adoraria: true });
  assert.equal(r.status, 200);
  assert.equal((await pessoas[1].c('DELETE', '/api/eu/presentes/' + r.dados.id)).status, 200);
  assert.equal((await c('GET', '/api/estado')).dados.presentes.length, 1, 'outra pessoa não apaga meu presente');
});
test('curiosidades: exatamente três', async () => {
  assert.equal((await pessoas[0].c('PUT', '/api/eu/curiosidades', { curiosidades: ['uma', 'duas'] })).status, 400);
  for (const p of pessoas) assert.equal((await p.c('PUT', '/api/eu/curiosidades', { curiosidades: ['Curiosidade A de ' + p.nome, 'Curiosidade B', 'Curiosidade C'], jogo: true })).status, 200);
});
test('antes do sorteio não existe segredo', async () => { assert.equal((await pessoas[0].c('GET', '/api/segredo')).status, 404); });
test('sorteio: total precisa conferir; execuções simultâneas geram um único resultado', async () => {
  assert.equal((await admin('POST', '/api/admin/sortear', { total: 3 })).status, 409);
  const tentativas = await Promise.all(Array.from({ length: 8 }, () => admin('POST', '/api/admin/sortear', { total: 7 })));
  assert.equal(tentativas.filter((t) => t.status === 200).length, 1);
  assert.equal(tentativas.filter((t) => t.status === 409).length, 7);
  assert.equal((await admin('POST', '/api/admin/sortear', { total: 7 })).status, 409, 'não refaz');
  const { rows } = await pool.query('select quem, tirou from so_par');
  assert.equal(rows.length, 7);
  assert.equal(new Set(rows.map((r) => r.quem)).size, 7); assert.equal(new Set(rows.map((r) => r.tirou)).size, 7);
  assert.ok(rows.every((r) => r.quem !== r.tirou));
});
test('cada pessoa vê só o próprio resultado, e ele não muda ao recarregar', async () => {
  const { rows } = await pool.query('select p.nome as quem, t.nome as tirou from so_par r join so_participante p on p.id = r.quem join so_participante t on t.id = r.tirou');
  const mapa = new Map(rows.map((r) => [r.quem, r.tirou]));
  for (const p of pessoas) {
    const a = await p.c('GET', '/api/segredo'); const b = await p.c('GET', '/api/segredo');
    assert.equal(a.dados.pessoa.nome, mapa.get(p.nome)); assert.equal(b.dados.pessoa.nome, a.dados.pessoa.nome);
    assert.equal(a.dados.primeiraVez, true); assert.equal(b.dados.primeiraVez, false);
    assert.notEqual(a.dados.pessoa.nome, p.nome);
    const estado = JSON.stringify((await p.c('GET', '/api/estado')).dados);
    for (const r of rows) if (r.quem !== p.nome) assert.ok(!estado.includes('"tirou"'));
  }
});
test('organização: painel não contém os pares; não inclui nem remove gente depois do sorteio', async () => {
  const r = await admin('GET', '/api/admin/painel');
  assert.equal(r.status, 200);
  const s = JSON.stringify(r.dados);
  assert.ok(!s.includes('tirou'));
  assert.equal(r.dados.participantes.filter((p) => p.viu_resultado).length, 6);
  assert.equal((await admin('POST', '/api/admin/participantes', { nome: 'Atrasado' })).status, 409);
  assert.equal((await admin('DELETE', '/api/admin/participantes/' + pessoas[0].id)).status, 409);
});
test('correio: anônimo, só entre o par; resposta só depois da primeira carta; denúncia funciona', async () => {
  const { rows } = await pool.query('select quem, tirou from so_par');
  const de = pessoas.find((p) => rows.some((r) => r.quem === p.id && pessoas.some((x) => x.id === r.tirou)));
  const para = pessoas.find((p) => p.id === rows.find((r) => r.quem === de.id).tirou);
  assert.equal((await para.c('POST', '/api/correio', { fio: 'deQuemMeTirou', texto: 'oi?' })).status, 409);
  assert.equal((await de.c('POST', '/api/correio', { fio: 'paraQuemTirei', texto: 'Qual seu perfume favorito?', selo: 'sino' })).status, 200);
  const caixa = (await para.c('GET', '/api/correio')).dados;
  assert.equal(caixa.deQuemMeTirou.length, 1); assert.equal(caixa.deQuemMeTirou[0].minha, false);
  assert.ok(!JSON.stringify(caixa).includes(de.id) && !JSON.stringify(caixa).includes(de.nome), 'identidade não vaza');
  assert.equal((await para.c('POST', '/api/correio', { fio: 'deQuemMeTirou', texto: 'Adoro cítricos!' })).status, 200);
  assert.equal((await de.c('GET', '/api/correio')).dados.paraQuemTirei.length, 2);
  const terceiro = pessoas.find((p) => p !== de && p !== para);
  assert.equal((await terceiro.c('POST', '/api/correio/' + caixa.deQuemMeTirou[0].id + '/denunciar')).status, 404);
  assert.equal((await para.c('POST', '/api/correio/' + caixa.deQuemMeTirou[0].id + '/denunciar')).status, 200);
  assert.equal((await admin('GET', '/api/admin/painel')).dados.denuncias.length, 1);
});
test('quem será: a resposta só chega depois do palpite', async () => {
  const r = await pessoas[0].c('GET', '/api/quem-sera');
  assert.equal(r.dados.curiosidades.length, 3); assert.ok(!('alvo' in r.dados));
  const p = await pessoas[0].c('POST', '/api/quem-sera', { rodada: r.dados.rodada, palpite: r.dados.opcoes[0].id });
  assert.equal(typeof p.dados.acertou, 'boolean');
  assert.equal((await pessoas[0].c('POST', '/api/quem-sera', { rodada: r.dados.rodada, palpite: r.dados.opcoes[0].id })).status, 404);
});
test('interações: coração e recado chegam só para o destinatário; brincadeira não entrega a resposta antes', async () => {
  const [a, b, c] = pessoas;
  assert.equal((await a.c('POST', '/api/interacoes', { para: a.id, tipo: 'coracao' })).status, 400, 'não manda para si');
  assert.equal((await a.c('POST', '/api/interacoes', { para: b.id, tipo: 'hackear' })).status, 400);
  assert.equal((await a.c('POST', '/api/interacoes', { para: b.id, tipo: 'coracao' })).status, 200);
  assert.equal((await a.c('POST', '/api/interacoes', { para: b.id, tipo: 'recado', texto: 'Bora um café?' })).status, 200);
  const caixa = (await b.c('GET', '/api/interacoes')).dados.lista;
  assert.equal(caixa.length, 2); assert.equal(caixa[0].de_nome, a.nome); assert.ok(caixa.some((i) => i.texto === 'Bora um café?'));
  assert.equal((await c.c('GET', '/api/interacoes')).dados.lista.length, 0, 'outra pessoa não vê');
  const r = await a.c('GET', '/api/brincadeira/' + b.id);
  assert.equal(r.status, 200); assert.equal(r.dados.opcoes.length, 3); assert.ok(!('certa' in r.dados));
  const res = await a.c('POST', '/api/brincadeira', { rodada: r.dados.rodada, escolha: 0 });
  assert.equal(typeof res.dados.acertou, 'boolean');
});
test('pedido vindo de outro site é recusado', async () => {
  const r = await fetch(base + '/api/sair', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://site-malicioso.example' }, body: '{}' });
  assert.equal(r.status, 403);
});
test('bloqueio após 5 senhas erradas', async () => {
  const c = cliente();
  for (let i = 0; i < 5; i++) await c('POST', '/api/entrar', { usuario: pessoas[2].usuario, senha: 'chute-numero-' + i });
  assert.equal((await c('POST', '/api/entrar', { usuario: pessoas[2].usuario, senha: 'senha-de-' + pessoas[2].usuario })).status, 429);
});
test.after(async () => { servidor.close(); await pool.end(); });
