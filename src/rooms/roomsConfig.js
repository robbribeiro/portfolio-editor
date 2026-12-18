import layouts from "./layouts.json" with { type: "json" };

export const VIRTUAL_W = 1520;
export const VIRTUAL_H = 960;

const rob = {
  name: "ROB",
  colorId: "black",
  dir: "S",
  items: ["reindeer"],
};

const anaxts9 = {
  name: "anaxts9",
  colorId: "pink",
  onClickOverlay: "clients",
};

export const ROOMS = {
  plaza: {
    id: "plaza",
    namePt: "Centro",
    nameEn: "Town Center",
    atlas: "town",
    defaultSpawn: { x: 800, y: 690 },
    spawnFrom: {
      cafe: { x: 575, y: 542 },
      "dance-club": { x: 712, y: 534 },
      loja: { x: 1050, y: 560 },
    },
    triggers: [
      {
        id: "door-cafe",
        targetRoom: "cafe",
        labelPt: "Entrar no Café (Clientes)",
        labelEn: "Enter Café (Clients)",
        hitBox: { x: 450, y: 293, w: 163, h: 208 },
        walkTarget: { x: 550, y: 448 },
      },
      {
        id: "door-club",
        targetRoom: "dance-club",
        labelPt: "Entrar no Dance Club (Projetos)",
        labelEn: "Enter Dance Club (Projects)",
        hitBox: { x: 645, y: 229, w: 244, h: 242 },
        walkTarget: { x: 693, y: 435 },
      },
      {
        id: "door-loja",
        targetRoom: "loja",
        labelPt: "Entrar na Loja (Contato)",
        labelEn: "Enter Gift Shop (Contact)",
        hitBox: { x: 992, y: 286, w: 115, h: 220 },
        walkTarget: { x: 1054, y: 485 },
      },
    ],
    interactables: [],
    npcs: [
      { ...rob, id: "rob-plaza", x: 1035, y: 631 },
      {
        ...anaxts9,
        id: "anaxts9-plaza",
        x: 520,
        y: 635,
        dir: "SE",
        bubblePt: "recomendo demais os cortes do ROB!",
        bubbleEn: "highly recommend ROB's edits!",
      },
    ],
  },

  "dance-club": {
    id: "dance-club",
    namePt: "Dance Club",
    nameEn: "Night Club",
    atlas: "dance",
    propTargets: { stairs: { x: 1324, y: 769 }, boiler: { x: 960, y: 420 } },
    defaultSpawn: { x: 315, y: 585 },
    triggers: [
      {
        id: "exit-club",
        targetRoom: "plaza",
        labelPt: "Sair para o Centro",
        labelEn: "Exit to Town Center",
        hitBox: { x: 74, y: 290, w: 196, h: 320 },
        walkTarget: { x: 210, y: 550 },
      },
    ],
    interactables: [
      {
        id: "dj-booth",
        labelPt: "Mesa de Edição / Projetos",
        labelEn: "DJ Deck / Video Projects",
        hitBox: { x: 430, y: 164, w: 455, h: 207 },
        walkTarget: { x: 650, y: 415 },
        overlay: "projects",
      },
    ],
    npcs: [
      // The mixer draws at depth 340. Keep the DJ and his feet behind it.
      { ...rob, id: "rob-dj", x: 657, y: 310, hideName: true, hitBottom: 310 },
      { ...anaxts9, id: "anaxts9-dance", x: 842, y: 668, state: "dance" },
    ],
  },

  cafe: {
    id: "cafe",
    namePt: "Cafeteria",
    nameEn: "Coffee Shop",
    atlas: "coffee",
    propTargets: { stairs: { x: 1255, y: 820 }, beans: { x: 1012, y: 643 } },
    defaultSpawn: { x: 730, y: 475 },
    catalog: { overlay: "clients", labelKey: "clientsTitle", theme: "amber" },
    triggers: [
      {
        id: "exit-cafe",
        targetRoom: "plaza",
        labelPt: "Sair para o Centro",
        labelEn: "Exit to Town Center",
        hitBox: { x: 691, y: 130, w: 161, h: 286 },
        walkTarget: { x: 756, y: 383 },
      },
    ],
    interactables: [
      {
        id: "cafe-chalkboard",
        labelPt: "Quadro de Clientes & Feedbacks",
        labelEn: "Clients & Feedback Board",
        hitBox: { x: 947, y: 146, w: 214, h: 395 },
        walkTarget: { x: 805, y: 467 },
        overlay: "clients",
      },
    ],
    npcs: [
      { ...rob, id: "rob-cafe", x: 370, y: 647 },
      {
        ...anaxts9,
        id: "anaxts9-cafe",
        x: 590,
        y: 565,
        dir: "SW",
        state: "sit",
        bubblePt: "clica em mim pra ver o feedback!",
        bubbleEn: "click me to read my feedback!",
      },
    ],
  },

  loja: {
    id: "loja",
    namePt: "Loja",
    nameEn: "Gift Shop",
    atlas: "shop",
    defaultSpawn: { x: 1036, y: 546 },
    catalog: { overlay: "books", sprite: "shop-catalog" },
    triggers: [
      {
        id: "exit-loja",
        targetRoom: "plaza",
        labelPt: "Sair para o Centro",
        labelEn: "Exit to Town Center",
        hitBox: { x: 990, y: 166, w: 190, h: 334 },
        walkTarget: { x: 1080, y: 451 },
      },
    ],
    interactables: [
      {
        id: "shop-register",
        labelPt: "Balcão de Orçamentos & Contato",
        labelEn: "Bookings & Contact Counter",
        hitBox: { x: 1170, y: 377, w: 325, h: 310 },
        walkTarget: { x: 1120, y: 650 },
        overlay: "contact",
      },
    ],
    npcs: [
      { ...rob, id: "rob-loja", x: 544, y: 635 },
      { ...anaxts9, id: "anaxts9-loja", x: 850, y: 666, dir: "SW" },
    ],
  },
};

for (const room of Object.values(ROOMS)) {
  const layout = layouts[room.atlas];
  room.walkPolygon = [[0,0],[VIRTUAL_W,0],[VIRTUAL_W,865],[0,865]];
  room.obstacles = layout.obstacles;
  room.triggers.forEach((door, index) => { door.polygon = layout.doors[index]; });
}

