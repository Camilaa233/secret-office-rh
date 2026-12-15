// Opções do personagem, equipe oficial, coleções e frases (só dados: as mesmas chaves já gravadas no banco).
const ESTAMPAS_TRICO = ['liso', 'listras', 'nordico', 'flocos', 'losangos', 'pinheiros'];
export const PADRAO = {
  pele: '#e8b796', rosto: 'redondo', olhos: 'grandes', corOlhos: '#5a3a22', sobrancelha: 'suave', nariz: 'pequeno', boca: 'sorriso',
  sardas: false, blush: true, batom: false, barba: 'nenhuma', corpo: 'medio', altura: 'media',
  cabelo: 'curto', corCabelo: '#6b4226', mechas: false,
  cima: 'uniforme', corCima: '#F2E6D3', estampaCima: 'liso', baixo: 'social', corBaixo: '#6b3519', estampaBaixo: 'liso',
  pes: 'social', corPes: '#6b3a1f', oculos: 'nenhum', cabeca: 'nenhum', pescoco: 'nenhum', brincos: 'nenhum', relogio: false,
  avental: true, objeto: 'nenhum', expressao: 'feliz', frase: 'nenhuma', pose: 'parado',
};

export const OPCOES = {
  pele: ['#f6d7c3', '#f0c7a8', '#e8b796', '#e0a985', '#d9a07a', '#c68a5f', '#a86e47', '#84512f', '#5e3a22'],
  rosto: { redondo: 'Redondo', oval: 'Oval', coracao: 'Coração', quadrado: 'Marcante' },
  olhos: { grandes: 'Grandes', grandesCilios: 'Grandes com cílios', redondo: 'Redondos', amendoado: 'Amendoados', sonolento: 'Serenos', cilios: 'Com cílios' },
  corOlhos: ['#3b2616', '#5a3a22', '#8a5a2b', '#4f6b3a', '#3f6a8a', '#6d7f8c', '#2b2b2b'],
  sobrancelha: { suave: 'Suave', reta: 'Reta', arqueada: 'Arqueada', grossa: 'Marcada' },
  nariz: { pequeno: 'Delicado', medio: 'Médio', largo: 'Largo' },
  boca: { sorriso: 'Sorriso', sorrisao: 'Sorrisão', neutra: 'Serena', biquinho: 'Biquinho' },
  barba: { nenhuma: 'Sem barba', bigode: 'Bigode', cavanhaque: 'Cavanhaque', barba: 'Barba cheia' },
  corpo: { esguio: 'Esguio', medio: 'Médio', amplo: 'Amplo' },
  altura: { baixa: 'Baixa', media: 'Média', alta: 'Alta' },
  cabelo: { curto: 'Curto com topete', topete: 'Curto cacheado', ondulado: 'Curto ondulado', medio: 'Médio liso', ondasMedias: 'Ondas volumosas', longo: 'Longo liso', longoOndulado: 'Longo ondulado', cacheado: 'Cacheado', cachosLongos: 'Cachos volumosos', crespo: 'Crespo', coque: 'Coque', rabo: 'Rabo de cavalo', trancas: 'Tranças', careca: 'Careca' },
  corCabelo: ['#1d1512', '#2a1a12', '#3a2418', '#4a2a1a', '#6b4226', '#8f5a32', '#9a4a22', '#b5793f', '#d9b36a', '#c8502e', '#8c8c8c', '#e9e2d6'],
  cima: {
    uniforme: 'Uniforme Dona Deôla', camiseta: 'Camiseta', polo: 'Polo', camisa: 'Camisa social', blazer: 'Blazer', sueter: 'Suéter natalino', cardiga: 'Cardigã', moletom: 'Moletom',
    vestido: 'Vestido', festa: 'Vestido de festa', pijama: 'Pijama natalino', noel: 'Papai Noel', mamaeNoel: 'Mamãe Noel', duende: 'Duende', renaFantasia: 'Fantasia de rena', sueterFeio: 'Suéter engraçado',
  },
  baixo: { social: 'Calça social', jeans: 'Calça jeans', saia: 'Saia', listrada: 'Meia listrada' },
  pes: { social: 'Sapato social', tenis: 'Tênis', botas: 'Botas', sapatilha: 'Sapatilha', salto: 'Salto', pantufa: 'Pantufa natalina', botasNoel: 'Botas do Noel', duende: 'Sapato de duende' },
  oculos: { nenhum: 'Sem óculos', grau: 'Óculos de grau', redondo: 'Óculos redondos', sol: 'Óculos de sol' },
  cabeca: { nenhum: 'Nada', gorro: 'Gorro do Noel', gorroDuende: 'Gorro de duende', rena: 'Chifres de rena', laco: 'Laço', tiara: 'Tiara' },
  pescoco: { nenhum: 'Nada', cachecol: 'Cachecol', colar: 'Colar' },
  brincos: { nenhum: 'Sem brincos', bolinha: 'Bolinha dourada', argola: 'Argola dourada' },
  objeto: { nenhum: 'Mãos livres', caneca: 'Caneca de café', notebook: 'Notebook', presente: 'Presente', celular: 'Celular', prancheta: 'Prancheta', curriculos: 'Currículos', uniformes: 'Uniformes dobrados', cartoes: 'Cartões de benefício' },
  expressao: { feliz: 'Feliz', rindo: 'Rindo', animado: 'Animado', surpreso: 'Surpreso', desconfiado: 'Desconfiado', sonolento: 'Sonolento', bravo: 'Bravo', concentrado: 'Concentrado', envergonhado: 'Envergonhado', confuso: 'Confuso' },
  cores: ['#F2E6D3', '#6b3519', '#f07d32', '#A33D3D', '#7d2a2e', '#34483C', '#87936E', '#F5EBDD', '#D8BD8B', '#86674F', '#2b3445', '#22252b', '#5b7fa6', '#c98aa0', '#e3a548', '#ffffff'],
  pose: { parado: 'Natural', acenando: 'Acenando', cintura: 'Mãos na cintura', bracosCruzados: 'Braços cruzados', comemorando: 'Comemorando', pensando: 'Pensando' },
};
export const FRASES = {
  nenhuma: 'Sem frase', reuniao: 'Em reunião desde 9h.', cafe: 'Movido a café e planilhas.', vaga: 'Mais uma vaga para ontem!', noel: 'Até o Papai Noel passa pelo processo seletivo.',
  presente: 'Já comprei o presente!', segredo: 'Meu segredo está bem guardado.', cafezinho: 'Alguém aceita um cafezinho?', croissant: 'Croissant da Deôla resolve tudo.',
  sistema: 'Funcionou! Ninguém mexe!', planilha: 'Me manda na planilha?', natal: 'Feliz Natal, equipe!', abraco: 'Bora um abraço coletivo?',
};
const TRICOS = ['sueter', 'cardiga', 'sueterFeio'];
export function estampasPara(peca) {
  if (peca === 'sueter' || peca === 'cardiga') return ESTAMPAS_TRICO;
  if (['camisa', 'vestido', 'saia'].includes(peca)) return ['liso', 'xadrez'];
  if (peca === 'pijama') return ['estrelas', 'bolinhas', 'listras'];
  return ['liso'];
}
export const NOME_ESTAMPA = { liso: 'Liso', listras: 'Listras', nordico: 'Nórdico', flocos: 'Flocos de neve', losangos: 'Losangos', pinheiros: 'Pinheiros', xadrez: 'Xadrez', estrelas: 'Estrelas', bolinhas: 'Bolinhas' };

// ---------- os sete personagens oficiais do RH ----------
const UNI = { cima: 'uniforme', corCima: '#F2E6D3', avental: true, baixo: 'social', corBaixo: '#6b3519', estampaCima: 'liso' };
export const OFICIAIS = [
  { chave: 'marcia', nome: 'Márcia', cargo: 'Gerente do RH', especial: 'prancheta', avatar: { ...UNI, avental: false, pele: '#f0c7a8', olhos: 'grandesCilios', cabelo: 'ondasMedias', corCabelo: '#9a4a22', mechas: true, brincos: 'bolinha', objeto: 'prancheta', pes: 'salto', corPes: '#5a2e16', boca: 'sorriso', corpo: 'medio' } },
  { chave: 'diego', nome: 'Diego', cargo: 'Coordenador do RH', especial: 'cafe', avatar: { ...UNI, pele: '#c68a5f', olhos: 'grandes', cabelo: 'careca', corCabelo: '#2a1a12', barba: 'barba', sobrancelha: 'grossa', boca: 'sorrisao', corpo: 'amplo', altura: 'alta', relogio: true, pose: 'bracosCruzados', pes: 'social', corPes: '#6b3a1f', nariz: 'medio' } },
  { chave: 'camila', nome: 'Camila', cargo: 'Tecnologia e Processos', especial: 'programar', avatar: { ...UNI, pele: '#e8b796', olhos: 'grandesCilios', cabelo: 'longoOndulado', corCabelo: '#5a3a26', mechas: true, oculos: 'grau', objeto: 'notebook', pes: 'salto', corPes: '#5a2e16' } },
  { chave: 'debora', nome: 'Débora', cargo: 'Uniformes', especial: 'dobrar', avatar: { ...UNI, pele: '#e0a985', olhos: 'grandesCilios', cabelo: 'longo', corCabelo: '#4a2a1a', mechas: true, oculos: 'grau', brincos: 'bolinha', objeto: 'uniformes', pes: 'salto', corPes: '#5a2e16' } },
  { chave: 'joao', nome: 'João', cargo: 'Tecnologia e Processos', especial: 'digitar', avatar: { ...UNI, pele: '#d9a07a', olhos: 'grandes', cabelo: 'topete', corCabelo: '#2a1a12', barba: 'bigode', boca: 'sorrisao', objeto: 'notebook', pes: 'social', corPes: '#6b3a1f', sobrancelha: 'grossa' } },
  { chave: 'samyra', nome: 'Samyra', cargo: 'Recrutamento e Seleção', especial: 'ler', avatar: { ...UNI, pele: '#d9a07a', olhos: 'grandesCilios', cabelo: 'cachosLongos', corCabelo: '#1d1512', oculos: 'grau', brincos: 'argola', objeto: 'curriculos', corpo: 'amplo', altura: 'baixa', pes: 'salto', corPes: '#5a2e16' } },
  { chave: 'werica', nome: 'Wérica', cargo: 'Benefícios', especial: 'organizar', avatar: { ...UNI, pele: '#e0a985', olhos: 'grandesCilios', cabelo: 'longo', corCabelo: '#1d1512', brincos: 'argola', objeto: 'caneca', boca: 'sorrisao', pes: 'salto', corPes: '#5a2e16' } },
];
const normalizar = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
/** Encontra o personagem oficial pelo primeiro nome (Márcia, Diego, Camila...). */
export function oficialPorNome(nome) { const p = normalizar(nome).split(/\s+/)[0]; return OFICIAIS.find((o) => o.chave === p) || null; }
/** Aparência de uma pessoa: a salva por ela, ou a do personagem oficial, ou a padrão. */
export function avatarDe(p) { const o = oficialPorNome(p?.nome), a = p?.avatar || (o ? { ...PADRAO, ...o.avatar } : PADRAO); return o ? { ...a, base: o.chave } : a; } // base: qual modelo 3D usar
// Partes que formam a identidade (o que "Restaurar meu visual" devolve).
export const IDENTIDADE = ['pele', 'rosto', 'olhos', 'corOlhos', 'sobrancelha', 'nariz', 'boca', 'sardas', 'blush', 'barba', 'corpo', 'altura', 'cabelo', 'corCabelo', 'mechas', 'oculos', 'brincos'];

// ---------- coleções do camarim: conjuntos de peças que mantêm a identidade ----------
export const COLECOES = [
  { id: 'deola', nome: 'Uniforme Dona Deôla', pecas: { cima: 'uniforme', corCima: '#F2E6D3', avental: true, baixo: 'social', corBaixo: '#6b3519', pes: 'social', corPes: '#6b3a1f', cabeca: 'nenhum', pescoco: 'nenhum' } },
  { id: 'natal', nome: 'Natal clássico', pecas: { cima: 'sueter', corCima: '#A33D3D', estampaCima: 'nordico', avental: false, baixo: 'jeans', corBaixo: '#2b3445', pes: 'botas', corPes: '#9a6638', cabeca: 'gorro', pescoco: 'cachecol' } },
  { id: 'pijama', nome: 'Pijamas natalinos', pecas: { cima: 'pijama', corCima: '#34483C', estampaCima: 'estrelas', avental: false, pes: 'pantufa', cabeca: 'gorro', pescoco: 'nenhum' } },
  { id: 'festa', nome: 'Festa de confraternização', pecas: { cima: 'festa', corCima: '#D8BD8B', avental: false, baixo: 'social', corBaixo: '#22252b', pes: 'salto', corPes: '#22252b', cabeca: 'tiara', pescoco: 'colar' } },
  { id: 'rena', nome: 'Fantasia de rena', pecas: { cima: 'renaFantasia', corCima: '#8a5a36', avental: false, baixo: 'social', corBaixo: '#6b4226', pes: 'botas', corPes: '#5a3a22', cabeca: 'rena', pescoco: 'nenhum' } },
  { id: 'duende', nome: 'Fantasia de duende', pecas: { cima: 'duende', corCima: '#34483C', avental: false, baixo: 'listrada', pes: 'duende', cabeca: 'gorroDuende', pescoco: 'nenhum' } },
  { id: 'noel', nome: 'Papai Noel', pecas: { cima: 'noel', corCima: '#A33D3D', avental: false, baixo: 'social', corBaixo: '#A33D3D', pes: 'botasNoel', cabeca: 'gorro', pescoco: 'nenhum' } },
  { id: 'mamae', nome: 'Mamãe Noel', pecas: { cima: 'mamaeNoel', corCima: '#A33D3D', avental: false, pes: 'botasNoel', cabeca: 'gorro', pescoco: 'nenhum' } },
  { id: 'casual', nome: 'Roupas casuais', pecas: { cima: 'moletom', corCima: '#87936E', avental: false, baixo: 'jeans', corBaixo: '#2b3445', pes: 'tenis', corPes: '#F5EBDD', cabeca: 'nenhum', pescoco: 'nenhum' } },
  { id: 'social', nome: 'Roupas sociais', pecas: { cima: 'blazer', corCima: '#2b3445', avental: false, baixo: 'social', corBaixo: '#22252b', pes: 'social', corPes: '#22252b', cabeca: 'nenhum', pescoco: 'nenhum' } },
  { id: 'engracado', nome: 'Looks engraçados', pecas: { cima: 'sueterFeio', corCima: '#34483C', avental: false, baixo: 'listrada', pes: 'pantufa', cabeca: 'rena', pescoco: 'cachecol' } },
];

export function aleatorio(manter = {}) {
  const r = (o) => { const k = Array.isArray(o) ? o : Object.keys(o); return k[Math.floor(Math.random() * k.length)]; };
  const cima = r(OPCOES.cima);
  return { ...PADRAO, cima, corCima: r(OPCOES.cores), estampaCima: r(estampasPara(cima)), avental: cima === 'uniforme' || Math.random() < 0.2, baixo: r(OPCOES.baixo), corBaixo: r(OPCOES.cores),
    estampaBaixo: r(['liso', 'xadrez']), pes: r(OPCOES.pes), corPes: r(OPCOES.cores), cabeca: Math.random() < 0.6 ? r(OPCOES.cabeca) : 'nenhum', pescoco: Math.random() < 0.3 ? r(OPCOES.pescoco) : 'nenhum',
    objeto: Math.random() < 0.5 ? r(OPCOES.objeto) : 'nenhum', expressao: r(OPCOES.expressao), ...manter };
}
