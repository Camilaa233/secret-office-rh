// Catálogo da sala de reunião: tudo o que pode ser colocado, trocado ou movido. Medidas em metros.
// onde: 'chao', 'mesa' (vai em cima de móvel ou no chão) ou 'parede'. topo = superfície que recebe coisas: [altura, cantos do contorno].
// cor = [material do modelo, cores]. Cada peça existe no modelo 3D com o mesmo nome.
const ret = (w, d, x = 0, y = 0) => [[x - w / 2, y - d / 2], [x + w / 2, y - d / 2], [x + w / 2, y + d / 2], [x - w / 2, y + d / 2]];
const roda = (r, n = 24) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 2 * Math.PI) * r, Math.sin(i / n * 2 * Math.PI) * r]);
const TECIDO = ['#1f2023', '#4b4d52', '#274063', '#2e5b46', '#8a3030', '#b5652c', '#cdbfa8'];
const COURO = ['#7a4325', '#1b1c1f', '#d8c9b0', '#5a1f1f'];

export const GRUPOS = [['mesas', 'Mesas'], ['cadeiras', 'Cadeiras'], ['telas', 'Telas e computador'], ['clima', 'Clima'], ['guardar', 'Armários'], ['decorar', 'Decoração'], ['miudos', 'Objetos da mesa'], ['chao', 'Coisas do chão']];

export const PECAS = {
  mesa_madeira: { nome: 'Mesa de madeira', grupo: 'mesas', onde: 'chao', topo: [.76, ret(.95, .95)] },
  mesa_executiva: { nome: 'Mesa executiva', grupo: 'mesas', onde: 'chao', topo: [.76, ret(1.5, .75)] },
  mesa_regulavel: { nome: 'Mesa com ajuste de altura', grupo: 'mesas', onde: 'chao', topo: [.76, ret(1.3, .68)] },
  mesa_branca: { nome: 'Mesa branca', grupo: 'mesas', onde: 'chao', topo: [.76, ret(1.2, .65)], cor: ['BrancoF', ['#f3f2ef', '#d9c3a0', '#8a5a38', '#3a3c40']] },
  mesa_L: { nome: 'Mesa em L', grupo: 'mesas', onde: 'chao', topo: [.76, [[-.75, -.3], [.2, -.3], [.2, -1.1], [.75, -1.1], [.75, .3], [-.75, .3]]] },
  mesa_redonda: { nome: 'Mesa redonda', grupo: 'mesas', onde: 'chao', topo: [.76, roda(.54)], cor: ['BrancoF', ['#f3f2ef', '#d9c3a0', '#8a5a38', '#3a3c40']] },

  cad_bracos: { nome: 'Cadeira com braços', grupo: 'cadeiras', onde: 'chao', cor: ['Estofado', TECIDO] },
  cad_simples: { nome: 'Cadeira sem braços', grupo: 'cadeiras', onde: 'chao', cor: ['Vinil', ['#1b1c1f', ...COURO.slice(0, 1), ...COURO.slice(2)]] },
  cad_cinza: { nome: 'Cadeira cinza alta', grupo: 'cadeiras', onde: 'chao', cor: ['EstofadoC', ['#4b4d52', '#1f2023', ...TECIDO.slice(2)]] },
  cad_ergo: { nome: 'Cadeira ergonômica', grupo: 'cadeiras', onde: 'chao', cor: ['Malha', TECIDO] },
  cad_presidente: { nome: 'Cadeira de couro', grupo: 'cadeiras', onde: 'chao', cor: ['Couro', COURO] },
  cad_gamer: { nome: 'Cadeira gamer', grupo: 'cadeiras', onde: 'chao', cor: ['Gamer', ['#b3262b', '#2456a6', '#2f7a52', '#e8e6e1', '#e07a2c', '#8b3f96']] },
  cad_concha: { nome: 'Cadeira concha', grupo: 'cadeiras', onde: 'chao', cor: ['Concha', ['#f2efe9', '#1b1c1f', '#e0a23a', '#5d8a76', '#c2553a']] },

  monitor24: { nome: 'Segunda tela', grupo: 'telas', onde: 'mesa' },
  monitor_ultra: { nome: 'Tela ultralarga', grupo: 'telas', onde: 'mesa' },
  monitor_duplo: { nome: 'Duas telas com braço', grupo: 'telas', onde: 'mesa' },
  tv: { nome: 'TV na parede', grupo: 'telas', onde: 'parede', z: 1.05 },
  note_cinza: { nome: 'Notebook cinza', grupo: 'telas', onde: 'mesa' },
  note_prata: { nome: 'Notebook prata', grupo: 'telas', onde: 'mesa' },
  note_chao: { nome: 'Notebook preto', grupo: 'telas', onde: 'mesa' },
  note_fechado: { nome: 'Notebook fechado', grupo: 'telas', onde: 'mesa', topo: [.021, ret(.35, .24)] },
  suporte_note: { nome: 'Suporte de notebook', grupo: 'telas', onde: 'mesa', topo: [.045, ret(.26, .24)] },
  teclado_preto: { nome: 'Teclado preto', grupo: 'telas', onde: 'mesa' },
  teclado_branco: { nome: 'Teclado claro', grupo: 'telas', onde: 'mesa' },
  mouse_branco: { nome: 'Mouse branco', grupo: 'telas', onde: 'mesa' },
  mouse_preto: { nome: 'Mouse cinza', grupo: 'telas', onde: 'mesa' },
  mouse_baixo: { nome: 'Mouse preto', grupo: 'telas', onde: 'mesa' },
  mousepad: { nome: 'Mousepad vermelho', grupo: 'telas', onde: 'mesa', topo: [.003, ret(.235, .195)] },
  headset: { nome: 'Fone com microfone', grupo: 'telas', onde: 'mesa' },

  ar_split: { nome: 'Ar-condicionado', grupo: 'clima', onde: 'parede', z: 2.04 },
  ar_portatil: { nome: 'Ar portátil', grupo: 'clima', onde: 'chao' },
  ventilador: { nome: 'Ventilador', grupo: 'clima', onde: 'chao', liga: 'Ventilador' },

  gaveteiro: { nome: 'Gaveteiro', grupo: 'guardar', onde: 'chao', topo: [.595, ret(.4, .48)], cor: ['BrancoF', ['#f3f2ef', '#3a3c40', '#b5652c', '#2e5b46']] },
  estante: { nome: 'Estante', grupo: 'guardar', onde: 'chao', topo: [1.764, ret(.8, .3)] },
  armario: { nome: 'Armário baixo', grupo: 'guardar', onde: 'chao', topo: [.772, ret(1.02, .42)] },

  planta_piso: { nome: 'Planta grande', grupo: 'decorar', onde: 'chao' },
  zamia: { nome: 'Espada-de-são-jorge', grupo: 'decorar', onde: 'chao' },
  planta_mesa: { nome: 'Plantinha', grupo: 'decorar', onde: 'mesa' },
  lousa: { nome: 'Lousa branca', grupo: 'decorar', onde: 'parede', z: 1.05 },
  quadro_cafe: { nome: 'Quadro do café', grupo: 'decorar', onde: 'parede', z: 1.35 },
  quadro_trigo: { nome: 'Quadro do trigo', grupo: 'decorar', onde: 'parede', z: 1.35 },
  relogio: { nome: 'Relógio', grupo: 'decorar', onde: 'parede', z: 1.75 },
  tapete: { nome: 'Tapete', grupo: 'decorar', onde: 'chao', rente: true },
  luminaria_piso: { nome: 'Luminária de chão', grupo: 'decorar', onde: 'chao' },
  luminaria_mesa: { nome: 'Luminária de mesa', grupo: 'decorar', onde: 'mesa', cor: ['Laranja', ['#e0742c', '#2a2c30', '#f0eee9', '#2e5b46']] },
  arvore_natal: { nome: 'Árvore de Natal', grupo: 'decorar', onde: 'chao' },

  garrafa_termica: { nome: 'Garrafa térmica', grupo: 'miudos', onde: 'mesa' },
  garrafa_agua: { nome: 'Garrafinha de água', grupo: 'miudos', onde: 'mesa' },
  caneca: { nome: 'Caneca', grupo: 'miudos', onde: 'mesa', cor: ['Laranja', ['#e0742c', '#f0eee9', '#2e5b46', '#274063']] },
  papeis: { nome: 'Folhas de papel', grupo: 'miudos', onde: 'mesa' },
  celular: { nome: 'Celular', grupo: 'miudos', onde: 'mesa' },
  suporte_cel: { nome: 'Suporte de celular', grupo: 'miudos', onde: 'mesa' },
  fones: { nome: 'Fones sem fio', grupo: 'miudos', onde: 'mesa' },
  porta_lapis: { nome: 'Porta-lápis', grupo: 'miudos', onde: 'mesa' },
  livros_mesa: { nome: 'Livros', grupo: 'miudos', onde: 'mesa' },
  fonte: { nome: 'Carregador e cabos', grupo: 'miudos', onde: 'mesa' },

  mochila: { nome: 'Mochila', grupo: 'chao', onde: 'chao' },
  casaco: { nome: 'Casaco', grupo: 'chao', onde: 'cadeira' },
  lixeira: { nome: 'Lixeira', grupo: 'chao', onde: 'chao', topo: [.299, ret(.2, .2)] },
  spray: { nome: 'Borrifador', grupo: 'chao', onde: 'mesa' },
  sabonete: { nome: 'Sabonete líquido', grupo: 'chao', onde: 'mesa' },
  extensao: { nome: 'Extensão enrolada', grupo: 'chao', onde: 'chao', rente: true },
  cabos_chao: { nome: 'Cabos soltos', grupo: 'chao', onde: 'chao', rente: true },
  tomada: { nome: 'Fio na tomada', grupo: 'chao', onde: 'parede', z: 0, preso: true },
};
export const HOJE = new Set(['mesa_madeira', 'cad_simples', 'cad_bracos', 'cad_cinza', 'casaco', 'mochila', 'lixeira', 'spray', 'sabonete', 'ventilador', 'extensao', 'tomada', 'cabos_chao', 'note_cinza', 'note_prata', 'note_chao', 'suporte_note', 'note_fechado', 'teclado_preto', 'mouse_branco', 'mouse_preto', 'mouse_baixo', 'mousepad', 'papeis', 'suporte_cel', 'garrafa_agua', 'garrafa_termica', 'celular', 'fones', 'fonte']); // estão no arquivo carregado com a sala

// cores de parede, da clara para a forte em cada família; a primeira é a da sala de verdade
export const PAREDES = ['#f4f2ee', '#ffffff', '#f5ebdd', '#e7d9c3', '#cdb796', '#b08d63', '#f6e3b4', '#f0c65a', '#f3cfb3', '#d9b49a', '#f07d32', '#b5542a', '#f0d0cd', '#d98c86', '#a8323a', '#643719', '#dfe8dc', '#cfd8d2', '#8fae94', '#5f7467', '#2e5b46', '#dbe6ee', '#b9c8d4', '#6f93b3', '#274063', '#ddd3e6', '#8a6fa3', '#d5d6d8', '#8d9196', '#3f4a57', '#2a2c30'];
export const LADOS = [['f', 'Da mesa'], ['d', 'Da porta'], ['e', 'Da tomada'], ['i', 'Do ventilador']];
export const todasIguais = (p) => Object.fromEntries(LADOS.map(([l]) => [l, { ...p }]));

export const PORTA = { lado: 'd', x: .50, meia: .50, alto: 2.18 }; // onde fica a porta: nada se pendura em cima dela

// ---------- arrumações prontas ----------
// [peça, x, y, giro em graus, em cima de (número da linha) , parede]. Em cima de outra, x/y/giro são medidos a partir dela.
export const ARRUMACOES = {
  hoje: { nome: 'Como é hoje', parede: PAREDES[0], itens: [
    ['mesa_madeira', 1.26, 2.205, 0], ['cad_cinza', .48, 2.20, 92], ['cad_simples', 1.07, 1.42, 158], ['cad_bracos', 2.00, 2.02, -62], ['casaco', 0, 0, 0, 3], ['mochila', 2.31, 2.42, -25], ['lixeira', .98, .20, 0], ['note_chao', .01, -.01, 180, 6], ['ventilador', .42, .62, 40], ['extensao', .44, .58, 20], ['spray', .10, .28, 0], ['sabonete', .10, .40, 60], ['tomada', 1.25, 0, 0, null, 'e'], ['cabos_chao', 1.52, 2.52, 20],
    ['suporte_note', .175, .12, 94, 0], ['note_cinza', 0, .01, 0, 14], ['note_prata', -.235, .20, -84, 0], ['teclado_preto', .345, -.03, 84, 0], ['mousepad', .34, .345, 90, 0], ['mouse_baixo', 0, 0, 5, 18], ['mousepad', -.345, -.06, -90, 0], ['mouse_branco', .01, -.005, 10, 20], ['papeis', -.17, -.22, -60, 0], ['note_fechado', -.02, -.29, 14, 0], ['suporte_cel', .04, .0, -4, 23], ['garrafa_agua', .13, -.115, -28, 0], ['celular', .265, -.30, 60, 0], ['mouse_preto', .20, -.41, 20, 0], ['fones', -.09, 0, 20, 0], ['fonte', -.03, -.05, 60, 0], ['garrafa_termica', 0, .42, 40, 0]] },
  sonho: { nome: 'Sala renovada', parede: PAREDES[0], itens: [
    ['mesa_regulavel', 1.26, 2.33, 0], ['cad_ergo', 1.26, 1.60, 180], ['monitor24', -.30, .12, 0, 0], ['note_cinza', 0, .01, 0, 8], ['teclado_branco', -.30, -.15, 0, 0], ['mousepad', .02, -.18, 0, 0], ['mouse_baixo', 0, 0, 0, 5], ['caneca', -.56, -.12, 20, 0], ['suporte_note', .38, .08, -12, 0], ['ar_split', 1.40, 0, 0, null, 'f'], ['planta_piso', 2.28, 2.38, 30], ['cad_concha', .48, 1.10, 110], ['tapete', 1.22, 1.35, 0], ['quadro_trigo', .85, 0, 0, null, 'e'], ['quadro_cafe', 1.60, 0, 0, null, 'e'], ['gaveteiro', .30, 2.38, 90], ['planta_mesa', 0, 0, 20, 15], ['lousa', 1.75, 0, 0, null, 'd'], ['headset', .56, -.18, -20, 0]] },
  vazia: { nome: 'Sala vazia', parede: PAREDES[0], itens: [] },
};
