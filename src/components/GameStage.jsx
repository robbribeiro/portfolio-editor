import { useEffect, useRef, useState } from "react";
import { failedRooms, loadRoomArt, roomArt } from "../engine/roomArt.js";
import { ArrowLeft, Clapperboard, Coffee, Mail, BookOpen, Wrench, Copy, Trash2 } from "lucide-react";
import GameDock from "./GameDock";
import { ROOMS, VIRTUAL_H, VIRTUAL_W } from "../rooms/roomsConfig";
import { angleToDir, walkRoute, pointInPolygon } from "../engine/geometry";
import { drawPenguin, FPS, actionLength } from "../engine/drawPenguin";
import DraggablePlayerCard, { Portrait } from "./DraggablePlayerCard";
import { HERO_PHRASES } from "../data/portfolio";
import { sfx } from "../utils/sfx";

const sprites = new Map();
function drawSprite(ctx, key, x, y) {
  if (!sprites.has(key)) {
    const img = new Image();
    img.src = "/media/ui/" + key + ".png";
    sprites.set(key, img);
  }
  const img = sprites.get(key);
  if (img.naturalWidth) ctx.drawImage(img, Math.round(x-img.width/2), Math.round(y-img.height/2));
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
  lang,
  onLangChange,
  sfxEnabled,
  onToggleSfx,
  t,
  children,
}) {
  const room = ROOMS[scene] || ROOMS.plaza;


  const canvasRef = useRef(null);
  const chatInputRef = useRef(null);


  // Live mutable game state for 60fps canvas loop (zero React re-render lag!)
  const gameRef = useRef({
    px: room.defaultSpawn.x,
    py: room.defaultSpawn.y,
    tx: null,
    ty: null,
    dir: "S",
    state: "idle", // idle | walk | sit | wave | dance | throw
    animTick: 0,
    mouseX: 800,
    mouseY: 650,
    pendingOverlay: null,
    pendingRoom: null,
    clickRing: null, // { x, y, until }
    bubble: "",
    bubbleUntil: 0,
    emote: "",
    emoteUntil: 0,
    snowballs: [], // { sx, sy, tx, ty, t, dur }
    splats: [], // { x, y, until }
    flakes: Array.from({ length: 55 }, () => ({
      x: Math.random() * VIRTUAL_W,
      y: Math.random() * VIRTUAL_H,
      r: 2 + Math.random() * 2.8,
      vy: 35 + Math.random() * 55,
      vx: -18 + Math.random() * 36,
    })),
  });

  const playerLookRef = useRef(playerLook);
  playerLookRef.current = playerLook;

  const [playerCardOpen, setPlayerCardOpen] = useState(false);
  const playerCardOpenRef = useRef(playerCardOpen);
  playerCardOpenRef.current = playerCardOpen;

  const [chatText, setChatText] = useState("");
  const [menu, setMenu] = useState(null);
  const [snowballMode, setSnowballMode] = useState(false);
  const snowballModeRef = useRef(snowballMode);
  snowballModeRef.current = snowballMode;

  const [hoverLabel, setHoverLabel] = useState(null); // { text, xPct, yPct }
  const hoveredDoor = useRef(null);
  hoveredDoor.current = hoverLabel?.door;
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
    setHoverLabel(null);
  }, [scene, hasOverlay]);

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

  // Ambient ROB editor phrase in Town Center when quiet
  useEffect(() => {
    if (scene !== "plaza") return;
    const list = HERO_PHRASES[lang] || HERO_PHRASES.pt;
    const g = gameRef.current;
    g.bubble = list[0];
    g.bubbleUntil = performance.now() + 5200;
    let idx = 0;
    const id = setInterval(() => {
      if (performance.now() < g.bubbleUntil) return;
      idx = (idx + 1) % list.length;
      g.bubble = list[idx];
      g.bubbleUntil = performance.now() + 4200;
    }, 6000);
    return () => clearInterval(id);
  }, [scene, lang]);

  useEffect(() => {
    loadRoomArt(room.atlas);
  }, [room.atlas]);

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
    if (act === "sit") {
      g.state = "sit";
      g.fixedSit = Boolean(direction);
      g.dir = direction ?? angleToDir(g.mouseX - g.px, g.mouseY - g.py);
    } else if (act === "wave") {
      g.state = "wave";
      g.dir = "S";
    } else if (act === "dance") {
      g.state = g.state === "dance" ? "idle" : "dance";
      g.dir = "S";
    }
  };

  // Authentic Club Penguin Keyboard Shortcuts:
  // - F2 toggles Room Editor
  // - When chat input is NOT focused: D = Dance, W = Wave, S = Sit (8-dir!), T = Snowball, E = Emotes
  // - Any other printable letter focuses the chat input immediately!
  useEffect(() => {
    const onKeyDown = (e) => {
      if (hasOverlay || e.isComposing) return;
      if (e.key === "F2") {
        e.preventDefault();
        setEditorMode((v) => !v);
        return;
      }
      if (document.activeElement === chatInputRef.current) {
        if (e.key === "Escape") chatInputRef.current.blur();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === "escape") {
        setMenu(null);
        setSnowballMode(false);
        setPlayerCardOpen(false);
      } else if (k === "d") {
        e.preventDefault();
        sfx.playClick();
        triggerAction("dance");
      } else if (k === "w") {
        e.preventDefault();
        sfx.playClick();
        triggerAction("wave");
      } else if (k === "s") {
        e.preventDefault();
        sfx.playClick();
        triggerAction("sit");
      } else if (k === "t") {
        e.preventDefault();
        sfx.playClick();
        setMenu(null);
        setSnowballMode((v) => !v);
      } else if (k === "e") {
        e.preventDefault();
        sfx.playClick();
        setSnowballMode(false);
        setMenu(v => v === "emotes" ? null : "emotes");
      } else if (e.key.length === 1 && chatInputRef.current && !e.target.closest("button,a,input,textarea,select")) {
        setSnowballMode(false);
        chatInputRef.current.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hasOverlay]);

  // =====================================================================
  // MAIN 60FPS GAME UPDATE + STEPPED 24FPS SPRITE RENDERER
  // =====================================================================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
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
      g.animTick += dt * FPS;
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
              sfx.playDoor();
              onChangeScene(nextR);
            } else if (g.pendingOverlay) {
              const ov = g.pendingOverlay;
              g.pendingOverlay = null;
              sfx.playClick();
              onOpenOverlay(ov);
            }
          }
        } else {
          const step = Math.min(dist, speed * dt);
          g.px += (dx / dist) * step;
          g.py += (dy / dist) * step;
          g.dir = angleToDir(dx, dy);
          if (g.state !== "walk") g.animTick = 0;
          g.state = "walk";
          sfx.playStep();

          // Check live polygon door triggers as penguin steps into them!
          for (const tr of r.triggers || []) {
            if (tr.polygon && pointInPolygon([g.px, g.py], tr.polygon)) {
              g.tx = null;
              g.ty = null;
              g.pendingRoom = null;
              g.state = "idle";
              sfx.playDoor();
              onChangeScene(tr.targetRoom);
              break;
            }
          }
        }
      } else if ((g.state === "idle" || (g.state === "sit" && !g.fixedSit)) && !hasOverlay) {
        // ICONIC 1:1 MECHANIC: Penguin rotates across 8 directions to follow mouse cursor!
        g.dir = angleToDir(g.mouseX - g.px, g.mouseY - g.py);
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
          sfx.playStep();
        }
      }
      g.splats = g.splats.filter((s) => s.until > now);

      // 3. Update outdoor snowflakes
      if (r.snow && !motion.matches) {
        for (const fl of g.flakes) {
          fl.y += fl.vy * dt;
          fl.x += fl.vx * dt;
          if (fl.y > VIRTUAL_H + 10) {
            fl.y = -10;
            fl.x = Math.random() * VIRTUAL_W;
          }
          if (fl.x < -10) fl.x = VIRTUAL_W + 10;
          if (fl.x > VIRTUAL_W + 10) fl.x = -10;
        }
      }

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
        const door = g.pendingRoom ? r.triggers.find(tr => tr.targetRoom === g.pendingRoom)?.id : hoveredDoor.current;
        art.drawBackground(ctx, motion.matches ? 0 : now, hasOverlay ? null : door);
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

      // C. Floor click target ring & snowball splats
      if (g.clickRing && g.clickRing.until > now && g.tx !== null) {
        const alpha = Math.min(1, (g.clickRing.until - now) / 300);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(g.clickRing.x, g.clickRing.y, 18, 7, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha * 0.9})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }

      for (const sp of g.splats) {
        const alpha = Math.min(0.85, (sp.until - now) / 1500);
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.strokeStyle = `rgba(148, 197, 235, ${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, 14, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // D. Y-SORTED RENDER QUEUE (Foreground Props + NPC Penguins + Player Penguin!)
      const renderables = art ? art.props(ctx, motion.matches ? 0 : now) : [];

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
                name: npc.name,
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
              name: "ROB",
              isPlayer: true,
              selected: playerCardOpenRef.current,
            },
            Math.floor(g.animTick)
          );
        },
      });

      renderables.sort((a, b) => a.depthY - b.depthY);
      for (const item of renderables) item.draw();

      // E. Speech & Emote Bubbles (always drawn crisp above penguins!)
      for (const npc of r.npcs || []) {
        const msg = lang === "en" ? npc.bubbleEn : npc.bubblePt;
        if (msg) {
          const sc = 0.84 + (npc.y / VIRTUAL_H) * 0.28;
          drawSpeechBubble(ctx, npc.x, npc.y - 96 * sc, msg);
        }
      }

      if (g.emote && g.emoteUntil > now) {
        drawEmoteBubble(ctx, g.px, g.py - 102 * pScale, g.emote);
      } else if (g.bubble && g.bubbleUntil > now && g.state !== "walk") {
        drawSpeechBubble(ctx, g.px, g.py - 100 * pScale, g.bubble);
      }

      // F. Parabolic Flying Snowballs + Ground Shadows!
      for (const b of g.snowballs) {
        if (b.t < 0) continue;
        const u = Math.min(1, b.t / b.dur);
        const cx = b.sx + (b.tx - b.sx) * u;
        const groundY = b.sy + (b.ty - b.sy) * u;
        const arcHeight = b.height * (1 - u) + 4 * u * (1 - u) * b.arc;

        // Shadow on ground
        ctx.beginPath();
        ctx.ellipse(cx, groundY, 9, 4, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
        ctx.fill();

        // Flying snowball
        ctx.beginPath();
        ctx.arc(cx, groundY - arcHeight, 9, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = "#1e293b";
        ctx.stroke();
      }

      // G. Outdoor Snowflakes
      if (r.snow && !motion.matches) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
        for (const fl of g.flakes) {
          ctx.beginPath();
          ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // H. Classic Snowball Crosshair Reticle
      if (snowballModeRef.current && !hasOverlay) {
        drawSprite(ctx, "crosshair", g.mouseX, g.mouseY);
      }

      // I. Live F2 Room Builder / Polygon Inspector Overlay!
      if (editorModeRef.current) {
        drawEditorOverlay(ctx, r, editorPtsRef.current, g.mouseX, g.mouseY);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => { observer.disconnect(); cancelAnimationFrame(rafId); };
  }, [scene, hasOverlay, lang, t, onChangeScene, onOpenOverlay]);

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

  const findHitObject = (vx, vy) => {
    const g = gameRef.current;
    // 1. Check ROB Penguin
    const pScale = 0.84 + (g.py / VIRTUAL_H) * 0.28;
    if (Math.abs(vx - g.px) < 39 * pScale && vy <= g.py + 15 && vy >= g.py - 95 * pScale) {
      return { kind: "player" };
    }
    // 2. Check NPCs
    for (const npc of room.npcs || []) {
      const sc = 0.84 + (npc.y / VIRTUAL_H) * 0.28;
      if (Math.abs(vx - npc.x) < 39 * sc && vy <= npc.y + 15 && vy >= npc.y - 95 * sc) {
        return { kind: "npc", npc };
      }
    }
    // 3. Check Door Triggers
    for (const tr of room.triggers || []) {
      const b = tr.hitBox;
      if (b && vx >= b.x && vx <= b.x + b.w && vy >= b.y && vy <= b.y + b.h) {
        return { kind: "trigger", tr };
      }
    }
    // 4. Check Room Interactables
    for (const it of room.interactables || []) {
      const b = it.hitBox;
      if (b && vx >= b.x && vx <= b.x + b.w && vy >= b.y && vy <= b.y + b.h) {
        return { kind: "interactable", it };
      }
    }
    return null;
  };

  const handlePointerMove = (e) => {
    const { x, y } = toVirtual(e.clientX, e.clientY);
    gameRef.current.mouseX = x;
    gameRef.current.mouseY = y;
    if (editorMode) {
      setCursorCoords({ x: Math.round(x), y: Math.round(y) });
    }
    if (hasOverlay || e.pointerType === "touch") return;
    const hit = findHitObject(x, y);
    if (hit?.kind === "trigger") {
      setHoverLabel({
        door: hit.tr.id,
        text: lang === "en" ? hit.tr.labelEn : hit.tr.labelPt,
        xPct: ((hit.tr.hitBox.x + hit.tr.hitBox.w / 2) / VIRTUAL_W) * 100,
        yPct: (hit.tr.hitBox.y / VIRTUAL_H) * 100,
      });
    } else if (hit?.kind === "interactable") {
      setHoverLabel({
        text: lang === "en" ? hit.it.labelEn : hit.it.labelPt,
        xPct: ((hit.it.hitBox.x + hit.it.hitBox.w / 2) / VIRTUAL_W) * 100,
        yPct: (hit.it.hitBox.y / VIRTUAL_H) * 100,
      });
    } else if (hit?.kind === "npc") {
      setHoverLabel({
        text: hit.npc.name,
        xPct: (hit.npc.x / VIRTUAL_W) * 100,
        yPct: ((hit.npc.y - 115) / VIRTUAL_H) * 100,
      });
    } else {
      if (hoverLabel) setHoverLabel(null);
    }
  };

  const handleCanvasClick = (e) => {
    if (hasOverlay) return;
    setMenu(null);

    const { x, y } = toVirtual(e.clientX, e.clientY);
    const g = gameRef.current;

    // F2 Room Editor Mode: record clicked polygon vertex!
    if (editorMode) {
      sfx.playClick();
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
      sfx.playClick();
      setSnowballMode(false);
      return;
    }

    const hit = findHitObject(x, y);
    if (hit?.kind === "player") {
      sfx.playClick();
      setPlayerCardOpen((v) => !v);
      return;
    }
    if (hit?.kind === "npc") {
      sfx.playClick();
      if (hit.npc.onClickOverlay) onOpenOverlay(hit.npc.onClickOverlay);
      return;
    }
    const target = hit?.tr?.walkTarget ?? hit?.it?.walkTarget ?? { x, y };
    const route = walkRoute(room, { x: g.px, y: g.py }, target);
    if (!route.length) return;
    sfx.playClick();
    g.clickRing = { ...route.at(-1), until: performance.now() + 900 };
    const first = route.shift();
    g.route = route;
    g.tx = first.x;
    g.ty = first.y;
    g.pendingRoom = hit?.tr?.targetRoom ?? null;
    g.pendingOverlay = hit?.it?.overlay ?? null;
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    const msg = chatText.trim();
    if (!msg) return;
    sfx.playClick();
    const g = gameRef.current;
    g.emote = "";
    g.bubble = msg;
    g.bubbleUntil = performance.now() + 5200;
    setChatText("");
    chatInputRef.current?.blur();
  };

  const sendEmote = (em) => {
    sfx.playClick();
    setMenu(null);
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
        <div className="brand-avatar" aria-hidden="true"><Portrait playerLook={playerLook} /></div>
        <div><h1>ROB</h1><p>{t.role}</p></div>
      </header>
      <nav className="portfolio-links" aria-label={lang === "pt" ? "Portfólio" : "Portfolio"}>
        <button type="button" className="return-guide" onClick={onReturn} autoFocus>
          <ArrowLeft aria-hidden="true"/><span>{lang === "pt" ? "Voltar ao portfólio" : "Back to portfolio"}</span>
        </button>
        {[
          ["projects", t.projectsTitle, Clapperboard],
          ["clients", t.clientsTitle, Coffee],
          ["contact", t.buildings.loja.sub, Mail],
        ].map(([key,label,Icon]) =>
          <button key={key} type="button" onClick={() => { sfx.playClick(); onOpenOverlay(key); }}>
            <Icon aria-hidden="true" />{label}
          </button>
        )}
      </nav>
      {/* =====================================================================
          19:12 AUTHENTIC CLUB PENGUIN FLASH GAME STAGE (1520 x 960)
          ===================================================================== */}
      <div
        onPointerLeave={() => setHoverLabel(null)}
        onPointerMove={handlePointerMove}
        onClick={handleCanvasClick}
        className={`cp-frame relative aspect-[19/12] w-full max-w-[1280px] overflow-hidden rounded-2xl bg-[#004e8c] select-none ${
          snowballMode ? "cursor-none" : hoverLabel ? "cursor-pointer" : "cursor-default"
        }`}
      >
        <canvas role="img" aria-label={lang === "pt" ? room.namePt : room.nameEn} ref={canvasRef} className="block h-full w-full" />

        {/* Hover Tooltip Pill for Doors & Interactables */}
        {hoverLabel && !hasOverlay && !editorMode && (
          <div
            style={{ left: `${hoverLabel.xPct}%`, top: `${Math.max(8, hoverLabel.yPct)}%` }}
            className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full border-2 border-slate-900 bg-amber-300 px-3 py-0.5 text-[11px] font-extrabold text-slate-950 shadow-md"
          >
            {hoverLabel.text}
          </div>
        )}

        <div className="absolute left-[2%] top-[2%] z-30 flex gap-1" onClick={e => e.stopPropagation()}>
          <button type="button" className="game-tool game-news" title={t.clientsTitle}
            onClick={() => { sfx.playClick(); onOpenOverlay("clients"); }} />
          <button type="button" className="game-tool game-mail" title={t.buildings.loja.sub}
            onClick={() => { sfx.playClick(); onOpenOverlay("contact"); }} />
        </div>

        {/* Top-Right Room Builder Toggle (F2) + ROB Badge */}
        <div
          className="absolute right-2.5 top-2.5 z-35 flex items-center gap-1.5 sm:right-3.5 sm:top-3.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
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
              sfx.playClick();
              setPlayerCardOpen((v) => !v);
            }}
            className="cp-card flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 px-2.5 text-slate-950 transition hover:-translate-y-0.5 sm:h-10 sm:px-3"
          >
            <span className="font-display text-sm leading-none font-extrabold sm:text-base">ROB</span>
            <span className="hidden text-[11px] font-bold sm:inline">• {t.role}</span>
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
            onTriggerAction={triggerAction}
            onJump={(targetRoom, ov) => {
              onChangeScene(targetRoom, ov);
            }}
            lang={lang}
            t={t}
            onClose={() => setPlayerCardOpen(false)}
          />
        )}

        {/* =====================================================================
            AUTHENTIC BOTTOM CLUB PENGUIN DOCK + MAP + ROOM CATALOG
            ===================================================================== */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex items-end justify-between"
          onPointerMove={e => { e.stopPropagation(); if (hoverLabel) setHoverLabel(null); }}
          onClick={e => e.stopPropagation()}
        >
          <button type="button" title={t.mapBtn} className="game-tool game-map"
            onClick={() => { sfx.playClick(); onOpenOverlay("map"); }} />
          <GameDock {...{
            lang, t, scene, menu, setMenu, sendEmote, triggerAction, snowballMode, setSnowballMode,
            chatInputRef, handleChatSubmit, chatText, setChatText, playerCardOpen, setPlayerCardOpen,
            onChangeScene, onLangChange, sfxEnabled, onToggleSfx, onOpenOverlay,
          }} />
          {/* Bottom-Right Room Catalog Icon (Penguin Style / Projects / Menu) */}
          <div className="mb-1 mr-1 flex w-[11%] shrink-0 justify-end sm:mb-3 sm:mr-3">
            {room.catalog && (
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  onOpenOverlay(room.catalog.overlay);
                }}
                className={`cp-card pointer-events-auto flex h-10 w-full max-w-14 cursor-pointer flex-col items-center justify-center rounded-xl bg-gradient-to-b text-slate-950 transition hover:-translate-y-1 sm:h-13 sm:w-14 ${
                  room.catalog.theme === "lime"
                    ? "from-lime-300 to-emerald-500"
                    : room.catalog.theme === "amber"
                      ? "from-amber-300 to-orange-500"
                      : "from-pink-300 to-fuchsia-500"
                }`}
              >
                <BookOpen className="h-4 w-4 stroke-[2.4] sm:h-5 sm:w-5" />
                <span className="font-display text-[8px] leading-none font-extrabold uppercase sm:text-[9px]">
                  {room.catalog.labelKey === "contactShort"
                    ? t.buildings.loja.sub
                    : t[room.catalog.labelKey]}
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
function drawSpeechBubble(ctx, x, y, text) {
  ctx.save();
  ctx.font = '700 14px "Burbank Small", Arial, sans-serif';
  const padX = 14;
  const w = Math.min(280, Math.max(54, ctx.measureText(text).width + padX * 2));
  const h = 32;
  const bx = Math.max(12, Math.min(VIRTUAL_W - w - 12, x - w / 2));
  const by = Math.max(12, y - h);

  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 10);
  ctx.fill();
  ctx.stroke();

  // Tail
  const tx = Math.max(bx + 12, Math.min(bx + w - 12, x));
  ctx.beginPath();
  ctx.moveTo(tx - 6, by + h - 1);
  ctx.lineTo(tx, by + h + 8);
  ctx.lineTo(tx + 6, by + h - 1);
  ctx.closePath();
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.stroke();
  // Cover inner tail seam
  ctx.fillRect(tx - 5, by + h - 3, 10, 4);

  ctx.fillStyle = "#0f172a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, bx + w / 2, by + h / 2 + 0.5, w - 16);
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

