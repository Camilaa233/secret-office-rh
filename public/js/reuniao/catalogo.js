// Catálogo da sala de reunião: tudo o que pode ser colocado, trocado ou movido. Medidas em metros.
// onde: 'chao', 'mesa' (vai em cima de móvel ou no chão), 'parede' ou 'teto' (pendurada no forro).
// luz = [cor, força, x, y, z] da lâmpada dentro da peça. risca = onde se pode rabiscar: [largura, altura, z da base, distância para a frente, inclinação, altura e recuo do suporte]. liso = cadeira sem encosto para o casaco.
// topo = superfície que recebe coisas: [altura, cantos do contorno].
// cor = [material do modelo, cores]. Cada peça existe no modelo 3D com o mesmo nome.
const ret = (w, d, x = 0, y = 0) => [[x - w / 2, y - d / 2], [x + w / 2, y - d / 2], [x + w / 2, y + d / 2], [x - w / 2, y + d / 2]];
const roda = (r, n = 24) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 2 * Math.PI) * r, Math.sin(i / n * 2 * Math.PI) * r]);
const oval = (a, b, e = 2.5, n = 32) => roda(1, n).map(([x, y]) => [Math.sign(x) * Math.abs(x) ** (2 / e) * a, Math.sign(y) * Math.abs(y) ** (2 / e) * b]);
const QUENTE = '#ffc98a', MOLDURA = ['#2a2420', '#f4f1ea', '#a8713c', '#c99a46', '#f07d32'];
const TECIDO = ['#1f2023', '#4b4d52', '#274063', '#2e5b46', '#8a3030', '#b5652c', '#cdbfa8'];
const COURO = ['#7a4325', '#1b1c1f', '#d8c9b0', '#5a1f1f'];

export const GRUPOS = [['mesas', 'Mesas'], ['cadeiras', 'Cadeiras'], ['telas', 'Computadores'], ['luzes', 'Luzes e lustres'], ['quadros', 'Quadros e lousas'], ['criar', 'Criativos'], ['clima', 'Clima'], ['guardar', 'Armários'], ['decorar', 'Decoração'], ['miudos', 'Objetos'], ['chao', 'Chão']];

export const PECAS = {
  mesa_madeira: { nome: 'Mesa de madeira', grupo: 'mesas', onde: 'chao', topo: [.76, ret(.95, .95)] },
  mesa_executiva: { nome: 'Mesa executiva', grupo: 'mesas', onde: 'chao', topo: [.76, ret(1.5, .75)] },
  mesa_regulavel: { nome: 'Mesa com ajuste de altura', grupo: 'mesas', onde: 'chao', topo: [.76, ret(1.3, .68)] },
  mesa_branca: { nome: 'Mesa branca', grupo: 'mesas', onde: 'chao', topo: [.76, ret(1.2, .65)], cor: ['BrancoF', ['#f3f2ef', '#d9c3a0', '#8a5a38', '#3a3c40']] },
  mesa_L: { nome: 'Mesa em L', grupo: 'mesas', onde: 'chao', topo: [.76, [[-.75, -.3], [.2, -.3], [.2, -1.1], [.75, -1.1], [.75, .3], [-.75, .3]]] },
  mesa_redonda: { nome: 'Mesa redonda', grupo: 'mesas', onde: 'chao', topo: [.76, roda(.54)], cor: ['BrancoF', ['#f3f2ef', '#d9c3a0', '#8a5a38', '#3a3c40']] },
  mesa_oval: { nome: 'Mesa oval', grupo: 'mesas', onde: 'chao', topo: [.76, oval(.73, .41)] },
  mesa_rustica: { nome: 'Mesa rústica', grupo: 'mesas', onde: 'chao', topo: [.76, ret(1.42, .66)] },
  mesa_cavalete: { nome: 'Mesa de cavaletes', grupo: 'mesas', onde: 'chao', topo: [.76, ret(1.38, .68)] },
  mesa_vidro: { nome: 'Mesa de vidro', grupo: 'mesas', onde: 'chao', topo: [.76, ret(1.28, .73)] },
  mesa_gavetas: { nome: 'Escrivaninha com gavetas', grupo: 'mesas', onde: 'chao', topo: [.76, ret(1.23, .58)], cor: ['MesaC', ['#f3f2ef', '#d9c3a0', '#8a5a38', '#2e5b46', '#274063', '#e9b9ae']] },
  mesa_gamer: { nome: 'Mesa gamer', grupo: 'mesas', onde: 'chao', topo: [.76, ret(1.28, .55, 0, .03)], luz: ['#39b8ff', .25, 0, -.4, .7] },
  mesa_bistro: { nome: 'Mesa alta', grupo: 'mesas', onde: 'chao', topo: [1.051, roda(.28)], cor: ['TampoC', ['#f3f2ef', '#1f2023', '#8a5a38', '#b3262b', '#2e5b46']] },
  mesa_lateral: { nome: 'Mesinha lateral', grupo: 'mesas', onde: 'chao', topo: [.492, roda(.20)], cor: ['TampoC', ['#f3f2ef', '#1f2023', '#e0a23a', '#5d8a76', '#c2553a']] },

  cad_bracos: { nome: 'Cadeira com braços', grupo: 'cadeiras', onde: 'chao', cor: ['Estofado', TECIDO] },
  cad_simples: { nome: 'Cadeira sem braços', grupo: 'cadeiras', onde: 'chao', cor: ['Vinil', ['#1b1c1f', ...COURO.slice(0, 1), ...COURO.slice(2)]] },
  cad_cinza: { nome: 'Cadeira cinza alta', grupo: 'cadeiras', onde: 'chao', cor: ['EstofadoC', ['#4b4d52', '#1f2023', ...TECIDO.slice(2)]] },
  cad_ergo: { nome: 'Cadeira ergonômica', grupo: 'cadeiras', onde: 'chao', cor: ['Malha', TECIDO] },
  cad_presidente: { nome: 'Cadeira de couro', grupo: 'cadeiras', onde: 'chao', cor: ['Couro', COURO] },
  cad_gamer: { nome: 'Cadeira gamer', grupo: 'cadeiras', onde: 'chao', cor: ['Gamer', ['#b3262b', '#2456a6', '#2f7a52', '#e8e6e1', '#e07a2c', '#8b3f96']] },
  cad_concha: { nome: 'Cadeira concha', grupo: 'cadeiras', onde: 'chao', cor: ['Concha', ['#f2efe9', '#1b1c1f', '#e0a23a', '#5d8a76', '#c2553a']] },
  cad_palito: { nome: 'Cadeira palito', grupo: 'cadeiras', onde: 'chao', cor: ['Palito', ['#e0742c', '#f2efe9', '#1b1c1f', '#e0a23a', '#5d8a76', '#274063', '#b98650']] },
  cad_visita: { nome: 'Cadeira cromada', grupo: 'cadeiras', onde: 'chao', cor: ['CouroB', COURO] },
  cad_poltrona: { nome: 'Poltrona', grupo: 'cadeiras', onde: 'chao', liso: true, cor: ['Velour', ['#2e5b46', '#274063', '#b5652c', '#8a3030', '#cdbfa8', '#4b4d52', '#d98c86']] },
  cad_sofa: { nome: 'Sofá de dois lugares', grupo: 'cadeiras', onde: 'chao', liso: true, cor: ['EstofadoN', ['#b5652c', '#cdbfa8', '#4b4d52', '#274063', '#2e5b46', '#d98c86', '#7a4325']] },
  cad_puff: { nome: 'Pufe', grupo: 'cadeiras', onde: 'chao', liso: true, cor: ['PuffC', ['#e0a23a', '#f07d32', '#2e5b46', '#6f93b3', '#d98c86', '#cdbfa8']] },
  cad_banqueta: { nome: 'Banqueta alta', grupo: 'cadeiras', onde: 'chao', liso: true, cor: ['EstofadoN', ['#b5652c', '#1f2023', '#2e5b46', '#cdbfa8', '#8a3030']] },
  cad_bola: { nome: 'Bola de pilates', grupo: 'cadeiras', onde: 'chao', liso: true, cor: ['BolaC', ['#5d8a76', '#6f93b3', '#d98c86', '#8a6fa3', '#4b4d52']] },

  monitor24: { nome: 'Segunda tela', grupo: 'telas', onde: 'mesa' },
  monitor_ultra: { nome: 'Tela ultralarga', grupo: 'telas', onde: 'mesa' },
  monitor_duplo: { nome: 'Duas telas com braço', grupo: 'telas', onde: 'mesa' },
  monitor_vertical: { nome: 'Tela em pé', grupo: 'telas', onde: 'mesa' },
  tudo_em_um: { nome: 'Computador tudo em um', grupo: 'telas', onde: 'mesa' },
  pc_torre: { nome: 'Computador com luzes', grupo: 'telas', onde: 'mesa' },
  note_gamer: { nome: 'Notebook gamer', grupo: 'telas', onde: 'mesa' },
  note_fino: { nome: 'Notebook fino', grupo: 'telas', onde: 'mesa', cor: ['NoteC', ['#c9a08f', '#b9bcc2', '#3a3d44', '#8fa9bf', '#9fb39a']] },
  tablet: { nome: 'Tablet com caneta', grupo: 'telas', onde: 'mesa', cor: ['NoteC', ['#c9a08f', '#b9bcc2', '#3a3d44', '#8fa9bf']] },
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
  teclado_rgb: { nome: 'Teclado com luzes', grupo: 'telas', onde: 'mesa' },
  mesa_digital: { nome: 'Mesa digitalizadora', grupo: 'telas', onde: 'mesa' },
  impressora: { nome: 'Impressora', grupo: 'telas', onde: 'mesa' },
  caixas_som: { nome: 'Caixas de som', grupo: 'telas', onde: 'mesa' },
  microfone: { nome: 'Microfone', grupo: 'telas', onde: 'mesa' },
  telefone: { nome: 'Telefone', grupo: 'telas', onde: 'mesa' },

  pend_cone: { nome: 'Pendente cone', grupo: 'luzes', onde: 'teto', luz: [QUENTE, 1.5, 0, 0, -.80], cor: ['AbajurC', ['#e0742c', '#1f2023', '#f2efe9', '#2e5b46', '#c99a46', '#8a3030']] },
  pend_globo: { nome: 'Pendente globo', grupo: 'luzes', onde: 'teto', luz: [QUENTE, 1.5, 0, 0, -.66] },
  pend_trio: { nome: 'Três lâmpadas', grupo: 'luzes', onde: 'teto', luz: [QUENTE, 1.4, 0, 0, -.65] },
  pend_papel: { nome: 'Lanterna de papel', grupo: 'luzes', onde: 'teto', luz: [QUENTE, 1.4, 0, 0, -.62] },
  pend_vime: { nome: 'Pendente de vime', grupo: 'luzes', onde: 'teto', luz: [QUENTE, 1.4, 0, 0, -.62], cor: ['Vime', ['#c08d52', '#2a2420', '#efe4d0']] },
  lustre_sputnik: { nome: 'Lustre estrela', grupo: 'luzes', onde: 'teto', luz: [QUENTE, 1.9, 0, 0, -.46] },
  lustre_cristal: { nome: 'Lustre de cristal', grupo: 'luzes', onde: 'teto', luz: [QUENTE, 1.8, 0, 0, -.36] },
  lustre_aro: { nome: 'Lustre de aros', grupo: 'luzes', onde: 'teto', luz: ['#ffe6c4', 1.8, 0, 0, -.60] },
  trilho: { nome: 'Trilho com spots', grupo: 'luzes', onde: 'teto', luz: ['#ffe6c4', 1.5, 0, 0, -.22] },
  plafon: { nome: 'Plafon', grupo: 'luzes', onde: 'teto', luz: ['#fff0da', 1.6, 0, 0, -.12] },
  vent_teto: { nome: 'Ventilador de teto', grupo: 'luzes', onde: 'teto', liga: 'Ventilador', luz: ['#fff0da', 1.3, 0, 0, -.44] },
  arandela: { nome: 'Arandela', grupo: 'luzes', onde: 'parede', z: 1.45, luz: [QUENTE, .8, 0, -.14, .25] },
  varal_luzes: { nome: 'Varal de luzinhas', grupo: 'luzes', onde: 'parede', z: 2.0, luz: [QUENTE, .9, 0, -.12, .08] },
  neon_cafe: { nome: 'Neon de café', grupo: 'luzes', onde: 'parede', z: 1.45, luz: ['#ff8a3c', .7, 0, -.15, .2] },
  neon_coracao: { nome: 'Neon de coração', grupo: 'luzes', onde: 'parede', z: 1.45, luz: ['#ff5a8a', .7, 0, -.15, .2] },
  neon_raio: { nome: 'Neon de raio', grupo: 'luzes', onde: 'parede', z: 1.45, luz: ['#ffd84a', .7, 0, -.15, .2] },
  abajur: { nome: 'Abajur', grupo: 'luzes', onde: 'mesa', luz: [QUENTE, .8, 0, 0, .34], cor: ['AbajurC', ['#e0742c', '#f2efe9', '#2e5b46', '#274063', '#1f2023', '#c99a46']] },
  lava: { nome: 'Luminária de lava', grupo: 'luzes', onde: 'mesa', luz: ['#ff6a3c', .35, 0, 0, .2] },
  luminaria_mesa: { nome: 'Luminária de mesa', grupo: 'luzes', onde: 'mesa', luz: [QUENTE, .5, 0, -.1, .30], cor: ['Laranja', ['#e0742c', '#2a2c30', '#f0eee9', '#2e5b46']] },
  luminaria_piso: { nome: 'Luminária de chão', grupo: 'luzes', onde: 'chao', luz: [QUENTE, 1.3, 0, 0, 1.45] },
  luz_anel: { nome: 'Luz em anel', grupo: 'luzes', onde: 'chao', luz: ['#fff4e6', 1.1, 0, -.15, 1.44] },

  quadro_abstrato: { nome: 'Quadro abstrato', grupo: 'quadros', onde: 'parede', z: 1.3, cor: ['MolduraC', MOLDURA] },
  quadro_folhas: { nome: 'Quadro de folhagem', grupo: 'quadros', onde: 'parede', z: 1.3, cor: ['MolduraC', MOLDURA] },
  quadro_montanha: { nome: 'Quadro de montanhas', grupo: 'quadros', onde: 'parede', z: 1.35, cor: ['MolduraC', MOLDURA] },
  quadro_cidade: { nome: 'Quadro da cidade', grupo: 'quadros', onde: 'parede', z: 1.35, cor: ['MolduraC', MOLDURA] },
  quadro_deola: { nome: 'Quadro da Dona Deôla', grupo: 'quadros', onde: 'parede', z: 1.3, cor: ['MolduraC', MOLDURA] },
  quadro_poster: { nome: 'Pôster do café', grupo: 'quadros', onde: 'parede', z: 1.3, cor: ['MolduraC', MOLDURA] },
  quadro_trio: { nome: 'Trio de quadros', grupo: 'quadros', onde: 'parede', z: 1.4, cor: ['MolduraC', MOLDURA] },
  quadro_cafe: { nome: 'Quadro do café', grupo: 'quadros', onde: 'parede', z: 1.35 },
  quadro_trigo: { nome: 'Quadro do trigo', grupo: 'quadros', onde: 'parede', z: 1.35 },
  lousa_limpa: { nome: 'Lousa para rabiscar', grupo: 'quadros', onde: 'parede', z: 1.05, risca: [1.08, .715, .016, .0128] },
  lousa_negra: { nome: 'Quadro-negro', grupo: 'quadros', onde: 'parede', z: 1.05, risca: [1.08, .705, .022, .0128] },
  flipchart: { nome: 'Cavalete de papel', grupo: 'quadros', onde: 'chao', risca: [.62, .885, .014, .0128, -8, .78, -.02] },
  lousa: { nome: 'Lousa já escrita', grupo: 'quadros', onde: 'parede', z: 1.05, risca: [1.08, .715, .016, .0172] },
  cortica: { nome: 'Mural de recados', grupo: 'quadros', onde: 'parede', z: 1.2, cor: ['MolduraC', MOLDURA] },
  calendario: { nome: 'Calendário', grupo: 'quadros', onde: 'parede', z: 1.4 },
  espelho: { nome: 'Espelho redondo', grupo: 'quadros', onde: 'parede', z: 1.2, cor: ['MolduraC', MOLDURA] },
  relogio: { nome: 'Relógio', grupo: 'quadros', onde: 'parede', z: 1.75 },

  prateleira: { nome: 'Prateleira', grupo: 'criar', onde: 'parede', z: 1.35, topo: [.025, ret(.78, .18, 0, -.102)] },
  cesta_basquete: { nome: 'Cesta de basquete', grupo: 'criar', onde: 'parede', z: 1.7 },
  prancha_skate: { nome: 'Skate na parede', grupo: 'criar', onde: 'parede', z: 1.0, cor: ['Palito', ['#e0742c', '#1b1c1f', '#e0a23a', '#5d8a76', '#274063', '#e4577a']] },
  bandeirinhas: { nome: 'Bandeirinhas', grupo: 'criar', onde: 'parede', z: 1.95 },
  planta_pendente: { nome: 'Planta pendurada', grupo: 'criar', onde: 'teto' },
  mobile_avioes: { nome: 'Móbile de aviões', grupo: 'criar', onde: 'teto' },
  violao: { nome: 'Violão', grupo: 'criar', onde: 'chao', cor: ['ViolaoM', ['#c07a36', '#7a3a1c', '#1b1c1f', '#e8d3a8', '#8a2f2b']] },
  toca_discos: { nome: 'Toca-discos', grupo: 'criar', onde: 'mesa' },
  aquario: { nome: 'Aquário', grupo: 'criar', onde: 'mesa', luz: ['#6fd0ff', .3, 0, -.1, .2] },
  cafeteira: { nome: 'Cafeteira', grupo: 'criar', onde: 'mesa' },
  globo_terra: { nome: 'Globo terrestre', grupo: 'criar', onde: 'mesa' },
  robo: { nome: 'Robô', grupo: 'criar', onde: 'mesa', cor: ['Robo', ['#4aa3b8', '#f07d32', '#e0a23a', '#d98c86', '#f2efe9', '#3f4a57']] },
  urso: { nome: 'Ursinho', grupo: 'criar', onde: 'mesa', cor: ['Pelucia', ['#a8703f', '#e8dcc6', '#6b4a35', '#d98c86', '#9aa3ab']] },
  foguete: { nome: 'Foguete', grupo: 'criar', onde: 'mesa' },
  trofeu: { nome: 'Troféu', grupo: 'criar', onde: 'mesa' },
  cubo_magico: { nome: 'Cubo mágico', grupo: 'criar', onde: 'mesa' },
  bola_futebol: { nome: 'Bola de futebol', grupo: 'criar', onde: 'mesa' },

  ar_split: { nome: 'Ar-condicionado', grupo: 'clima', onde: 'parede', z: 2.04 },
  ar_portatil: { nome: 'Ar portátil', grupo: 'clima', onde: 'chao' },
  ventilador: { nome: 'Ventilador', grupo: 'clima', onde: 'chao', liga: 'Ventilador' },

  gaveteiro: { nome: 'Gaveteiro', grupo: 'guardar', onde: 'chao', topo: [.595, ret(.4, .48)], cor: ['BrancoF', ['#f3f2ef', '#3a3c40', '#b5652c', '#2e5b46']] },
  estante: { nome: 'Estante', grupo: 'guardar', onde: 'chao', topo: [1.764, ret(.8, .3)] },
  armario: { nome: 'Armário baixo', grupo: 'guardar', onde: 'chao', topo: [.772, ret(1.02, .42)] },

  planta_piso: { nome: 'Planta grande', grupo: 'decorar', onde: 'chao' },
  zamia: { nome: 'Espada-de-são-jorge', grupo: 'decorar', onde: 'chao' },
  planta_mesa: { nome: 'Plantinha', grupo: 'decorar', onde: 'mesa' },
  cacto: { nome: 'Cacto', grupo: 'decorar', onde: 'mesa' },
  tapete: { nome: 'Tapete', grupo: 'decorar', onde: 'chao', rente: true },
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
  livros_aparador: { nome: 'Livros em pé', grupo: 'miudos', onde: 'mesa' },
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

const LUZES = /^(pend_|lustre_|neon_|trilho|plafon|vent_teto|abajur|arandela|varal_luzes|luz_anel|lava$)/, MAIS = new Set('mesa_vidro mesa_cavalete mesa_oval mesa_gavetas mesa_gamer mesa_bistro mesa_lateral mesa_rustica cad_banqueta cad_poltrona cad_puff cad_palito cad_visita cad_bola cad_sofa pc_torre tudo_em_um note_gamer note_fino tablet monitor_vertical impressora caixas_som microfone telefone mesa_digital teclado_rgb'.split(' ')), ARTE = new Set('quadro_abstrato quadro_montanha quadro_cidade quadro_folhas quadro_deola quadro_poster quadro_trio cortica calendario espelho lousa_limpa lousa_negra flipchart globo_terra toca_discos violao cesta_basquete cubo_magico bola_futebol trofeu robo mobile_avioes bandeirinhas planta_pendente prateleira cafeteira aquario cacto urso foguete livros_aparador prancha_skate'.split(' '));
/** Arquivo em que o modelo da peça está: cada um só é baixado quando aparece a primeira peça dele. */
export const pacoteDe = (p) => (HOJE.has(p) ? 'hoje' : MAIS.has(p) ? 'mais' : ARTE.has(p) ? 'arte' : LUZES.test(p) ? 'luzes' : 'opcoes');

// cores de parede, da clara para a forte em cada família; a primeira é a da sala de verdade
export const PAREDES = ['#f4f2ee', '#ffffff', '#f5ebdd', '#e7d9c3', '#cdb796', '#b08d63', '#f6e3b4', '#f0c65a', '#f3cfb3', '#d9b49a', '#f07d32', '#b5542a', '#f0d0cd', '#d98c86', '#a8323a', '#643719', '#dfe8dc', '#cfd8d2', '#8fae94', '#5f7467', '#2e5b46', '#dbe6ee', '#b9c8d4', '#6f93b3', '#274063', '#ddd3e6', '#8a6fa3', '#d5d6d8', '#8d9196', '#3f4a57', '#2a2c30'];
export const TETO = '#f3f1ed'; // cor do forro de verdade
export const CLIMAS = [['dia', 'Dia'], ['tarde', 'Fim de tarde'], ['noite', 'Noite']];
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
  criativa: { nome: 'Sala criativa', parede: PAREDES[0], itens: [
    ['mesa_rustica', 1.22, 2.28, 0], ['cad_palito', .95, 1.62, 190], ['cad_palito', 1.62, 1.60, 168], ['cad_poltrona', .44, .62, 60], ['tapete', 1.22, 1.30, 0], ['lustre_sputnik', .72, 2.02, 0], ['planta_pendente', 2.28, 2.40, 0], ['lousa_limpa', 1.22, 0, 0, null, 'f'], ['prateleira', 1.42, 0, 0, null, 'e'], ['quadro_abstrato', .62, 0, 0, null, 'e'], ['quadro_folhas', 1.75, 0, 0, null, 'd'], ['note_fino', .02, -.06, 0, 0], ['abajur', -.56, .12, 0, 0], ['toca_discos', .46, .06, 0, 0], ['robo', -.22, -.10, 0, 8], ['cacto', .04, -.10, 0, 8], ['globo_terra', .26, -.10, 0, 8], ['violao', 2.22, 1.62, -80], ['cad_puff', 1.28, .42, 0], ['cubo_magico', -.28, -.16, 24, 0], ['caneca', .20, .20, 20, 0]] },
  gamer: { nome: 'Sala gamer', parede: PAREDES[0], itens: [
    ['mesa_gamer', 1.28, 2.32, 0], ['cad_gamer', 1.28, 1.62, 178], ['monitor_ultra', 0, .12, 0, 0], ['teclado_rgb', -.06, -.10, 0, 0], ['mouse_preto', .28, -.10, 0, 0], ['caixas_som', -.50, .14, 14, 0], ['microfone', .52, .10, -30, 0], ['pc_torre', 2.30, 2.40, 0], ['lustre_aro', .72, 1.98, 0], ['neon_raio', .52, 0, 0, null, 'f'], ['neon_coracao', 2.08, 0, 0, null, 'f'], ['prancha_skate', 2.10, 0, 0, null, 'e'], ['cesta_basquete', 1.20, 0, 0, null, 'e'], ['bola_futebol', .30, 1.10, 0], ['quadro_cidade', 1.75, 0, 0, null, 'd'], ['cad_sofa', .86, .40, 180], ['tapete', 1.20, 1.30, 0], ['headset', .50, -.12, -20, 0], ['foguete', -.56, -.10, 0, 0]] },
  vazia: { nome: 'Sala vazia', parede: PAREDES[0], itens: [] },
};
