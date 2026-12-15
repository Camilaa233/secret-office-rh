// Personagem 3D feito em código: corpo articulado (ombros, cotovelos, quadril, joelhos, pescoço), rosto pintado
// como boneco de vinil com expressões, cabelo em mechas, roupas modulares e objetos nas mãos.
// Todas as peças ficam presas às mesmas articulações, então acompanham qualquer animação.
import * as THREE from 'three';
import { mat, ESTAMPAS_TRICO } from './materiais.js';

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
export function avatarDe(p) { if (p?.avatar) return p.avatar; const o = oficialPorNome(p?.nome); return o ? { ...PADRAO, ...o.avatar } : PADRAO; }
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

const R = 0.33; // raio da cabeça
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const noCranio = (az, el, r = R) => V(r * Math.cos(el) * Math.sin(az), r * Math.sin(el), r * Math.cos(el) * Math.cos(az));
const escurecer = (c, f) => '#' + new THREE.Color(c).multiplyScalar(f).getHexString();
const clarear = (c, f) => '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), f).getHexString();
const carregador = new THREE.TextureLoader();
const imagens = new Map();
function imagem(url) { if (!imagens.has(url)) { const t = carregador.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; imagens.set(url, t); } return imagens.get(url); }

// ---------- rosto: formato da cabeça ----------
const ROSTOS = { redondo: [0.05, 0.05, 1], oval: [0.1, 0.02, 1.06], coracao: [0.17, 0.05, 1.02], quadrado: [-0.01, 0.0, 1] };
function moldar(geo, forma) {
  const [queixo, bochecha, alto] = ROSTOS[forma] || ROSTOS.redondo, p = geo.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const r = v.length(), d = v.clone().divideScalar(r);
    let s = 1;
    if (d.y < 0) s -= queixo * Math.pow(-d.y, 1.4) * (0.55 + 0.45 * Math.abs(d.x)) * (d.z > -0.2 ? 1 : 0.4);
    s += bochecha * Math.exp(-((d.y + 0.32) ** 2) / 0.05) * Math.exp(-((Math.abs(d.x) - 0.62) ** 2) / 0.09) * (d.z > 0 ? 1 : 0);
    v.copy(d).multiplyScalar(r * s); v.y *= d.y > 0 ? alto : 1;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}
// "Adesivo" curvo que acompanha a cabeça (olhos, boca, sobrancelhas...). espelhar = mesma pintura do outro lado.
function adesivo(forma, az, el, larg, alt, material, folga = 1.006, espelhar = false) {
  const g = new THREE.SphereGeometry(R * folga, 14, 10, Math.PI / 2 + az - larg / 2, larg, Math.PI / 2 - el - alt / 2, alt);
  moldar(g, forma);
  if (espelhar) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }
  return new THREE.Mesh(g, material);
}

// ---------- rosto: pinturas (o canto interno do olho/sobrancelha fica à direita da textura) ----------
const texCache = new Map();
function pintura(chave, n, desenhar, alt = n) {
  if (!texCache.has(chave)) {
    const c = document.createElement('canvas'); c.width = n; c.height = alt; desenhar(c.getContext('2d'), n, alt);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(chave, t);
  }
  return texCache.get(chave);
}
// Pálpebra de cada expressão: [quanto cobre em cima, inclinação (positivo = canto interno mais baixo)]
const PALPEBRA = { sonolento: [0.52, 0], desconfiado: [0.4, -0.05], concentrado: [0.24, 0.08], bravo: [0.3, 0.32], envergonhado: [0.18, -0.12], confuso: [0.12, 0] };
function texOlho(tipo, cor, estado, expr) {
  return pintura(`olho|${tipo}|${cor}|${estado}|${expr}`, 160, (c, n) => {
    const m = n / 2; c.lineCap = 'round'; c.strokeStyle = '#2a1a12';
    if (estado === 'fechado') { c.lineWidth = n * 0.05; c.beginPath(); c.arc(m, m * 0.72, m * 0.62, Math.PI * 0.18, Math.PI * 0.82); c.stroke(); return; }
    if (estado === 'feliz') { c.lineWidth = n * 0.06; c.beginPath(); c.arc(m, m * 1.3, m * 0.56, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); return; }
    const grande = tipo.startsWith('grandes'), rx = tipo === 'amendoado' ? 0.74 : grande ? 0.7 : 0.62, ry = tipo === 'amendoado' ? 0.6 : grande ? 0.86 : 0.78;
    const iris = expr === 'surpreso' ? 0.42 : grande ? 0.56 : 0.6, desce = expr === 'envergonhado' ? 0.14 : 0;
    c.save(); c.beginPath(); c.ellipse(m, m, m * rx, m * ry, 0, 0, 7); c.clip();
    c.fillStyle = '#fbf6f0'; c.fillRect(0, 0, n, n);
    const g = c.createRadialGradient(m, m * (1.1 + desce), m * 0.08, m, m * (1.02 + desce), m * iris);
    g.addColorStop(0, clarear(cor, 0.32)); g.addColorStop(0.55, cor); g.addColorStop(1, escurecer(cor, 0.35));
    c.fillStyle = g; c.beginPath(); c.arc(m, m * (1.04 + desce), m * iris, 0, 7); c.fill();
    c.fillStyle = '#140c08'; c.beginPath(); c.arc(m, m * (1.04 + desce), m * iris * 0.5, 0, 7); c.fill();
    const s = c.createLinearGradient(0, m * 0.2, 0, m * 0.95); s.addColorStop(0, 'rgba(30,15,10,.5)'); s.addColorStop(1, 'rgba(30,15,10,0)'); c.fillStyle = s; c.fillRect(0, 0, n, n);
    const pal = PALPEBRA[expr] || (tipo === 'sonolento' ? [0.46, 0] : null);
    if (pal) { const [cobre, incl] = pal, y = m - m * ry + n * cobre * ry; c.fillStyle = '#2a1a12'; c.beginPath(); c.moveTo(0, 0); c.lineTo(n, 0); c.lineTo(n, y + n * incl * 0.5); c.lineTo(0, y - n * incl * 0.5); c.closePath(); c.fill(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(m * 0.72, m * (0.74 + desce), m * (grande ? 0.19 : 0.15), 0, 7); c.fill(); c.beginPath(); c.arc(m * 1.26, m * (1.28 + desce), m * 0.08, 0, 7); c.fill();
    if (expr === 'animado') { c.beginPath(); c.arc(m * 1.18, m * (0.7 + desce), m * 0.07, 0, 7); c.fill(); }
    c.restore();
    c.lineWidth = n * 0.05; c.beginPath(); c.ellipse(m, m, m * rx, m * ry, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    if (tipo === 'cilios' || tipo === 'grandesCilios') { c.lineWidth = n * 0.035; for (const [a, l] of [[1.06, 0.2], [1.16, 0.26], [1.28, 0.22]]) { const x = m + Math.cos(Math.PI * a) * m * rx, y = m + Math.sin(Math.PI * a) * m * ry; c.beginPath(); c.moveTo(x, y); c.lineTo(x - m * l * 0.7, y - m * l * 0.8); c.stroke(); } }
  });
}
// Sobrancelha: [deslocamento vertical, giro (positivo = canto interno para baixo)] — direita/esquerda quando assimétrica.
const SOBRANCELHA = { feliz: [[0, 0]], rindo: [[-0.06, 0]], animado: [[-0.12, -0.05]], surpreso: [[-0.2, -0.1]], desconfiado: [[-0.16, -0.08], [0.06, 0.15]], sonolento: [[0.08, 0]], bravo: [[0.04, 0.38]], concentrado: [[0.05, 0.14]], envergonhado: [[-0.08, -0.32]], confuso: [[-0.16, -0.2], [0.04, 0.12]], comemorando: [[-0.12, 0]] };
function texSobrancelha(tipo, cor, dy, giro) {
  return pintura(`sob|${tipo}|${cor}|${dy}|${giro}`, 128, (c, n) => {
    c.translate(n / 2, n / 2 + dy * n); c.rotate(giro); c.strokeStyle = cor; c.lineCap = 'round'; c.lineWidth = n * (tipo === 'grossa' ? 0.13 : 0.085); c.beginPath();
    const w = n * 0.36;
    if (tipo === 'reta') { c.moveTo(-w, 0.02 * n); c.lineTo(w, -0.02 * n); }
    else if (tipo === 'arqueada') { c.moveTo(-w, 0.08 * n); c.quadraticCurveTo(0, -0.18 * n, w, 0.02 * n); }
    else { c.moveTo(-w, 0.06 * n); c.quadraticCurveTo(0, -0.1 * n, w, 0.03 * n); }
    c.stroke();
  });
}
const BOCA_DA_EXPRESSAO = { rindo: 'risada', animado: 'sorrisao', comemorando: 'risada', surpreso: 'o', desconfiado: 'canto', sonolento: 'bocejo', bravo: 'triste', concentrado: 'reta', envergonhado: 'timida', confuso: 'onda' };
function texBoca(tipo, batom) {
  return pintura(`boca|${tipo}|${batom}`, 192, (c, n) => {
    const m = n / 2, labio = batom ? '#b23a48' : '#8a4a3c'; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = labio; c.lineWidth = n * (batom ? 0.075 : 0.05);
    const aberta = (largura, fundo, dentes = true) => {
      c.fillStyle = '#5a1f1f'; c.beginPath(); c.moveTo(m - n * largura, n * 0.38); c.quadraticCurveTo(m, n * fundo, m + n * largura, n * 0.38); c.closePath(); c.fill();
      c.save(); c.clip(); if (dentes) { c.fillStyle = '#fff'; c.fillRect(0, n * 0.36, n, n * 0.12); } c.fillStyle = '#e07a7a'; c.beginPath(); c.ellipse(m, n * (fundo * 0.72), n * 0.16, n * 0.1, 0, 0, 7); c.fill(); c.restore(); c.stroke();
    };
    if (tipo === 'sorrisao') aberta(0.3, 1.02);
    else if (tipo === 'risada') aberta(0.34, 1.15);
    else if (tipo === 'o' || tipo === 'bocejo') { c.fillStyle = '#5a1f1f'; c.beginPath(); c.ellipse(m, n * 0.55, n * (tipo === 'o' ? 0.1 : 0.12), n * (tipo === 'o' ? 0.13 : 0.16), 0, 0, 7); c.fill(); c.stroke(); }
    else if (tipo === 'neutra' || tipo === 'reta') { c.beginPath(); c.moveTo(n * (tipo === 'reta' ? 0.36 : 0.3), n * 0.5); c.quadraticCurveTo(m, n * (tipo === 'reta' ? 0.5 : 0.56), n * (tipo === 'reta' ? 0.64 : 0.7), n * 0.5); c.stroke(); }
    else if (tipo === 'biquinho') { c.fillStyle = labio; c.beginPath(); c.ellipse(m, m, n * 0.1, n * 0.085, 0, 0, 7); c.fill(); }
    else if (tipo === 'triste') { c.beginPath(); c.moveTo(n * 0.3, n * 0.58); c.quadraticCurveTo(m, n * 0.4, n * 0.7, n * 0.58); c.stroke(); }
    else if (tipo === 'canto') { c.beginPath(); c.moveTo(n * 0.3, n * 0.52); c.quadraticCurveTo(n * 0.55, n * 0.54, n * 0.72, n * 0.42); c.stroke(); }
    else if (tipo === 'timida') { c.beginPath(); c.moveTo(n * 0.36, n * 0.48); c.quadraticCurveTo(m, n * 0.6, n * 0.64, n * 0.48); c.stroke(); }
    else if (tipo === 'onda') { c.beginPath(); c.moveTo(n * 0.28, n * 0.52); c.bezierCurveTo(n * 0.4, n * 0.42, n * 0.6, n * 0.62, n * 0.72, n * 0.5); c.stroke(); }
    else { c.beginPath(); c.moveTo(n * 0.22, n * 0.4); c.quadraticCurveTo(m, n * 0.76, n * 0.78, n * 0.4); c.stroke(); }
  });
}
// Barba pintada com bordas suaves (fios em tons variados), com bigode e espaço para a boca.
function texBarba(tipo) {
  return pintura('barba|' + tipo, 512, (c, W, Hh) => {
    const lisa = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    const forma = new Path2D();
    if (tipo === 'barba') { forma.moveTo(0, Hh); for (let i = 0; i <= 64; i++) { const u = i / 64, d = Math.abs(u - 0.5) / 0.3; forma.lineTo(u * W, Hh * (0.35 - 0.3 * lisa(d))); } forma.lineTo(W, Hh); forma.closePath(); }
    if (tipo === 'barba' || tipo === 'bigode') forma.ellipse(W * 0.5, Hh * 0.19, W * 0.075, Hh * 0.045, 0, 0, 7);
    if (tipo === 'cavanhaque') { forma.ellipse(W * 0.5, Hh * 0.19, W * 0.06, Hh * 0.04, 0, 0, 7); forma.ellipse(W * 0.5, Hh * 0.42, W * 0.05, Hh * 0.13, 0, 0, 7); }
    if ('filter' in c) c.filter = 'blur(3px)';
    c.fillStyle = '#fff'; c.fill(forma);
    c.filter = 'none'; c.globalCompositeOperation = 'destination-out';
    if (tipo !== 'bigode') { c.beginPath(); c.ellipse(W * 0.5, Hh * 0.255, W * 0.085, Hh * 0.05, 0, 0, 7); c.fill(); } // boca livre
    c.globalCompositeOperation = 'source-atop'; let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.12})`; c.fillRect(r() * W, r() * Hh, 1.5, 4 + r() * 5); }
  }, 256);
}
const texBlush = (forte) => pintura('blush' + (forte ? 'F' : ''), 64, (c, n) => { const a = forte ? 0.85 : 0.55, g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, `rgba(236,110,100,${a})`); g.addColorStop(1, 'rgba(236,110,100,0)'); c.fillStyle = g; c.fillRect(0, 0, n, n); });
const texSardas = () => pintura('sardas', 128, (c, n) => { c.fillStyle = 'rgba(140,80,50,.6)'; let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const x = r(); if (Math.abs(x - 0.5) < 0.1) continue; c.beginPath(); c.arc(x * n, (0.25 + r() * 0.5) * n, n * 0.012 + r() * n * 0.008, 0, 7); c.fill(); } });
const pintado = (map, brilho) => brilho
  ? new THREE.MeshPhysicalMaterial({ map, transparent: true, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false })
  : new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.7, depthWrite: false });

// ---------- geometria auxiliar ----------
function mecha(pontos, r0, r1, achat = 0.62, seg = 14) { // tubo afinado e achatado ao longo de uma curva
  const curva = new THREE.CatmullRomCurve3(pontos), g = new THREE.TubeGeometry(curva, seg, 1, 7, false), p = g.attributes.position, c = V(), v = V();
  for (let i = 0; i < p.count; i++) {
    const s = Math.floor(i / 8), t = s / seg; curva.getPointAt(Math.min(1, t), c); v.fromBufferAttribute(p, i).sub(c);
    const raio = (r0 + (r1 - r0) * t) * (0.55 + 0.45 * Math.sin(Math.min(1, t * 4) * Math.PI / 2));
    const rad = c.clone().setY(0).normalize(), fora = v.dot(rad);
    v.addScaledVector(rad, fora * (achat - 1)).multiplyScalar(raio).add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
function juntar(geos) { // une várias geometrias simples em uma só (menos chamadas de desenho)
  const lista = geos.map((g) => (g.index ? g : g.setIndex([...Array(g.attributes.position.count).keys()])));
  let n = 0, ni = 0; for (const g of lista) { n += g.attributes.position.count; ni += g.index.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = new Uint32Array(ni); let o = 0, oi = 0;
  for (const g of lista) {
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); uv.set(g.attributes.uv.array, o * 2);
    for (let i = 0; i < g.index.count; i++) idx[oi + i] = g.index.array[i] + o;
    o += g.attributes.position.count; oi += g.index.count; g.dispose();
  }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(pos, 3)); r.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); r.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); r.setIndex(new THREE.BufferAttribute(idx, 1));
  return r;
}
const bola = (r, pos, esc) => { const g = new THREE.SphereGeometry(r, 12, 9); if (esc) g.scale(...esc); g.translate(pos.x, pos.y, pos.z); return g; };
const membro = (r, comp) => new THREE.CapsuleGeometry(r, comp, 6, 16).translate(0, -comp / 2, 0);
function torno(perfil, escZ = 0.8, seg = 40, de = 0, ang = Math.PI * 2) { // sólido de revolução a partir de [raio, altura]; de/ang recortam uma faixa (0 = frente)
  const g = new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), seg, de, ang); g.scale(1, 1, escZ); g.computeVertexNormals(); return g;
}
function malha(geo, material, pai, pos) { const m = new THREE.Mesh(geo, material); m.castShadow = true; m.receiveShadow = true; if (pos) m.position.copy(pos); pai?.add(m); return m; }

// ---------- cabelo ----------
function cabelo(a, sobChapeu) {
  const g = new THREE.Group(), tipo = a.cabelo;
  if (tipo === 'careca') return g;
  const fios = pintura('fios', 128, (c, n) => { c.fillStyle = '#fff'; c.fillRect(0, 0, n, n); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.09})`; c.fillRect(0, r() * n, n, 1 + r() * 2); } });
  fios.wrapS = fios.wrapT = THREE.RepeatWrapping;
  const fazMat = (cor) => new THREE.MeshPhysicalMaterial({ color: cor, map: fios, roughness: 0.5, sheen: 0.7, sheenRoughness: 0.4, sheenColor: new THREE.Color(clarear(cor, 0.5)) });
  const m1 = fazMat(a.corCabelo), m2 = a.mechas ? fazMat('#' + new THREE.Color(a.corCabelo).lerp(new THREE.Color('#c9925a'), 0.55).getHexString()) : m1;
  const base = [], luzes = [];
  const add = (geo, i = 0) => (a.mechas && i % 3 === 1 ? luzes : base).push(geo);
  add(new THREE.SphereGeometry(R * 1.065, 36, 26).translate(0, R * 0.12, -R * 0.14)); // casquete
  const cortina = (yFim, onda, de = 0.95, ate = Math.PI * 2 - 0.95, qtd = 15, raio = 0.085, abertura = 0) => {
    for (let i = 0; i < qtd; i++) {
      const az = de + (ate - de) * (i / (qtd - 1)), fase = i * 1.7, pts = [noCranio(az, 0.95, R * 1.05)];
      const lado = Math.sin(az), tras = Math.cos(az);
      for (let k = 1; k <= 5; k++) {
        const t = k / 5, y = R * 0.75 + (yFim - R * 0.75) * t, abre = 1.07 + 0.05 * Math.sin(t * Math.PI) + abertura * t - (y < -R ? 0.1 * Math.min(1, (-R - y) / R) : 0);
        const o = onda * Math.sin(t * 7 + fase) * t;
        pts.push(V(lado * R * abre + o * tras, y, tras * R * abre * 0.98 - o * lado - (y < -R * 0.8 ? 0.02 : 0)));
      }
      add(mecha(pts, raio, raio * 0.55, 0.5), i);
    }
  };
  const franja = (tipoF) => {
    if (tipoF === 'lado') for (let i = 0; i < 6; i++) { const az = -0.75 + i * 0.26; add(mecha([noCranio(0.2, 1.25, R * 1.06), noCranio(az * 0.7, 0.92, R * 1.09), noCranio(az, 0.52 - Math.abs(az) * 0.08, R * 1.08), noCranio(az + 0.1, 0.36, R * 1.05)], 0.075, 0.03, 0.5, 10), i); }
    if (tipoF === 'reta') for (let i = 0; i < 7; i++) { const az = -0.72 + i * 0.24; add(mecha([noCranio(az * 0.3, 1.2, R * 1.05), noCranio(az * 0.8, 0.85, R * 1.09), noCranio(az, 0.42, R * 1.07)], 0.07, 0.045, 0.5, 8), i); }
    if (tipoF === 'meio') for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const az = s * (0.18 + i * 0.3); add(mecha([noCranio(0, 1.3, R * 1.05), noCranio(az * 0.7, 0.95, R * 1.09), noCranio(az + s * 0.18, 0.5, R * 1.08), noCranio(az + s * 0.42, 0.2, R * 1.07)], 0.075, 0.04, 0.5, 10), i); }
  };
  const cachos = (qtd, raio, de, ate, yIni, yFim, vol) => { // colunas de cachos caindo dos lados e atrás
    for (let i = 0; i < qtd; i++) { const az = de + (ate - de) * (i / (qtd - 1)); for (let y = yIni; y > yFim; y -= R * 0.26) { const t = (yIni - y) / (yIni - yFim), ab = vol + 0.12 * Math.sin(t * Math.PI) + 0.05 * Math.sin(y * 20 + i); add(bola(raio * (1 - t * 0.15), V(Math.sin(az + Math.sin(y * 9 + i) * 0.1) * R * ab, y, Math.cos(az) * R * ab * 0.95)), i + Math.round(y * 10)); } }
  };
  if (tipo === 'curto') {
    franja('lado');
    if (!sobChapeu) for (let i = 0; i < 7; i++) { const az = -0.6 + i * 0.22, el = 1.05 - Math.abs(az) * 0.2; add(mecha([noCranio(az + 0.5, 1.2, R * 1.02), noCranio(az + 0.2, el, R * 1.16), noCranio(az - 0.1, el - 0.25, R * 1.2), noCranio(az - 0.28, el - 0.3, R * 1.1)], 0.085, 0.035, 0.7, 10), i); }
  } else if (tipo === 'topete') { // laterais baixas e cachos fartos no alto (João)
    if (!sobChapeu) for (let i = 0; i < 34; i++) { const az = -1.1 + ((i * 0.5698) % 1) * 2.4 + (i > 22 ? Math.PI : 0), el = 0.85 + ((i * 0.7548) % 1) * 0.65; add(bola(R * 0.19, noCranio(az, el, R * 1.13).add(V(0, R * 0.06, R * 0.04)), [1, 0.85, 1]), i); }
    for (let i = 0; i < 6; i++) add(bola(R * 0.16, noCranio(-0.55 + i * 0.22, 0.78 + (i % 2) * 0.06, R * 1.12).add(V(0, R * 0.05, R * 0.03)), [1, 0.8, 1]), i);
  } else if (tipo === 'ondulado') {
    const top = sobChapeu ? 0.45 : 1.45;
    for (let i = 0; i < 46; i++) { const az = ((i * 0.5698) % 1) * Math.PI * 2, el = 0.2 + ((i * 0.7548) % 1) * (top - 0.2); if (Math.abs(az > Math.PI ? az - Math.PI * 2 : az) < 0.8 && el < 0.55) continue; add(bola(R * 0.26, noCranio(az, el, R * 1.02), [1, 0.8, 1]), i); }
    franja('lado');
  } else if (tipo === 'medio') { cortina(-R * 1.05, 0.004); franja('lado'); }
  else if (tipo === 'ondasMedias') { cortina(-R * 1.6, 0.11, 0.8, Math.PI * 2 - 0.8, 22, 0.115, 0.3); cortina(-R * 1.25, 0.12, 1.0, Math.PI * 2 - 1.0, 12, 0.1, 0.38); franja('lado'); } // ondas fartas até o ombro (Márcia)
  else if (tipo === 'longo') { cortina(-R * 2.0, 0.006, 0.9, Math.PI * 2 - 0.9, 17); franja('meio'); }
  else if (tipo === 'longoOndulado') { cortina(-R * 1.9, 0.035, 0.9, Math.PI * 2 - 0.9, 17, 0.095); franja('meio'); }
  else if (tipo === 'cacheado') {
    cachos(16, R * 0.17, 0.85, Math.PI * 2 - 0.85, R * 0.75, -R * 1.2, 1.12);
    if (!sobChapeu) for (let i = 0; i < 26; i++) add(bola(R * 0.19, noCranio(((i * 0.5698) % 1) * Math.PI * 2, 0.75 + ((i * 0.7548) % 1) * 0.75, R * 1.08)), i);
    for (let i = 0; i < 7; i++) add(bola(R * 0.15, noCranio(-0.72 + i * 0.24, 0.62 + (i % 2) * 0.08, R * 1.07)), i);
  } else if (tipo === 'cachosLongos') { // cachos volumosos até abaixo do ombro (Samyra)
    cachos(20, R * 0.2, 0.75, Math.PI * 2 - 0.75, R * 0.85, -R * 1.9, 1.24);
    if (!sobChapeu) for (let i = 0; i < 40; i++) add(bola(R * 0.21, noCranio(((i * 0.5698) % 1) * Math.PI * 2, 0.6 + ((i * 0.7548) % 1) * 0.95, R * 1.14)), i);
    for (let i = 0; i < 8; i++) add(bola(R * 0.17, noCranio(-0.8 + i * 0.23, 0.6 + (i % 2) * 0.1, R * 1.1)), i);
  } else if (tipo === 'crespo') {
    const top = sobChapeu ? 0.4 : 1.55, vol = sobChapeu ? 1.1 : 1.2;
    for (let i = 0; i < 170; i++) { const az = ((i * 0.5698) % 1) * Math.PI * 2, el = -0.3 + ((i * 0.7548) % 1) * (top + 0.3), fr = Math.abs(az > Math.PI ? az - Math.PI * 2 : az); if (fr < 1.05 && el < 0.6) continue; add(bola(R * 0.23, noCranio(az, el, R * vol).add(V(0, R * 0.08, -R * 0.08))), i); }
  } else if (tipo === 'coque') {
    franja('lado');
    const pos = sobChapeu ? noCranio(Math.PI, -0.1, R * 1.25) : noCranio(Math.PI, 1.05, R * 1.3);
    add(bola(R * 0.42, pos, [1, 0.9, 1])); add(new THREE.TorusGeometry(R * 0.3, R * 0.07, 8, 20).rotateX(Math.PI / 2).translate(pos.x, pos.y - R * 0.22, pos.z));
  } else if (tipo === 'rabo') {
    franja('reta');
    const p0 = noCranio(Math.PI, 0.6, R * 1.12);
    add(mecha([p0, p0.clone().add(V(0, 0.04, -0.12)), p0.clone().add(V(0, -0.16, -0.2)), p0.clone().add(V(0, -0.42, -0.14)), p0.clone().add(V(0, -0.6, -0.08))], 0.16, 0.05, 0.85, 16));
  } else if (tipo === 'trancas') {
    franja('meio');
    for (const s of [-1, 1]) for (let k = 0; k < 8; k++) add(bola(R * (0.2 - k * 0.008), V(s * R * (1.02 + (k % 2) * 0.05), -R * 0.25 - k * R * 0.21, R * 0.28 + (k % 2 ? 0.02 : -0.02)), [1, 0.8, 1]), k);
  }
  if (base.length) malha(juntar(base), m1, g);
  if (luzes.length) malha(juntar(luzes), m2, g);
  if (tipo === 'trancas') for (const s of [-1, 1]) g.add(laco('#A33D3D', 0.5).translateX(s * R * 1.05).translateY(-R * 0.3).translateZ(R * 0.36));
  if (tipo === 'rabo') malha(new THREE.TorusGeometry(R * 0.2, R * 0.06, 8, 16).rotateX(1.1), mat.tecido('veludo', '#A33D3D', 1, 1), g, noCranio(Math.PI, 0.6, R * 1.2));
  return g;
}
function laco(cor, s = 1) {
  const g = new THREE.Group(), m = mat.tecido('cetim', cor, 1, 1);
  for (const lado of [-1, 1]) { const asa = new THREE.SphereGeometry(0.09 * s, 14, 10); asa.scale(1, 0.62, 0.4); const p = asa.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (0.09 * s); p.setY(i, p.getY(i) * (0.45 + 0.55 * Math.abs(x))); } asa.computeVertexNormals(); malha(asa, m, g, V(lado * 0.075 * s, 0, 0)).rotation.z = lado * -0.2; }
  malha(new THREE.SphereGeometry(0.035 * s, 10, 8), m, g);
  return g;
}

// ---------- objetos que o personagem segura ----------
const DUAS_MAOS = ['notebook', 'presente', 'prancheta', 'curriculos', 'uniformes', 'cartoes'];
function papelLinhas() {
  return pintura('curriculo', 128, (c, n) => { c.fillStyle = '#fbf8f1'; c.fillRect(0, 0, n, n); c.fillStyle = '#f07d32'; c.beginPath(); c.arc(n * 0.22, n * 0.2, n * 0.09, 0, 7); c.fill(); c.fillStyle = '#b9a58e'; for (let i = 0; i < 7; i++) c.fillRect(n * (i < 2 ? 0.38 : 0.14), n * (0.14 + i * 0.11), n * (i < 2 ? 0.48 : 0.72), n * 0.035); });
}
export function criarObjeto(tipo) {
  const g = new THREE.Group();
  if (tipo === 'caneca') {
    malha(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 22), mat.ceramica('#f07d32'), g);
    malha(new THREE.CylinderGeometry(0.043, 0.043, 0.005, 18), mat.plastico('#3b2416', 0.25), g, V(0, 0.052, 0));
    malha(new THREE.TorusGeometry(0.03, 0.01, 8, 14, Math.PI), mat.ceramica('#f07d32'), g, V(0.05, 0, 0)).rotation.z = -Math.PI / 2;
    malha(new THREE.CircleGeometry(0.03, 20), new THREE.MeshStandardMaterial({ map: imagem('/marca/emblema.png'), transparent: true, roughness: 0.5 }), g, V(0, 0, 0.0505)).castShadow = false;
  } else if (tipo === 'notebook') {
    malha(new THREE.BoxGeometry(0.3, 0.014, 0.21), mat.metal('#b9bcc2', 0.35), g);
    const tampa = new THREE.Group(); tampa.position.set(0, 0.007, -0.105); tampa.rotation.x = -1.75; g.add(tampa);
    malha(new THREE.BoxGeometry(0.3, 0.012, 0.21), mat.metal('#b9bcc2', 0.35), tampa, V(0, 0, 0.105));
    const tela = malha(new THREE.PlaneGeometry(0.27, 0.18), new THREE.MeshStandardMaterial({ map: imagem('/marca/tela.png'), emissive: '#ffffff', emissiveMap: imagem('/marca/tela.png'), emissiveIntensity: 0.55, roughness: 0.3 }), tampa, V(0, -0.007, 0.105));
    tela.rotation.x = Math.PI / 2; tela.castShadow = false;
  } else if (tipo === 'presente') {
    const papel = mat.papel('estrelas', '#A33D3D', '#D5B47B', 1, 1), fita = mat.tecido('cetim', '#D5B47B', 1, 1);
    malha(new THREE.BoxGeometry(0.2, 0.16, 0.16), papel, g); malha(new THREE.BoxGeometry(0.035, 0.165, 0.165), fita, g); malha(new THREE.BoxGeometry(0.205, 0.165, 0.035), fita, g);
    for (const s of [-1, 1]) malha(new THREE.TorusGeometry(0.03, 0.01, 8, 14).scale(1, 0.7, 1.4), fita, g, V(s * 0.03, 0.095, 0)).rotation.y = Math.PI / 2;
  } else if (tipo === 'celular') {
    malha(new THREE.BoxGeometry(0.06, 0.12, 0.01), mat.plastico('#1f1f24', 0.3), g);
    malha(new THREE.PlaneGeometry(0.052, 0.105), mat.luz('#9fc3e6', 0.6), g, V(0, 0, 0.0055)).castShadow = false;
  } else if (tipo === 'prancheta') {
    malha(new THREE.BoxGeometry(0.2, 0.27, 0.012), mat.madeira('#7a4a28', 0.4, 0.5), g);
    malha(new THREE.PlaneGeometry(0.17, 0.22), new THREE.MeshStandardMaterial({ map: papelLinhas(), roughness: 0.9 }), g, V(0, -0.01, 0.0065)).castShadow = false;
    malha(new THREE.BoxGeometry(0.08, 0.03, 0.02), mat.metal('#c9ccd1', 0.3), g, V(0, 0.13, 0.01));
    malha(new THREE.CircleGeometry(0.03, 20), new THREE.MeshStandardMaterial({ map: imagem('/marca/emblema.png'), transparent: true }), g, V(0.055, -0.095, 0.0075)).castShadow = false;
  } else if (tipo === 'curriculos') {
    for (let i = 0; i < 3; i++) { const f = malha(new THREE.PlaneGeometry(0.17, 0.23), new THREE.MeshStandardMaterial({ map: papelLinhas(), roughness: 0.9, side: THREE.DoubleSide }), g, V(i * 0.012, -i * 0.008, i * 0.004)); f.rotation.z = (i - 1) * 0.08; }
  } else if (tipo === 'uniformes') {
    for (let i = 0; i < 3; i++) { malha(new THREE.BoxGeometry(0.24, 0.035, 0.17), mat.tecido('algodao', i === 1 ? '#6b3519' : '#F2E6D3', 1, 1), g, V(0, i * 0.037, 0)); malha(new THREE.BoxGeometry(0.08, 0.036, 0.04), mat.tecido('algodao', i === 1 ? '#F2E6D3' : '#6b3519', 1, 1), g, V(0, i * 0.037 + 0.002, 0.07)); }
  } else if (tipo === 'cartoes') {
    ['#f07d32', '#A33D3D', '#34483C', '#D8BD8B'].forEach((c, i) => { const k = malha(new THREE.BoxGeometry(0.11, 0.07, 0.004), mat.plastico(c, 0.35), g, V((i - 1.5) * 0.03, 0.02 + Math.abs(i - 1.5) * -0.006, i * 0.004)); k.rotation.z = (i - 1.5) * 0.25; });
  }
  return g;
}

// ---------- roupas ----------
function materialRoupa(peca, cor, estampa, rx = 2, ry = 2) {
  if (peca === 'sueterFeio') return mat.trico(cor, 'pinheiros', '#F5EBDD', '#A33D3D', rx * 1.5, ry * 0.8);
  if (TRICOS.includes(peca)) return mat.trico(cor, estampa, estampa === 'liso' ? cor : (cor === '#F5EBDD' || cor === '#ffffff' ? '#A33D3D' : '#F5EBDD'), cor === '#34483C' ? '#A33D3D' : '#34483C', rx * 1.5, ry * 0.8);
  if (estampa === 'xadrez') return mat.xadrez(cor, cor === '#34483C' ? '#A33D3D' : '#34483C', '#D5B47B', rx * 1.4, ry * 1.4);
  if (peca === 'pijama') return mat.papel(estampa === 'liso' ? 'estrelas' : estampa, cor, '#F5EBDD', rx * 1.5, ry * 1.5);
  if (peca === 'listrada') { const m = mat.papel('listras', '#A33D3D', '#F5EBDD', 1.5, 1.5); for (const k of ['map', 'normalMap']) if (m[k]) { m[k].rotation = Math.PI / 2; m[k].center.set(0.5, 0.5); } return m; }
  const tecido = { blazer: 'la', moletom: 'la', jeans: 'jeans', social: 'la', vestido: 'veludo', saia: 'veludo', noel: 'veludo', mamaeNoel: 'veludo', festa: 'cetim', duende: 'la', renaFantasia: 'la', uniforme: 'algodao' }[peca] || 'algodao';
  return mat.tecido(tecido, cor, rx * 2, ry * 2);
}

export function criarBoneco(dados = {}, { sombra = true } = {}) {
  const a = { ...PADRAO, ...dados };
  if (a.brincos === true) a.brincos = 'bolinha'; if (a.brincos === false) a.brincos = 'nenhum';
  for (const k of ['rosto', 'olhos', 'sobrancelha', 'nariz', 'boca', 'barba', 'corpo', 'altura', 'cabelo', 'cima', 'baixo', 'pes', 'oculos', 'cabeca', 'pescoco', 'brincos', 'objeto', 'expressao', 'pose']) if (!(a[k] in OPCOES[k])) a[k] = PADRAO[k];
  if (!estampasPara(a.cima).includes(a.estampaCima)) a.estampaCima = estampasPara(a.cima)[0];
  const raiz = new THREE.Group(), L = { esguio: 0.9, medio: 1, amplo: 1.14 }[a.corpo], H = { baixa: 0.93, media: 1, alta: 1.07 }[a.altura];
  const pele = new THREE.MeshPhysicalMaterial({ color: a.pele, roughness: 0.6, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color(clarear(a.pele, 0.5)) });
  const corpo = new THREE.Group(); corpo.scale.set(1, H, 1); raiz.add(corpo);
  const quadril = new THREE.Group(); quadril.position.y = 0.5; corpo.add(quadril);
  const tronco = new THREE.Group(); quadril.add(tronco);

  // --- parte de cima ---
  const vestidos = ['vestido', 'festa', 'mamaeNoel'], vestido = vestidos.includes(a.cima), macacao = ['pijama', 'renaFantasia'].includes(a.cima);
  const saia = !vestido && !macacao && a.baixo === 'saia';
  const corCima = a.cima === 'uniforme' ? '#F2E6D3' : a.corCima;
  const mCima = materialRoupa(a.cima, corCima, a.estampaCima);
  const aberto = ['blazer', 'cardiga'].includes(a.cima), mangaCurta = ['camiseta', 'polo', 'vestido', 'festa'].includes(a.cima), mangaDobrada = a.cima === 'uniforme';
  const barra = vestido ? -0.02 : ['blazer', 'cardiga', 'moletom', 'sueter', 'sueterFeio', 'noel', 'duende'].includes(a.cima) ? -0.06 : 0.0;
  const perfil = [[0.001, barra], [0.168 * L, barra], [0.176 * L, barra + 0.03], [0.17 * L, 0.14], [0.166 * L, 0.3], [0.158 * L, 0.38], [0.125 * L, 0.455], [0.075, 0.5], [0.07, 0.53], [0.001, 0.53]];
  malha(torno(perfil), mCima, tronco);
  const pelo = mat.tecido('la', '#fbf7ef', 3, 1);
  if (['sueter', 'moletom', 'cardiga', 'sueterFeio'].includes(a.cima)) malha(new THREE.TorusGeometry(0.17 * L, 0.02, 8, 40).rotateX(Math.PI / 2).scale(1, 1, 0.8), mCima, tronco, V(0, barra + 0.012, 0));
  const gola = V(0, 0.515, 0);
  const mTrim = mat.tecido('algodao', clarear(corCima, 0.75), 2, 2);
  if (['sueter', 'camiseta', 'moletom', 'pijama', 'vestido', 'sueterFeio', 'renaFantasia'].includes(a.cima)) malha(new THREE.TorusGeometry(0.082, 0.02, 8, 28).rotateX(Math.PI / 2), a.cima === 'pijama' ? mTrim : mCima, tronco, gola);
  if (['camisa', 'polo', 'uniforme', 'blazer', 'cardiga'].includes(a.cima)) { // colarinho em duas pontas
    const mGola = aberto ? mat.tecido('algodao', '#f4efe6', 2, 2) : mCima;
    for (const s of [-1, 1]) { const c = new THREE.ConeGeometry(0.06, 0.1, 4, 1); c.scale(1, 1, 0.35); const m = malha(c, mGola, tronco, V(s * 0.05, 0.49, 0.075)); m.rotation.set(0.5, 0, s * 2.2); }
    malha(new THREE.TorusGeometry(0.08, 0.016, 6, 24, Math.PI * 1.1).rotateX(Math.PI / 2).rotateY(Math.PI * 0.95), mGola, tronco, gola);
  }
  if (aberto) { const faixa = perfil.slice(1, 8).map(([r, y]) => [r * 1.012, y]); malha(torno(faixa, 0.8, 10, -0.3, 0.6), mat.tecido('algodao', '#f4efe6', 2, 2), tronco); }
  const mBotao = a.cima === 'blazer' || a.cima === 'duende' ? mat.ouro() : mat.plastico(a.cima === 'uniforme' ? '#6b3519' : '#f4efe6', 0.4);
  if (['camisa', 'cardiga', 'pijama', 'uniforme', 'duende'].includes(a.cima)) for (let i = 0; i < 4; i++) malha(new THREE.CylinderGeometry(0.011, 0.011, 0.006, 12).rotateX(Math.PI / 2), mBotao, tronco, V(aberto ? 0.045 : 0, 0.1 + i * 0.09, 0.136 * L + (i > 2 ? -0.012 : 0)));
  if (a.cima === 'polo') for (let i = 0; i < 2; i++) malha(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 12).rotateX(Math.PI / 2), mBotao, tronco, V(0, 0.37 + i * 0.055, 0.126 * L - i * 0.016));
  if (a.cima === 'blazer') for (let i = 0; i < 2; i++) malha(new THREE.CylinderGeometry(0.013, 0.013, 0.008, 12).rotateX(Math.PI / 2), mBotao, tronco, V(0.03, 0.08 + i * 0.08, 0.139 * L));
  if (a.cima === 'moletom') {
    malha(new THREE.SphereGeometry(0.15, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62).scale(1, 0.75, 0.85).rotateX(-1.25), mCima, tronco, V(0, 0.5, -0.1));
    malha(new THREE.BoxGeometry(0.17 * L, 0.085, 0.02, 6, 3, 1), mCima, tronco, V(0, 0.09, 0.132 * L)).rotation.x = -0.05;
    for (const s of [-1, 1]) malha(membro(0.006, 0.1), mat.plastico('#f4efe6'), tronco, V(s * 0.035, 0.46, 0.095));
  }
  if (a.cima === 'noel' || a.cima === 'mamaeNoel') { // pelúcia branca, cinto preto com fivela dourada
    malha(new THREE.TorusGeometry(0.09, 0.03, 10, 28).rotateX(Math.PI / 2), pelo, tronco, gola);
    if (a.cima === 'noel') { malha(new THREE.TorusGeometry(0.172 * L, 0.03, 10, 40).rotateX(Math.PI / 2).scale(1, 1, 0.8), pelo, tronco, V(0, barra + 0.015, 0)); malha(new THREE.BoxGeometry(0.05, 0.4, 0.02), pelo, tronco, V(0, 0.24, 0.142 * L)); }
    malha(new THREE.TorusGeometry(0.168 * L, 0.024, 8, 40).rotateX(Math.PI / 2).scale(1, 1, 0.8), mat.tecido('couro', '#1c1a1a', 2, 1), tronco, V(0, 0.12, 0));
    malha(new THREE.BoxGeometry(0.07, 0.055, 0.015), mat.ouro(), tronco, V(0, 0.12, 0.143 * L));
  }
  if (a.cima === 'duende') { // gola em pontas e barra recortada
    for (let i = 0; i < 8; i++) { const ang = (i / 8) * Math.PI * 2, c = malha(new THREE.ConeGeometry(0.035, 0.08, 4), mat.tecido('la', '#A33D3D', 1, 1), tronco, V(Math.sin(ang) * 0.1, 0.49, Math.cos(ang) * 0.085)); c.rotation.set(Math.cos(ang) * 1.9, 0, -Math.sin(ang) * 1.9); }
    for (let i = 0; i < 12; i++) { const ang = (i / 12) * Math.PI * 2, c = malha(new THREE.ConeGeometry(0.04, 0.07, 4), mCima, tronco, V(Math.sin(ang) * 0.17 * L, barra - 0.025, Math.cos(ang) * 0.136 * L)); c.rotation.x = Math.PI; }
    malha(new THREE.TorusGeometry(0.168 * L, 0.02, 8, 40).rotateX(Math.PI / 2).scale(1, 1, 0.8), mat.tecido('couro', '#3a2418', 2, 1), tronco, V(0, 0.1, 0));
  }
  if (a.cima === 'renaFantasia') { const barriga = malha(new THREE.SphereGeometry(0.13, 20, 14).scale(0.9, 1.2, 0.3), mat.tecido('la', '#efe0c8', 2, 2), tronco, V(0, 0.2, 0.11 * L)); barriga.scale.z = 0.4; malha(new THREE.SphereGeometry(0.05, 12, 10), mat.tecido('la', '#efe0c8', 1, 1), tronco, V(0, 0.07, -0.13)); }
  if (a.cima === 'sueterFeio') { ['#A33D3D', '#D5B47B', '#F5EBDD', '#A33D3D'].forEach((c, i) => malha(new THREE.SphereGeometry(0.022, 10, 8), mat.tecido('la', c, 1, 1), tronco, V((i - 1.5) * 0.08, 0.16 + (i % 2) * 0.1, 0.14 * L))); malha(new THREE.SphereGeometry(0.028, 12, 10), mat.enfeite('#d4302c'), tronco, V(0, 0.3, 0.135 * L)); }
  if (a.cima === 'festa') malha(new THREE.TorusGeometry(0.168 * L, 0.012, 6, 40).rotateX(Math.PI / 2).scale(1, 1, 0.8), mat.ouro(), tronco, V(0, 0.16, 0));
  if (vestido) {
    const comp = a.cima === 'festa' ? -0.36 : -0.27;
    malha(torno([[0.001, comp + 0.02], [0.28 * L, comp], [0.27 * L, comp + 0.02], [0.215 * L, -0.1], [0.17 * L, 0.03]], 0.9), mCima, tronco);
    if (a.cima === 'mamaeNoel') malha(new THREE.TorusGeometry(0.278 * L, 0.03, 10, 44).rotateX(Math.PI / 2).scale(1, 1, 0.9), pelo, tronco, V(0, comp + 0.01, 0));
  }
  // avental Dona Deôla: peitilho, saia, alças, bolso e emblema
  if (a.avental && !vestido) {
    const mAv = mat.tecido('algodao', '#6b3519', 3, 3), costura = mat.tecido('algodao', '#8a4a24', 2, 2);
    malha(torno([[0.198 * L, -0.25], [0.19 * L, -0.08], [0.182 * L, 0.06], [0.176 * L, 0.18]], 0.84, 14, -0.72, 1.44), mAv, tronco);
    malha(torno([[0.172 * L, 0.18], [0.168 * L, 0.3], [0.16 * L, 0.38], [0.142 * L, 0.44]].map(([r, y]) => [r * 1.035, y]), 0.83, 10, -0.42, 0.84), mAv, tronco);
    malha(new THREE.TorusGeometry(0.17 * L, 0.012, 6, 40).rotateX(Math.PI / 2).scale(1, 1, 0.82), mAv, tronco, V(0, 0.17, 0)); // amarração na cintura
    for (const s of [-1, 1]) { const al = malha(new THREE.BoxGeometry(0.03, 0.16, 0.012), mAv, tronco, V(s * 0.06, 0.48, 0.07)); al.rotation.set(-0.45, 0, s * 0.35); }
    malha(new THREE.BoxGeometry(0.17 * L, 0.006, 0.008), costura, tronco, V(0, -0.04, 0.172 * L));
    const emb = malha(new THREE.CircleGeometry(0.038, 24), new THREE.MeshStandardMaterial({ map: imagem('/marca/emblema.png'), transparent: true, roughness: 0.7 }), tronco, V(0, 0.33, 0.155 * L)); emb.castShadow = false; emb.rotation.x = -0.14;
    for (const s of [-1, 1]) malha(new THREE.BoxGeometry(0.003, 0.08, 0.006), costura, tronco, V(s * 0.06, -0.09, 0.168 * L));
  }

  // --- cabeça ---
  malha(new THREE.CylinderGeometry(0.058, 0.066, 0.09, 18), pele, tronco, V(0, 0.55, 0));
  const cabeca = new THREE.Group(); cabeca.position.set(0, 0.575, 0); tronco.add(cabeca);
  const cranio = new THREE.Group(); cranio.position.y = R * 0.9; cranio.scale.set(1.03, 0.96, 0.97); cabeca.add(cranio);
  malha(moldar(new THREE.SphereGeometry(R, 56, 44), a.rosto), pele, cranio);
  for (const s of [-1, 1]) malha(new THREE.SphereGeometry(0.06, 14, 12).scale(0.5, 1, 0.75), pele, cranio, V(s * R * 0.97, -0.035, 0.03));
  const nz = { pequeno: 0.03, medio: 0.038, largo: 0.042 }[a.nariz];
  malha(new THREE.SphereGeometry(nz, 14, 12).scale(a.nariz === 'largo' ? 1.35 : 1, 0.85, 0.8), new THREE.MeshPhysicalMaterial({ color: escurecer(a.pele, 0.93), roughness: 0.55, sheen: 0.3 }), cranio, noCranio(0, -0.17, R * 0.985));
  const grande = a.olhos.startsWith('grandes');
  const corSob = escurecer(a.cabelo === 'careca' ? '#3a2418' : a.corCabelo, 0.7);
  const olhos = [], sobs = [], blushes = [];
  for (const s of [-1, 1]) {
    const o = adesivo(a.rosto, s * (grande ? 0.34 : 0.33), -0.05, grande ? 0.56 : 0.48, grande ? 0.62 : 0.52, pintado(null, true), 1.006, s > 0); cranio.add(o); olhos.push(o);
    const sb = adesivo(a.rosto, s * 0.34, grande ? 0.34 : 0.31, 0.44, 0.3, pintado(null), 1.007, s > 0); cranio.add(sb); sobs.push(sb);
    if (a.blush) { const b = adesivo(a.rosto, s * 0.62, -0.32, 0.42, 0.34, pintado(texBlush(false)), 1.004); cranio.add(b); blushes.push(b); }
  }
  const boca = adesivo(a.rosto, 0, -0.42, 0.44, 0.32, pintado(null)); cranio.add(boca);
  if (a.sardas) cranio.add(adesivo(a.rosto, 0, -0.14, 1.2, 0.3, pintado(texSardas()), 1.003));
  if (a.barba !== 'nenhuma') {
    const mBarba = new THREE.MeshPhysicalMaterial({ color: a.cabelo === 'careca' ? '#3a2418' : a.corCabelo, roughness: 0.95, sheen: 0.4, sheenColor: new THREE.Color('#7a5a40') });
    mBarba.map = texBarba(a.barba); mBarba.transparent = true; mBarba.alphaTest = 0.05;
    const bg = adesivo(a.rosto, 0, -0.75, 2.7, 1.25, mBarba, 1.012); bg.castShadow = false; cranio.add(bg);
  }
  let exprAtual = null, falando = 0;
  function rosto(expr, piscando = false) { // aplica a expressão nas pinturas do rosto
    const chave = expr + piscando + (falando > 0 ? Math.floor(performance.now() / 160) % 2 : '');
    if (chave === exprAtual) return; exprAtual = chave;
    const fechado = piscando || expr === 'dormindo', feliz = expr === 'rindo' || expr === 'comemorando';
    const estado = fechado ? 'fechado' : feliz ? 'feliz' : 'aberto';
    for (const o of olhos) { o.material.map = texOlho(a.olhos, a.corOlhos, estado, expr); o.material.needsUpdate = true; }
    const sv = SOBRANCELHA[expr] || SOBRANCELHA.feliz;
    sobs.forEach((sb, i) => { const [dy, gi] = sv[Math.min(i, sv.length - 1)]; sb.material.map = texSobrancelha(a.sobrancelha, corSob, dy, gi); sb.material.needsUpdate = true; });
    let tipoBoca = BOCA_DA_EXPRESSAO[expr] || a.boca;
    if (expr === 'dormindo') tipoBoca = 'neutra';
    if (falando > 0 && Math.floor(performance.now() / 160) % 2) tipoBoca = 'o';
    boca.material.map = texBoca(tipoBoca, a.batom); boca.material.needsUpdate = true;
    for (const b of blushes) { b.material.map = texBlush(expr === 'envergonhado'); b.material.needsUpdate = true; }
  }
  rosto(a.expressao);
  const chapeu = a.cabeca === 'gorro' || a.cabeca === 'gorroDuende';
  cranio.add(cabelo(a, chapeu));

  // --- acessórios da cabeça ---
  if (a.oculos !== 'nenhum') {
    const sol = a.oculos === 'sol', mAro = sol ? mat.plastico('#1b1b1f', 0.25) : a.oculos === 'redondo' ? mat.ouro() : mat.plastico('#2a1a12', 0.3), go = new THREE.Group();
    for (const s of [-1, 1]) {
      const c = noCranio(s * (grande ? 0.34 : 0.33), -0.05, R * 1.05), aro = malha(new THREE.TorusGeometry(grande ? 0.082 : 0.07, a.oculos === 'grau' ? 0.012 : 0.008, 8, 28).scale(a.oculos === 'grau' ? 1.1 : 1, a.oculos === 'grau' ? 0.9 : 1, 1), mAro, go, c); aro.lookAt(c.clone().multiplyScalar(2));
      if (sol) { const lente = malha(new THREE.CircleGeometry(0.066, 24), new THREE.MeshStandardMaterial({ color: '#15171c', roughness: 0.2, metalness: 0.5 }), go, c); lente.lookAt(c.clone().multiplyScalar(2)); lente.castShadow = false; }
      malha(membro(0.006, 0.3).rotateX(Math.PI / 2), mAro, go, V(s * R * 1.0, -0.005, 0.26));
    }
    malha(membro(0.007, 0.07).rotateZ(Math.PI / 2).translate(0.035, 0, 0), mAro, go, noCranio(0, -0.02, R * 1.075));
    cranio.add(go);
  }
  if (chapeu) {
    const duende = a.cabeca === 'gorroDuende', gh = new THREE.Group(), cor = duende ? mat.tecido('la', '#34483C', 2, 2) : mat.tecido('veludo', '#A33D3D', 2, 2);
    const alto = duende ? 2.4 : 1.7, cone = new THREE.ConeGeometry(R * 0.96, R * alto, 28, 12, true), p = cone.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + R * alto / 2) / (R * alto); p.setX(i, p.getX(i) + t * t * R * (duende ? 0.5 : 0.95)); p.setY(i, p.getY(i) - t * t * R * (duende ? 0.25 : 0.6)); }
    cone.computeVertexNormals(); malha(cone, cor, gh, V(0, R * alto / 2, 0));
    malha(new THREE.TorusGeometry(R * 0.97, R * 0.17, 12, 36).rotateX(Math.PI / 2), duende ? mat.tecido('la', '#A33D3D', 3, 1) : pelo, gh);
    if (duende) malha(new THREE.SphereGeometry(R * 0.13, 14, 12), mat.ouro(), gh, V(R * 0.5, R * (alto - 0.25), 0));
    else malha(new THREE.SphereGeometry(R * 0.2, 14, 12), pelo, gh, V(R * 0.96, R * 1.0, 0));
    gh.position.set(0, R * 0.56, -R * 0.1); gh.rotation.set(-0.3, 0, -0.08); cranio.add(gh);
  }
  if (a.cabeca === 'rena' || a.cabeca === 'tiara') {
    const mT = a.cabeca === 'rena' ? mat.tecido('veludo', '#7d2a2e', 2, 1) : mat.ouro();
    malha(new THREE.TorusGeometry(R * 1.1, 0.012, 8, 30, Math.PI).translate(0, R * 0.1, 0), mT, cranio);
    if (a.cabeca === 'rena') for (const s of [-1, 1]) { const mC = mat.tecido('la', '#9a6b43', 1, 2), b = noCranio(s * 0.6, 1.0, R * 1.08); malha(juntar([mecha([b, b.clone().add(V(s * 0.03, 0.1, 0)), b.clone().add(V(s * 0.09, 0.2, 0))], 0.022, 0.014, 1, 6), mecha([b.clone().add(V(s * 0.03, 0.09, 0)), b.clone().add(V(s * 0.1, 0.11, 0.01)), b.clone().add(V(s * 0.14, 0.17, 0.01))], 0.016, 0.01, 1, 5), mecha([b.clone().add(V(s * 0.05, 0.15, 0)), b.clone().add(V(s * 0.02, 0.2, -0.01)), b.clone().add(V(0, 0.25, -0.01))], 0.015, 0.009, 1, 5)]), mC, cranio); }
    else for (let i = 0; i < 5; i++) malha(new THREE.SphereGeometry(0.016 - Math.abs(i - 2) * 0.003, 10, 8), mat.ceramica('#f8f1e4'), cranio, noCranio((i - 2) * 0.22, Math.PI / 2 - Math.abs(i - 2) * 0.22, R * 1.13).add(V(0, R * 0.1, 0)));
    if (a.cima === 'renaFantasia') malha(new THREE.SphereGeometry(0.03, 14, 12), mat.enfeite('#d4302c'), cranio, noCranio(0, -0.16, R * 1.04)); // nariz de rena
  }
  if (a.cabeca === 'laco') { const l = laco('#A33D3D', 1.25); l.position.copy(noCranio(0.5, 1.02, R * 1.17)); l.rotation.set(-0.3, 0.3, -0.3); cranio.add(l); }
  if (a.brincos === 'bolinha') for (const s of [-1, 1]) malha(new THREE.SphereGeometry(0.017, 10, 8), mat.ouro(), cranio, V(s * R * 1.0, -0.1, 0.03));
  if (a.brincos === 'argola') for (const s of [-1, 1]) malha(new THREE.TorusGeometry(0.03, 0.006, 8, 24), mat.ouro(), cranio, V(s * R * 1.0, -0.14, 0.03)).rotation.y = Math.PI / 2;
  if (a.pescoco === 'cachecol') {
    const mC = mat.trico('#34483C', 'listras', '#F5EBDD', '#A33D3D', 3, 0.4);
    malha(new THREE.TorusGeometry(0.095, 0.045, 12, 30).rotateX(Math.PI / 2).scale(1, 1.1, 1), mC, tronco, V(0, 0.535, 0.005));
    malha(new THREE.BoxGeometry(0.075, 0.2, 0.03, 4, 6, 1), mC, tronco, V(0.07, 0.42, 0.14)).rotation.set(-0.12, 0, -0.1);
  }
  if (a.pescoco === 'colar') { malha(new THREE.TorusGeometry(0.085, 0.004, 6, 40).rotateX(1.1), mat.ouro(), tronco, V(0, 0.475, 0.04)); malha(new THREE.SphereGeometry(0.014, 10, 8), mat.enfeite('#A33D3D'), tronco, V(0, 0.44, 0.118)); }

  // --- braços ---
  const fazBraco = (s) => {
    const ombro = new THREE.Group(); ombro.position.set(s * 0.158 * L, 0.425, 0); tronco.add(ombro);
    const rM = 0.058, cot = new THREE.Group(); cot.position.y = -0.17; ombro.add(cot);
    const mManga = materialRoupa(a.cima, corCima, TRICOS.includes(a.cima) && a.estampaCima === 'nordico' ? 'listras' : a.estampaCima, 1, 1);
    if (mangaCurta) { malha(membro(0.047, 0.17), pele, ombro); malha(membro(rM + 0.006, 0.075), mManga, ombro); malha(membro(0.043, 0.15), pele, cot); }
    else if (mangaDobrada) { malha(membro(rM, 0.17), mManga, ombro); malha(new THREE.TorusGeometry(rM - 0.004, 0.016, 8, 18).rotateX(Math.PI / 2), mManga, cot, V(0, -0.015, 0)); malha(membro(0.043, 0.15), pele, cot); }
    else {
      malha(membro(rM, 0.17), mManga, ombro); malha(membro(rM - 0.004, 0.14), mManga, cot);
      malha(new THREE.TorusGeometry(rM - 0.006, a.cima === 'noel' || a.cima === 'mamaeNoel' ? 0.024 : 0.013, 8, 18).rotateX(Math.PI / 2), a.cima === 'noel' || a.cima === 'mamaeNoel' ? pelo : mManga, cot, V(0, -0.155, 0));
    }
    if (s > 0 && a.relogio) { malha(new THREE.TorusGeometry(0.045, 0.012, 8, 20).rotateX(Math.PI / 2), mat.plastico('#1c1c1f', 0.4), cot, V(0, -0.15, 0)); malha(new THREE.BoxGeometry(0.035, 0.012, 0.035), mat.plastico('#2c2c33', 0.2), cot, V(0, -0.15, 0.045)); }
    const mao = new THREE.Group(); mao.position.y = mangaCurta || mangaDobrada ? -0.185 : -0.195; cot.add(mao);
    malha(new THREE.SphereGeometry(0.05, 16, 14).scale(0.82, 1.05, 0.95), pele, mao);
    malha(new THREE.SphereGeometry(0.02, 10, 8).scale(1, 1.5, 1), pele, mao, V(-s * 0.012, 0.0, 0.044)).rotation.x = 0.5;
    for (let i = 0; i < 3; i++) malha(new THREE.SphereGeometry(0.014, 8, 6).scale(1, 1.3, 1), pele, mao, V(s * 0.012, -0.046, -0.022 + i * 0.022));
    return { ombro, cot, mao };
  };
  const bD = fazBraco(-1), bE = fazBraco(1);

  // --- pernas e pés ---
  const mBaixo = macacao ? materialRoupa(a.cima, corCima, a.estampaCima, 1, 1) : materialRoupa(a.baixo, a.baixo === 'listrada' ? '#A33D3D' : a.corBaixo, a.baixo === 'saia' ? a.estampaBaixo : 'liso', 1, 1.5);
  const pernasNuas = vestido || saia, meia = mat.tecido('algodao', '#f4efe6', 1, 1);
  if (saia) malha(torno([[0.001, -0.23], [0.255 * L, -0.25], [0.245 * L, -0.23], [0.21 * L, -0.1], [0.176 * L, 0.03], [0.168 * L, 0.07]], 0.9), mBaixo, quadril);
  else if (!vestido) malha(new THREE.SphereGeometry(0.168 * L, 24, 16).scale(1, 0.62, 0.8), mBaixo, quadril, V(0, 0.01, 0));
  const botaNoel = a.pes === 'botasNoel';
  const mSap = a.pes === 'pantufa' ? mat.tecido('la', '#A33D3D', 1, 1) : a.pes === 'duende' ? mat.tecido('la', '#34483C', 1, 1) : a.pes === 'tenis' ? mat.tecido('algodao', a.corPes, 2, 2) : mat.tecido('couro', botaNoel ? '#1c1a1a' : a.corPes, 2, 2);
  const sola = mat.plastico(a.pes === 'tenis' ? '#f4efe6' : '#3a2a20', 0.8);
  const fazPerna = (s) => {
    const coxa = new THREE.Group(); coxa.position.set(s * 0.078 * L, -0.02, 0); quadril.add(coxa);
    const joelho = new THREE.Group(); joelho.position.y = -0.2; coxa.add(joelho);
    if (pernasNuas) { malha(membro(0.06, 0.2), pele, coxa); malha(membro(0.052, 0.17), pele, joelho); if (a.pes !== 'salto' && a.pes !== 'sapatilha') malha(membro(0.055, 0.08).translate(0, -0.1, 0), meia, joelho); }
    else { malha(membro(0.074, 0.2), mBaixo, coxa); malha(membro(a.baixo === 'jeans' ? 0.068 : 0.064, 0.19), mBaixo, joelho); }
    const pe = new THREE.Group(); pe.position.y = -0.235; joelho.add(pe);
    const forma = new THREE.SphereGeometry(0.075, 18, 14).scale(0.92, a.pes === 'botas' || botaNoel ? 0.78 : 0.62, 1.5).translate(0, 0, 0.045);
    malha(forma, mSap, pe);
    if (!['pantufa', 'sapatilha', 'duende'].includes(a.pes)) malha(new THREE.CylinderGeometry(0.072, 0.074, 0.022, 20).scale(0.94, 1, 1.52).translate(0, -0.036, 0.045), sola, pe);
    if (a.pes === 'botas' || botaNoel) { malha(new THREE.CylinderGeometry(0.073, 0.07, 0.12, 18), mSap, pe, V(0, 0.07, 0)); malha(new THREE.TorusGeometry(0.073, botaNoel ? 0.028 : 0.012, 8, 18).rotateX(Math.PI / 2), botaNoel ? pelo : mSap, pe, V(0, 0.13, 0)); }
    if (a.pes === 'tenis') { malha(new THREE.SphereGeometry(0.05, 12, 10).scale(1, 0.5, 0.9), mat.plastico('#f4efe6', 0.7), pe, V(0, 0.02, 0.13)); for (let i = 0; i < 3; i++) malha(membro(0.004, 0.06).rotateZ(Math.PI / 2).translate(0.03, 0, 0), mat.plastico('#f4efe6'), pe, V(0, 0.046 - i * 0.003, 0.03 + i * 0.03)); }
    if (a.pes === 'salto') malha(new THREE.CylinderGeometry(0.018, 0.012, 0.05, 10), mSap, pe, V(0, -0.04, -0.03));
    if (a.pes === 'pantufa') malha(new THREE.SphereGeometry(0.03, 10, 8), mat.tecido('la', '#fbf7ef', 1, 1), pe, V(0, 0.05, 0.1));
    if (a.pes === 'duende') { const ponta = malha(new THREE.ConeGeometry(0.04, 0.12, 12), mSap, pe, V(0, 0.03, 0.17)); ponta.rotation.x = 1.1; malha(new THREE.SphereGeometry(0.018, 10, 8), mat.ouro(), pe, V(0, 0.08, 0.2)); }
    if (a.pes === 'social') malha(new THREE.BoxGeometry(0.1, 0.012, 0.03), sola, pe, V(0, 0.046, 0.04));
    return { coxa, joelho };
  };
  const pD = fazPerna(-1), pE = fazPerna(1);

  // --- objeto nas mãos ---
  let objeto = null;
  function segurar(tipo) {
    if (objeto) { objeto.removeFromParent(); objeto.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); objeto = null; }
    api.objeto = tipo;
    if (!tipo || tipo === 'nenhum') return;
    objeto = criarObjeto(tipo);
    objeto.traverse((o) => { if (o.isMesh && !sombra) o.castShadow = false; });
    if (DUAS_MAOS.includes(tipo)) {
      tronco.add(objeto);
      if (tipo === 'notebook') { objeto.position.set(0, 0.17, 0.24); objeto.rotation.set(0.15, 0, 0); }
      else if (tipo === 'prancheta') { objeto.position.set(0.02, 0.24, 0.24); objeto.rotation.set(-0.35, 0, -0.08); }
      else if (tipo === 'curriculos') { objeto.position.set(0, 0.26, 0.28); objeto.rotation.set(-0.5, 0, 0); }
      else if (tipo === 'uniformes') objeto.position.set(0, 0.14, 0.28);
      else if (tipo === 'cartoes') { objeto.position.set(0, 0.22, 0.27); objeto.rotation.set(-0.3, 0, 0); }
      else objeto.position.set(0, 0.16, 0.29);
    } else { bD.mao.add(objeto); objeto.position.set(0, -0.06, 0.04); if (tipo === 'celular') objeto.rotation.set(-0.3, 0, 0); }
  }
  raiz.traverse((o) => { if (o.isMesh && !sombra) o.castShadow = false; });

  // --- balão de fala ---
  let balao = null, tBalao = 0;
  function falar(texto, seg = 3.5) {
    if (balao) { balao.removeFromParent(); balao.material.map.dispose(); balao.material.dispose(); }
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 160;
    x.font = '600 34px Wigrum, "Helvetica Neue", Arial, sans-serif'; const linhas = []; let linha = '';
    for (const p of String(texto).split(' ')) { const teste = linha ? linha + ' ' + p : p; if (x.measureText(teste).width > 440 && linha) { linhas.push(linha); linha = p; } else linha = teste; }
    linhas.push(linha);
    x.fillStyle = '#fffcf8'; x.strokeStyle = '#643719'; x.lineWidth = 5; x.beginPath(); x.roundRect(8, 8, 496, 116, 40); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(230, 122); x.lineTo(256, 152); x.lineTo(282, 122); x.fill(); x.stroke(); x.fillRect(232, 116, 48, 9);
    x.fillStyle = '#643719'; x.textAlign = 'center'; x.textBaseline = 'middle'; linhas.slice(0, 2).forEach((l, i) => x.fillText(l, 256, 66 + (i - (Math.min(2, linhas.length) - 1) / 2) * 38));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    balao = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); balao.renderOrder = 10;
    balao.scale.set(1.15, 0.36, 1); balao.position.y = api.altura + (api.sentado ? api.alturaAssento : 0) + 0.52; raiz.add(balao); tBalao = seg; falando = Math.min(seg, 1.6);
  }

  // ---------- animação ----------
  const fase = Math.random() * 10;
  let acao = null, tAcao = 0, proximaPiscada = 2 + Math.random() * 3, olhar = 0, exprTemp = null, tExpr = 0;
  const POSES = {
    parado: { dz: 0.13, ez: 0.13 }, acenando: { dz: 2.55, dcz: 0.5, ez: 0.16 }, cintura: { dz: 0.75, dcz: -1.9, ez: 0.75, ecz: -1.9 },
    bracosCruzados: { dx: -0.9, dz: 0.05, dcz: -1.35, ex: -1.05, ez: 0.05, ecz: -1.35 },
    comemorando: { dz: 2.7, ez: 2.7 }, pensando: { dx: -0.5, dcx: -2.2, dz: 0.25, ez: 0.16, cab: 0.18 },
  };
  const SEGURA2 = { dx: -0.42, dcx: -1.15, dz: 0.18, ex: -0.42, ecx: -1.15, ez: 0.18 }, SEGURA1 = { dx: -0.4, dcx: -1.75, dz: 0.12, ez: 0.13 };
  const aplicar = (p, k = 1) => {
    bD.ombro.rotation.set((p.dx || 0) * k, 0, -(p.dz ?? 0.16) * k); bD.cot.rotation.set((p.dcx || 0) * k, 0, -(p.dcz || 0) * k);
    bE.ombro.rotation.set((p.ex || 0) * k, 0, (p.ez ?? 0.16) * k); bE.cot.rotation.set((p.ecx || 0) * k, 0, (p.ecz || 0) * k);
  };
  const DUR = { acenar: 2.2, comemorar: 2.4, espreguicar: 3, cafe: 2.6, girar: 1.2, rir: 2.2, beijo: 1.8, bocejar: 2.6, olharRoupa: 2.2, surpresa: 1.6, entregar: 2.2, cumprimentar: 2 };
  function atualizar(t, dt, { reduzido = false } = {}) {
    const tt = t + fase, tSinc = t; // tSinc: mesmo tempo para todos (danças coletivas sincronizadas)
    const segurando = objeto && api.objeto !== 'nenhum';
    const base = segurando ? (DUAS_MAOS.includes(api.objeto) ? SEGURA2 : { ...(POSES[api.pose] || POSES.parado), ...SEGURA1 }) : POSES[api.pose] || POSES.parado;
    aplicar(base);
    corpo.position.y = 0; raiz.rotation.z = 0; quadril.rotation.set(0, 0, 0); tronco.rotation.set(0, 0, 0); cabeca.rotation.set(0, 0, base.cab || 0);
    for (const p of [pD, pE]) { p.coxa.rotation.set(0, 0, 0); p.joelho.rotation.set(0, 0, 0); }
    if (!reduzido) {
      tronco.scale.y = 1 + Math.sin(tt * 1.7) * 0.012; // respiração
      cabeca.rotation.y = Math.sin(tt * 0.45) * 0.12 + olhar; cabeca.rotation.x = Math.sin(tt * 0.6) * 0.03;
      quadril.rotation.z = Math.sin(tt * 0.23) * 0.015; // pequenas mudanças de postura
      bD.ombro.rotation.z -= Math.sin(tt * 1.7) * 0.012; bE.ombro.rotation.z += Math.sin(tt * 1.7) * 0.012;
    }
    if (api.sentado) { for (const p of [pD, pE]) { p.coxa.rotation.x = -1.5; p.joelho.rotation.x = 1.45; } corpo.position.y = api.alturaAssento ?? 0; }
    if (api.andando) {
      const w = Math.sin(tt * 9); pD.coxa.rotation.x = w * 0.6; pE.coxa.rotation.x = -w * 0.6; pD.joelho.rotation.x = Math.max(0, -w) * 0.7; pE.joelho.rotation.x = Math.max(0, w) * 0.7;
      if (!segurando) { bD.ombro.rotation.x = -w * 0.5; bE.ombro.rotation.x = w * 0.5; } corpo.position.y = Math.abs(Math.cos(tt * 9)) * 0.02;
    }
    const L1 = api.loop, w = Math.sin(tt * 5);
    if (L1 === 'danca') {
      const s = Math.sin(tSinc * 5.2); quadril.rotation.z = s * 0.12; corpo.position.y += Math.abs(s) * 0.035; cabeca.rotation.z = -s * 0.14;
      aplicar({ dz: 1.3 + s * 0.6, dcz: 1.2, ez: 1.3 - s * 0.6, ecz: 1.2 }); for (const [p, k] of [[pD, 1], [pE, -1]]) p.coxa.rotation.z = k * 0.05 * s;
    } else if (L1 === 'digitar') { aplicar({ dx: -1.05, dcx: -0.5 + Math.sin(tt * 14) * 0.08, dz: 0.1, ex: -1.05, ecx: -0.5 + Math.cos(tt * 12) * 0.08, ez: 0.1 }); cabeca.rotation.x = 0.16; }
    else if (L1 === 'ler') { aplicar({ dx: -0.75, dcx: -1.35, dz: 0.2, ex: -0.75, ecx: -1.35, ez: 0.2 }); cabeca.rotation.x = 0.28 + Math.sin(tt * 0.9) * 0.04; cabeca.rotation.y = Math.sin(tt * 0.5) * 0.1; }
    else if (L1 === 'dobrar') { const k = Math.sin(tt * 2.4); aplicar({ dx: -0.75, dcx: -0.9 + k * 0.3, dz: 0.25 + k * 0.2, ex: -0.75, ecx: -0.9 - k * 0.3, ez: 0.25 - k * 0.2 }); cabeca.rotation.x = 0.3; }
    else if (L1 === 'organizar') { const k = Math.sin(tt * 1.6); aplicar({ dx: -0.8 - k * 0.2, dcx: -0.7, dz: 0.3 + k * 0.4, ex: -0.5, ecx: -1.0, ez: 0.15 }); cabeca.rotation.y = k * 0.3; cabeca.rotation.x = 0.2; }
    else if (L1 === 'prancheta') { aplicar({ dx: -0.6, dcx: -1.6 + Math.sin(tt * 7) * 0.06, dz: 0.05, ex: -0.5, ecx: -1.5, ez: 0.2 }); cabeca.rotation.x = 0.22; cabeca.rotation.y = Math.sin(tt * 0.7) * 0.25; }
    else if (L1 === 'conversar') { aplicar({ dx: -0.3 + Math.sin(tt * 1.8) * 0.25, dcx: -1.1 + Math.sin(tt * 2.3) * 0.3, dz: 0.3, ...(segurando ? SEGURA2 : {}) }); cabeca.rotation.z = Math.sin(tt * 1.3) * 0.08; }
    else if (L1 === 'cochichar') { aplicar({ dx: -0.6, dcx: -2.2, dz: 0.35, ez: 0.13 }); tronco.rotation.z = (api.ladoCochicho || 1) * 0.16; cabeca.rotation.z = (api.ladoCochicho || 1) * 0.15; }
    else if (L1 === 'dormir') {
      tronco.rotation.x = 0.62; aplicar({ dx: -1.45, dcx: -1.2, dz: 0.05, dcz: -0.9, ex: -1.45, ecx: -1.2, ez: 0.05, ecz: -0.9 }); cabeca.rotation.set(0.35, 0, 0.45);
      tronco.scale.y = 1 + Math.sin(tt * 1.1) * 0.02;
    } else if (L1 === 'selfie') { aplicar({ dx: -1.6, dcx: -0.6, dz: 0.5, ez: 0.4, ex: -0.2 }); cabeca.rotation.z = 0.12; }
    else if (L1 === 'abraco') aplicar({ dx: -1.25, dcx: -0.7, dz: 0.55, dcz: -0.6, ex: -1.25, ecx: -0.7, ez: 0.55, ecz: -0.6 });
    void w;
    // rosto
    proximaPiscada -= dt; const piscando = proximaPiscada < 0.13; if (proximaPiscada < 0) proximaPiscada = 2.2 + Math.random() * 3.5;
    if (exprTemp && (tExpr -= dt) <= 0) exprTemp = null;
    if (falando > 0) falando -= dt;
    rosto(L1 === 'dormir' ? 'dormindo' : exprTemp || api.expressao, piscando && L1 !== 'dormir');
    if (balao && (tBalao -= dt) <= 0) { balao.removeFromParent(); balao.material.map.dispose(); balao.material.dispose(); balao = null; }
    if (acao) {
      tAcao += dt; const d = DUR[acao], u = Math.min(1, tAcao / d), env = Math.sin(Math.min(1, Math.min(u, 1 - u) * 5) * Math.PI / 2);
      if (acao === 'acenar') { aplicar({ ...base, dz: 0.16 + 2.4 * env, dcz: (0.5 + Math.sin(tAcao * 11) * 0.45) * env, dx: 0, dcx: 0 }); cabeca.rotation.z = 0.1 * env; }
      if (acao === 'comemorar') { aplicar({ dz: 0.16 + 2.6 * env, ez: 0.16 + 2.6 * env, dcz: Math.sin(tAcao * 9) * 0.2 * env, ecz: Math.sin(tAcao * 9) * 0.2 * env }); corpo.position.y += Math.abs(Math.sin(tAcao * 6.5)) * 0.12 * env; for (const p of [pD, pE]) p.joelho.rotation.x = Math.max(p.joelho.rotation.x, (1 - Math.abs(Math.sin(tAcao * 6.5))) * 0.3 * env); }
      if (acao === 'espreguicar') { aplicar({ dz: 0.16 + 2.7 * env, ez: 0.16 + 2.7 * env, dx: 0.3 * env, ex: 0.3 * env }); cabeca.rotation.x = -0.3 * env; tronco.scale.y = 1 + 0.03 * env; }
      if (acao === 'cafe') { aplicar({ ...base, dx: -0.9 * env, dcx: -2.0 * env, dz: 0.16 }); cabeca.rotation.x = -0.12 * env; }
      if (acao === 'rir') { tronco.rotation.x = -0.08 * env + Math.sin(tAcao * 22) * 0.03 * env; corpo.position.y += Math.abs(Math.sin(tAcao * 14)) * 0.02 * env; aplicar({ dz: 0.35, dcz: -1.4 * env, ez: 0.35, ecz: -1.4 * env, dx: -0.2, ex: -0.2 }); cabeca.rotation.x = -0.2 * env; }
      if (acao === 'beijo') { const k = u < 0.5 ? u * 2 : 1 - (u - 0.5) * 2; aplicar({ ...base, dx: -0.6 - k * 0.5, dcx: -2.3 * k - 0.2, dz: 0.2 + (u > 0.5 ? 1.2 * (1 - k) : 0) }); }
      if (acao === 'bocejar') { aplicar({ ...base, dx: -0.6 * env, dcx: -2.3 * env, dz: 0.2 }); cabeca.rotation.x = -0.25 * env; }
      if (acao === 'olharRoupa') { cabeca.rotation.x = 0.5 * env; cabeca.rotation.y = Math.sin(tAcao * 3) * 0.3 * env; aplicar({ ...base, dz: 0.4 * env + 0.13, ez: 0.4 * env + 0.13 }); tronco.rotation.x = 0.08 * env; }
      if (acao === 'surpresa') { aplicar({ dz: 0.6 * env, ez: 0.6 * env, dcx: -1.6 * env, ecx: -1.6 * env, dx: -0.5 * env, ex: -0.5 * env }); corpo.position.y += 0.04 * env; tronco.rotation.x = -0.1 * env; }
      if (acao === 'entregar') aplicar({ dx: -1.1 * env - 0.42 * (1 - env), dcx: -0.45 * env - 1.15 * (1 - env), dz: 0.18, ex: -1.1 * env - 0.42 * (1 - env), ecx: -0.45 * env - 1.15 * (1 - env), ez: 0.18 });
      if (acao === 'cumprimentar') { aplicar({ ...base, dx: -1.0 * env, dcx: -0.4 * env + Math.sin(tAcao * 12) * 0.12 * env, dz: 0.1 }); tronco.rotation.x = 0.12 * env; }
      if (acao === 'girar') raiz.rotation.y = (api.rotBase || 0) + u * u * (3 - 2 * u) * Math.PI * 2;
      if (u >= 1) { if (acao === 'girar') raiz.rotation.y = api.rotBase || 0; acao = null; }
    }
  }
  const EXPR_DA_ACAO = { rir: 'rindo', comemorar: 'comemorando', bocejar: 'sonolento', olharRoupa: 'animado', surpresa: 'surpreso', beijo: 'feliz', acenar: 'animado', cumprimentar: 'feliz' };
  const api = {
    grupo: raiz, dados: a, atualizar, andando: false, sentado: false, alturaAssento: 0, loop: null, pose: a.pose, expressao: a.expressao, objeto: 'nenhum',
    altura: (0.5 + 0.575 + R * 1.9) * H, maoDireita: bD.mao,
    tocar(nome) { if (DUR[nome]) { if (nome === 'girar') api.rotBase = raiz.rotation.y; acao = nome; tAcao = 0; if (EXPR_DA_ACAO[nome]) api.expressar(EXPR_DA_ACAO[nome], DUR[nome]); } },
    expressar(e, seg = 2.5) { exprTemp = e; tExpr = seg; },
    falar, segurar,
    olharPara(v) { olhar = v; },
    get ocupado() { return !!acao; },
    descartar() { if (balao) { balao.material.map.dispose(); balao.material.dispose(); } raiz.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) m.dispose(); } }); },
  };
  segurar(a.objeto);
  return api;
}

export function aleatorio(manter = {}) {
  const r = (o) => { const k = Array.isArray(o) ? o : Object.keys(o); return k[Math.floor(Math.random() * k.length)]; };
  const cima = r(OPCOES.cima);
  return { ...PADRAO, cima, corCima: r(OPCOES.cores), estampaCima: r(estampasPara(cima)), avental: cima === 'uniforme' || Math.random() < 0.2, baixo: r(OPCOES.baixo), corBaixo: r(OPCOES.cores),
    estampaBaixo: r(['liso', 'xadrez']), pes: r(OPCOES.pes), corPes: r(OPCOES.cores), cabeca: Math.random() < 0.6 ? r(OPCOES.cabeca) : 'nenhum', pescoco: Math.random() < 0.3 ? r(OPCOES.pescoco) : 'nenhum',
    objeto: Math.random() < 0.5 ? r(OPCOES.objeto) : 'nenhum', expressao: r(OPCOES.expressao), ...manter };
}
