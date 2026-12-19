import { useEffect, useMemo, useRef, useState } from "react";
import { failedRooms, loadRoomArt, roomArt } from "../engine/roomArt.js";
import { RoomMotion } from "../engine/roomMotion.js";
import { ArrowLeft, Clapperboard, Coffee, Mail, BookOpen, Wrench, Copy, Trash2 } from "lucide-react";
import GameDock from "./GameDock";
import { ROOMS, VIRTUAL_H, VIRTUAL_W } from "../rooms/roomsConfig";
import { angleToDir, walkRoute, pointInPolygon } from "../engine/geometry";
import { drawPenguin, FPS, actionLength, equippedAction } from "../engine/drawPenguin";
import DraggablePlayerCard, { Portrait } from "./DraggablePlayerCard";
import { HERO_PHRASES } from "../data/portfolio";
import { sfx } from "../utils/sfx";
import audio from "../engine/audio.json";

const sprites = new Map();
function getSprite(key) {
  if (!sprites.has(key)) {
    const img = new Image();
    img.src = "/media/ui/" + key + ".png";
    sprites.set(key, img);
  }
  return sprites.get(key);
}

function drawSprite(ctx, key, x, y, width) {
  const img = getSprite(key);
  if (!img.naturalWidth) return;
  const w = width ?? img.width;
  const h = w * img.height / img.width;
  ctx.drawImage(img, Math.round(x-w/2), Math.round(y-h/2), w, h);
}

export default function GameStage({
  onReturn,
  playerLook,
  setPlayerLook,
  scene,
  prevScene,
  onChangeScene,
  onOpenOverlay,
  hasOverlay,
  videoActive,
  lang,
  onLangChange,
  sfxEnabled,
  onToggleSfx,
  t,
  children,
}) {
  const room = ROOMS[scene] || ROOMS.plaza;
  const roomMotion = useMemo(() => new RoomMotion(room.atlas), [room]);

  const canvasRef = useRef(null);


  // Live mutable game state for 60fps canvas loop (zero React re-render lag!)
  const gameRef = useRef({
    px: room.defaultSpawn.x,
    py: room.defaultSpawn.y,
    tx: null,
    ty: null,
    dir: "S",
    state: "idle", // idle | walk | sit | wave | dance | throw | gong | cowbell
    animTick: 0,
    mouseX: 800,
    mouseY: 650,
    pendingOverlay: null,
    pendingRoom: null,
    emote: "",
    emoteUntil: 0,
    snowballs: [], // { sx, sy, tx, ty, t, dur }
    splats: [], // { x, y, until }
  });

  const playerLookRef = useRef(playerLook);
  playerLookRef.current = playerLook;

  const [playerCardOpen, setPlayerCardOpen] = useState(false);
  const playerCardOpenRef = useRef(playerCardOpen);
  playerCardOpenRef.current = playerCardOpen;

  const [menu, setMenu] = useState(null);
  const [snowballMode, setSnowballMode] = useState(false);
  const snowballModeRef = useRef(snowballMode);
  snowballModeRef.current = snowballMode;

  const [overTarget, setOverTarget] = useState(false);
  const [editorMode, setEditorMode] = useState(false);
  const editorModeRef = useRef(editorMode);
  editorModeRef.current = editorMode;
  const [editorPts, setEditorPts] = useState([]);
  const editorPtsRef = useRef(editorPts);
  editorPtsRef.current = editorPts;
  const [cursorCoords, setCursorCoords] = useState({ x: 0, y: 0 });
  const [copiedPoly, setCopiedPoly] = useState(false);

  useEffect(() => {
    setMenu(null);
    setPlayerCardOpen(false);
    setSnowballMode(false);
  }, [roomMotion, hasOverlay]);

  useEffect(() => {
    setOverTarget(false);
    roomMotion.hover(null);
  }, [roomMotion, hasOverlay, editorMode]);

  // Spawn penguin at door-matched entry point when changing rooms
  useEffect(() => {
    const r = ROOMS[scene] || ROOMS.plaza;
    const spawn = (prevScene && r.spawnFrom?.[prevScene]) || r.defaultSpawn;
    const g = gameRef.current;
    g.px = spawn.x;
    g.py = spawn.y;
    g.tx = null;
    g.ty = null;
    g.state = "idle";
    g.dir = "S";
    g.pendingOverlay = null;
    g.pendingRoom = null;
    g.snowballs = [];
    g.splats = [];
    setEditorPts([]);
  }, [scene, prevScene]);

  const speech = useRef(null);
  useEffect(() => {
    if (hasOverlay || editorMode || playerCardOpen) return;
    const speakers = room.npcs.filter(npc => npc.id === "rob-plaza" || npc.bubblePt);
    if (!speakers.length) return;
    const lines = HERO_PHRASES[lang] || HERO_PHRASES.pt;
    let index = Math.floor(Math.random() * lines.length);
    let turn = Math.floor(Math.random() * speakers.length);
    let timer;
    function schedule(min, spread) {
      timer = setTimeout(speak, min + Math.random() * spread);
    }
    function speak() {
      if (document.hidden) return schedule(6000, 9000);
      const npc = speakers[turn++ % speakers.length];
      const text = npc.id === "rob-plaza" ? lines[index++ % lines.length]
        : lang === "en" ? npc.bubbleEn : npc.bubblePt;
      speech.current = { npc, text, until: performance.now() + 4500 };
      // A lone speaker repeats less often than a conversation.
      schedule(speakers.length > 1 ? 16000 : 30000, 14000);
    }
    schedule(4500, 6500);
    return () => {
      clearTimeout(timer);
      speech.current = null;
    };
  }, [room, lang, hasOverlay, editorMode, playerCardOpen]);

  useEffect(() => {
    loadRoomArt(room.atlas);
  }, [room.atlas]);

  useEffect(() => {
    if (sfxEnabled) return sfx.enter(room.atlas);
  }, [room.atlas, sfxEnabled]);

  // Trigger penguin action (wave, dance, sit)
  const triggerAction = (act, direction) => {
    setMenu(null);
    setSnowballMode(false);
    const g = gameRef.current;
    g.tx = null;
    g.ty = null;
    g.pendingOverlay = null;
    g.pendingRoom = null;
    g.animTick = 0;
    const items = playerLookRef.current.items;
    const action = equippedAction(act, items);
    if (act === "sit") {
      g.state = "sit";
      g.fixedSit = Boolean(direction);
      g.dir = direction ?? angleToDir(g.mouseX - g.px, g.mouseY - g.py);
    } else {
      g.state = action === "dance" && g.state === "dance" ? "idle" : action;
      g.dir = "S";
      if (action === "wave") {
        for (const item of items) if (audio.props[item]?.frame === 25) sfx.effect(item);
      }
    }
  };

  // Authentic Club Penguin Keyboard Shortcuts:
  // - F2 toggles Room Editor
  useEffect(() => {
    const onKeyDown = (e) => {
      if (hasOverlay || e.isComposing) return;
      if (e.key === "F2") {
        e.preventDefault();
        setEditorMode((v) => !v);
        return;
      }
      if (e.target.closest?.("input,textarea,select,[contenteditable=true]")) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (e.repeat && ["w", "d", "e", "t"].includes(k)) return;
      if (k === "escape") {
        setMenu(null);
        setSnowballMode(false);
        setPlayerCardOpen(false);
      } else if (k === "d") {
        e.preventDefault();
        triggerAction("dance");
      } else if (k === "w") {
        e.preventDefault();
        triggerAction("wave");
      } else if (k === "s") {
        e.preventDefault();
        triggerAction("sit");
      } else if (k === "t") {
        e.preventDefault();
        if (menu === "emotes") return sendEmote(19);
        setMenu(null);
        setSnowballMode((v) => !v);
      } else if (k === "e") {
        e.preventDefault();
        setSnowballMode(false);
        setMenu(v => v === "emotes" ? null : "emotes");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hasOverlay, menu]);

  // =====================================================================
  // MAIN 60FPS GAME UPDATE + STEPPED 24FPS SPRITE RENDERER
  // =====================================================================
  useEffect(() => {
    const canvas = canvasRef.current;
    // Keep the last room frame while the player uses the compositor.
    if (!canvas || videoActive) return;
    const ctx = canvas.getContext("2d");

    let rafId = 0;
    let last = performance.now();
    // Track the displayed surface, including orientation changes, without a layout read per frame.
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let width = canvas.clientWidth, height = canvas.clientHeight;
    const observer = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
    });
    observer.observe(canvas);
    const loop = (now) => {
      if (hasOverlay && now - last < 120) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;


      const r = ROOMS[scene] || ROOMS.plaza;
      const g = gameRef.current;

      // Keep the animation clock on the character across React rerenders.
      const previousTick = g.animTick;
      g.animTick += dt * FPS;
      // Item sound cues are 1-based. Even when a frame is skipped, fire just once.
      const cue = audio.props[g.state]?.start;
      if (cue) {
        const items = playerLookRef.current.items;
        if (items.length !== 1 || items[0] !== g.state) g.state = "idle";
        else if (previousTick < cue - 1 && g.animTick >= cue - 1) sfx.effect(g.state);
      }
      if (actionLength[g.state] && g.animTick >= actionLength[g.state]) {
        g.state = "idle";
        g.animTick = 0;
      }

      // 1. Movement & 8-Direction Mouse-Tracking Gaze
      if (g.tx !== null && g.ty !== null && !hasOverlay) {
        const dx = g.tx - g.px;
        const dy = g.ty - g.py;
        const dist = Math.hypot(dx, dy);
        const speed = 295; // virtual px / sec (authentic CP walking speed!)

        if (dist <= 6) {
          g.px = g.tx;
          g.py = g.ty;
          const next = g.route.shift();
          if (next) {
            g.tx = next.x;
            g.ty = next.y;
          } else {
            g.ty = null;
            g.tx = null;
            g.state = "idle";

            // Check if walked onto a door trigger or pending action
            if (g.pendingRoom) {
              const nextR = g.pendingRoom;
              g.pendingRoom = null;
              onChangeScene(nextR);
            }
          }
        } else {
          const step = Math.min(dist, speed * dt);
          g.px += (dx / dist) * step;
          g.py += (dy / dist) * step;
          g.dir = angleToDir(dx, dy);
          if (g.state !== "walk") g.animTick = 0;
          g.state = "walk";

          // Check live polygon door triggers as penguin steps into them!
          for (const tr of r.triggers || []) {
            if (tr.polygon && pointInPolygon([g.px, g.py], tr.polygon)) {
              g.tx = null;
              g.ty = null;
              g.pendingRoom = null;
              g.state = "idle";
              onChangeScene(tr.targetRoom);
              break;
            }
          }
        }
      } else if ((g.state === "idle" || (g.state === "sit" && !g.fixedSit)) && !hasOverlay) {
        // ICONIC 1:1 MECHANIC: Penguin rotates across 8 directions to follow mouse cursor!
        g.dir = angleToDir(g.mouseX - g.px, g.mouseY - g.py);
      }

      if (!hasOverlay && g.tx === null && g.pendingOverlay && now >= g.pendingOverlay.readyAt) {
        const { overlay } = g.pendingOverlay;
        g.pendingOverlay = null;
        onOpenOverlay(overlay);
      }

      // 2. Update flying parabolic snowballs
      for (let i = g.snowballs.length - 1; i >= 0; i--) {
        const b = g.snowballs[i];
        if (b.t < 0 && g.state !== "throw") {
          g.snowballs.splice(i, 1);
          continue;
        }
        b.t += dt;
        if (b.t >= b.dur) {
          g.splats.push({ x: b.tx, y: b.ty, until: now + 3500 });
          g.snowballs.splice(i, 1);
        }
      }
      g.splats = g.splats.filter((s) => s.until > now);

      // =====================================================================
      // RENDER 1520 x 960 SCENE
      // =====================================================================
      const dpr = window.devicePixelRatio || 1;
      const targetW = Math.max(1, Math.min(VIRTUAL_W, Math.round(width * dpr)));
      const targetH = Math.max(1, Math.min(VIRTUAL_H, Math.round(height * dpr)));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(targetW / VIRTUAL_W, 0, 0, targetH / VIRTUAL_H, 0, 0);
      ctx.clearRect(0, 0, VIRTUAL_W, VIRTUAL_H);

      // A. Room Background
      const art = roomArt.get(r.atlas);
      if (art) {
        const door = g.pendingRoom && !hasOverlay && r.triggers.find(tr => tr.targetRoom === g.pendingRoom)?.id;
        roomMotion.update(now, motion.matches, door);
        art.drawBackground(ctx, roomMotion);
      } else {
        ctx.fillStyle = "#0b3d70";
        ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
        ctx.save();
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.font = '700 32px "Burbank Small", Arial, sans-serif';
        ctx.fillText(failedRooms.has(r.atlas)
          ? (lang === "pt" ? "Falha ao carregar. Recarregue a página." : "Room unavailable. Reload the page.")
          : (lang === "pt" ? "Carregando…" : "Loading…"), VIRTUAL_W / 2, 220);
        ctx.restore();
      }

      // C. Snowball splats
      for (const sp of g.splats) {
        const alpha = Math.min(0.85, (sp.until - now) / 1500);
        ctx.save();
        ctx.globalAlpha = alpha;
        drawSprite(ctx, "snowball-ground", sp.x, sp.y);
        ctx.restore();
      }

      // D. Y-SORTED RENDER QUEUE (Foreground Props + NPC Penguins + Player Penguin!)
      const renderables = art ? art.props(ctx, roomMotion) : [];

      for (const npc of r.npcs || []) {
        const npcScale = 0.84 + (npc.y / VIRTUAL_H) * 0.28;
        renderables.push({
          depthY: npc.y,
          draw: () => {
            drawPenguin(
              ctx,
              {
                x: npc.x,
                y: npc.y,
                scale: npcScale,
                dir: npc.dir || "S",
                state: npc.state || "idle",
                colorId: npc.colorId || "pink",
                items: npc.items || [],
              },
              Math.floor(now * FPS / 1000)
            );
          },
        });
      }

      const pScale = 0.84 + (g.py / VIRTUAL_H) * 0.28;
      renderables.push({
        depthY: g.py,
        draw: () => {
          drawPenguin(
            ctx,
            {
              x: g.px,
              y: g.py,
              scale: pScale,
              dir: g.dir,
              state: g.state,
              colorId: playerLookRef.current.colorId,
              items: playerLookRef.current.items,
              isPlayer: true,
              selected: playerCardOpenRef.current,
            },
            Math.floor(g.animTick)
          );
        },
      });

      renderables.sort((a, b) => a.depthY - b.depthY);
      for (const item of renderables) item.draw();

      // Yukon draws name tags above the room, independently of character scale.
      ctx.save();
      ctx.font = '24px "Penguin Arial", Arial, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#000";
      for (const npc of r.npcs || []) {
        if (npc.name && !npc.hideName) ctx.fillText(npc.name, npc.x, npc.y + 40);
      }
      ctx.restore();

      // E. Speech & Emote Bubbles (always drawn crisp above penguins!)
      if (speech.current?.until > now) {
        const { npc, text } = speech.current;
        drawSpeechBubble(ctx, npc.x, npc.y - 95, text);
      }
      if (g.emote && g.emoteUntil > now) {
        drawEmoteBubble(ctx, g.px, g.py - 102 * pScale, g.emote);
      }

      // F. Parabolic Flying Snowballs + Ground Shadows!
      for (const b of g.snowballs) {
        if (b.t < 0) continue;
        const u = Math.min(1, b.t / b.dur);
        const cx = b.sx + (b.tx - b.sx) * u;
        const groundY = b.sy + (b.ty - b.sy) * u;
        const arcHeight = b.height * (1 - u) + 4 * u * (1 - u) * b.arc;

        drawSprite(ctx, "snowball-shadow", cx, groundY);
        drawSprite(ctx, "snowball-ball", cx, groundY - arcHeight);
      }

      // G. Classic Snowball Crosshair Reticle
      if (snowballModeRef.current && !hasOverlay) {
        drawSprite(ctx, "crosshair", g.mouseX, g.mouseY);
      }

      // H. Live F2 Room Builder / Polygon Inspector Overlay!
      if (editorModeRef.current) {
        drawEditorOverlay(ctx, r, editorPtsRef.current, g.mouseX, g.mouseY);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => { observer.disconnect(); cancelAnimationFrame(rafId); };
  }, [scene, roomMotion, hasOverlay, videoActive, lang, t, onChangeScene, onOpenOverlay]);

  // Convert DOM client (x, y) to 1520 x 960 virtual coordinates
  const toVirtual = (clientX, clientY) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 800, y: 650, rect: null };
    return {
      x: ((clientX - rect.left) / rect.width) * VIRTUAL_W,
      y: ((clientY - rect.top) / rect.height) * VIRTUAL_H,
      rect,
    };
  };

  const findHitObject = (vx, vy, touch = false) => {
    const g = gameRef.current;
    // 1. Check the visitor's penguin
    const pScale = 0.84 + (g.py / VIRTUAL_H) * 0.28;
    if (Math.abs(vx - g.px) < 39 * pScale && vy <= g.py + 15 && vy >= g.py - 95 * pScale) {
      return { kind: "player" };
    }
    // 2. Check NPCs
    for (const npc of room.npcs || []) {
      const sc = 0.84 + (npc.y / VIRTUAL_H) * 0.28;
      if (Math.abs(vx - npc.x) < 39 * sc && vy <= (npc.hitBottom ?? npc.y + 15) && vy >= npc.y - 95 * sc) {
        return { kind: "npc", npc };
      }
    }
    // Keep the larger portfolio targets on touch screens and on the club sign.
    const art = roomArt.get(room.atlas);
    const effect = art?.hitTest(vx, vy);
    const inside = b => b && vx >= b.x && vx <= b.x + b.w && vy >= b.y && vy <= b.y + b.h;
    for (const tr of room.triggers || []) {
      if (effect === tr.id || ((!art || touch || tr.id === "door-club") && inside(tr.hitBox))) {
        return { kind: "trigger", tr, effect: tr.id };
      }
    }
    // The register and phone have separate animations on the same contact counter.
    for (const it of room.interactables || []) {
      if (effect === it.id || ((!art || touch || it.id !== "cafe-chalkboard") && inside(it.hitBox))) {
        if (!it.walkTarget && !it.overlay) return { kind: "prop", effect: it.id };
        return { kind: "interactable", it, effect: effect ?? it.id };
      }
    }
    return effect ? { kind: "prop", effect } : null;
  };

  const handlePointerMove = (e) => {
    const { x, y } = toVirtual(e.clientX, e.clientY);
    gameRef.current.mouseX = x;
    gameRef.current.mouseY = y;
    if (editorMode) {
      setCursorCoords({ x: Math.round(x), y: Math.round(y) });
    }
    if (hasOverlay || editorMode || e.pointerType === "touch") return;
    const hit = findHitObject(x, y);
    roomMotion.hover(hit?.effect ?? null, performance.now());
    setOverTarget(hit?.kind === "npc" ? !!hit.npc.onClickOverlay : !!hit);
  };

  const handleCanvasClick = (e) => {
    if (hasOverlay) return;
    setMenu(null);

    const { x, y } = toVirtual(e.clientX, e.clientY);
    const g = gameRef.current;

    // F2 Room Editor Mode: record clicked polygon vertex!
    if (editorMode) {
      setEditorPts((prev) => [...prev, [Math.round(x), Math.round(y)]]);
      return;
    }

    // Snowball Mode: throw parabolic snowball!
    if (snowballMode) {
      const dist = Math.hypot(x - g.px, y - g.py);
      const dur = Math.max(0.32, Math.min(0.75, dist / 950));
      g.tx = null;
      g.ty = null;
      g.dir = angleToDir(x - g.px, y - g.py);
      g.pendingRoom = null;
      g.pendingOverlay = null;
      g.state = "throw";
      g.animTick = 0;
      g.snowballs = g.snowballs.filter(ball => ball.t >= 0);
      const facing = g.dir === "S" || g.dir === "SW" ? 1 : g.dir === "E" || g.dir === "SE" ? -1 : 0;
      const scale = 0.84 + (g.py / VIRTUAL_H) * 0.28;
      g.snowballs.push({
        sx: g.px + facing * 64 * scale,
        sy: g.py,
        height: 70 * scale,
        tx: x,
        ty: y,
        t: -20 / FPS,
        dur,
        arc: Math.max(60, dist * 0.26),
      });
      setSnowballMode(false);
      return;
    }

    const touch = e.nativeEvent.pointerType === "touch" || matchMedia("(hover: none)").matches;
    const hit = findHitObject(x, y, touch);
    const readyAt = roomMotion.click(hit?.effect, performance.now(), touch);
    if (hit?.kind === "player") {
      setPlayerCardOpen((v) => !v);
      return;
    }
    if (hit?.kind === "npc") {
      if (hit.npc.onClickOverlay) onOpenOverlay(hit.npc.onClickOverlay);
      return;
    }
    const propTarget = room.propTargets?.[hit?.effect];
    if (hit?.kind === "prop" && !propTarget) return;
    const target = hit?.tr?.walkTarget ?? hit?.it?.walkTarget ?? propTarget ?? { x, y };
    const route = walkRoute(room, { x: g.px, y: g.py }, target);
    if (!route.length) return;
    const first = route.shift();
    g.route = route;
    g.tx = first.x;
    g.ty = first.y;
    g.pendingRoom = hit?.tr?.targetRoom ?? null;
    g.pendingOverlay = hit?.it?.overlay ? { overlay: hit.it.overlay, readyAt } : null;
  };

  const sendEmote = (em) => {
    setMenu(null);
    if (audio.emotes[em]) sfx.effect(audio.emotes[em]);
    const g = gameRef.current;
    g.emote = em;
    g.emoteUntil = performance.now() + 3200;
  };

  const copyEditorPolygon = () => {
    const json = JSON.stringify(editorPts);
    navigator.clipboard?.writeText(json);
    setCopiedPoly(true);
    setTimeout(() => setCopiedPoly(false), 1800);
  };

  return (
    <main className="portfolio-stage">
      <header className="mobile-brand">
        <div className="brand-avatar" aria-hidden="true"><Portrait playerLook={{ colorId:"black", items:["4046","headphones","clapper"] }} /></div>
        <div><h1>ROB</h1><p>{t.role}</p></div>
      </header>
      <nav className="portfolio-links" aria-label={lang === "pt" ? "Portfólio" : "Portfolio"}>
        <button type="button" className="return-guide" onClick={onReturn} autoFocus>
          <ArrowLeft aria-hidden="true"/><span>{lang === "pt" ? "Voltar ao portfólio" : "Back to portfolio"}</span>
        </button>
        {[
          ["books", t.projectsTitle, Clapperboard],
          ["clients", t.clientsTitle, Coffee],
          ["contact", t.buildings.loja.sub, Mail],
        ].map(([key,label,Icon]) =>
          <button key={key} type="button" onClick={() => onOpenOverlay(key)}>
            <Icon aria-hidden="true" />{label}
          </button>
        )}
      </nav>
      {/* =====================================================================
          19:12 AUTHENTIC CLUB PENGUIN FLASH GAME STAGE (1520 x 960)
          ===================================================================== */}
      <div
        onClick={handleCanvasClick}
        className={`cp-frame relative aspect-[19/12] w-full max-w-[1280px] overflow-hidden rounded-2xl bg-[#004e8c] select-none ${
          snowballMode ? "cursor-none" : overTarget ? "cursor-pointer" : "cursor-default"
        }`}
      >
        <canvas role="img" aria-label={lang === "pt" ? room.namePt : room.nameEn} ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => { roomMotion.hover(null); setOverTarget(false); }}
          className="block h-full w-full" />

        <div className="absolute left-[2%] top-[2%] z-30 flex gap-1" onClick={e => e.stopPropagation()}>
          <button type="button" className="game-tool game-news" title="Club Penguin Times"
            onClick={() => onOpenOverlay("news")} />
          <button type="button" className="game-tool game-mail" title={lang === "pt" ? "Cartas dos clientes" : "Client postcards"}
            onClick={() => onOpenOverlay("mail")} />
        </div>

        {/* Room editor and visitor wardrobe */}
        <div
          className="absolute right-2.5 top-2.5 z-35 flex items-center gap-1.5 sm:right-3.5 sm:top-3.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => {
              setEditorMode((v) => !v);
            }}
            title="Editor de Sala (F2)"
            className={`cp-card hidden h-9 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-extrabold transition sm:flex sm:h-10 ${
              editorMode ? "bg-lime-300 text-slate-950" : "bg-slate-900/85 text-sky-200 hover:bg-slate-900"
            }`}
          >
            <Wrench className="h-3.5 w-3.5" />
            <span>{editorMode ? "F2 ON" : "F2"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPlayerCardOpen((v) => !v);
            }}
            className="cp-card flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 px-2.5 text-slate-950 transition hover:-translate-y-0.5 sm:h-10 sm:px-3"
          >
            <span className="font-display text-sm leading-none font-extrabold sm:text-base">{lang === "pt" ? "Meu pinguim" : "My penguin"}</span>
          </button>
        </div>

        {/* F2 LIVE ROOM BUILDER HUD PANEL */}
        {editorMode && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="cp-card absolute right-3 top-15 z-45 w-72 rounded-xl bg-slate-950/92 p-3 text-xs text-slate-100 backdrop-blur-md"
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-1.5 font-bold text-lime-300">
              <span>Editor de Sala ({scene})</span>
              <span className="font-mono-tab text-sky-300">
                {cursorCoords.x}, {cursorCoords.y}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-slate-300">
              Clique na tela para marcar pontos de um novo polígono e copie para{" "}
              <code className="text-amber-300">src/rooms/roomsConfig.js</code>.
            </p>
            <div className="mt-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={copyEditorPolygon}
                disabled={editorPts.length === 0}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-lime-400 px-2 py-1.5 font-extrabold text-slate-950 disabled:opacity-40"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{copiedPoly ? "Copiado!" : `Copiar (${editorPts.length} pts)`}</span>
              </button>
              <button
                type="button"
                onClick={() => setEditorPts([])}
                className="flex cursor-pointer items-center justify-center rounded-lg bg-rose-500 p-1.5 text-white"
                title="Limpar pontos"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* DRAGGABLE CLASSIC CLUB PENGUIN PLAYER CARD */}
        {playerCardOpen && !hasOverlay && (
          <DraggablePlayerCard
            playerLook={playerLook}
            onChangeLook={setPlayerLook}
            lang={lang}
            onClose={() => setPlayerCardOpen(false)}
          />
        )}

        {/* =====================================================================
            AUTHENTIC BOTTOM CLUB PENGUIN DOCK + MAP + ROOM CATALOG
            ===================================================================== */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex items-end justify-between"
          onClick={e => e.stopPropagation()}
        >
          <button type="button" title={t.mapBtn} className="game-tool game-map"
            onClick={() => onOpenOverlay("map")} />
          <GameDock {...{
            lang, t, scene, menu, setMenu, sendEmote, triggerAction, snowballMode, setSnowballMode,
            playerCardOpen, setPlayerCardOpen,
            onChangeScene, onLangChange, sfxEnabled, onToggleSfx, onOpenOverlay,
          }} />
          {/* Bottom-Right Room Catalog Icon (Penguin Style / Projects / Menu) */}
          <div className="mb-1 mr-1 flex w-[11%] shrink-0 justify-end sm:mb-3 sm:mr-3">
            {room.catalog?.sprite ? (
              <button type="button" className="game-tool shop-catalog"
                title={lang === "pt" ? "Catálogos de vídeos e shorts" : "Videos and Shorts catalogs"}
                onPointerEnter={() => roomMotion.hover(room.catalog.sprite, performance.now())}
                onPointerLeave={() => roomMotion.hover(null)}
                onFocus={() => roomMotion.hover(room.catalog.sprite, performance.now())}
                onBlur={() => roomMotion.hover(null)}
                onClick={() => onOpenOverlay(room.catalog.overlay)} />
            ) : room.catalog && (
              <button
                type="button"
                onClick={() => onOpenOverlay(room.catalog.overlay)}
                className={`cp-card pointer-events-auto flex h-10 w-full max-w-14 cursor-pointer flex-col items-center justify-center rounded-xl bg-gradient-to-b text-slate-950 transition hover:-translate-y-1 sm:h-13 sm:w-14 ${
                  room.catalog.theme === "lime"
                    ? "from-lime-300 to-emerald-500"
                    : "from-amber-300 to-orange-500"
                }`}
              >
                <BookOpen className="h-4 w-4 stroke-[2.4] sm:h-5 sm:w-5" />
                <span className="font-display text-[8px] leading-none font-extrabold uppercase sm:text-[9px]">
                  {t[room.catalog.labelKey]}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Portfolio Overlays (Projects, Clients, Contact, Map) */}
        {children}
      </div>

      {/* Concise Controls Legend under the Game Viewport */}
      <p className="touch-hint">{t.plazaHintMobile}</p>
      <p className="key-hint mt-2 text-center text-[11px] font-semibold text-sky-100/85 sm:text-xs">
        {lang === "pt"
          ? "Clique para andar • [D] Dançar • [W] Acenar • [S] Sentar (8 direções) • [T] Bola de Neve • [E] Emotes • [F2] Editor de Sala"
          : "Click to walk • [D] Dance • [W] Wave • [S] Sit (8-dir) • [T] Snowball • [E] Emotes • [F2] Room Editor"}
      </p>
    </main>
  );
}

/* =====================================================================
   Canvas UI Helpers (Bubbles, Crosshair, F2 Room Editor)
   ===================================================================== */
// Original nine-slice margins keep the outline and pointer at native size.
function drawSpeechBubble(ctx, x, y, text) {
  const body = getSprite("balloon");
  const tail = getSprite("balloon-text");
  if (!body.naturalWidth || !tail.naturalWidth) return;
  ctx.save();
  ctx.font = '24px "Burbank Small", Arial, sans-serif';
  const width = 256;
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? line + " " + word : word;
    if (line && ctx.measureText(next).width > width - 28) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  lines.push(line);
  const height = 42 + 23 * (lines.length - 1);
  ctx.translate(Math.round(x - width / 2), Math.round(y - height));
  function strip(img, sy, sh, dy, dh, right) {
    const w = img.naturalWidth;
    ctx.drawImage(img, 0, sy, 15, sh, 0, dy, 15, dh);
    ctx.drawImage(img, 15, sy, w - 15 - right, sh, 15, dy, width - 15 - right, dh);
    ctx.drawImage(img, w - right, sy, right, sh, width - right, dy, right, dh);
  }
  strip(body, 0, 15, 0, 15, 15);
  strip(body, 15, body.naturalHeight - 30, 15, height - 30, 15);
  strip(body, body.naturalHeight - 15, 15, height - 15, 15, 15);
  strip(tail, 0, 40, height, 40, 110);
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((part, i) => ctx.fillText(part, width / 2, 29 + i * 23));
  ctx.restore();
}

function drawEmoteBubble(ctx, x, y, emote) {
  const centerX = Math.max(65, Math.min(VIRTUAL_W - 65, x - 31));
  const centerY = Math.max(35, y - 30);
  drawSprite(ctx, "balloon", centerX, centerY);
  drawSprite(ctx, "balloon-emote", centerX, centerY + 31);
  drawSprite(ctx, "emotes-" + emote, centerX, centerY);
}

function drawPoly(ctx, poly, fill, stroke) {
  if (!poly || poly.length < 2) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(poly[0][0], poly[0][1]);
  for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
  if (poly.length >= 3) ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  for (const [px, py] of poly) {
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = stroke;
    ctx.fill();
  }
  ctx.restore();
}

function drawEditorOverlay(ctx, room, pts, mx, my) {
  // Green: walkPolygon
  drawPoly(ctx, room.walkPolygon, "rgba(34, 197, 94, 0.18)", "#22c55e");
  // Red: obstacles
  for (const obs of room.obstacles || []) {
    drawPoly(ctx, obs, "rgba(239, 68, 68, 0.25)", "#ef4444");
  }
  // Yellow: door triggers
  for (const tr of room.triggers || []) {
    if (tr.polygon) drawPoly(ctx, tr.polygon, "rgba(250, 204, 21, 0.28)", "#facc15");
    if (tr.hitBox) {
      ctx.strokeStyle = "rgba(250, 204, 21, 0.7)";
      ctx.lineWidth = 2;
      ctx.strokeRect(tr.hitBox.x, tr.hitBox.y, tr.hitBox.w, tr.hitBox.h);
    }
  }
  // Purple: interactables
  for (const it of room.interactables || []) {
    if (it.hitBox) {
      ctx.strokeStyle = "#c084fc";
      ctx.lineWidth = 2;
      ctx.strokeRect(it.hitBox.x, it.hitBox.y, it.hitBox.w, it.hitBox.h);
    }
  }
  // Cyan: user-drawn new polygon points
  if (pts.length > 0) {
    drawPoly(ctx, pts, "rgba(56, 189, 248, 0.22)", "#38bdf8");
  }
  // Cursor crosshair
  ctx.save();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(mx - 10, my);
  ctx.lineTo(mx + 10, my);
  ctx.moveTo(mx, my - 10);
  ctx.lineTo(mx, my + 10);
  ctx.stroke();
  ctx.restore();
}

