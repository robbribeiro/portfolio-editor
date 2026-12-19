# Contexto do Projeto — Portfólio ROB (Editor de Vídeos)

Este documento resume tudo o que foi construído, decidido e o estado exato do repositório para continuidade em outra conversa.

---

## Regra obrigatória de conteúdo

Use elementos originais do jogo. Conteúdo gerado por IA, inclusive arte desenhada em código, só é permitido se for impossível recriar o resultado com elementos do jogo **e** o usuário aprovar previamente esse uso específico. Consulte `AGENTS.md`.

O fundo de Destaques é o item original Rookie's Giveaway (9250), copiado de `assets-master-media/media/clothing/photos/9250.png` pelo script de importação da interface.

## Ponto de retomada - 19/12/2026

**Última entrega.** O [criador de pinguins para clientes](https://criador-de-pinguins-rob.vercel.app/) está publicado em um projeto separado. O próximo passo, quando chegarem os links dos clientes, é recuperar os visuais e preparar a integração no portfólio. O envio de um link não altera o site automaticamente.

**Para retomar**, consulte a seção 79 para o criador, a publicação e a recuperação dos visuais. A seção 78 registra os ajustes dos catálogos, favicon e jornal. As seções 76 e 77 descrevem o inventário do visitante e as otimizações do portfólio.

**Estado local antes desta atualização.** O portfólio em `D:\edição\portfolio` estava em `club-penguin` no commit `dad1b63`. O criador publicado em `D:\workspace\pinguim-do-rob` estava em `main` no commit `ae2fb43`. Ambos estavam limpos e sincronizados com as respectivas referências locais de `origin`. As cópias otimizadas dos 4 MP4 ficam em `assets/videos/anaxts9-otimizados/` (fora do Git), preservando os originais em `assets/videos/anaxts9/`.

### Como está o site

- **Entrada e idiomas.** A raiz abre diretamente no modo Simples (`GuidedPortfolio.jsx`), com pré-carregamento das fontes em `index.html` (`font-display: block`) e cache em memória dos sprites do hero para evitar flashes. O idioma inicial segue o navegador (PT ou EN). O retorno do modo Interativo recupera a posição e o estado da sessão.
- **Início.** Em `#inicio`, o cenário com neve, árvores, placas e a marca ROB / Editor de Vídeos conduz ao Forte Nevado. A neve clara de 16 segundos do commit `d880267` foi mantida, com paralaxe e respeito à preferência de redução de movimento. Os recortes em `public/media/hero/` usam WebP. Ver seções 62 e 77.
- **Destaques.** Em `#projetos`, o cartão tem quatro trabalhos, busca e duas abas sempre disponíveis. O X do cartão é decorativo. O player tem fechamento próprio. O visual inicial do cartão (e da restauração) agora coincide com o pinguim **Rob** do modo Interativo: cor preta `#4`, sapatos `#6044`, camisa `#4958`, cabelo `#1066`, puffle preto `#752` e fundo `#9236`. Ver seções 56 a 58 e 77.
- **Catálogos.** Em `#mais-projetos`, as capas de Vídeos e Shorts ficam lado a lado no Centro, sem botão adicional. Cada capa reage separadamente. Os nove trabalhos verticais ficam em Shorts. Vídeos mostra “Em breve” até entrar um trabalho horizontal. A navegação aceita cliques, setas e gestos. O X e Esc retornam às capas. As dobras usam os quadros originais em `PageCorner`. Ver seções 54, 55 e 59.
- **Clientes.** Em `#clientes`, o álbum de postais da Prainha começa aberto sobre a mesa. A avaliação de `anaxts9` inclui perfil e imagem, sem o selo/texto “via Discord”. A mesa mantém tamanho, posição, sombra e inclinação ao abrir e fechar. A caneta usa oito quadros do jogo. Ver seções 59 a 61 e 77.
- **Contato.** Em `#contato`, o Iceberg recebe o cartão de contato com a frase “Seus vídeos e ideias merecem o melhor tratamento.” (PT/EN). No modo Interativo, o cabeçalho “Correio do Rob” fica oculto. Atualizar canais, trabalhos, proporções, miniaturas e depoimentos em `src/data/portfolio.js`.
- **Modo Interativo.** O Canvas carrega as quatro salas em WebP (pré-carregando as demais em segundo plano após a primeira) e usa o carregador clássico (`IslandLoader`) dentro do quadro do jogo com as animações WebP `loading-1.webp` e `loading-2.webp`. O pinguim **Rob** usa o novo visual nas quatro salas e no cartão, com animação de dança do puffle preto corrigida pelo encadeamento oficial de `penguin.json`. O inventário do visitante soma **518 opções** (481 peças animadas, 12 puffles, 16 cores e 21 fundos). O jornal fecha por completo ao clicar no X na Reportagem. Ver seções 75 a 77.

### Para continuar localmente

- Na raiz, usar `npm ci` em uma instalação nova e `npm run dev -- --host 127.0.0.1 --port 5173` para desenvolver. Para reproduzir a verificação local da versão de produção, executar `npm run build`, `node scripts/test-routes.mjs` e `npm run preview -- --port 4197`.
- Preservar as alterações locais ainda sem commit. As pastas brutas de mídia e fontes servem à extração. A aplicação usa os arquivos selecionados em `public/`, os dados em `src/` e as imagens de `assets/`. Os scripts de importação não fazem parte da compilação na Vercel.

## 1. Visão geral e branches Git

- **Repositório:** `https://github.com/robbribeiro/portfolio-editor.git`
- **Branch `main` (versão anterior, sem confirmação da configuração de produção na Vercel)**
  - Último commit: `45c438e` (`Redesign portfolio UI, diagonal bands, and video hover/click playback`).
  - Contém o portfólio estático (`index.html` único, dark + azul-marinho + faixa clara de clientes em cortes diagonais paralelos, grid interativo no Hero/Contato, grade estática com fade-in/fade-out entre faixas, preview de vídeo no hover + YouTube IFrame API continuando no mesmo timestamp ao clicar, e auto-hide dos controles ao pausar).
- **Branch `club-penguin` (branch ativa atual — onde estamos trabalhando agora):**
  - Criada a partir da `main` para construir o novo portfólio interativo estilo **Club Penguin** sem afetar o site atual em produção.
  - A pasta `yukon-main/` está versionada e já foi inspecionada. Serve de referência para posições, quadros e interações. O portfólio usa React e Canvas.

---

## 2. Mídia & Dados do Portfólio (Preservar intactos)

Os vídeos pesados ficam no **Cloudflare R2** (`https://pub-eb37250f44fb4416a2e6ba4cbace09ae.r2.dev`) e `assets/videos/` está no `.gitignore` e `.vercelignore`.

Todos os dados reais do portfólio estão centralizados em `src/data/portfolio.js`:
- **`R2_URL`**, **`CONTACT`** (Discord `rob.rb`, WhatsApp, X `https://x.com/robrb_`, Gmail `robson040303@gmail.com`).
- **`HERO_PHRASES`** (frases com personalidade de editor de vídeos, PT e EN).
- **`CREATORS`** (atualmente `anaxts9` com 9 vídeos/shorts: 4 `.mp4` locais/R2 + 5 YouTube Shorts, thumbnails e depoimento bilíngue).
- **`I18N`** (tradução completa `pt` / `en`).

---

## 3. Histórico do protótipo inicial na branch `club-penguin`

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

## 4. Histórico da escolha do motor de jogo

1. O usuário testou a versão atual e **não quer artes geradas por IA** nem estética simplificada — quer **reprodução 1:1 fiel ao Club Penguin clássico** usando os **sprites/artes originais** (estilo `wizguin/yukon` + `solero/houdini`), mas sem precisar de login/servidor Python, adaptado para o portfólio dele.
2. O usuário perguntou qual dos dois caminhos permite **reprodução fiel podendo alterar para o portfólio**:
   - **Caminho 1 (Recomendado):** Engine **Phaser 3** leve (1520×960) lendo diretamente os atlases `.png`/`.json` originais do `yukon-main/` (ou da pasta de mídia) para `town`, `coffee`, `dance`, `shop`, `penguin` e `interface` — mantendo o site estático/rápido para Vercel e fácil de personalizar para o portfólio.
   - **Caminho 2:** Adaptar o cliente completo do `yukon-main/` removendo login/Socket.IO.
3. **Investigação concluída nas etapas seguintes**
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

## 18. Caminho entre o Ancoradouro e o Forte Nevado

- A faixa reta foi substituída pelo recorte middle da Floresta nas laterais e por uma trilha de pegadas em CSS que aparece ao rolar. Com movimento reduzido ou sem suporte à animação por rolagem, a trilha fica estática.
- scripts/import-forts.ps1 gera middle.png e suaviza o céu do Forte antes de desenhar a torre. Validado no Chrome em 320, 390, 844 e 1440 px. Build e 28 trajetos aprovados. Sem publicação.

## 19. Acabamento da torre

- O sprite tower0001 já vem com o telhado truncado. A camada vetorial public/media/hero/roof-snow.svg cobre a borda e ultrapassa o limite do cenário. O posicionamento segue a largura da arte de 1520 px. Preservar a área visível acima de Projetos.
- Prévia local em 320, 390, 844 e 1440 px. Sem publicação.

## 20. Nova assinatura do ROB

- Robson pediu a estética de image(8).webp. Entre os 13 arquivos de fonte do pacote não foi identificada correspondência exata. A marca agora usa letras vetoriais próprias em src/components/drawSignature.js, em português e inglês. A fonte Burbank continua na interface.
- SnowHero.jsx preserva escala, paisagem e navegação. Prévias marca-pt e marca-en em estudos/hero, larguras 320, 390, 844 e 1440. Build aprovado. Sem publicação.

## 21. Projeto em destaque

- Painel centralizado azul-marinho translúcido com desfoque local. Perfil e título próximos ao player. Em retrato estreito, o perfil fica acima do vídeo. Ajustado o enquadramento do Forte e antecipado o destaque. Depoimento preservado.
- Build e prévias em 320, 390, 844, 1440 e 1920 px. Reprodução e carrossel conferidos no Chrome a 390 e 1440 px. Sem publicação.

## 22. Moldura do projeto em destaque

- Somente o destaque passou a usar o sprite window do atlas windows/prompt, exportado por scripts/import-interface.ps1 em public/media/ui/folio-window.png. Moldura em nove partes, player com relevo e botão original. O painel permanece incorporado à página.
- Conferidos PT e EN em cinco larguras. Reprodução e carrossel testados em 390 e 1440 px no Chrome. Sem publicação.

## 23. Janela de destaques

- Referência image(10).webp. Barra com CCFaceFront Bold Italic, controles de tela cheia quando disponível e recolher/reabrir, menu de quatro projetos, perfil e acesso ao carrossel. A lista usa FEATURED_ID e os três primeiros dos demais trabalhos. O carrossel permanece completo com os outros oito vídeos.
- Janela embutida no fluxo da página. Player reutilizado, seleção separada do carrossel. Testados no Chrome cinco tamanhos, troca de seleção, tela cheia e fechamento/reabertura, reprodução em 390 e 1440 px. Prévias em estudos/hero/painel-*.png. Sem publicação.

## 24. Destaque único

- A pedido de Robson, a seção 24 substitui a 23. Um único vídeo definido por FEATURED_ID à esquerda, título à direita e perfil abaixo. Cabeçalho Projeto em destaque com aba tab-2 do atlas main, exportada por scripts/import-interface.ps1. X decorativo sem ação ou foco. Removidos o zoom do painel e a lista interna. Mantidos os controles nativos do vídeo e o carrossel separado.
- Build aprovado. Prévias unico-*.png em cinco larguras. Reprodução e carrossel testados no Chrome em 390 e 1440 px. Sem publicação.

## 25. Retorno ao painel Destaques

- A referência image(20261215-081939).webp substitui a etapa 24. Voltaram a lista com quatro vídeos e o player à direita, em painel mais horizontal. Zoom e X apenas decorativos. Build, troca de seleção, reprodução e carrossel verificados. Sem publicação.

## 26. Perfil e acabamento do painel

- Ícones decorativos com sprites de hover e pressão, sem ação. Player sem título ou link inferior apenas no destaque, moldura reduzida. O perfil do criador usa a moldura do antigo botão Mais projetos e abre creatorProfile em nova aba. Abaixo do player em telas estreitas. Carrossel mantido.
- Build e cinco larguras no Chrome, troca de vídeo, estados dos ícones e destino do perfil conferidos. Reprodução verificada a 390 e 1440 px. Sem publicação.

## 27. Proporções de Destaques

- Restaurada a largura do painel retangular da etapa 25 e ampliado o vídeo com a moldura fina. Botão de perfil ajustado ao conteúdo. Mantidas as alterações da etapa 26. Em 1440 × 900, painel 745 × 584 e perfil 156 × 47. Build aprovado e cinco larguras conferidas. Sem publicação.

## 28. Espaço branco e botão do criador

- Restaurada a divisão das colunas da referência e a largura do botão Mais projetos para o perfil. Mantido o tamanho do vídeo da etapa 27, confirmado em seis resoluções. Em 1440 × 900, vídeo de 247 × 439 e botão de 253 × 47. Reprodução conferida no Chrome em 390 e 1440 px. Sem publicação.

## 29. Acabamento da janela de destaques

- Referência Settings de 05:44. Título SVG com fonte local CCFaceFront Bold Italic, contorno arredondado e moldura externa reforçada. Perfil com avatar à esquerda, texto centralizado no restante do botão e relevo em CSS.
- Tamanho do player e do painel claro preservados nas seis resoluções medidas. Build aprovado e reprodução conferida em 390 e 1440 px. Sem publicação.

## 30. Câmera e perfil

- Câmera vetorial desenhada a partir da referência em public/media/ui/show-camera.svg. Botão circular decorativo ao lado do zoom, com os mesmos estados visuais e sem ação. Foto do criador com borda branca de 2 px. Build e seis resoluções verificados, sem alteração nas dimensões do player ou do botão.

## 31. Cenário de Mais projetos

- Removida a máscara de fade do Forte. A ligação com o carrossel usa uma encosta vetorial própria (reel-bank.svg), pinheiros e neve do Dojo e da Mina, rochas da Prainha e a vegetação da Floresta. Extração em scripts/import-reel.ps1, com reaproveitamento de middle.png.
- Build e testes de rotas aprovados. Capturas em seis larguras de 320 a 1920 px, sem transbordamento horizontal. Avanço e retorno do carrossel testados em 390 e 1440 px.

## 32. Castelo inferior do Forte

- O importador do Forte exporta red-fort.png em separado com bandeira, muralhas, sombra e bolas de neve. A área do destaque reserva a altura da cena e espaço para o castelo. A encosta acompanha a base do cenário original. Em celulares na vertical, o castelo e a vegetação ficam abaixo do painel.
- Capturas castelo-* em seis larguras, de 320 a 1920 px.

## 33. Caminho para a Estação de Esqui

- A seção Mais projetos usa a sala village, recomposta com scripts/import-village.ps1 a partir dos atlas locais e das coordenadas de Village.js. O arquivo public/media/hero/village-path.svg liga o Forte à pista, com pegadas e pinheiros laterais. Os vídeos começam na clareira. No celular, o carrossel vem abaixo da arte para manter a vila visível.
- Capturas vila-* em seis larguras. Avanço, retorno e reprodução no carrossel conferidos em 390, 768 e 1440 px.

## 34. Continuidade da neve entre Forte e Estação de Esqui

- O importador da vila recorta o céu e o horizonte da camada de fundo antes de compor os elementos do jogo. O recorte transparente deixa passar a trilha central de village-path.svg até a cabine Tours. A cabana e o teleférico delimitam o caminho. A distância entre as cenas foi reduzida.
- Capturas trilha-* em seis larguras. Build e rotas passaram, assim como navegação e reprodução no carrossel a 390, 768 e 1440 px.

## 35. Cabos do teleférico

- O importador da vila deixa livres as extremidades superiores dos cabos. O SVG lift-cables.svg prolonga as duas linhas até a borda esquerda, passando à frente dos pinheiros na mesma escala da vila.
- Capturas teleferico-* em seis larguras. Build, rotas e testes de navegação e reprodução no carrossel aprovados.

## 36. Praia do Farol em Quem já editou comigo

- Cenário beach recomposto em scripts/import-beach.ps1 a partir do atlas da sala. O topo do farol, a trilha de neve e a pequena estação no morro estão em public/media/hero/beach-path.svg. A passagem fica aberta entre o farol e a colina, sem faixa de céu. As cadeiras foram reduzidas e deslocadas para liberar o centro do cenário.
- Conferidas sete larguras entre 320 e 1920 px e as âncoras de clientes e contato. Capturas praia-* em estudos/hero. Build e testes de rotas aprovados.

## 37. Iceberg em Contato e transição de água da Praia

- Cenário berg recomposto em scripts/import-berg.ps1 a partir do atlas local assets-master-media/media/rooms/berg (bg + aqua0001 nas coordenadas de Berg.js), removendo o céu/horizonte superior e preservando o pico nevado e o Aqua Grabber em public/media/hero/berg.png.
- Removido o banco de neve inferior da Praia (.beach-shore::after) e adicionada a transição contínua de água em public/media/hero/berg-sea.svg + máscaras suaves na base de beach.png e berg.png, ligando o mar da Praia diretamente ao Iceberg.
- Cartão de contato (.postcard) centralizado no meio da superfície branca do Iceberg em GuidedPortfolio.jsx e GuidedPortfolio.css. Verificado no Chrome em 1440 × 900 e 390 × 844 (0 erros de console, 0 overflow horizontal). Build e 28 testes de rotas aprovados.

## 38. Centro em Mais projetos

- A seção guiada usa o Centro no lugar da Estação de Esqui. O script scripts/import-town.ps1 monta public/media/hero/town.png com o atlas local da sala town e as posições de Town.js. O recorte de 1044 × 960 mantém os telhados e abre o céu para a neve do Forte.
- Em GuidedPortfolio.css, .town-square combina town-snow.svg atrás das fachadas e town-path.svg na saída da praça. O caminho segue até o farol. O iglu e o puffle preto ficam ao lado da trilha, sem a antiga miniatura da montanha.
- Capturas centro-* em estudos/hero, de 320 a 1920 px. Carrossel e passagem para Clientes verificados em 390, 768 e 1440 px. O teste de reprodução usou a cópia local do MP4 porque a mídia remota não iniciou durante a verificação.

## 39. Centro na escala original e ambientação da encosta

- scripts/import-town.ps1 recompõe a sala inteira de 1520 × 960, com as duas placas e os pinheiros do primeiro plano. A faixa adicional de 220 unidades acima da sala recebe os objetos da transição. O importador remove o azul do céu e trata o brilho ciano do N e do B do letreiro separadamente.
- A transição usa o poste da Praça, cerca, rochas, pinheiros, trenó e bolas de neve dos arquivos locais do jogo. As sombras e as pegadas em town-snow.svg acompanham esse enquadramento.
- Capturas praca-* em oito larguras. Build, rotas e teste de carrossel com MP4 local em 390, 768 e 1440 px passaram.

## 40. Catálogo de Mais projetos

- O livro aberto substitui o carrossel na seção guiada, sobre as fachadas do Centro. ProjectCatalog.jsx reaproveita VideoCard e exibe quatro trabalhos por abertura ou dois em telas compactas. As etiquetas levam às publicações e os avatares aos perfis.
- Os fundos ilustrados, o X e as pontas das folhas vêm do catálogo de roupas local, exportados por scripts/import-interface.ps1. Os arquivos catalog-paper.svg e catalog-tag.svg adaptam o cabeçalho, a dobra e as etiquetas ao portfólio.
- Capturas catalogo-* em estudos/hero. Em oito tamanhos de tela foram conferidos os oito vídeos, avanço e retorno, fechamento e reabertura, troca de idioma, reprodução do primeiro vídeo com MP4 local e navegação para Clientes. Build e rotas aprovados.

## 41. Quem já editou comigo

- O painel de Clientes fica no caminho entre o Centro e a Praia. O atalho “O que dizem os clientes” saiu do catálogo. O menu e o link direto #clientes levam ao painel.
- A moldura waddle e a estrela buddy/icon-player vêm do atlas game/main/main, exportadas por scripts/import-interface.ps1. O depoimento aparece em um balão acima da foto. A linha do perfil usa o botão window-button e abre o canal.
- Capturas clientes-* em estudos/hero. Navegação, posição do painel e troca de idioma conferidas em nove tamanhos de tela. Build e rotas aprovados.

## 42. Caminho do Centro ao Cove

- O cenário da seção Clientes agora é o Cove. O script scripts/import-cove.ps1 recompõe a sala em 1520 × 960 usando as posições de Cove.js e recorta o céu atrás da escada. A placa e o pinheiro vêm da Floresta.
- As pegadas em town-path.svg continuam em cove-trail.svg até o primeiro degrau. O painel começa abaixo da escada, e cove-tide.svg prolonga a margem sobre a água em direção ao Iceberg.
- O catálogo fechado ocupa só a altura do Centro para não abrir uma faixa vazia no celular. Testados fechamento, reabertura, navegação e alinhamento da transição em nove tamanhos de tela. Build e rotas aprovados. Capturas centro-cove-* e cove-* em estudos/hero.

## 43. Panfleto de Clientes no Cove

- ClientFlyer.jsx e ClientFlyer.css usam a referência fornecida em public/media/ui/cove-flyer.webp. As faixas de cabeçalho, bambu e surfe permitem variar a altura do depoimento sem esticar o título. O X faz parte da ilustração.
- O painel começa a 7vw do topo do Cove no desktop. O perfil usa a estrela e a faixa da lista de jogadores, com o nome, o total de projetos e o link do canal. No celular em retrato, o perfil fica acima do depoimento. Em telas baixas, o texto aparece primeiro e a ilustração continua abaixo.
- Verificados link direto, perfil, navegação, português e inglês em 12 tamanhos de tela. Build e rotas aprovados. Capturas panfleto-* em estudos/hero.

## 44. Panfleto vetorial

- ClientFlyer.jsx desenha o papel, o cabeçalho, os bambus e a praia em SVG. SurfBreak.jsx redesenha a ilustração de surfe da referência. A tela não depende mais de ampliar cove-flyer.webp.
- A foto original e a estrela acompanham o balão de fala. O perfil inteiro continua clicável. No celular em retrato, o perfil fica acima da mensagem.
- Build e testes de layout, navegação e perfil em 12 tamanhos e dois idiomas aprovados. Capturas clientes-vetor-* em estudos/hero.

## 45. Postais dos clientes

- ClientMail.jsx e ClientMail.css substituem o panfleto no Cove. A arte vem dos atlas mail e mailbook pelo scripts/import-interface.ps1.
- Cada entrada de CREATORS aparece em uma carta. O X fecha o álbum, o bilhete reabre a carta atual e as dobras permitem mudar de página quando houver outras cartas.
- Conferidos perfil, abertura e fechamento em nove tamanhos de tela em português e inglês. Build e rotas aprovados. Capturas em estudos/hero/cartas-1440.png e cartas-390.png.

## 46. Entrada do Forte Nevado

- A trilha sai do hero e passa sob o arco de neve até o estádio. O script scripts/import-forts.ps1 recorta o céu e monta forts-gate.png com as peças originais. Os arquivos forts-path.svg e forts-trail.svg desenham o terreno e as pegadas no mesmo sistema de coordenadas.
- A passagem se ajusta em retrato. As pegadas aparecem com a rolagem ou ficam visíveis com movimento reduzido. As posições da marca e do painel de destaques no desktop foram preservadas.
- Conferidos oito tamanhos de tela, o link Projetos, a compilação e as rotas. Capturas em estudos/hero/entrada-forte-1851.png e estudos/hero/entrada-forte-390.png.

## 47. Inventário de destaques

- HighlightInventory.jsx e HighlightInventory.css reproduzem o perfil e a grade de itens no Forte Nevado. O retrato usa o mesmo componente Portrait do modo livre e scripts/import-interface.ps1 extrai as peças do perfil do atlas game/main/main.
- A busca filtra os quatro destaques por título ou @. Cada miniatura abre o vídeo com som. Fechar pelo X do player, Escape ou clique fora mantém a busca. O X do perfil e as setas são decorativos.
- Em celular na vertical, a grade fica abaixo do pinguim. O link #projetos abre direto no inventário. Conferidos os quatro vídeos no Chrome, o layout em 12 tamanhos, os dois idiomas, a compilação e as rotas. Capturas em estudos/hero/inventario-1650.png e estudos/hero/inventario-390.png.

## 48. Substituição das ilustrações personalizadas nas transições e no catálogo

A partir do backup d880267, foram removidos os quatro fundos antigos de public/scenes. Os SVGs de transições desativadas foram arquivados em estudos/transicoes-antigas, fora da publicação. As notas anteriores sobre os SVGs do catálogo e do percurso são históricas. A marca ROB, o favicon, os ícones funcionais e o conteúdo dos criadores foram preservados.

- scripts/import-interface.ps1 extrai do catálogo de roupas o topo da página 9 e a base da página 5. As páginas 4 e 5 continuam como ilustrações. A câmera é o item 3158 e os links de plataforma usam os botões sem texto de mailbook.
- scripts/import-forts.ps1 desloca a sombra original junto ao forte vermelho. scripts/import-berg.ps1 preserva a borda da ilha pelo recorte da imagem.
- Execute scripts/import-transitions.ps1 depois de scripts/import-cove.ps1. O primeiro utiliza a Prainha já composta para amostrar a água, a margem do Ancoradouro, a localização 1 dos iglus, os móveis 53 e 657 e os sprites snowball do atlas game/main. As pegadas são uma composição de cópias da sombra de bola de neve posicionadas no percurso. Os recortes, as máscaras de transparência e o posicionamento adaptam o material original ao site.
- O modo livre usa os sprites de voo, sombra e impacto. A neve no início e no modo livre usa o floco 657 e respeita a preferência do navegador por movimento reduzido.
- O pacote de mídia original está disponível localmente e é ignorado pelo Git. Os PNGs exportados em public/media e os scripts precisam acompanhar as mudanças.

## 49. Ajustes no percurso e no livro de Mais projetos

- Os scripts de importação do Centro e do Forte Nevado deixam de adicionar o poste, as cercas, o trenó verde e as bolas suspensas. As bolas apoiadas na neve do Forte e as do modo livre continuam disponíveis. As pegadas foram retiradas das três transições e do processo de exportação.
- A pedido do usuário, a torre do relógio voltou a usar roof-snow.svg do commit d880267. A autorização para reutilizar arte gerada por IA é específica para essa neve.
- scripts/import-cove.ps1 ajusta o recorte da encosta da Prainha à curva da neve e exclui a faixa azul. Depois de importar a Prainha, execute scripts/import-transitions.ps1 para atualizar os recortes derivados.
- scripts/import-interface.ps1 usa o contorno da página 9 do catálogo de roupas nas duas bordas do cabeçalho e adapta a etiqueta amarela buy1-hover. O texto do link de cada vídeo ocupa o espaço de BUY. Durante a reprodução, a etiqueta fica abaixo dos controles.

## 50. Caminho do Centro até a Prainha

- Com autorização específica do usuário para a arte desta passagem, cove-trail.svg retoma o traçado de d880267 e adapta as curvas, a luz e os contornos à saída do Centro. O encaixe usa a largura de referência de 1520 unidades, com o fim da praça em y = -104 e o início da escada em y = 158 na Prainha.
- GuidedPortfolio.css mantém as árvores, a pedra e a placa do jogo. O trecho inferior de town.png acompanha o fim do catálogo quando ele cresce, sem ampliar a margem do iglu. A passagem continua sem pegadas.
- Conferidos o catálogo aberto e fechado, a navegação em oito tamanhos de tela, a compilação e as rotas.

## 51. Acabamento do Forte, catálogo, Prainha e Iceberg

- scripts/import-forts.ps1 não inclui o arco 483 nem a pilha de bolas de neve na entrada do Forte. A placa, os pinheiros e o forte vermelho permanecem.
- O catálogo mantém a borda lateral contínua da página original. As dobras são dimensionadas sobre a página de 1179 por 813. A etiqueta catalog-tag.svg adapta o desenho de buy1 ao nome da plataforma. O cordão acompanha o canto inferior direito de cada vídeo, inclusive durante a reprodução.
- scripts/import-cove.ps1 corrige a primeira linha das faixas de água e evita amostrar a linha transparente entre as imagens do atlas. A faixa 8 tem dez linhas extras antes da emenda. Execute scripts/import-transitions.ps1 após importar a Prainha.
- Com autorização específica do usuário, foram ajustados o desenho da etiqueta e os trechos de contorno interrompidos pelas máscaras da Prainha e do Iceberg em scripts/import-cove.ps1 e scripts/import-berg.ps1.

## 52. Pinheiros nas transições do Forte Nevado

- scripts/import-forts.ps1 remove o grupo de pinheiros, a árvore e a pedra do primeiro plano à esquerda. O pinheiro central desce 42 unidades e fica atrás das pedras e do telhado da torre.
- scripts/import-town.ps1 deixa livres as margens à direita acima da Loja de Presentes, mantendo os elementos do lado esquerdo.
- scripts/import-cove.ps1 passa a exportar middle.png para a Prainha junto com os outros recortes da Floresta. A imagem permaneceu idêntica. Conferidos os dois trechos em quatro tamanhos de tela.

## 53. Revisão das transições do portfólio

- scripts/import-forts.ps1 preserva a escala e a posição originais da sombra do forte vermelho. O recorte de red-fort.png inclui a lateral direita inteira. O espaço sob os Destaques mantém a bandeira livre do cartão e a base do forte acima dos pinheiros do Centro.
- Na passagem da Prainha para o Iceberg, as duas pedras ficam juntas na margem. Em telas estreitas, o álbum de clientes reserva espaço para as argolas à esquerda.
- Conferidas a navegação, a abertura e o fechamento do catálogo e do álbum em 15 tamanhos de tela, de 320 a 1920 pixels de largura. A revisão usou apenas elementos já disponíveis no projeto.

## 54. Estado atual e catálogos de Mais projetos — 16/12/2026

- O modo guiado é a entrada padrão em português e inglês. A página atual passa pela marca com neve no SnowHero, pelo relógio do Forte Nevado, por Destaques com cartão do ROB, busca e quatro trabalhos, pelo Centro com Mais projetos, pelo álbum de postais de clientes na Prainha e pelo contato no Iceberg. O mapa no topo e o botão no rodapé dão acesso ao modo livre. Preservar as transições e recortes das etapas 49 a 53.
- Em #mais-projetos, ProjectCatalog mostra dois catálogos fechados lado a lado, Vídeos à esquerda e Shorts à direita. As capas usam a primeira página dos catálogos originais de móveis e roupas, respectivamente. scripts/import-interface.ps1 extrai as imagens e reutiliza o papel da própria capa na área do título. Os títulos são texto Burbank localizado. A imagem de dezembro enviada por Robson orientou o formato do catálogo.
- Decisão de Robson — separar por formato. O campo ratio em src/data/portfolio.js define o catálogo. Os nove trabalhos atuais são 9:16 e ficam em Shorts, inclusive os exibidos em Destaques. Vídeos abre com “Em breve” e volta às capas pelo botão ou pelo X. Cadastrar um trabalho 16:9 em CREATORS para preencher Vídeos automaticamente. Não há conteúdo horizontal fictício.
- A abertura é na própria praça. O X ou Esc devolve o foco à capa escolhida. As páginas aceitam setas e gestos. App.jsx mantém a escolha e a posição de cada livro na sessão. A troca de página ou o fechamento interrompe a reprodução.
- Build e 28 trajetos aprovados. No Chrome, conferidos abertura, retorno, paginação e idiomas em 1280 × 800, 1024 × 768, 390 × 844, 320 × 568 e 667 × 375, com toque emulado nas telas pequenas. Formato horizontal simulado apenas no teste. Reprodução de MP4 validada com arquivo local em três tamanhos. O acesso ao R2 foi bloqueado neste ambiente. Conferir a reprodução remota antes da publicação. Nenhuma publicação realizada.

## 55. Capas dos catálogos — 16/12/2026

- Removido o título azul “Mais projetos” acima dos livros. O atalho em Destaques continua levando à seção.
- Cada botão tem área fixa e anima apenas a própria capa. Verificados hover alternado, saída do ponteiro, abertura e fechamento em 1280 e 390 px no Chrome. Build aprovado.

## 56. Cartão de Destaques e personalização — 16/12/2026

- No modo guiado, Destaques começa aberto em vídeos. O X, Esc com foco no painel ou a aba ativa recolhe o inventário e mantém o cartão centralizado com duas abas laterais. A superior abre os vídeos e a inferior personaliza o pinguim. Em celulares na vertical o inventário aparece abaixo do cartão.
- O guarda-roupa traz 12 peças e acessórios e 12 cores. Há busca, setas de página, estrelas nos itens equipados e a opção Restaurar visual. Clicar outra vez numa peça remove o item. Itens da mesma categoria se substituem. O cartão e o modo livre usam o mesmo componente PaperDoll com visuais independentes. A aba e o visual do cartão permanecem durante as trocas de modo e são redefinidos ao recarregar o site.
- src/data/wardrobe.json lista as opções do cartão. scripts/import-interface.ps1 copia os ícones e camadas de roupa originais do jogo. Nenhuma imagem gerada foi incorporada.
- Compilação e 28 trajetos aprovados. Testes no Chrome em 1280 × 800, 900 × 768, 390 × 844, 320 × 568 e 667 × 375, com toque emulado nas telas pequenas. Conferidos recolhimento, abas, busca, troca de peças e cores, restauração, idiomas e abertura do player. Conferido o retorno do modo livre em desktop. Sem publicação.

## 57. Mais roupas e fundos no cartão de Destaques — 16/12/2026

- A aba inferior do cartão no modo guiado reúne Roupas, Fundos e Cores, cada uma com busca e paginação próprias. São 84 peças e acessórios (24 de corpo e 12 para cada uma das outras cinco partes), 36 fundos e 12 cores. Os itens do modo livre continuam independentes.
- A foto original do Rookie (9250) é o fundo inicial. Selecionar de novo o fundo ativo mostra o azul liso de card-photo.png. Restaurar visual fica abaixo do retrato durante a personalização e recupera a foto, a cor e as roupas iniciais.
- src/data/wardrobe.json contém a seleção e os nomes em português e inglês. scripts/import-interface.ps1 copia os arquivos originais de clothing/paper, clothing/photos e clothing/icon/120. O navegador carrega miniaturas da página visível e aplica o fundo e as camadas escolhidas.
- Compilação e testes dos 28 trajetos aprovados. As 252 imagens da seleção foram decodificadas no Chrome e conferidas em dist. Testes de troca de roupa, remoção e troca de fundo, cor, busca, paginação, idioma e restauração em cinco tamanhos de tela, com toque emulado. Sem publicação.

## 58. Penteados e painel sempre aberto — 16/12/2026

- Esta decisão substitui o recolhimento da etapa 56. As duas abas laterais ficam visíveis e alternam entre vídeos e personalização. Selecionar a aba ativa mantém o conteúdo e a busca. O X do cartão é decorativo e Esc não recolhe o painel. O player de vídeo mantém seu próprio botão funcional de fechar.
- Cabelos reúne 36 penteados originais, com busca e paginação. Compartilham o espaço da cabeça com fones e chapéus. Selecionar novamente o penteado o remove. O cartão oferece 168 opções entre roupas, cabelos, fundos e cores. src/data/wardrobe.json e scripts/import-interface.ps1 incluem os novos itens.
- Compilação e 28 trajetos aprovados. O Chrome decodificou os 72 arquivos novos. Testes do painel, busca, seleção, remoção, restauração, fechamento do player e troca de idioma em cinco tamanhos, com toque emulado. Sem publicação.

## 59. Dobras dos catálogos e de Clientes — 17/12/2026

- Vídeos, Shorts e o álbum de Clientes usam PageCorner para alternar os quadros originais de clothingcatalog e mailbook. O script scripts/import-interface.ps1 extrai também os cinco quadros que faltavam. Nenhuma arte foi gerada por IA.
- A dobra cresce para dentro da página mantendo o canto fixo e a proporção de cada imagem. A troca é imediata como em Button.js do Yukon. O X usa o quadro de pressionamento. As dobras inferiores usam o quadro aberto ao pressionar e ficam em repouso quando a navegação está desativada.
- A numeração ganhou espaço no catálogo compacto. Compilação e 28 trajetos aprovados. No Chrome, foram conferidos os quadros do X, o fechamento dos dois catálogos, a paginação de Shorts e o fechamento e a reabertura de Clientes em 1440×900, 390×844 e 667×375, com teste adicional de toque emulado em 390×844. Sem publicação.

## 60. Mesa de Clientes com o álbum fechado — 17/12/2026

- A mesa fechada exibe a silhueta de mail-bg.png, incluindo as cantoneiras e a pasta inferior, com uma leve inclinação e sombra que segue o contorno. O álbum aberto mantém o visual anterior.
- Export-MailPen em scripts/import-interface.ps1 reúne os oito quadros originais de new/new do correio em mail-pen.png. A caneta e a etiqueta acionam uma única reprodução dos quadros 2 a 8 a 24 fps. Ao retirar o mouse, volta o primeiro quadro.
- O post-it mail-note.png é estático no jogo. O efeito independente usa a escala dos quadros reply/reply do correio e texto verde. Clicar na mesa continua reabrindo as cartas. Nenhuma arte foi gerada por IA.
- Compilação e 28 trajetos aprovados. Conferência no Chrome em cinco tamanhos, incluindo toque emulado e redução de movimento. Foram verificados os quadros, as áreas de interação, o retorno ao repouso e a reabertura do álbum. Sem publicação.

## 61. Fundo permanente nas avaliações de Clientes — 17/12/2026

- O álbum abre sobre a mesma mesa da etapa 60. A mesa fica montada com a mesma posição, inclinação, escala, cantoneiras, pasta e sombra. A sombra do álbum é independente.
- O álbum reserva a altura do texto mesmo fechado. Só a camada visível aceita interação. Em telas horizontais baixas a escala se aplica ao conjunto.
- No Chrome, a posição, as dimensões e o estilo da mesa permaneceram iguais ao fechar e reabrir em cinco tamanhos de tela, com testes de mouse, teclado e toque emulado. Compilação e 28 trajetos aprovados. Sem publicação.

## 62. Neve anterior no hero — 17/12/2026

- A pedido do usuário, o hero voltou a usar a neve do commit d880267. O efeito guide-snow usa pontos claros em um ciclo de 16 segundos. O cenário, o logotipo, a paralaxe e a neve do modo livre foram preservados.
- Compilação e 28 trajetos aprovados. No Chrome em 1847×879 e 390×844, a neve se move e respeita a preferência de redução de movimento. Sem publicação.

## 63. Verificação de compatibilidade com a Vercel — 17/12/2026

**Resultado local.** A aplicação React 19 e Vite 6 gerou um site estático em `dist/` com 535 arquivos, totalizando 17,7 MB em disco. O maior arquivo tem cerca de 1,23 MB. Esse total inclui as salas e os itens carregados sob demanda e não representa o peso inicial da página.

- Os 28 trajetos e desvios do modo livre passaram. No Chrome com a build local, o teste abriu o hero, os dois catálogos, a segunda página de Shorts, fechou e reabriu Clientes e entrou no modo livre. Foram 115 caminhos locais distintos sem erro de carregamento ou divergência de maiúsculas e minúsculas na saída.
- O teste isolou os arquivos locais. Tentativas separadas de acessar os quatro MP4 no Cloudflare R2 e os cinco links do YouTube falharam por falta de conexão externa neste ambiente. O teste não confirma a disponibilidade nem a reprodução desses vídeos em produção.

### Publicação ainda pendente

1. Revisar o conjunto de alterações antes do commit. A branch local `club-penguin` e a referência local `origin/club-penguin` apontavam para `d880267`. A versão testada inclui 335 arquivos novos em `public/` ainda sem rastreamento, além de `src/components/PageCorner.jsx`, `src/components/PageCorner.css`, `src/data/wardrobe.json` e mudanças nos arquivos existentes. Enviar somente os arquivos já rastreados deixaria dependências de fora.
2. Quando autorizado, enviar a versão revisada da branch e criar uma prévia na Vercel antes de alterar a produção. Usar a raiz do repositório, preset Vite, instalação com `npm ci`, compilação com `npm run build` e saída `dist`. A navegação atual usa fragmentos de URL e estado React. Não há rotas internas por caminho que exijam redirecionamento para o HTML.
3. Testar os nove vídeos na prévia, incluindo reprodução, áudio, avanço e permissão de incorporação. O endereço `r2.dev` tem limites de desenvolvimento. Para produção, conectar um domínio próprio ao bucket e atualizar `R2_URL`. Manter os MP4 fora do Git. Conferir o plano da Vercel para uso profissional.
4. Conferir em desktop e celular as duas línguas, os links de contato, a personalização, as avaliações e as quatro salas. Confirmar qual branch está ligada à produção antes de substituir o site anterior. Nenhum commit, push ou deploy foi feito nesta verificação.

Referências consultadas em 17/12/2026 — [Vite na Vercel](https://vercel.com/docs/frameworks/frontend/vite), [termos da Vercel](https://vercel.com/legal/terms) e [acesso público no Cloudflare R2](https://developers.cloudflare.com/r2/buckets/public-buckets/).

## 64. Animações das quatro salas do modo livre — 17/12/2026

- O pedido removeu a neve que caía no Centro. Não alterar a neve do hero restaurada na etapa 62. O arremesso de bolas de neve continua disponível.
- O importador `scripts/import-rooms.mjs` lê as cenas locais do Yukon e os arquivos de animação de Café e Dance Club. Gera em `src/rooms/layouts.json` os ciclos, as áreas de interação e as sequências de entrada e repetição. Os atlas originais já estavam em `public/media/rooms`. O novo módulo `src/engine/roomMotion.js` mantém o tempo de cada visita separado do cache de imagens em `roomArt.js`. Incluir o módulo e o novo teste no próximo commit.
- **Centro.** Holofotes e luzes da marquise e da fachada do Dance Club seguem o ritmo de 24 quadros por segundo e os intervalos sem luz. Portas reagem ao ponteiro.
- **Café.** Vapor, mudança de lado do quadro a cada clique, realce dos sacos de grãos e escada. O quadro termina a virada antes de abrir Clientes.
- **Dance Club.** Pista, luzes, caixas de som, porta, escada e passagem da caldeira. Passar o mouse na mesa de DJ ativa fones, discos, luzes, controles e forma de onda. O puffle usa 187 quadros em repouso e 29 no salto. Ao terminar, retoma o ciclo de repouso.
- **Loja.** Alto-falante, caixa registradora e telefone completam as animações mesmo ao retirar o mouse. O catálogo original passa de fechado para aberto ao passar o ponteiro. Ele substitui o ícone rosa e mantém o atalho de Contato. No toque, o telefone e a caixa terminam a animação antes de exibir a janela.
- A adaptação preserva as três janelas do portfólio. As escadas permitem caminhar até elas, mas não levam a salas adicionais. As animações respeitam a preferência de redução de movimento. Não foram geradas novas artes.
- Validação com `node scripts/test-room-motion.mjs` (28 camadas animadas), `node scripts/test-routes.mjs` e `npm run build`. Na prévia local de produção, o Chrome percorreu as seis passagens e os atalhos nos tamanhos 1400 × 930 e 390 × 844, o segundo com toque emulado. Sem publicação.

## 65. Música e efeitos originais no modo interativo — 17/12/2026

- O som inicia habilitado ao entrar pelo mapa. O botão de alto-falante controla a trilha e os efeitos e mantém a escolha enquanto a página está aberta. O modo guiado não carrega nem toca esses MP3.
- O Café usa `music/1.mp3` e o Dance Club usa `music/5.mp3`. As cenas `Coffee.js` e `Dance.js` do Yukon escolhem esses IDs em `this.music`. As faixas alternativas dos pacotes não tocam junto. A Loja usa `MUS_Evergreen_Fashion_GiftShopAmb.mp3`, indicado em `shop-pack.json`. O Centro fica sem música de fundo, pois a cena e o pacote não indicam trilha.
- As músicas são carregadas ao entrar em cada sala e tocam em repetição. O áudio para na troca de sala e ao voltar ao modo guiado. Pausa com a página oculta ou com um vídeo selecionado em Projetos e volta ao retornar à página e sair do vídeo. Uma resposta atrasada de outra sala não pode iniciar uma segunda música.
- Os cinco efeitos encontrados em `crumbs/en/sounds.json` acompanham o pinguim nas quatro salas. No cartão do ROB, acenar com **W** toca o apito ou o sino. Para tocar o gongo com **D** ou o chocalho com **W**, retirar os outros itens, inclusive os fones. As duas ações exclusivas usam os sprites 54 e 63 e tocam nos quadros 10 e 8, respectivamente. O emote 19 usa **E** seguido de **T** e também está no menu de emotes em telas pequenas.
- As cenas fornecidas não trazem efeitos próprios para portas, passos, caixa registradora ou telefone. Foram retirados os sons sintetizados de interface, deslocamento e arremesso. Nenhum som ou desenho foi gerado por IA.
- Para reimportar, executar `node scripts/import-audio.mjs` antes de `node scripts/import-penguins.mjs`. O emote 19 faz parte de `scripts/import-interface.ps1`. Versionar `src/engine/audio.json`, as sequências, os novos sprites e os oito MP3 de `public/media/audio/` (1.801.000 bytes). A aplicação usa Web Audio em `src/utils/sfx.js` e dispensa a pasta bruta em produção.
- Validação local com `node scripts/test-room-audio.mjs`, `node scripts/test-room-motion.mjs`, `node scripts/test-routes.mjs` e `npm run build`. O teste de áudio compara os MP3 byte a byte quando a pasta original está disponível. No Chrome, foram testados a reprodução das três faixas, os cinco efeitos, o mudo, a pausa ao selecionar vídeo, a troca rápida com download atrasado e o retorno ao guia. Também houve verificação com toque emulado. Sem publicação.

## 66. Escolha de modo na entrada — 17/12/2026

- A página inicial e `#inicio` agora mostram “Escolha seu pinguim” com a assinatura do ROB e duas opções lado a lado. **Guiado** abre a apresentação de projetos, clientes e contato. **Interativo** entra direto no Centro, com os controles e o som da etapa 65. A escolha vale para a visita e não exige conta.
- Links diretos para `#projetos`, `#mais-projetos`, `#clientes` e `#contato` abrem a seção correspondente do portfólio guiado. O botão Voltar do navegador permite retornar à seleção. O mapa no guia e o botão Voltar ao portfólio na ilha continuam disponíveis.
- `ModePicker.jsx` e `ModePicker.css` seguem as proporções do cartão `PenguinLarge` local, com fundo, moldura, realce e fonte FaceFront originais. O editor usa moletom vermelho, fones e claquete. O pinguim interativo usa a cor aqua do jogo, cachecol, boné com hélice e joystick. A aparência dos cartões não altera a personalização dos visitantes.
- `scripts/import-interface.ps1` exporta os três PNGs de login e o item 5420 para `public/media/ui/`. O componente `PaperDoll.jsx` é compartilhado entre a entrada, Destaques e o cartão do jogador. A tela de entrada não solicita os sprites de movimento ou o áudio da ilha. Nenhuma arte foi gerada por IA.
- Validação local com build de produção, testes de rotas, animações e áudio, Chrome em PT e EN, teclado, mouse e toque emulado. Sem publicação.

## 67. Visitante, ROB e livros do modo interativo — 17/12/2026

- O visitante controla um pinguim azul sem nome, inicialmente sem acessórios. O cartão **Meu pinguim** personaliza apenas esse personagem. As falas automáticas ficam com o ROB no Centro. As mensagens digitadas pelo visitante aparecem no próprio pinguim.
- O ROB fica provisoriamente no Centro em (1035, 631). Ainda falta definir a posição definitiva e o que acontece ao clicar nele. Na Balada, o ROB fica atrás da mesa do DJ em (657, 310), sem legenda. O atalho de Projetos do canto inferior direito foi retirado. A mesa e a navegação superior mantêm o acesso aos projetos.
- O script `scripts/import-rob.ps1` extrai o quadro frontal do item 4145 do acervo local e ajusta a paleta da roupa para cinza e vermelho, com sinos prateados, conforme a referência. O resultado fica em `public/media/penguin/reindeer.png`. Nenhuma imagem foi gerada por IA.
- O envelope abre diretamente os postais de clientes. O livro da Loja abre as capas **Vídeos** e **Shorts** lado a lado. Cada capa tem sua própria dobra animada. O canto superior do livro aberto volta às capas e o X da seleção retorna à sala. Os contatos continuam disponíveis no balcão da Loja e no menu superior.
- `IslandReader` reutiliza `ClientMail` e `ProjectCatalog` sobre a sala atual. O modo guiado mantém a interação anterior. Vídeos exibe “Em breve” enquanto não houver trabalhos horizontais.
- Validação local com build de produção, testes de rotas, animações e áudio e verificação no Chrome em 1366×860, 390×844 e 844×390 com mouse, teclado e toque emulado. Conferidos também o fechamento e a reabertura dos postais e dos catálogos no guia. Sem publicação.

## 68. Personagens nas quatro salas e fechamento dos livros — 17/12/2026

- No modo interativo, saíram as etiquetas amarelas ao passar o mouse e a elipse azul que marcava o destino de um clique. As animações das salas e o anel do visitante continuam ativos.
- Cada capa da Loja usa o X dobrável original `folio-close_right` no canto superior direito. Clicar em qualquer X, na capa ou dentro de um catálogo, fecha os livros e devolve o controle ao visitante na Loja. Clicar no restante da capa abre o livro correspondente. Esc dentro do livro volta à seleção e Esc na seleção volta à sala. O modo guiado conserva o comportamento anterior.
- ROB e anaxts9 aparecem nas quatro salas. Na Cafeteria, ROB está perto das mesas. Na Loja, os dois ficam no espaço central. Na Balada, anaxts9 dança na pista e ROB permanece atrás da mesa do DJ. Clicar em anaxts9 abre Clientes. ROB continua sem ação de clique definida.
- Build de produção e testes de rotas, animações e áudio aprovados. Verificação no Chrome com mouse, teclado e toque emulado em retrato e paisagem, incluindo o retorno à sala pelos dois X e a navegação do guia. Sem publicação.

## 69. Cartão e inventário do visitante — 17/12/2026

- No modo interativo, clicar no visitante ou em **Meu pinguim** abre o cartão com o inventário expandido. A seta recolhe o painel. As duas abas do cartão recolhido abrem todos os itens ou os favoritos. O X e Esc fecham o cartão. É possível arrastar pelo título no computador. No celular em retrato, o inventário fica abaixo do cartão.
- São 233 opções do acervo local, entre elas 125 peças animadas (incluindo 36 cabelos), 12 cores, 36 fundos, 12 pins e 48 bandeiras. A primeira linha reúne o preto, a roupa de rena e o fundo azul de flocos da referência. O visitante começa azul e sem nome. O botão de ajuda permite restaurar essa aparência, acenar e dançar.
- Busca, categorias, peças em uso, favoritos por estrela e paginação por setas ou roda do mouse. Outra peça na mesma posição substitui a anterior. Clicar novamente no item ou diretamente na roupa do retrato a remove. Fundos, pins e bandeiras aparecem só no cartão. O visual e os favoritos acompanham o visitante entre salas até recarregar a página.
- As peças são gratuitas e o saldo exibido é zero. Os selos contam as quatro salas visitadas durante a exploração e dão acesso ao mapa. O guarda-roupa guiado e os NPCs seguem independentes.
- O módulo `src/data/visitorWardrobe.js` define as peças e a ordem das camadas. Para reconstruir os recursos a partir do acervo local, executar `node scripts/import-visitor.mjs` e depois `powershell -File scripts/import-rob.ps1 -Visitor` para aplicar a paleta cinza e vermelha à roupa 4145. As animações são carregadas sob demanda. Nenhuma imagem gerada por IA.
- Build aprovado, com testes de inventário (`node scripts/test-visitor.mjs`), rotas, áudio e animações. No Chrome, verificados os tamanhos 1366×860, 390×844 e 844×390, com mouse, teclado e toque emulado. Sem publicação.

## 70. Lembrete para a fase de otimização — 18/12/2026

A prioridade é terminar o site. Retomar estas tarefas somente após concluir as funcionalidades e iniciar a fase de otimização.

- [ ] Preservar os originais e testar cópias dos vídeos dos clientes em 1080 × 1920 a 60 FPS. Comparar os atuais 23–25 Mbps com 6–8 Mbps usando FFmpeg, H.264, CRF 18, preset slow, limite de 8 Mbps e Fast Start como ponto de partida.
- [ ] Comparar a qualidade visual em cenas de movimento e textos antes de substituir qualquer arquivo. Medir o tempo de início, as pausas e os quadros perdidos em conexões lentas.
- [ ] Avaliar reprodução adaptativa entre 1080p60 e 720p60 conforme a conexão.

## 71. Estado das salas e da navegação — 18/12/2026

As posições e ações atuais estão em `src/rooms/roomsConfig.js`. O visitante controla um pinguim azul sem nome. ROB e anaxts9 são personagens clicáveis nas quatro salas. As decisões abaixo substituem as posições e interações antigas das seções 67 e 68.

- **Centro.** ROB e anaxts9 ficam na praça. O visitante pode entrar nas outras salas pelas portas ou pelo mapa. A neve caindo continua exclusiva do hero guiado.
- **Balada.** ROB dança atrás da mesa do DJ com a roupa animada 4145. O equipamento cobre a parte inferior do personagem. anaxts9 dança na pista. A mesa perdeu o atalho de Projetos e a antiga janela roxa foi removida. O atalho superior Projetos e os links de projetos da lista de clientes abrem a seleção de livros.
- **Café.** ROB está sentado na ponta do sofá vermelho da esquerda, em (206, 511), olhando para sudeste. anaxts9 está sentada perto da mesa. O atalho Clientes continua disponível.
- **Loja.** ROB está sentado na cadeira esquerda em (764, 399), olhando para sudeste. anaxts9 está na direita em (933, 399), olhando para sudoeste. Estão virados um para o outro, com as mãos livres. O usuário pediu para remover a simulação de leitura porque o sprite exato do catálogo aberto não foi localizado. Manter essa decisão.
- **Livros e cartas.** O livro da Loja abre Vídeos e Shorts lado a lado. Cada X fecha a seleção inteira e retorna à sala. As dobras da capa Shorts têm ajustes próprios em `src/components/IslandReader.css`. O envelope da interface abre os depoimentos no álbum de postais do guia. Os componentes compartilhados são `IslandReader`, `ProjectCatalog`, `ClientMail` e `PageCorner`.

## 72. Cartões dos personagens — 18/12/2026

- O clique no Canvas passa `onClickOverlay` para `src/App.jsx`. O componente `IslandReader.jsx` abre o cartão na sala atual. `HighlightInventory.jsx` e seu CSS compartilham a moldura, a galeria e o player com o guia. O X dos cartões interativos funciona. O X decorativo permanece só no cartão de Destaques do guia.
- **anaxts9.** O cartão mostra o nome, o pinguim rosa com moletom roxo, cabelo castanho e fundo nevado, e a contagem de vídeos da galeria. Hoje são nove Shorts, quatro MP4 no R2 e cinco do YouTube. A galeria tem busca, paginação e reprodução. São 12 espaços no computador e seis por página no celular em retrato. Fechar o vídeo mantém o cartão aberto. A aba superior alterna a galeria. A inferior e o envelope abrem apenas o depoimento da criadora. O sorriso abre o Instagram. O selo foi removido deste cartão. As dicas amarelas aparecem ao passar o mouse ou focar os atalhos.
- **ROB.** O cartão usa o traje 4145, fundo 9274 e a legenda Editor de vídeos. A aba recolhível usa `ContactPanel` com Discord, WhatsApp, e-mail e X. O sorriso abre o perfil no X e o envelope abre o e-mail. O botão Discord copia o usuário cadastrado e exibe a confirmação.
- **Adicionar outro cliente.** Em `src/data/portfolio.js`, incluir em `CREATORS` um ID único, nome, avatar, perfil, visual em `outfit`, depoimento, postal e vídeos. `ALL_WORKS` associa cada vídeo ao `creatorId`. Em `roomsConfig.js`, configurar o personagem nas salas desejadas com `onClickOverlay: { creatorId: "mesmo-id" }`. O cartão filtra por esse ID. Os contatos do ROB ficam em `CONTACT`. O inventário do visitante continua independente, conforme a seção 69.

## 73. Barra e falas dos pinguins — última entrega de 18/12/2026

- Em `GameDock.jsx`, `GameDock.css` e `GameStage.jsx`, foram removidos o campo de fala, os botões de chat e envio, o foco por digitação e o envio de mensagens pelo visitante. **Deixar o centro da barra vazio.** Emotes, ações, bola de neve, cartão, mapa, idioma e áudio continuam disponíveis.
- Os balões de texto usam os sprites originais `balloon.png` e `balloon-text.png` de `public/media/ui/`. A ponta foi incluída em `scripts/import-interface.ps1`. O desenho no Canvas preserva as bordas ao redimensionar, com Burbank Small de 24 px, largura virtual de 256 px e quebra de linha.
- Uma fala por vez, visível por 4,5 s, com a primeira após 4,5 a 11 s. No Centro, ROB e anaxts9 se alternam com intervalo de 16 a 30 s entre inícios. No Café, anaxts9 fala a cada 30 a 44 s. Loja e Balada seguem sem falas automáticas. A abertura de cartões, janelas ou editor interrompe a sequência. As frases do ROB vêm de `HERO_PHRASES` e as da cliente de `bubblePt` e `bubbleEn`.
- O sprite `public/media/ui/balloon-text.png` já está versionado, conforme conferência na revisão da seção 76.

## 74. Áudio, reprodução e verificações — 18/12/2026

- **Pedidos de download.** O usuário viu janelas do gerenciador de downloads para músicas e efeitos ao trocar de sala. O código atual de `src/utils/sfx.js` importa módulos por nome de `src/utils/roomAudio/`, decodifica Base64 em memória e usa Web Audio com cache. Preservar esse fluxo, sem voltar a solicitar os MP3 diretamente. Ainda convém confirmar em janela anônima com o gerenciador do usuário ativo.
- **Reprodução.** Os quatro MP4 locais são H.264, 1080 × 1920, 60 FPS e aproximadamente 23–25 Mbps. Durante o vídeo, o Canvas mantém o último quadro da sala, a música pausa e o player do cartão abre sem desfoque no fundo. Ao fechar, a sala volta a animar. A amostra local no Chrome ficou entre 59,4 e 60 FPS. O teste usou cópias locais dos MP4. A rede do ambiente impediu validar a reprodução real no R2 e no YouTube. Não houve recompressão. O lembrete de otimização continua na seção 70.
- **Testes locais.** O último `npm run build` passou com aviso de tamanho dos pacotes. Foram conferidos os cartões nas quatro salas, layout móvel, busca, paginação, cópia do Discord, retorno do vídeo, barra vazia, atalho de emotes e duração dos balões. Na revisão do documento passaram `node scripts/test-routes.mjs`, `node scripts/test-room-motion.mjs` e `node scripts/test-visitor.mjs`.
- **Pendência de teste.** `node scripts/test-room-audio.mjs` falhou na linha 57. A asserção espera `/media/audio/dance.mp3` e recebe um `ArrayBuffer` do carregamento atual. Atualizar a simulação e as asserções para o formato em memória quando for trabalhar no áudio. A falha isolada não confirma defeito na reprodução. O teste imprime muitos bytes em caso de erro, portanto limitar a saída.
- **Prioridade.** Aguardar a próxima solicitação funcional do usuário para o modo interativo. Antes de publicar, conferir as pendências da seção 63, os recursos versionados e os vídeos externos. Reservar bitrate, versões adaptativas e demais otimizações para a etapa final.

## 75. Personalização do visitante e navegação na ilha - 18/12/2026

- O visitante abre o cartão clicando em si mesmo ou no distintivo inferior. O rodapé do cartão fica vazio. A barra de navegação superior mantém apenas o retorno ao portfólio. Saíram os botões superiores de edição e inventário, o mapa e o iglu. A tecla F2 continua disponível. O quadro do Café só vira. A roupa de anaxts9 nas quatro salas usa os itens 224 e 657 do cartão.
- O jornal abre pelo botão superior esquerdo. As seções abertas por ele voltam ao jornal. O índice não inclui Clientes nem Mapa. A moldura usa as referências enviadas, o recorte medido por `scripts/measure-times-edge.mjs` e as dobras do catálogo. A notícia usa o postal 50.
- **Histórico da expansão.** O inventário chegou a 5.340 opções antes da redução descrita na seção 76. As contagens de arquivos e peças abaixo se referem a essa expansão. A busca aceita nome, ID e sinônimos em português.
- `src/data/visitorBase.js` mantém a seleção inicial e as chaves especiais. `node scripts/import-visitor.mjs` lê o acervo local e gera `src/data/visitorCatalog.json`, miniaturas, camadas e folhas de animação. Em uma importação do zero, executar também `powershell -File scripts/import-rob.ps1 -Visitor` para aplicar a paleta personalizada à rena. O importador preserva os arquivos da rena já presentes.
- O jogo carrega imagens sob demanda. Há 34 peças com múltiplas folhas. Para as 36 sem camada de retrato, o cartão mostra uma prévia com os sprites da sala. A classificação de cabelo usa a lista original e uma estimativa pelos nomes das peças adicionais. Objetos de missão, comandos de remoção e registros sem arte utilizável ficam fora do inventário.
- Verificar com `node scripts/test-visitor.mjs`, `node scripts/test-routes.mjs`, `node scripts/test-room-motion.mjs` e `npm run build`. Antes de publicar, recalcular o tamanho e a quantidade de arquivos. A expansão acrescentou mais de 18 mil arquivos de mídia locais. Incluir os recursos de `public/media/ui` e `public/media/penguin/clothes` no versionamento ou preparar a hospedagem correspondente.

## 76. Inventário atual do visitante e roupas femininas (18/12/2026)

- 522 opções no Interativo. São 482 peças animadas, 16 cores e 24 fundos. Pins e bandeiras foram removidos. O modo Guiado mantém sua própria seleção.
- O filtro Roupas femininas reúne as 31 peças adicionadas em 18/12 e os cinco vestidos anteriores. As 36 peças também aparecem em Roupas, sem duplicação no inventário.
- O filtro Puffles exibe apenas os 13 companheiros. Roupas e acessórios temáticos aparecem na categoria da peça. Acessórios reúne cabeça, rosto, pescoço e mãos. Calçados e cabelos têm filtros próprios. Os cards da PH #1736, #1974 e #1947 foram removidos junto com o filtro Retratos. A ordem de exibição é independente das camadas de animação.
- As 482 peças animadas se dividem em 170 roupas, 65 itens de cabeça, 33 de rosto, 40 de pescoço, 59 de mãos, 47 calçados, 55 cabelos e 13 puffles. Os filtros Acessórios e Roupas femininas agrupam itens já contabilizados. Os seis puffles dinossauros exclusivos do cartão continuam fora da seleção.
- A seleção inicial fica em `src/data/visitorBase.js`. A lista `womensOutfits` em `scripts/import-visitor.mjs` contém os 31 IDs novos e seus nomes em português. O importador gera `src/data/visitorCatalog.json` e os arquivos de mídia. A ordenação e os filtros ficam em `src/data/visitorWardrobe.js` e a interface em `src/components/DraggablePlayerCard.jsx`. Ao mudar a seleção, revisar as contagens no importador e em `scripts/test-visitor.mjs`.
- **Validação.** Na entrega, o build passou com aviso de tamanho dos pacotes. No Chrome, o filtro exibiu três páginas de 12 peças no computador e seis páginas de seis peças na tela móvel. A busca por “saia” encontrou duas peças. Na atualização deste documento, passaram novamente os testes de inventário, rotas e animações das salas.
- **Antes de versionar**, conferir os 124 arquivos novos de mídia em `public/media/ui/` e `public/media/penguin/clothes/` e as sete exclusões intencionais de arquivos derivados dos cards da PH. Os originais permanecem no acervo local. A validação do áudio em memória e dos vídeos externos continua pendente conforme a seção 74.

## 77. Otimização, ajustes finais e publicação na Vercel (19/12/2026)

**Site publicado na Vercel** a partir da branch `club-penguin` (commit `4df4eec` em `origin/club-penguin`).

### Otimização de mídia, áudio, vídeos e cache

- **Vídeos MP4:** geradas cópias otimizadas em `assets/videos/anaxts9-otimizados/` (1080 × 1920 @ 60 FPS, H.264, CRF 19, teto 8 Mbps, `+faststart`, originais preservados em `assets/videos/anaxts9/`), reduzindo o total de **597,32 MB para 148,73 MB (-75,1%)**.
- **Imagens WebP:** removidos 5 arquivos órfãos de `public/media/hero/` (`beach.png`, `village.png`, `black-puffle.png`, `dojoext-trees.png`, `igloo.png`). Convertidos `public/media/hero/` (3,00 MB → 1,01 MB), `public/media/rooms/` (5,59 MB → 2,29 MB) e 489 sprites de `public/media/penguin/` em WebP sem perda (54,74 MB → 49,32 MB), atualizando as referências em `SnowHero.jsx`, `GuidedPortfolio.css`, `rooms/*/*.json`, `drawPenguin.js` e `test-visitor.mjs`.
- **Áudio e teste corrigido:** recomprimido `src/utils/roomAudio/shop.js` (mono 22050 Hz, 32 kbps; chunk caiu de 1.778 KB para 524 KB), removida a pasta duplicada `public/media/audio/` e `src/utils/sfx.js.bak`. Atualizado `scripts/test-room-audio.mjs` para o carregamento em memória (`ArrayBuffer`), encerrando a pendência da seção 74.
- **Carregamento e cache:** criado `vercel.json` com cache imutável de 1 ano para `/media/**`, `/fonts/**` e `/assets/**`. Adicionado `loading="lazy" decoding="async"` em imagens fora da primeira dobra, pré-carregamento das 4 fontes principais em `index.html` com `font-display: block`, cache em memória dos sprites de `SnowHero.jsx` e pré-carregamento em segundo plano das salas em `GameStage.jsx`.

### Ajustes de interface, personagem e inventário

- **Entrada direta no modo Simples:** removidos `ModePicker.jsx` e `ModePicker.css`. `App.jsx` inicia diretamente em `GuidedPortfolio`, mantendo o acesso ao modo Interativo pelo mapa no topo e pelo rodapé.
- **Carregamento clássico no Interativo:** criado `IslandLoader.jsx` / `IslandLoader.css` sempre dentro do quadro do jogo (`.cp-frame` 19:12, sem pulo de tela cheia), alternando entre os WebPs animados `public/media/ui/loading-1.webp` e `public/media/ui/loading-2.webp` sobre `load-bg.webp`.
- **Visual e nome “Rob”:** padronizado o nome de `ROB` para `Rob` em todo o site (mantendo apenas o logotipo vetorial no hero). Atualizado o pinguim Rob nas 4 salas (`roomsConfig.js`), no cartão do Interativo e no visual inicial de Destaques (`HighlightInventory.jsx`) para cor preta `#4`, sapatos `#6044`, camisa `#4958`, cabelo `#1066`, puffle preto `#752` e fundo `#9236`.
- **Animação de dança dos puffles:** corrigido `drawPenguin.js` com `itemFrame()` e `danceChains` seguindo exatamente `crumbs/en/penguin.json` (ação `26`: introdução + loop contínuo de `#752` em `17..19`, `#756` em `7..23` e `#757` em `7..160`), além de loop contínuo para os demais puffles.
- **Jornal, avaliações e contato:** atualizados foto e texto da Reportagem em `Newspaper.jsx` para o novo visual do Rob; o botão **X** na Reportagem agora fecha o jornal inteiro. Removido o texto e ícone “via Discord” das avaliações em `ClientMail.jsx`, `RoomOverlays.jsx` e `ClientFlyer.jsx`. Atualizada a frase de contato em `src/data/portfolio.js` para “Seus vídeos e ideias merecem o melhor tratamento.” (PT/EN) e ocultado “Correio do Rob” no modo Interativo.
- **Inventário do visitante:** removidos o Puffle da Cadence (`#1235`) e os fundos `#9285`, `#9295` e `#9238` (junto aos 10 arquivos de mídia derivados), totalizando **518 itens** (481 peças animadas, 12 puffles, 16 cores e 21 fundos).

### Validação

- `npm run build`, `node scripts/test-routes.mjs`, `node scripts/test-room-motion.mjs`, `node scripts/test-room-audio.mjs` e `node scripts/test-visitor.mjs` passaram todos sem erros. Site publicado e online na Vercel.

## 78. Catálogos, favicon e jornal do portfólio — 19/12/2026

Alterações registradas no commit `b394850` da branch `club-penguin`.

- **Livros abertos.** Em `src/components/IslandReader.css`, o modo Interativo usa 85,5% da largura interna da sala e proporção 1,58 quando o quadro tem pelo menos 790 px. As miniaturas e os espaçamentos foram ajustados para deixar a barra inferior visível. As capas e o layout compacto mantêm suas dimensões.
- **Vídeos e Shorts.** Em `ProjectCatalog.jsx` e `ProjectCatalog.css`, foram removidas as câmeras do cabeçalho e da página “Em breve” nos dois modos. Vídeos usa a faixa verde e o botão “Voltar aos catálogos” com o mesmo filtro de cor, inclusive no hover. Shorts mantém o azul original.
- **Favicon.** `index.html` usa `assets/favicon-puffle.png`, imagem original de 240 × 240 do puffle preto recuperada do commit `d880267`.
- **Jornal.** A matéria existente em `src/components/Newspaper.jsx` foi reescrita em PT e EN. “Luz, câmera... pinguinando!” brinca com o duplo sentido de shorts e apresenta a estreia do portfólio com nove cortes de anaxts9. A foto abre os catálogos. Foram conferidos o build e o espaço acima do rodapé nos dois idiomas.

## 79. Criador temporário de pinguins para clientes — 19/12/2026

### Onde editar e publicar

- **Link público para enviar aos clientes** — https://criador-de-pinguins-rob.vercel.app/ (sem o trecho `#p=`, que identifica um visual).
- **Repositório privado independente** — https://github.com/robbribeiro/pinguim-do-rob em `D:\workspace\pinguim-do-rob`. A branch `main` está ligada ao [projeto criador-de-pinguins-rob na Vercel](https://vercel.com/robbribeiros-projects/criador-de-pinguins-rob). A publicação de produção do commit `ae2fb43` ficou em estado READY e o catálogo abriu sem login.
- **Atualizações.** Trabalhar nessa pasta, executar `npm ci`, `npm run build` e, para conferir localmente, `npm run preview`. O build executa `build.mjs` e `test.mjs`. Publicar pelo GitHub na `main` para acionar a Vercel. O projeto anterior da Vercel chamado `pinguim-do-rob` ficou sem vínculo após a tentativa interrompida de envio direto.
- **Origem dos recursos.** A pasta `provador/` do portfólio foi registrada no commit `dad1b63`. Ela contém a versão de preparação com acesso ao acervo bruto. Alterações ali não são sincronizadas automaticamente com o repositório independente. Para regenerar o catálogo, executar `node provador/prepare.mjs` na raiz do portfólio e revisar `provador/audit.json`. Para atualizar o acervo publicado, manter `catalog.json`, `acervo.json` e os quatro pacotes `acervo-1.bin` a `acervo-4.bin` consistentes. O build independente extrai os recursos para `dist/`. O WhatsApp do criador está definido em seu próprio `build.mjs`.

### Como receber e integrar um visual

1. O cliente escolhe as peças, informa um apelido opcional e toca em **Concluir**. Pode copiar o link, abrir o WhatsApp com a mensagem preenchida ou baixar o cartão em PNG. O cliente confirma o envio. Não há cadastro nem banco de dados.
2. Guardar o link completo recebido. O fragmento `#p=` contém os IDs e `&n=` contém o apelido, quando informado. Quem recebe o link pode abrir a montagem. O navegador guarda o último visual localmente. O nome do PNG também inclui o código das peças.
3. Na pasta do repositório independente, executar `node recuperar.mjs "LINK_COMPLETO"` com o link entre aspas ou um código como `5-9236-6044-224-3158-101-1066-752-500`. O comando funciona mesmo após retirar o site do ar e apenas exibe os dados. Na raiz do portfólio, `node provador/recuperar.mjs "LINK_COMPLETO"` também verifica a existência dos sprites locais após preparar o catálogo.
4. Para adicionar um cliente, conferir os IDs, as camadas do cartão e as animações antes de editar `src/data/portfolio.js` e as salas. Algumas peças só têm imagem de cartão. Verificar as poses na ilha e importar os arquivos necessários. Fundos e pins aparecem no cartão. Até esta atualização, nenhum cliente novo foi integrado pelo criador.

### Inventário e testes

O criador usa 5.245 opções originais, incluindo 16 cores, 18 puffles, 407 fundos e 458 pins e bandeiras. O inventário do visitante do portfólio continua com 518 opções. O preparo exclui imagens ausentes, vazias e retratos fixos que cobrem o personagem. Peças com apenas a camada traseira visível foram preservadas. Cabelo e chapéu usam a mesma posição, assim como puffles e itens de mão.

Foram testados o carregamento de 10.510 referências de imagem, a troca de peças, o desfazer, a recuperação de um visual com nove escolhas após limpar o armazenamento local e a geração da mensagem de WhatsApp sem envio. Os testes cobriram computador e celular. A sobreposição visual de todas as combinações possíveis não foi verificada.
