# Personagens (arquivos que faltam)

Coloque aqui um arquivo por pessoa, com exatamente estes nomes:

marcia.glb · diego.glb · camila.glb · debora.glb · joao.glb · samyra.glb · werica.glb

Requisitos de cada arquivo:
- Formato GLB (glTF 2.0 binário), com as texturas embutidas (cor, normal e rugosidade), até 2048 px.
- Personagem em pé, em pose T ou A, olhando para a frente (+Z), pés no chão (Y = 0), altura real entre 1,55 m e 1,85 m (1 unidade = 1 metro).
- Até cerca de 60 mil triângulos e 8 MB por arquivo.
- Esqueleto humanoide (rig) no padrão Mixamo, para o personagem poder se mexer.
- Animações (dentro do GLB ou em assets/animations/, no mesmo esqueleto), com estes nomes:
  parado, andar, sentar, sentado_digitando, acenar, conversar, rir, dancar, comemorar, tomar_cafe.
- Opcional: expressões do rosto (blend shapes: sorriso, piscar, surpresa) e roupas como malhas separadas, para o camarim.

Enquanto esses arquivos não existirem, o site continua usando os bonecos feitos em código (public/js/boneco.js).
