// Os oito ambientes do escritório. Medidas em metros, como na planta: x = largura, y = profundidade.
// limites = [x0, y0, x1, y1]; inicio = [x, y, para onde olha em graus: 0 = fundo da sala]; portas = [destino, x, y, lado da parede]
// lado: 'e' esquerda, 'd' direita, 'f' fundo, 'i' início (parede de y menor)
export const LUGARES = {
  rh: { nome: 'RH', limites: [0, -1.6, 5.5, 8.2], inicio: [3.05, -.95, -4], portas: [['recepcao', 1.2, -1.6, 'i'], ['administrativo', 3.3, -1.6, 'i']] },
  administrativo: { nome: 'Administrativo', limites: [0, 0, 6.4, 8.4], inicio: [2.35, .7, 8], portas: [['corredor', 0, 1.5, 'e'], ['recepcao', 1.35, 8.4, 'f'], ['rh', 5.72, 8.4, 'f']] },
  recepcao: { nome: 'Recepção', limites: [0, 0, 4.2, 7.2], inicio: [2.5, .7, -8], portas: [['rh', 0, .72, 'e'], ['corredor', 3.58, .07, 'i']] },
  corredor: { nome: 'Corredor', limites: [0, 0, 3.2, 7.6], inicio: [1.62, .5, 0], portas: [['reservada', 0, 1.35, 'e'], ['treinamento', 3.2, 1.35, 'd'], ['copa', 0, 5.9, 'e'], ['lab', 3.2, 5.9, 'd'], ['administrativo', 1.05, 7.6, 'f'], ['recepcao', 2.2, 7.6, 'f']] },
  treinamento: { nome: 'Sala de Treinamento', limites: [0, 0, 6.6, 8.2], inicio: [5.6, .8, -18], portas: [['corredor', 6.6, 1.2, 'd']] },
  copa: { nome: 'Copa', limites: [0, 0, 2.9, 5.4], inicio: [.8, .6, 16], portas: [['corredor', 0, 1.2, 'e']] },
  lab: { nome: 'Lab de Pessoas', limites: [0, 0, 4.2, 4.8], inicio: [2.8, .6, -10], portas: [['corredor', 4.2, .85, 'd']] },
  reservada: { nome: 'Sala reservada', limites: [0, 0, 3.8, 4.6], inicio: [2.6, .6, -8], portas: [['corredor', 3.8, 1.0, 'd']] },
};
export const DENTRO = { e: [1, 0], d: [-1, 0], f: [0, -1], i: [0, 1] }; // direção que entra na sala a partir de cada parede
