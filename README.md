# Escritório Dona Deôla em 3D

Passeio livre, em primeira pessoa, pelo escritório: oito salas ligadas como no escritório real, com decoração de Natal, sem pessoas e sem login. É a base para o próximo projeto.

## Como andar
- Computador: W A S D ou setas, Shift para ir mais rápido, arrastar para olhar, clicar no chão para ir até lá. Porta: clicar, andar contra ela ou apertar E.
- Celular: alavanca para andar, arrastar para olhar, tocar no chão ou na porta.
- O botão com o nome da sala abre a lista e leva direto a qualquer uma. `#copa`, `#reuniao` etc. no endereço abrem a sala.

## Personalizar a sala de reunião
Dentro da sala de reunião aparece o botão **Personalizar a sala**. A sala é vista de cima, sem as paredes da frente.
- Arrastar uma peça move; o que está em cima vai junto. Arrastar o fundo gira a sala; a roda do mouse ou dois dedos aproximam.
- Peça escolhida: girar, trocar de modelo, mudar a cor, ligar, duplicar ou tirar. No teclado: setas, R, Delete, Ctrl+Z e Esc.
- O catálogo acrescenta mesas, cadeiras, telas, ar-condicionado, armários, decoração e cores de parede.
- **Minhas salas**: salva versões com nome e foto, abre, marca como favorita e apaga. O histórico guarda sozinho as últimas 24 versões. Desfazer e refazer valem enquanto o editor está aberto.
- **Teto e luz**: cor e acabamento do teto (gesso liso, sanca com luz embutida, forro de placas, madeira e concreto), dia, fim de tarde ou noite, e acender ou apagar as lâmpadas. Até oito lâmpadas acesas iluminam a sala de verdade.
- **Rabiscar**: caneta, borracha e cores nas quatro paredes e em qualquer lousa. O traço vai para onde ele começa.
- As peças aumentam e diminuem por igual de 50% a 200% (botões ou teclas + e −) e esticam em uma direção só puxando as bolinhas das quinas, dos lados e de cima.
- Andando na sala, dá para olhar para cima e abrir a porta de verdade, que mostra o corredor.
- Tudo fica guardado só no navegador de quem mexeu (`localStorage`: `sala-reuniao-v1` é a sala de agora, `sala-reuniao-salvas` são as salvas e o histórico).

## Trajeto
Rua → recepção (porta de vidro, onde o passeio começa) → RH (porta na parede laranja) → administrativo (aberto) → corredor (aberto) → copa (aberta), treinamento, sala de reunião e sala reservada.

## Como funciona
- `servidor.js`: entrega a página e os arquivos. Não usa o banco de dados (a opção continua ligada em `deploy.json` para o próximo projeto) e só depende do three.js.
- `public/js/passeio.js`: câmera, caminhada, portas e painel.
- `public/js/lugares.js`: nome, limites, ponto inicial e portas de cada sala.
- `public/js/passagens.js`: passagens abertas (RH, administrativo, corredor e copa). A sala vizinha aparece pelo vão e se atravessa andando.
- `public/js/chao.js`: descobre sozinho, a partir do modelo 3D, onde dá para pisar, e calcula caminhos.
- `public/js/v7/sala.js`: carrega os modelos com a luz já calculada. `v7/rh.js`: trem, relógio e luzes do RH.
- `public/js/reuniao/`: `catalogo.js` (peças, cores e arrumações prontas), `mobilia.js` (peças soltas, sombras, lâmpadas, porta e o que fica guardado), `papel.js` (estampas de parede), `forro.js` (acabamentos do teto; as superfícies saem de `arte3d/texturas_teto.py`), `rabisco.js` (desenho à mão), `salvas.js` (salas salvas e histórico) e `oficina.js` (modo de personalizar).
- `public/js/palco.js`: renderizador e nitidez adaptativa. `audio.js` e `trilha.js`: música.
- `arte3d/`: scripts do Blender e de empacotamento que geram `public/assets/v7/`.
- `?depurar=1` no endereço expõe `window.__p` para testes.

Ao trocar um modelo ou imagem de `public/assets/v7/`, mude o `?r=` em `public/js/v7/config.js` (o navegador guarda esses arquivos por 7 dias).

## Versão anterior
O amigo secreto completo (pessoas, login, sorteio) está guardado na marca `amigo-secreto-v9` do Git.

## Créditos
Modelos, texturas e licenças: `ATIVOS.md`. Música: arranjo próprio de "Jingle Bells" (James Lord Pierpont, 1857, domínio público), sintetizado no navegador.
