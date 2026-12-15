# Manifesto dos ativos 3D (reconstrução v7)

Tudo o que aparece em 3D foi refeito no Blender 5.3 pelos scripts de `arte3d/` e fica em `public/assets/v7/`. Nenhum modelo, personagem ou textura da versão anterior é usado. Os arquivos são GLB com geometria comprimida (meshopt) e texturas WebP.

| Arquivo | O que é |
| --- | --- |
| `<pessoa>-v7.glb` | Uma das sete pessoas do RH: corpo, rosto com expressões, mãos, cabelo, roupas e esqueleto próprios |
| `<pessoa>-leve-v7.glb` | A mesma pessoa com menos polígonos, para celular e computador mais simples |
| `acessorios-v7.glb` | Chapéus, óculos, calçados, peças do camarim e objetos que as pessoas seguram |
| `escritorio-v7.glb` | O escritório, medido pelas fotos reais, com a decoração de Natal |
| `cenas-v7.glb` | Camarim, sala do sorteio, caixa do segredo (corpo, tampa e laço separados) e trenzinho |
| `sala-<nome>-v7.glb` | As outras sete salas, mapeadas pelo vídeo do escritório: recepção, corredor, treinamento, copa, reservada, Lab de Pessoas e administrativo. Cada uma traz um croissant dourado escondido e é carregada só quando a porta é aberta |
| `luz-<nome>-v7.jpg`, `reflexo-<nome>-v7.jpg` | Luz e reflexo de cada sala |
| `luz-*-v7.jpg`, `reflexo-v7.jpg` | Luz das salas calculada no Cycles e panorama usado nos reflexos |
| `tex/` | Sarja, algodão, fios de cabelo e íris |

## Origem e licenças

| Item | Origem | Licença |
| --- | --- | --- |
| Malha de partida do corpo, do rosto e das mãos (depois esculpida para cada pessoa) | Human Base Meshes v1.4.1, Blender Studio | CC0 |
| Plantas `potted_plant_04`, `pachira_aquatica_01`, `calathea_orbifolia_01` | Poly Haven | CC0 |
| Veio da madeira do piso | Wood098, ambientCG | CC0 |
| Quadro e dois quadrinhos | Recorte das fotos do próprio escritório | Uso interno |
| Placas, telão, calendário, roleta, quadros e murais das salas (`arte3d/texturas.py`) | Desenho próprio | — |
| Todo o resto: cabelos, roupas, rostos, móveis, equipamentos, árvore, enfeites, camarim, sala do sorteio e trenzinho | Modelagem própria | — |

## Como gerar de novo

Os scripts rodam com `blender -b --python arte3d/<script>.py -- <pasta temporária> <modo>`. Cada script explica o próprio uso na primeira linha. Ao trocar um arquivo em `public/assets/v7/`, mude `REV` em `public/js/v7/config.js`, porque o navegador guarda os modelos por 7 dias.
