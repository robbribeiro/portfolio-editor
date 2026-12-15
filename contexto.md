# Contexto do Projeto — Portfólio ROB (Editor de Vídeos)

Este documento resume tudo o que foi construído, decidido e o estado exato do repositório para continuidade em outra conversa.

---

## 1. Visão Geral & Branches Git

- **Repositório:** `https://github.com/robbribeiro/portfolio-editor.git`
- **Branch `main` (produção atual):**
  - Último commit: `45c438e` (`Redesign portfolio UI, diagonal bands, and video hover/click playback`).
  - Contém o portfólio estático (`index.html` único, dark + azul-marinho + faixa clara de clientes em cortes diagonais paralelos, grid interativo no Hero/Contato, grade estática com fade-in/fade-out entre faixas, preview de vídeo no hover + YouTube IFrame API continuando no mesmo timestamp ao clicar, e auto-hide dos controles ao pausar).
- **Branch `club-penguin` (branch ativa atual — onde estamos trabalhando agora):**
  - Criada a partir da `main` para construir o novo portfólio interativo estilo **Club Penguin** sem afetar o site atual em produção.
  - **Nota importante:** Há uma pasta `yukon-main/` recém-colocada na raiz do projeto (não rastreada no git) que ainda não foi inspecionada.

---

## 2. Mídia & Dados do Portfólio (Preservar intactos)

Os vídeos pesados ficam no **Cloudflare R2** (`https://pub-eb37250f44fb4416a2e6ba4cbace09ae.r2.dev`) e `assets/videos/` está no `.gitignore` e `.vercelignore`.

Todos os dados reais do portfólio estão centralizados em `src/data/portfolio.js`:
- **`R2_URL`**, **`CONTACT`** (Discord `rob.rb`, WhatsApp, X `https://x.com/robrb_`, Gmail `robson040303@gmail.com`).
- **`HERO_PHRASES`** (frases com personalidade de editor de vídeos, PT e EN).
- **`CREATORS`** (atualmente `anaxts9` com 9 vídeos/shorts: 4 `.mp4` locais/R2 + 5 YouTube Shorts, thumbnails e depoimento bilíngue).
- **`I18N`** (tradução completa `pt` / `en`).

---

## 3. O que já foi construído na branch `club-penguin`

Stack atual: **React 19 + Vite 6 + Tailwind CSS 4 + Lucide React**.
- `vite.config.js`: plugin `portfolioAssetsPlugin()` serve `./assets` em `/assets` no dev e copia tudo (exceto `assets/videos`) para `dist/assets` no build.
- `src/engine/geometry.js`: colisão por polígono (`pointInPolygon`, `isWalkable`, `closestWalkablePoint`) e cálculo de 8 direções (`S, SW, W, NW, N, NE, E, SE`).
- `src/engine/drawPenguin.js`: renderizador Canvas em 12 FPS (caminhada, dança `[D]`, aceno `[W]`, sentar `[S]` em 8 direções, arremesso de bola de neve `[T]`, 10 cores clássicas, itens de paper-doll e anel azul sob os pés).
- `src/rooms/roomsConfig.js`: configuração modular de salas em coordenadas virtuais `1600x900` (`plaza`, `dance-club`, `cafe`, `loja`) com `walkPolygon`, `obstacles`, `triggers`, `interactables`, `props` e `npcs`.
- `src/components/GameStage.jsx`: engine principal em Canvas (`1600x900`), olhar seguindo o mouse em 8 direções, Y-sorting de profundidade, chat direto ao digitar no teclado, emotes `[E]`, bolas de neve parabólicas com sombra, dock azul inferior estilo Club Penguin, e **Editor de Sala ao vivo na tecla `F2`** para desenhar/copiar polígonos.
- `src/components/DraggablePlayerCard.jsx`: Player Card arrastável do ROB para trocar cor e itens ao vivo.
- `src/components/RoomOverlays.jsx`: janelas internas estilo catálogo para **Projetos** (`Dance Club` — com preview silencioso no hover para `.mp4` e YouTube, continuando no timestamp ao clicar), **Clientes** (`Café`), **Contato** (`Loja`) e **Mapa**.
- `src/utils/sfx.js`: efeitos sonoros sintetizados via Web Audio API (mutado por padrão).
- `public/scenes/*.jpg`: artes placeholder geradas por IA (`plaza.jpg`, `dance-club.jpg`, `cafe.jpg`, `loja.jpg`).

---

## 4. Decisão Atual & Próximo Passo (Onde paramos)

1. O usuário testou a versão atual e **não quer artes geradas por IA** nem estética simplificada — quer **reprodução 1:1 fiel ao Club Penguin clássico** usando os **sprites/artes originais** (estilo `wizguin/yukon` + `solero/houdini`), mas sem precisar de login/servidor Python, adaptado para o portfólio dele.
2. O usuário perguntou qual dos dois caminhos permite **reprodução fiel podendo alterar para o portfólio**:
   - **Caminho 1 (Recomendado):** Engine **Phaser 3** leve (1520×960) lendo diretamente os atlases `.png`/`.json` originais do `yukon-main/` (ou da pasta de mídia) para `town`, `coffee`, `dance`, `shop`, `penguin` e `interface` — mantendo o site estático/rápido para Vercel e fácil de personalizar para o portfólio.
   - **Caminho 2:** Adaptar o cliente completo do `yukon-main/` removendo login/Socket.IO.
3. **Ação imediata para a próxima conversa:**
   - Inspecionar o conteúdo de `yukon-main/` que o usuário acabou de adicionar na raiz do projeto (verificar se os atlases/spritesheets em `assets/media/` estão lá).
   - Responder à pergunta comparando os dois caminhos com base no que está dentro de `yukon-main/` e iniciar a migração para carregar as artes e spritesheets originais 1:1 no lugar das imagens `.jpg` de `public/scenes/`.

## 5. Retomada em 15/12/2026 — estado atual

A inspeção do Yukon está concluída. A cópia local contém código e referências a packs, mas não contém assets/media. O README exige os assets separadamente. A opção recomendada é manter o portfólio independente do servidor. O primeiro passo usa o Canvas existente. Phaser ainda não foi instalado.

- src/engine/roomArt.js e GameStage.jsx carregam sob demanda um atlas TexturePacker simples por sala. O Vite detecta os JSON ao iniciar ou gerar o build. Reiniciar após adicionar arquivos.
- Em assets/media/rooms/<nome>/ colocar <nome>.json e <nome>.png (ou imagem indicada em meta.image). Mapeamento de plaza, cafe, dance-club e loja para town, coffee, dance e shop, respectivamente.
- O atlas precisa de frames (objeto ou lista), com bg ou bg.png e sem rotação. Campo opcional portfolioLayers na raiz do JSON, por exemplo [{"frame":"mesa","x":100,"y":300,"depthY":450}]. Sem depthY, a camada integra o fundo. Coordenadas em 1520 × 960 com recorte vertical para preencher o Canvas atual. Os JPG continuam disponíveis se faltar o atlas ou ocorrer erro.
- Build passou e testes simulados cobriram as quatro salas, cache, recorte de sprites, ausência do quadro e erro HTTP. Falta validação visual com mídia real.
- Próximo passo quando o usuário fornecer as artes: verificar o formato dos packs e adaptar o carregador se necessário. Ainda faltam leitura direta de *-pack.json, montagem das camadas específicas, ajustes de portas e colisões, animações do avatar e interface. Nenhuma publicação realizada.

## 6. Fase de salas concluída em 15/12/2026

- O usuário adicionou assets-master-media/media e assets-master-fonts/fonts. Para regenerar as salas a partir dos pacotes e do Yukon local, execute node scripts/import-rooms.mjs. Os diretórios brutos ficam fora do Git e da Vercel. A aplicação usa public/media/rooms, public/fonts e src/rooms/layouts.json.
- O palco Canvas usa 1520 × 960. As quatro salas usam multiatlas, camadas com profundidade, animações ambientais e polígonos do Yukon. Os JPG antigos continuam no disco, fora da renderização. A interface usa três fontes Burbank. O catálogo decorativo da loja cedeu lugar ao botão Contato.
- Testado no Chrome desktop com as seis passagens e os três atalhos internos (quadro do Café, mesa de DJ, balcão da Loja). Os vídeos externos não foram testados nesta etapa.
- Próxima fase: adaptar penguin.json, penguin_base.json e actions do pacote local ao avatar e aos NPCs, preservando cores, itens e comandos. Ainda são usados drawPenguin.js e o dock React. Revisar colisões durante todo o percurso, animações de portas e interface em telas pequenas. Não houve publicação.

## 7. Personagens — 15/12/2026

- ROB, NPCs e prévia do cartão usam os sprites fornecidos. Para regenerar os arquivos em public/media/penguin e src/engine/sequences.json, rode node scripts/import-penguins.mjs. O script lê penguin, penguin_base, crumbs/en/penguin.json e clothing/sprites (481, 438, 101, 5209). Não é preciso carregar a pasta inteira de ações especiais.
- O Canvas sobrepõe sombra, anel, corpo colorido, detalhes e acessórios. Mantidas dez opções de cores com os valores do pacote. Animações a 24 FPS nas oito direções de olhar, caminhada e assento, aceno encadeado, dança de 193 quadros e quatro direções de arremesso com saída após 20 quadros. A claquete é ocultada durante dança e arremesso porque o item não tem as sequências completas.
- Validação do importador (418 passos), build e teste no Chrome desktop com cartão, troca de cor e itens, movimento e teclas S, D, W e T. A touca disponível escolhida é a azul. Não publicado.
- Próxima fase sugerida: adaptar dock e emotes a partir de media/interface, preservando acessos do portfólio, e verificar telas pequenas. Pendentes também colisão em todo o percurso e animações das portas.

## 8. Interface do jogo — 15/12/2026

- scripts/import-interface.ps1 extrai os 69 sprites selecionados do atlas local media/interface/game/main para public/media/ui. Para regenerar no Windows execute o script PowerShell na raiz. Os PNGs prontos são suficientes para o build.
- GameDock.jsx e GameDock.css usam a barra, os botões e os menus originais. São 21 emotes na ordem do Yukon, com nomes PT/EN, balão sobre o avatar e mira de bola de neve. O menu permite dançar, acenar ou sentar em quatro direções fixas. A tecla S continua acompanhando o mouse em oito direções.
- Jornal abre Clientes, envelope abre Contato e mapa abre a navegação do portfólio. O iglu retorna ao Centro nas salas internas e abre o mapa no Centro. As opções de idioma e som permanecem na barra. Em telas estreitas o balão de conversa abre o campo de chat acima da barra. O cartão do ROB permite rolagem em telas baixas.
- Verificado no Chrome desktop e em janelas de 390 e 360 px. Testados emote, chat, menus, orientações, idioma, mapa, cartão, jornal e envelope. Build aprovado. Sem publicação. Chat local, sem servidor.
- Próxima etapa sugerida: interações das portas e revisão dos trajetos e colisões. Cartão, mapa interno e catálogos do portfólio ainda têm visual personalizado em React.

## 9. Portas, trajetos, cartão e mapa — 15/12/2026

- As seis passagens usam os sprites de hover do pacote, incluindo animação da saída do Dance Club e ciclos de 57 quadros com pausas nas luzes da entrada. Regenerar com node scripts/import-rooms.mjs.
- geometry.js calcula caminhos com A* entre pontos visíveis em torno dos obstáculos. GameStage segue cada trecho antes de abrir destinos. Corrigido o ponto da Loja e o encaixe em Y no fim do movimento.
- scripts/import-interface.ps1 gera a composição da ilha, moldura, foto e camadas de alta resolução do cartão a partir dos pacotes locais. DraggablePlayerCard mantém o inventário ao lado e usa posicionamento fixo em telas pequenas. A ilha mostra a arte completa, com três prédios clicáveis no Centro e quatro atalhos. As outras regiões são decorativas.
- Verificado no Chrome desktop e a 360 px, incluindo cartão e mapa. Testados os três efeitos de entrada no Centro e as seis transições. node scripts/test-routes.mjs cobre 24 trajetos para destinos e quatro desvios. npm run build passou. Nenhuma publicação.
- Próximo foco sugerido: personalizar os catálogos internos de Projetos, Clientes e Contato, verificar os vídeos externos e revisar a experiência em celular real. Preservar dados, idioma, R2 e links de contato.

## 10. Catálogo, jornal, contato e reprodução — 15/12/2026

- RoomOverlays.jsx e PortfolioWindows.css usam janelas nativas (dialog) dimensionadas pela tela para Projetos, Jornal do Café e Correio do ROB. O mapa continua dentro do palco. As páginas do catálogo exibem 3 vídeos a partir de 800 px, 2 a partir de 550 px e 1 abaixo disso. Os filtros de formato ficam ocultos enquanto só houver vídeos verticais.
- O jornal preserva o depoimento e leva ao catálogo. O correio mantém Discord com cópia e retorno visual local, WhatsApp, e-mail e X. O script scripts/import-interface.ps1 exporta o carteiro e cantos de página dos pacotes de mídia.
- Quatro vídeos usam o mesmo elemento MP4 para prévia e reprodução com áudio. Cinco Shorts mantêm prévia pela API do YouTube e reprodução incorporada a partir do segundo inteiro capturado. Miniaturas c01-v05.jpg a c01-v09.jpg salvas em assets/thumbnails/anaxts9 e referenciadas em src/data/portfolio.js. Os arquivos de vídeo permanecem externos.
- Validação no Chrome desktop: início dos nove vídeos, troca da prévia para reprodução nos quatro MP4 e amostra de um Short com start=2. Conferidos telas em 360 px e 1000 px, idioma inglês, navegação jornal → projetos e destinos dos links sem enviar mensagens. Build aprovado. Sem publicação.
- Próxima etapa sugerida: testar fluxo completo em celular real e revisar tempo de carregamento e navegação por teclado antes de publicar.

## 11. Acabamento, desempenho e navegação — 15/12/2026

- O HTML antecipa a imagem e o JSON do Centro e usa as fontes locais. Acessórios opcionais da cena carregam ao equipar. Canvas ajustado pelo ResizeObserver à área exibida e densidade do dispositivo, limitado a 1520 × 960. Redução da frequência de desenho atrás das janelas e respeito à preferência de redução de movimento nos cenários.
- Atalhos diretos Projetos, Clientes e Contato, cabeçalho móvel sincronizado com o visual do ROB e layout para paisagem. Mapa em dialog nativo. Tab, Espaço, Enter, Esc e retorno do foco testados. Setas esquerda e direita paginam o catálogo sem interceptar controles de vídeo.
- Build aprovado. Emulação Chrome com toque em 320 × 568, 390 × 844, 667 × 375 e 844 × 390, incluindo reprodução de um MP4. Desktop 1280 × 720. Testes dos 28 trajetos passaram. Windows não permitiu consultar dispositivos por CIM. Não houve teste em celular físico.
- Medição local de produção em 390 × 844 DPR 3: Canvas de 3040 × 1920 para 1086 × 677. Início da solicitação de town-0.png em 12 ms contra 3404 ms na amostra inicial. Os valores não medem o carregamento total ou a hospedagem pública.
- Nenhuma publicação. Próximo passo sugerido: validação em aparelhos reais (Safari iOS e Chrome Android), revisão pré-publicação dos arquivos de distribuição e teste dos links em ambiente de prévia.

## 12. Apresentação guiada e exploração livre - 15/12/2026

- A apresentação guiada é a entrada padrão e a base para as próximas ideias do Robson. A reversão foi cancelada antes de alterar o código.
- GuidedPortfolio.jsx e GuidedPortfolio.css organizam a apresentação, os nove vídeos, o depoimento e o contato em português e inglês. Os vídeos e o contato compartilham componentes com as salas.
- App.jsx carrega GameStage ao escolher “Explorar a ilha”. “Voltar ao portfólio” recupera a rolagem da página e do carrossel. Idioma, sala e visual do pinguim são mantidos durante a troca.
- Build e 28 trajetos aprovados. Troca de modo verificada em Chrome desktop e com toque emulado. Sem publicação.

## 13. Direção visual do modo guiado — 15/12/2026

### Pedido confirmado por Robson

- Manter a apresentação guiada como entrada padrão. Preservar a exploração livre e suas interações.
- Destacar no hero o nome do editor e “Editor de vídeos”, seguindo as letras, cores e estilo da logo enviada em image(1).webp.
- Levar a paisagem de neve, árvores e placas ao fundo do site. O conjunto deve ser minimalista e fácil de entender por quem nunca jogou. Assistir aos trabalhos e entrar em contato não pode exigir conhecer a ilha.
- Alinhar a direção com Robson e registrar as respostas antes de programar. Esta etapa é de planejamento.

### Referência e estado atual

Na imagem, CLUB aparece em branco com sombra cinza e PENGUIN em amarelo-alaranjado. As letras são largas, com contorno escuro, volume e uma silhueta azul com filete claro. Três pinguins se apoiam sobre a primeira linha. A referência orienta o desenho das letras. Robson escolheu manter a marca pessoal sem personagens.

Hoje o hero usa “Edição de vídeo para creators.”, descrição sobre cortes de lives, dois links, pinguim com fones, claquete e elementos de edição. No celular, os projetos já começam na primeira tela de 390 × 844. Avaliar se cada elemento ainda ajuda depois de incluir a marca.

### Plano proposto para aprovação

1. Definir a assinatura, o público, a ação principal e o papel do personagem. Registrar decisões e questões abertas separadamente.
2. Preparar um estudo visual estático para computador e celular. Comparar a Burbank Big disponível com a referência e ajustar o desenho das letras se necessário. Conferir a linha longa “EDITOR DE VÍDEOS”, acentos e a versão em inglês. Aprovar a composição antes da implementação.
3. Selecionar elementos dos arquivos locais de mídia. Organizar céu, montanhas distantes, pinheiros laterais, chão nevado e placas. Reservar áreas limpas para o texto e para as miniaturas. Identificar claramente o que é clicável.
4. Após aprovação, aplicar a composição primeiro no hero e depois nas transições para projetos, depoimento e contato. Reutilizar os componentes existentes e manter o carregamento do jogo sob demanda.
5. Validar em 320 e 390 px, celular em paisagem e computador. Conferir leitura, contraste, teclado, toque, movimento reduzido, português e inglês, carregamento, reprodução, contato e retorno da ilha. Verificar se alguém que não conhece o jogo consegue identificar o editor, abrir um vídeo e achar o orçamento sem instruções.

### Respostas de alinhamento

As respostas consolidadas ao final desta seção orientam a próxima etapa.

#### Questões enviadas para alinhamento

- 1 a 4. Nome exato, acabamento das letras, presença de personagens e composição da primeira tela.
- 5 a 8. Continuidade da paisagem, iluminação, função das placas e intensidade das animações.
- 9 a 12. Público prioritário, ação principal, texto de apoio e apresentação dos vídeos.

#### Recursos locais para o estudo visual

Nos arquivos de assets-master-media/media/rooms, o atlas forest contém tree e sign. Village, town e dock incluem left_sign e right_sign. Avaliar os recortes antes de escolher a arte. Usar só os elementos necessários no modo guiado para evitar carregar salas completas. A fonte disponível para avaliar é public/fonts/Burbank-Big-Regular-Bold.woff2.

#### Decisões de Robson para a primeira versão do modo guiado

Respostas recebidas em 15/12/2026. Estas decisões prevalecem sobre as sugestões anteriores da seção 13. A etapa atual é apenas de documentação. Aguardar nova orientação antes de iniciar o desenvolvimento.

1. **Nome (A)** — ROB na primeira linha e EDITOR DE VÍDEOS na segunda.
2. **Letras (A)** — Máxima fidelidade visual à referência. Nome branco, profissão em amarelo-alaranjado, letras volumosas, contornos pretos e bordas azuis com acabamento claro.
3. **Personagens (D)** — Apenas a marca sobre a paisagem, sem pinguins ou outros personagens no hero.
4. **Composição (C)** — Hero de tela inteira com a marca centralizada. Os projetos aparecem somente após a rolagem.
5. **Paisagem (A)** — Começar simples. Concentrar os detalhes no hero e continuar a neve pelas demais seções com elementos discretos nas laterais. Robson poderá rever essa escolha após a primeira versão.
6. **Iluminação (A)** — Dia ensolarado, céu azul, neve branca e sombras azuladas.
7. **Placas (A)** — Usar uma placa de madeira para acessar o modo livre. Se possível, aplicar o mesmo estilo aos demais botões do site. Manter o hero livre de botões e prever o acesso à ilha fora dele.
8. **Movimento (C)** — Neve caindo e profundidade na rolagem com parallax suave. Reservar a animação de personagens para onde eles aparecerem fora do hero, respeitando a resposta 03.
9. **Público (B/A)** — Priorizar criadores de conteúdo de vídeos curtos e longos. Atender também streamers que precisam de cortes de lives.
10. **Navegação (D)** — O visitante chega aos trabalhos ao rolar a página. Sem botões de ação no hero.
11. **Texto adicional (resposta livre)** — “NÃO ESCREVA NADA”. Exibir somente ROB e EDITOR DE VÍDEOS. Sem slogan, descrição, apresentação pessoal ou instruções de rolagem no hero.
12. **Trabalhos (C)** — Destacar um vídeo principal e exibir uma seleção de outros trabalhos abaixo. A escolha do vídeo de destaque continua em aberto.

## 14. Estudo estático da primeira tela — 15/12/2026

- Estudo isolado em estudos/hero/estudo.html. Abra no Chrome ou acrescente ?lang=en para inglês. Prévias em PNG para 1440×900, 390×844, 320×568 e 844×390 em português, e 1440×900 e 390×844 em inglês.
- Burbank Big Regular Bold local com espaçamento e proporções ajustados, volume e contornos em Canvas. Direção baseada na descrição da seção 13, sem comparação direta com o arquivo de referência. Pinheiros de games/sled/sled-2.png (hazards/0, 1 e 2). Céu, nuvens, montanhas, neve e terreno desenhados para o estudo.
- Sem mudanças no aplicativo ou publicação. Aguardar aprovação da composição antes de integrar ao modo guiado. Neve animada, parallax, placa de exploração fora da primeira tela e trabalhos ficam para a implementação. Vídeo de destaque ainda em aberto.

## 15. Marca aprovada e revisão de paisagem — 15/12/2026

- Robson aprovou a marca. Preservar desenho, cores, dimensões e posição. Conferidos o código de logo() e a transformação da marca em relação à etapa 14.
- Referências de paisagem enviadas por Robson em image.webp e image(1).webp. Prioridade para o horizonte distante do Ancoradouro, com montanhas arredondadas, pequenos grupos de pinheiros e céu azul profundo.
- Estudo atualizado em estudos/hero/estudo.html e prévias PT/EN. Usa os atlas locais rooms/dock/dock.png e rooms/forts/forts-0.png de assets-master-media. Para integrar depois, exportar apenas os recortes necessários. A pasta bruta não acompanha o build.
- Paisagem em avaliação. Aplicativo e produção intactos.

## 16. Primeira tela aprovada e integrada — 15/12/2026

- Robson aprovou a paisagem e pediu as placas azuis laterais. SnowHero.jsx usa a marca do estudo com o mesmo desenho, tamanho e posição. Placas decorativas left_sign e right_sign do Ancoradouro. Rodar scripts/import-hero.ps1 para regenerar public/media/hero. O estudo anterior permanece como referência. Prévias do site em estudos/hero/inicio-*.png e trabalhos-*.png.
- Neve animada e parallax CSS em navegadores compatíveis, respeitando redução de movimento. Navegação e placa de madeira para explorar a ilha após a primeira tela.
- GuidedPortfolio usa FEATURED_ID em src/data/portfolio.js. Escolha provisória c01-v01 (Sai amiga sai), com os outros oito vídeos abaixo. O catálogo no modo livre mantém os nove.
- Build e 28 trajetos aprovados. Chrome local 1440×900, 390×844, 320×568 e 844×390. Verificados carrossel, links internos e redução de movimento em 320. Reprodução do destaque, troca de idioma e retorno da ilha em 1440 e 390. Sem aparelho físico e sem publicação.
- Próxima etapa sugerida: revisar o destaque com Robson e validar em celulares reais antes de publicar.

## 17. Avaliação do Forte Nevado — 15/12/2026

- A pedido de Robson, a marca manteve o desenho e diminuiu. ROB ocupa aproximadamente 26% da largura no desktop. No celular a proporção é maior para legibilidade.
- Header fixo transparente desde o início, botões azuis e mapa original para entrar na ilha. Só Projetos recebeu o novo cenário. Estádio, torre com hora local, bandeiras e fortes do pacote local, com o forte vermelho deslocado para liberar espaço. Regenerar via scripts/import-forts.ps1. A transição usa neve com contorno em public/media/hero/drift.svg.
- Build e 28 trajetos aprovados. Chrome em 1440, 844, 390 e 320 px, navegação para Projetos e troca de idioma. Prévias topo, neve e forte em estudos/hero. Aguardar avaliação antes de aplicar outros cenários. Sem publicação.
