# The Secret Office — RH Christmas Experience 2026

Amigo secreto do RH do Grupo Dona Deôla: escritório 3D, personagem personalizável, curiosidades, sugestões de presentes, sorteio seguro, correio anônimo e área da organização.

## Como funciona
- `servidor.js`: servidor Node (sem framework). Entrega o site e a API. Todas as regras de segurança ficam aqui.
- `sorteio.js`: algoritmo do sorteio (aleatoriedade segura, sem auto-sorteio, com restrições opcionais).
- `banco/`: criação das tabelas `so_*` (aplicada sozinha quando o site sobe).
- `public/`: o site. `js/app.js` (telas e fluxo) e `js/v7/` (tudo o que é 3D): `sala.js` carrega os modelos, `boneco.js` monta e anima as pessoas, `materiais.js` pinta tecido, pele e cabelo, `escritorio.js` cuida do escritório vivo e `cenarios.js` do camarim e da sala do sorteio.
- `js/salas.js` e `js/v7/ambientes.js`: a gincana. Sete salas além do RH, cada uma com uma missão, mapa do escritório, passaporte de selos e caça aos croissants dourados. O progresso fica no navegador, separado por pessoa; presentes, curiosidades, segredo e cartas continuam no banco, sem mudança de tabelas.
- `arte3d/`: scripts do Blender que geram os modelos de `public/assets/v7/`.
- `testes/`: testes do sorteio e da segurança. Rodar com `DATABASE_URL=... CODIGO_ADMIN=... npm test` (usa um banco de teste; apaga as tabelas `so_*`).

## Personagens e escritório

- Os sete personagens oficiais do RH (Márcia, Diego, Camila, Débora, João, Samyra e Wérica) são modelos 3D próprios, feitos no Blender a partir da referência de cada um, e sempre aparecem no escritório. Quem tem login usa o visual que montou no camarim.
- Cada um tem o seu lugar no escritório e uma rotina própria (prancheta, café, notebook, uniformes, sistemas, currículos, benefícios).
- Modos: festa, café, surpresa, fofoca, selfie (foto coletiva), descanso (depois de 90 s sem mexer) e visita.
- Interações entre colegas (coração, presente, recado, dança, foto, brincadeira) ficam salvas em `so_interacao` e chegam para a outra pessoa na próxima atualização (a cada 25 s).
- Visual com o design system Dona Deôla: fontes VTC Marsha e Wigrum, cores marrom, laranja, bege e creme, e o emblema no avental.

## Escritório e cenas 3D

- O escritório segue as fotos reais: corredor central, mesas brancas dos dois lados, persianas, quadro, armários e mesa da entrada, com decoração de Natal.
- Os objetos clicáveis brilham ao passar o mouse. O trenzinho roda em volta da árvore (clique para apitar).
- Na revelação do amigo secreto, o laço afrouxa e a tampa da caixa abre em dobradiça.
- Lista de modelos, origem e licenças em `ATIVOS.md`.

## Variáveis
- `DATABASE_URL`: banco PostgreSQL (injetada pela plataforma).
- `CODIGO_ADMIN`: código usado uma única vez para criar a conta da organização.

## Ativos 3D e créditos
- Modelos, texturas e licenças: `ATIVOS.md`.
- Tipografia: Fraunces e Nunito (SIL Open Font License). Música: arranjo próprio de "Jingle Bells" / "Bate o sino pequenino" (James Lord Pierpont, 1857, domínio público), com piano, caixinha de música, sinos, cordas e guizos sintetizados no navegador (`js/trilha.js`) e gravados uma vez num buffer em loop sem emenda. Nenhuma gravação de terceiros é usada.
- Neve: `js/neve.js` (camada global, nunca reinicia entre telas).
