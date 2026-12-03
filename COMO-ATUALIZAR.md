# Como atualizar o portfólio (`robrb`)

O site principal é o arquivo **`robrb — Portfólio de editor de vídeo.html`**.
Tudo o que você precisa editar fica no bloco **CONFIGURAÇÃO**, no início da tag `<script>`. Não é preciso mexer no HTML nem no CSS.

---

## 1. Adicionar um criador e os vídeos feitos para ele

1. Coloque os vídeos (`.mp4`) em `assets/videos/`.
2. Coloque as capas (`.jpg`/`.webp`) em `assets/thumbnails/`.
3. (Opcional) Coloque a foto do criador em `assets/images/`.
4. Preencha um bloco dentro de `CREATORS`:

```js
{
  id: "criador-01",
  name: "Nome do Criador",
  handle: "@usuario",
  avatar: "assets/images/criador-01.jpg",
  profile: "https://youtube.com/@usuario",        // opcional
  feedback: {
    text: "Mensagem real que o criador te enviou", // deixe "" para não exibir
    date: "12/11/2026",
    source: "discord"                              // "discord", "x" ou ""
  },
  videos: [
    { id: "c01-v01", ratio: "9:16", video: "assets/videos/criador-01-a.mp4", thumb: "assets/thumbnails/criador-01-a.jpg", link: "https://youtube.com/shorts/XXXX" },
    { id: "c01-v02", ratio: "16:9", video: "assets/videos/criador-01-b.mp4", thumb: "assets/thumbnails/criador-01-b.jpg", link: "https://youtube.com/watch?v=YYYY" }
  ]
}
```

- **Proporção do vídeo (`ratio`):** use `"9:16"` para vídeos verticais (Shorts/Reels/TikTok) ou `"16:9"` para vídeos horizontais (YouTube tradicional). O player ajusta automaticamente o tamanho e o alinhamento ao trocar de vídeo.
- **Mais vídeos do mesmo criador:** adicione mais itens em `videos`. As bolinhas e setas embaixo do player são criadas sozinhas.
- **Mais criadores:** duplique o bloco `{ ... }`.
- `video` aceita arquivo `.mp4` ou link do YouTube / Shorts.
- `link` é opcional e mostra "Abrir no YouTube / TikTok / Instagram ↗" embaixo do vídeo.

---

## 2. Contatos

No objeto `CONTACT`:

```js
const CONTACT = {
  discordUser: "rob.rb",
  discordUrl: "",   // se ficar vazio, o botão copia "rob.rb"; se preencher, abre o link
  xUrl: "https://x.com/robrb_",
  email: "robson040303@gmail.com"
};
```
