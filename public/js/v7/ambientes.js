// As outras salas do escritório (mapeadas pelo vídeo): carregadas uma a uma, só quando alguém abre a porta.
import * as THREE from 'three';
import { carregarAmbiente, aparaSombra } from './sala.js';
import { criarBoneco } from './boneco.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), P = (x, y, z = 0) => V(x, z, -y); // medidas do Blender (metros) → three
const vis = (p, a, f) => { const alvo = P(...a); alvo.fov = f; return [P(...p), alvo]; };
const retrato = () => innerWidth / innerHeight < .9;

// W, D = largura e fundo; vista = [câmera, alvo, lente]; pt = [id, nome, dica, centro, tamanho, vista de perto]
export const SALAS = {
  recepcao: {
    nome: 'Recepção', W: 4.2, D: 7.2, vista: [[2.85, .50, 1.62], [.62, 6.6, .92], 60], anfitriao: 'werica', la: [2.30, 4.75, 0], eu: [1.50, 3.95, 0], de: [2.6, 1.9, 0], achado: [.40, 3.95, .48],
    missao: 'Abra a gaveta de hoje no calendário do Advento', falas: ['Bem-vindo à recepção! Já abriu a gaveta de hoje?', 'Cada dia de dezembro tem uma surpresa.', 'Psiu... dizem que há um croissant dourado em cada sala.'], loop: 'conversar', objeto: 'nenhum',
    pts: [['advento', 'Calendário do Advento', 'Abra a gaveta de hoje', [3.78, 4.90, .85], [.8, .9, 1.7], [[2.45, 3.75, 1.35], [3.75, 4.95, .88], 44]], ['sino', 'Sino da recepção', 'Dim-dim!', [1.96, 6.26, .78], [.2, .2, .2]], ['arvoreDica', 'Árvore da recepção', 'Dica de etiqueta para o amigo secreto', [.78, 6.1, .95], [.9, .9, 1.7]],
      ['agua', 'Bebedouro do Noel', 'Um copinho de água', [2.62, 6.8, .8], [.36, .36, 1.6]], ['ir:rh', 'RH', 'Entrar no escritório', [.06, .72, 1.05], [.16, .9, 2.1]], ['porta', 'Saída', 'Sair do escritório', [3.58, .04, 1.1], [1.0, .16, 2.2]]],
  },
  corredor: {
    nome: 'Corredor', W: 3.2, D: 7.6, vista: [[1.62, .35, 1.62], [1.6, 6.8, 1.02], 56], anfitriao: 'debora', la: [2.42, 4.75, 0], eu: [1.25, 4.35, 0], de: [1.6, 1.9, 0], achado: [2.9, 3.62, .03],
    missao: 'Bata o ponto natalino do dia', falas: ['Não esquece de bater o ponto natalino!', 'Cada porta leva a um desafio diferente.', 'Perdido? Siga as placas do Polo Norte.'], loop: 'prancheta', objeto: 'prancheta',
    pts: [['ponto', 'Ponto natalino', 'Bata o ponto de hoje', [3.15, 2.60, 1.35], [.14, .42, .34], [[1.95, 2.35, 1.5], [3.2, 2.6, 1.34], 34]], ['mapa', 'Placas do Polo Norte', 'Abrir o mapa do escritório', [.62, 6.9, 1.3], [.6, .4, 1.5]], ['retrato', 'Quadro do amigo secreto', 'Ele sabe quem tirou você', [3.17, 3.95, 1.42], [.12, .8, 1.0]], ['sos', 'SOS Presente', 'Socorro para quem está sem ideia', [.17, 3.8, .16], [.34, .45, .36]],
      ['ir:reservada', 'Sala reservada', 'O cofre do segredo', [.05, 1.35, 1.05], [.16, .9, 2.1]], ['ir:treinamento', 'Sala de Treinamento', 'O jogo Quem será?', [3.15, 1.35, 1.05], [.16, .9, 2.1]], ['ir:copa', 'Copa', 'Cafezinho da equipe', [.05, 5.9, 1.05], [.16, .9, 2.1]], ['ir:lab', 'Lab de Pessoas', 'Oficina de presentes', [3.15, 5.9, 1.05], [.16, .9, 2.1]], ['ir:administrativo', 'Administrativo', 'Mural de curiosidades', [1.05, 7.56, 1.05], [.9, .16, 2.1]], ['ir:recepcao', 'Recepção', 'Calendário do Advento', [2.2, 7.56, 1.05], [.9, .16, 2.1]]],
  },
  treinamento: {
    nome: 'Sala de Treinamento', W: 6.6, D: 8.2, vista: [[5.3, .5, 1.85], [2.95, 7.4, .92], 54], anfitriao: 'marcia', la: [3.95, 6.75, .16], eu: [3.48, 5.95, 0], de: [3.48, 2.6, 0], achado: [2.59, 4.39, .53],
    missao: 'Acerte uma rodada do “Quem será?” ou vença o jogo da memória', falas: ['Valendo! Quem conhece melhor a equipe?', 'Três curiosidades, um mistério. Quem será?', 'Atenção, turma: silêncio no auditório!'], loop: 'conversar', objeto: 'prancheta',
    pts: [['quemsera', 'Quem será?', 'Adivinhe de quem são as curiosidades', [3.3, 8.12, 1.75], [2.7, .14, 1.6], [[3.3, 4.7, 1.55], [3.3, 8.1, 1.62], 44]], ['memoria', 'Caixas misteriosas', 'Jogo da memória da equipe', [4.95, 6.85, .42], [1.0, .6, .6], [[4.6, 5.0, 1.35], [4.9, 6.9, .45], 42]], ['memoria', 'Caixa misteriosa', 'Jogo da memória da equipe', [1.75, 6.92, .42], [.5, .5, .55]], ['microfone', 'Microfone', 'Um discurso de Natal', [5.72, 6.70, .75], [.3, .3, 1.2]], ['uniformes', 'Uniformes', 'Pilhas prontinhas', [3.05, 7.6, 1.0], [1.4, .4, .26]], ['ir:corredor', 'Corredor', 'Voltar ao corredor', [6.55, 1.2, 1.05], [.16, .9, 2.1]]],
  },
  copa: {
    nome: 'Copa', W: 2.9, D: 5.4, vista: [[.62, .35, 1.62], [1.95, 3.5, .90], 60], anfitriao: 'diego', la: [1.74, 3.20, 0], eu: [.90, 2.70, 0], de: [1.0, 1.5, 0], achado: [2.6, 5.08, .92],
    missao: 'Mande um cafezinho para alguém da equipe', falas: ['Passei um café agorinha. Manda um para alguém?', 'Panetone liberado! Só um pedaço, hein.', 'Tem biscoito da sorte na mesa.'], loop: null, objeto: 'caneca',
    pts: [['cafezinho', 'Garrafa de café', 'Mande um cafezinho para alguém', [2.62, 2.27, .97], [.3, .3, .36], [[1.35, 1.35, 1.35], [2.5, 2.1, .92], 40]], ['biscoito', 'Biscoitos da sorte', 'Quebre um e leia o recado', [2.38, 1.63, .85], [.3, .3, .12], [[1.5, .95, 1.32], [2.4, 1.65, .84], 36]], ['casinha', 'Casinha de gengibre', 'Não pode comer. Ou pode?', [2.56, 1.92, .92], [.32, .34, .26]], ['sanduicheira', 'Sanduicheira', 'Tostex saindo!', [2.52, 1.2, .87], [.3, .3, .14]], ['geladeira', 'Geladeira', 'O que tem para a ceia?', [2.5, 2.98, .95], [.66, .66, 1.9]], ['ir:corredor', 'Corredor', 'Voltar ao corredor', [.05, 1.2, 1.05], [.16, .9, 2.1]]],
  },
  reservada: {
    nome: 'Sala reservada', W: 3.8, D: 4.6, vista: [[2.55, .35, 1.62], [1.95, 4.2, .93], 58], anfitriao: 'joao', la: [2.00, 4.10, 0], eu: [2.84, 2.95, 0], de: [2.62, 1.7, 0], achado: [3.50, 2.35, .03],
    missao: 'Descubra o seu amigo secreto no cofre', falas: ['O que se descobre aqui, fica aqui.', 'O cofre só abre para quem participou do sorteio.', 'Siga as pistas... e apague os rastros.'], loop: 'conversar', objeto: 'nenhum',
    pts: [['presentes', 'Cofre do segredo', 'Quem você tirou?', [3.3, 3.7, .84], [.7, .7, .66], [[2.1, 3.0, 1.3], [3.3, 3.7, .86], 40]], ['correio', 'Quadro de pistas', 'Cartas anônimas para o seu amigo secreto', [2.72, 4.56, 1.5], [1.4, .12, .9], [[2.65, 2.6, 1.5], [2.72, 4.6, 1.48], 42]], ['computador', 'Computador', 'A sua carta de participante', [1.02, 3.2, 1.1], [.2, .55, .45], [[2.1, 2.4, 1.4], [1.02, 3.2, 1.05], 38]], ['pacote', 'Pacote suspeito', 'Chacoalhe para adivinhar', [1.30, 2.62, .85], [.24, .24, .24]], ['ir:corredor', 'Corredor', 'Voltar ao corredor', [3.75, 1.0, 1.05], [.16, .9, 2.1]]],
  },
  lab: {
    nome: 'Lab de Pessoas', W: 4.2, D: 4.8, vista: [[2.85, .40, 1.65], [1.95, 4.4, .98], 58], anfitriao: 'samyra', la: [1.72, 3.72, 0], eu: [2.55, 3.35, 0], de: [2.6, 1.8, 0], achado: [2.35, 4.60, .77],
    missao: 'Deixe 3 sugestões de presente na sua lista', falas: ['Aqui a gente embrulha ideia e entrega sorriso!', 'Sem ideia? Gira a roleta!', 'Papel, fita e muito carinho.'], loop: 'dobrar', objeto: 'nenhum',
    pts: [['arvore', 'Bancada de presentes', 'A sua lista de sugestões', [2.35, 4.45, 1.05], [2.4, .6, .75], [[2.35, 2.5, 1.5], [2.35, 4.6, 1.0], 46]], ['roleta', 'Roleta de ideias', 'Gire e ganhe uma ideia de presente', [.08, 2.05, 1.52], [.16, 1.0, 1.0], [[1.75, 2.0, 1.5], [0, 2.05, 1.5], 42]], ['ventilador', 'Ventilador', 'Vuuuuum', [.48, 3.9, 1.0], [.5, .5, 1.5]], ['pilha', 'Montanha de presentes', 'Quantos será que tem?', [3.4, 1.9, .3], [.8, .8, .6]], ['ir:corredor', 'Corredor', 'Voltar ao corredor', [4.15, .85, 1.05], [.16, .9, 2.1]]],
  },
  administrativo: {
    nome: 'Administrativo', W: 6.4, D: 8.4, vista: [[2.35, .45, 1.70], [3.2, 7.2, .85], 56], anfitriao: 'camila', la: [3.60, 3.85, 0], eu: [2.55, 4.05, 0], de: [2.55, 2.0, 0], achado: [3.45, 4.75, .53],
    missao: 'Guarde as suas três curiosidades no mural', falas: ['Já contou três coisas sobre você?', 'O mural está cheio de segredos da equipe.', 'Recado novo chega no computador do fundo.'], loop: 'prancheta', objeto: 'curriculos',
    pts: [['estante', 'Mural de curiosidades', 'Três coisas sobre você', [6.36, 2.55, 1.73], [.12, 1.15, .95], [[4.4, 2.9, 1.6], [6.4, 2.55, 1.68], 42]], ['recados', 'Computador dos recados', 'O que os colegas mandaram para você', [2.9, 7.45, 1.12], [.6, .25, .5], [[2.9, 5.7, 1.5], [2.9, 7.5, 1.05], 38]], ['meias', 'Meias da equipe', 'Espie dentro das meias', [.05, 4.1, 2.1], [.14, 1.6, .35]], ['planta', 'Espada-de-são-jorge', 'Protege o amigo secreto', [.36, 5.35, .4], [.4, .4, .8]], ['cadeira', 'Cadeira de visita', 'Sente um pouquinho', [3.45, 4.75, .3], [.5, .5, .6]], ['ir:corredor', 'Lab e corredor', 'Voltar ao corredor', [.05, 1.5, 1.05], [.16, .9, 2.1]], ['ir:recepcao', 'Recepção', 'Ir para a recepção', [1.35, 8.36, 1.05], [.9, .16, 2.1]], ['ir:rh', 'RH', 'O nosso cantinho', [5.6, 7.9, 1.2], [.9, .4, 2.2]]],
  },
};

export function criarAmbientes(palco) {
  const g = new THREE.Group(), carregadas = new Map(), invisivel = new THREE.MeshBasicMaterial({ visible: false }), MAX = palco.fraco ? 2 : 4; g.visible = false;
  const hemi = new THREE.HemisphereLight('#ffffff', '#d9c2a6', .75), chave = new THREE.DirectionalLight('#fff8ee', 1.7), contra = new THREE.DirectionalLight('#ffdcae', .9);
  chave.castShadow = true; chave.shadow.mapSize.setScalar(palco.fraco ? 1024 : 2048); Object.assign(chave.shadow.camera, { left: -2.4, right: 2.4, top: 2.8, bottom: -2.4, near: .5, far: 10 }); chave.shadow.bias = -.0004; chave.shadow.normalBias = .014; chave.shadow.radius = 4;
  g.add(hemi, chave, chave.target, contra, contra.target);
  const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 16, 64, 64, 62); r.addColorStop(0, 'rgba(255,205,120,.55)'); r.addColorStop(.55, 'rgba(255,190,95,.26)'); r.addColorStop(1, 'rgba(255,190,95,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  let atual = null, nomeAtual = null, gente = [], yaw = 0, pitch = 0;

  function ponto(sala, [id, rotulo, dica, c, t, v]) {
    const o = new THREE.Group(); o.position.copy(P(...c)); const m = new THREE.Mesh(new THREE.BoxGeometry(t[0], t[2], t[1]), invisivel); o.add(m);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); h.scale.setScalar(Math.min(1.5, Math.max(...t) * 1.5 + .14)); h.raycast = () => {}; h.renderOrder = 7; o.add(h);
    o.userData = { ponto: { id, rotulo, dica }, halo: h, vista: v && vis(v[0], v[1], v[2]) }; sala.grupo.add(o); sala.pontos.push(o); return o;
  }
  async function abrir(nome) {
    if (carregadas.has(nome)) { const s = carregadas.get(nome); carregadas.delete(nome); carregadas.set(nome, s); return s; }
    const S = SALAS[nome], r = await carregarAmbiente(palco, nome, S.W, S.D), s = { ...r, grupo: new THREE.Group(), pontos: [], luzinhas: r.materiais.filter((m) => m.name === 'Luzinha') }; s.grupo.add(r.modelo);
    const chao = aparaSombra(S.W, S.D, .34); chao.position.set(S.W / 2, .0045, -S.D / 2); s.grupo.add(chao); if (nome === 'treinamento') { const palquinho = aparaSombra(4.2, 1.5, .34); palquinho.position.set(3.3, .1645, -7.25); s.grupo.add(palquinho); }
    for (const p of S.pts) ponto(s, p); s.pontoAchado = ponto(s, ['achado', 'Croissant dourado', 'Você achou!', S.achado, [.22, .22, .16]]);
    carregadas.set(nome, s);
    while (carregadas.size > MAX) { const [k, v] = carregadas.entries().next().value; carregadas.delete(k); v.grupo.removeFromParent(); v.descartar(); }
    return s;
  }
  function limparGente() { for (const p of gente) { p.b.grupo.removeFromParent(); p.b.descartar(); } gente = []; }
  const angulo = (de, para) => Math.atan2(para.x - de.x, para.z - de.z);
  const VISTA = () => { const S = SALAS[nomeAtual], v = S.vista; return vis(v[0], v[1], retrato() ? Math.min(74, v[2] + 14) : v[2]); };

  return {
    grupo: g, get nome() { return nomeAtual; }, get pontos() { return atual ? [...atual.pontos, ...gente.map((p) => p.b.grupo)] : []; }, get ambiente() { return atual?.ambiente; }, vista: VISTA, get pessoas() { return gente; },
    /** Abre uma sala e coloca lá quem recebe e o meu personagem. elenco = lista de pessoas do escritório. */
    async entrar(nome, elenco, achou) {
      const s = await abrir(nome), S = SALAS[nome]; if (atual) atual.grupo.removeFromParent(); limparGente(); atual = s; nomeAtual = nome; g.add(s.grupo); yaw = pitch = 0;
      s.achado.visible = !achou; s.pontoAchado.visible = !achou; s.pontoAchado.userData.ponto.fora = achou;
      const c = P(S.W / 2, S.D / 2), cam = P(...S.vista[0]), alvo = P((S.la[0] + S.eu[0]) / 2, (S.la[1] + S.eu[1]) / 2, .6); chave.position.copy(cam).lerp(c, .25).setY(4.6); chave.target.position.copy(alvo); contra.position.copy(P(S.W * .6, S.D + 1.5, 3.4)); contra.target.position.copy(alvo);
      const eu = elenco.find((p) => p.eu), dono = elenco.find((p) => p.chave === S.anfitriao && !p.eu);
      for (const [p, q] of [[dono, S.la], [eu, S.eu]]) {
        if (!p) continue; const b = criarBoneco(p.avatar || {}, { sombra: true }), fim = P(...q), meu = p === eu; b.grupo.position.copy(meu ? P(...S.de) : fim); b.grupo.rotation.y = angulo(fim, cam) * (meu ? 1 : .9);
        b.grupo.userData.ponto = { id: 'pessoa', rotulo: p.nome, dica: meu ? 'Este é você' : 'Recebe você nesta sala', pessoa: p }; if (meu) b.andando = true; else { b.segurar(S.objeto); b.loop = S.loop; }
        s.grupo.add(b.grupo); gente.push({ ...p, b, fim, meu, dono: !meu, proxima: 1.6, k: 0, giro: angulo(fim, cam) });
      }
      return s;
    },
    sair() { limparGente(); if (atual) atual.grupo.removeFromParent(); atual = null; nomeAtual = null; },
    eu: () => gente.find((p) => p.meu)?.b, dono: () => gente.find((p) => p.dono),
    falar(texto, seg = 4) { const d = gente.find((p) => p.dono) || gente[0]; if (d) { d.b.falar(texto, seg); d.proxima = seg + 9; } },
    pegarAchado() { if (!atual) return; atual.subindo = .001; atual.pontoAchado.userData.ponto.fora = true; },
    foco(o) { const v = o.userData.vista; if (!v) return null; const a = v[1].clone(); a.fov = retrato() ? v[1].fov * 1.3 : v[1].fov; return [v[0].clone(), a]; },
    /** Olhar em volta: arrastar gira a câmera sem sair do lugar. */
    girar(dx, dy) { const v = VISTA(), d = v[1].clone().sub(v[0]), e = new THREE.Spherical().setFromVector3(d); yaw += dx * .0042; pitch = THREE.MathUtils.clamp(pitch + dy * .003, -.42, .5); e.theta += yaw; e.phi = THREE.MathUtils.clamp(e.phi + pitch, .7, 2.4); const S = SALAS[nomeAtual], meio = P(THREE.MathUtils.lerp(S.vista[0][0], S.W / 2, .5), S.D * .42, S.vista[0][2]), pos = v[0].clone().lerp(meio, (1 - Math.cos(yaw)) / 2), a = pos.clone().add(new THREE.Vector3().setFromSpherical(e)); a.fov = v[1].fov; palco.posicionar(pos, a); },
    zerarGiro() { yaw = pitch = 0; },
    destacar(alvo, dt) { if (atual) for (const p of atual.pontos) { const h = p.userData.halo; h.material.opacity += ((p === alvo ? .55 : 0) - h.material.opacity) * Math.min(1, dt * 10); } },
    atualizar(t, dt, red) {
      if (!atual) return; const S = SALAS[nomeAtual];
      for (const m of atual.luzinhas) m.emissiveIntensity = m.userData.brilho * (red ? 1 : .82 + .18 * Math.sin(t * 2.2));
      const a = atual.achado; if (a && atual.subindo) { atual.subindo += dt; const k = atual.subindo / 1.1; a.position.y = Math.sin(Math.min(1, k) * Math.PI / 2) * .5; if (k >= 1) { a.visible = false; a.position.y = 0; atual.subindo = 0; } }
      for (const p of gente) {
        const b = p.b, pos = b.grupo.position;
        if (b.andando) { const d = p.fim.clone().sub(pos); d.y = 0; const l = d.length(); if (l < .04 || red) { pos.copy(p.fim); b.andando = false; } else { pos.addScaledVector(d.normalize(), Math.min(l, dt * .95)); b.grupo.rotation.y = Math.atan2(d.x, d.z); } }
        else { let dif = p.giro - b.grupo.rotation.y; dif = Math.atan2(Math.sin(dif), Math.cos(dif)); b.grupo.rotation.y += dif * Math.min(1, dt * 4); }
        if (p.dono && !red && (p.proxima -= dt) < 0) { b.falar(S.falas[p.k % S.falas.length], 4.5); if (p.k % 2 === 0) b.tocar('acenar'); p.k++; p.proxima = 13 + Math.random() * 8; }
        b.atualizar(t, dt, { reduzido: red });
      }
    },
  };
}
