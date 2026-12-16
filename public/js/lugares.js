// Os oito ambientes do escritório e o caminho real entre eles (conferido pelo vídeo). Medidas em metros, como na planta: x = largura, y = profundidade.
// Trajeto: rua -> recepção -> RH -> (aberto) administrativo -> (aberto) corredor -> copa (aberta), treinamento, reunião e reservada.
// limites = [x0, y0, x1, y1]; inicio = [x, y, para onde olha em graus: 0 = fundo da sala]
// portas = [destino, x, y, lado da parede, largura do vão]. Com largura, é passagem aberta: vê-se a outra sala e atravessa-se andando. Destino null = porta que não abre (o texto seguinte explica).
// O último número, quando há, é para onde se olha ao chegar por ela.
// lado: 'e' esquerda, 'd' direita, 'f' fundo, 'i' início (parede de y menor)
export const INICIO = 'recepcao';
export const LUGARES = {
  recepcao: { nome: 'Recepção', limites: [0, 0, 4.2, 7.2], inicio: [3.3, .75, -14], portas: [['rh', 0, .72, 'e'], [null, 3.58, .07, 'i', 0, 'Esta é a saída para a rua.']] },
  rh: { nome: 'RH', limites: [0, -1.6, 5.5, 8.2], inicio: [4.2, -.75, -50], portas: [['recepcao', 4.7, -.75, 'd', 0, '', -52], ['administrativo', 2.3, -1.6, 'i', 2.6]] },
  administrativo: { nome: 'Administrativo', limites: [0, 0, 6.4, 8.4], inicio: [1.3, .8, 14], portas: [['corredor', 1.15, 0, 'i', 1.7], ['rh', 0, 6.75, 'e', 2.6], [null, 0, 1.5, 'e', 0, 'Esta sala não aparece no vídeo, por isso a porta fica fechada.']] },
  corredor: { nome: 'Corredor', limites: [0, 0, 3.2, 7.6], inicio: [1.62, .6, 0], portas: [['administrativo', 1.55, 7.6, 'f', 1.7], ['copa', 3.2, 3.3, 'd', 1.2], ['reservada', 0, 1.35, 'e'], ['treinamento', 3.2, 1.35, 'd'], ['reuniao', 3.2, 5.9, 'd']] },
  copa: { nome: 'Copa', limites: [0, 0, 2.9, 5.4], inicio: [1, .7, 10], portas: [['corredor', 1, 0, 'i', 1.2]] },
  treinamento: { nome: 'Sala de Treinamento', limites: [0, 0, 6.6, 8.2], inicio: [5.6, .8, -18], portas: [['corredor', 6.6, 1.2, 'd']] },
  reuniao: { nome: 'Sala de reunião', limites: [0, 0, 2.6, 2.7], inicio: [1.95, .5, -22], portas: [['corredor', 2.6, .5, 'd', 0, '', -22, { larg: .832, alto: 2.10 }]] }, // esta porta abre de verdade: aberta, a largura do vão passa de 0 para larg
  reservada: { nome: 'Sala reservada', limites: [0, 0, 3.8, 4.6], inicio: [2.6, .6, -8], portas: [['corredor', 3.8, 1.0, 'd']] },
};
export const DENTRO = { e: [1, 0], d: [-1, 0], f: [0, -1], i: [0, 1] }; // direção que entra na sala a partir de cada parede
