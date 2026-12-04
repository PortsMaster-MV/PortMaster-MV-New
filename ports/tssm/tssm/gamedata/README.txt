THE SPONGEBOB SQUAREPANTS MOVIE - GAMEDATA
===========================================

Coloque aqui a imagem do disco GameCube (USA) para extracao automatica na primeira inicializacao:
- The SpongeBob SquarePants Movie (USA) (Game ID: GGVE78, Rev 1 recomendado)
- Formatos aceitos: .iso, .rvz, .gcm, .wia, .gcz, .ciso

Como funciona:
1. Ao abrir o jogo no PortMaster, o launcher verifica se a pasta `disc/` ja esta extraida.
2. Se ainda nao estiver, o NXExtract extrai a imagem desta pasta `gamedata/` para `disc/` com progresso na tela.
3. Apos validar os arquivos extraidos, a imagem de origem em `gamedata/` e apagada automaticamente para liberar espaco e o jogo inicia em seguida.

Dica: mantenha a pasta `gamedata/` vazia depois da extracao (ou defina `TSSM_KEEP_SOURCE=1` no launcher se quiser preservar o arquivo original).

---

Place your GameCube (USA) disc image here for automatic first-launch extraction:
- The SpongeBob SquarePants Movie (USA) (Game ID: GGVE78, Rev 1 recommended)
- Supported formats: .iso, .rvz, .gcm, .wia, .gcz, .ciso

How it works:
1. On launch, the PortMaster script checks whether `disc/` already exists and is valid.
2. If not, NXExtract extracts the image from `gamedata/` into `disc/` with an on-screen progress UI.
3. After validation succeeds, the source image in `gamedata/` is removed automatically to save storage and the game boots immediately.
