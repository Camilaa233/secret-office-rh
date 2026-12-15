# The Secret Office — RH Christmas Experience 2026

Amigo secreto do RH do Grupo Dona Deôla: escritório 3D, personagem personalizável, curiosidades, sugestões de presentes, sorteio seguro, correio anônimo e área da organização.

## Como funciona
- `servidor.js`: servidor Node (sem framework). Entrega o site e a API. Todas as regras de segurança ficam aqui.
- `sorteio.js`: algoritmo do sorteio (aleatoriedade segura, sem auto-sorteio, com restrições opcionais).
- `banco/`: criação das tabelas `so_*` (aplicada sozinha quando o site sobe).
- `public/`: o site. `js/boneco.js` (personagem), `js/escritorio.js` (cenário), `js/materiais.js` (catálogo de materiais PBR), `js/cenarios.js` (camarim e sala do sorteio).
- `testes/`: testes do sorteio e da segurança. Rodar com `DATABASE_URL=... CODIGO_ADMIN=... npm test` (usa um banco de teste; apaga as tabelas `so_*`).

## Personagens e escritório

- Os sete personagens oficiais do RH (Márcia, Diego, Camila, Débora, João, Samyra e Wérica) são feitos em código em `public/js/boneco.js` e sempre aparecem no escritório. Quem tem login usa o visual que montou no camarim.
- Cada um tem mesa com plaquinha e uma rotina própria (prancheta, café, notebook, uniformes, sistemas, currículos, benefícios).
- Modos: festa, café, surpresa, fofoca, selfie (foto coletiva), descanso (depois de 90 s sem mexer) e visita.
- Interações entre colegas (coração, presente, recado, dança, foto, brincadeira) ficam salvas em `so_interacao` e chegam para a outra pessoa na próxima atualização (a cada 25 s).
- Visual com o design system Dona Deôla: fontes VTC Marsha e Wigrum, cores marrom, laranja, bege e creme, e o emblema no avental.

## Maquete e modelos 3D

- O escritório fica sobre uma maquete de neve com trenzinho em volta (clique na locomotiva para apitar), vila de inverno, meias com os nomes da equipe e guirlanda na porta.
- A revelação do amigo secreto usa a caixinha 3D enviada pela organização: o laço se desfaz e a tampa abre de verdade.
- Lista completa de modelos, texturas, tamanhos e licenças em `ATIVOS.md`.

## Variáveis
- `DATABASE_URL`: banco PostgreSQL (injetada pela plataforma).
- `CODIGO_ADMIN`: código usado uma única vez para criar a conta da organização.

## Ativos 3D e créditos
- `public/modelos/arvore.glb`: "Árvore de Natal", de Ju Designer (sketchfab.com/JuDesigner), licença CC BY 4.0. Versão reduzida e comprimida (109 MB → 1,6 MB) para a web.
- `public/texturas/neve_*.jpg`: textura de neve enviada pela organização, reduzida para 1024 px.
- Personagens, móveis, roupas e tecidos são gerados em código (geometria + texturas PBR procedurais).
- Tipografia: Fraunces e Nunito (SIL Open Font License). Música: arranjo próprio de "Jingle Bells" / "Bate o sino pequenino" (James Lord Pierpont, 1857, domínio público), com piano, caixinha de música, sinos, cordas e guizos sintetizados no navegador (`js/trilha.js`) e gravados uma vez num buffer em loop sem emenda. Nenhuma gravação de terceiros é usada.
- Neve: `js/neve.js` (camada global, nunca reinicia entre telas) e neve vista pelas janelas do escritório (`js/escritorio.js`).
