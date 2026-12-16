# Escritório Dona Deôla em 3D

Passeio livre, em primeira pessoa, pelo escritório: oito salas ligadas como no escritório real, com decoração de Natal, sem pessoas e sem login. É a base para o próximo projeto.

## Como andar
- Computador: W A S D ou setas, Shift para ir mais rápido, arrastar para olhar, clicar no chão para ir até lá. Porta: clicar, andar contra ela ou apertar E.
- Celular: alavanca para andar, arrastar para olhar, tocar no chão ou na porta.
- O botão com o nome da sala abre a lista e leva direto a qualquer uma. `#copa`, `#lab` etc. no endereço abrem a sala.

## Trajeto
Rua → recepção (porta de vidro, onde o passeio começa) → RH (porta na parede laranja) → administrativo (aberto) → corredor (aberto) → copa (aberta), treinamento, sala de reunião e sala reservada.

## Como funciona
- `servidor.js`: entrega a página e os arquivos. Não usa o banco de dados (a opção continua ligada em `deploy.json` para o próximo projeto) e só depende do three.js.
- `public/js/passeio.js`: câmera, caminhada, portas e painel.
- `public/js/lugares.js`: nome, limites, ponto inicial e portas de cada sala.
- `public/js/passagens.js`: passagens abertas (RH, administrativo, corredor e copa). A sala vizinha aparece pelo vão e se atravessa andando.
- `public/js/chao.js`: descobre sozinho, a partir do modelo 3D, onde dá para pisar, e calcula caminhos.
- `public/js/v7/sala.js`: carrega os modelos com a luz já calculada. `v7/rh.js`: trem, relógio e luzes do RH.
- `public/js/palco.js`: renderizador e nitidez adaptativa. `audio.js` e `trilha.js`: música.
- `arte3d/`: scripts do Blender e de empacotamento que geram `public/assets/v7/`.
- `?depurar=1` no endereço expõe `window.__p` para testes.

Ao trocar um modelo ou imagem de `public/assets/v7/`, mude o `?r=` em `public/js/v7/config.js` (o navegador guarda esses arquivos por 7 dias).

## Versão anterior
O amigo secreto completo (pessoas, login, sorteio) está guardado na marca `amigo-secreto-v9` do Git.

## Créditos
Modelos, texturas e licenças: `ATIVOS.md`. Música: arranjo próprio de "Jingle Bells" (James Lord Pierpont, 1857, domínio público), sintetizado no navegador.
