# Manifesto dos ativos 3D (reconstrução v7)

Tudo o que aparece em 3D foi refeito no Blender 5.3 pelos scripts de `arte3d/` e fica em `public/assets/v7/`. Nenhum modelo, personagem ou textura da versão anterior é usado. Os arquivos são GLB com geometria comprimida (meshopt) e texturas WebP.

| Arquivo | O que é |
| --- | --- |
| `escritorio-v7.glb` | O escritório, medido pelas fotos reais, com a decoração de Natal |
| `portas-v7.glb`, `trem-v7.glb` | Portas extras (RH e administrativo) e trenzinho, gerados por `arte3d/empacotar/portas.mjs` |
| `sala-<nome>-v7.glb` | As outras sete salas, mapeadas pelo vídeo do escritório: recepção, corredor, treinamento, copa, reservada, sala de reunião e administrativo. Cada uma é carregada só quando a porta é aberta |
| `luz-<nome>-v7.jpg`, `reflexo-<nome>-v7.jpg` | Luz e reflexo de cada sala |
| `pecas-hoje-v7.glb`, `pecas-opcoes-v7.glb`, `pecas-mais-v7.glb`, `pecas-luzes-v7.glb`, `pecas-arte-v7.glb` | Móveis e objetos soltos da sala de reunião: os 30 que existem nela e 112 opções do catálogo (mesas, cadeiras e computadores em `mais`; lustres e lâmpadas em `luzes`; quadros, lousas e criativos em `arte`). Só baixa o pacote que a sala usa. Cada pacote tem `luz-pecas-*`, `sombras-*` (sombra de contato de cada peça) e `pecas-*.json` (medidas) |
| `mini/*.webp` | Miniaturas do catálogo |
| `luz-*-v7.jpg`, `reflexo-v7.jpg` | Luz das salas calculada no Cycles e panorama usado nos reflexos |

Os modelos das pessoas e do amigo secreto ficaram na marca `amigo-secreto-v9` do Git.

## Origem e licenças

| Item | Origem | Licença |
| --- | --- | --- |
| Plantas `potted_plant_01`, `potted_plant_04`, `pachira_aquatica_01`, `calathea_orbifolia_01` | Poly Haven | CC0 |
| Veio da madeira do piso | Wood098, ambientCG | CC0 |
| Quadro e dois quadrinhos | Recorte das fotos do próprio escritório | Uso interno |
| Placas, telão, calendário, roleta, quadros e murais das salas (`arte3d/texturas.py`) | Desenho próprio | — |
| Todo o resto: móveis, equipamentos, árvore, enfeites e trenzinho | Modelagem própria | — |

## Como gerar de novo

A sala de reunião: `python arte3d/texturas_reuniao.py <pasta>` e depois `blender -b --python arte3d/reuniao.py -- <pasta> <casca|hoje|opcoes|mais|luzes|arte> assar`. As telas e quadros das peças novas saem de `arte3d/texturas_mais.py`.

Os scripts rodam com `blender -b --python arte3d/<script>.py -- <pasta temporária> <modo>`. Cada script explica o próprio uso na primeira linha. Ao trocar um arquivo em `public/assets/v7/`, mude `REV` em `public/js/v7/config.js`, porque o navegador guarda os modelos por 7 dias.
