# Manifesto dos ativos 3D e texturas

Todos os modelos ficam em `public/assets/models/` (GLB com geometria comprimida por meshopt e texturas WebP) e as texturas em `public/assets/textures/`.
O carregamento passa por `public/js/ativos.js`, que baixa cada arquivo uma vez e reaproveita geometria e materiais.

| Arquivo | Origem | Tamanho | Uso no site | Esqueleto / animações | Licença |
| --- | --- | --- | --- | --- | --- |
| `assets/models/christmas/presente.glb` | "christmas_present.glb" enviado pela organização (Sketchfab) | 132 KB (era 3,8 MB) | Caixa da revelação do amigo secreto (o laço se desfaz e a tampa abre de verdade) e caixas ao pé da árvore | Não tem; a tampa é separada no código | Conferir a licença na página do Sketchfab (normalmente CC BY: exige crédito ao autor) |
| `assets/models/christmas/arvore_poly.glb` | "christmas_tree_polycraft.glb" enviado pela organização (Sketchfab) | 124 KB (era 2,7 MB) | Árvore do fundo da sala do segredo | Não tem | Conferir a licença na página do Sketchfab |
| `assets/models/christmas/arvore.glb` | "arvore_de_natal.glb" enviado pela organização | 1,6 MB (era 109 MB) | Árvore principal do escritório | Não tem | Conferir a licença na página do Sketchfab |
| `assets/models/christmas/natal_kenney.glb` | Holiday Kit 2.0, Kenney (www.kenney.nl) | 357 KB | 55 peças: meias com os nomes da equipe, guirlanda da porta, quebra-nozes, biscoitos, flocos, trenzinho, vila de inverno, bonecos de neve, rena e trenó | Não tem | CC0 (uso livre, crédito opcional) |
| `assets/models/office/cadeira.glb` | "cadeira.glb" enviada pela organização (Sketchfab) | 28 KB (era 2,6 MB) | Cadeiras de todas as mesas; veio sem material, então tela preta, plástico e metal foram aplicados no Blender | Não tem | Conferir a licença na página do Sketchfab |
| `assets/models/office/computador.glb` | "computador - edrey calderon" enviado pela organização (Sketchfab) | 170 KB (era 7,1 MB) | Torre, monitor e mouse das mesas; a imagem da tela original foi trocada no Blender pela tela do sistema | Não tem | Conferir a licença na página do Sketchfab |
| `assets/models/office/notebook.glb` | "computador_para_estudo.glb" enviado pela organização (Sketchfab) | 505 KB (era 7,8 MB) | Notebook da mesa da Camila | Não tem | Conferir a licença na página do Sketchfab |
| `assets/textures/carvalho_cor.jpg`, `carvalho_normal.jpg`, `carvalho_rug.jpg` | oak_wood_planks (Poly Haven), convertidas no Blender | 2048 px | Piso do escritório | — | CC0 |
| `assets/textures/neve_cor.jpg`, `neve_rug.jpg` | snow_01 (Poly Haven) | 1024 px | Neve das janelas e do correio | — | CC0 |
| `assets/textures/neve02_cor.jpg`, `neve02_rug.jpg`, `neve02_normal.jpg` | snow_02 (Poly Haven); o mapa normal foi gerado a partir do mapa de altura | 1024 px | Chão de neve da maquete | — | CC0 |

## O que ainda falta para os personagens profissionais

Os sete personagens continuam feitos em código (`public/js/boneco.js`). Para trocar por modelos profissionais, cada pessoa precisa de:

- um arquivo GLB ou FBX com esqueleto (rig) compatível com Mixamo;
- animações: parado, andar, sentar, digitar, acenar, dançar, comemorar;
- de preferência as roupas como peças separadas (para o camarim) e expressões do rosto (blend shapes);
- até uns 5 MB por personagem, com texturas de até 2048 px.

Sem esses arquivos o site não finge ter modelos profissionais: os personagens em código continuam funcionando.
