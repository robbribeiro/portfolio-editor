import audio from "../engine/audio.json" with { type: "json" };

// Match perceived levels without modifying the original MP3s.
const volume = { coffee: 0.32, dance: 0.19, shop: 0.35 };
const buffers = new Map();
const sources = new Set();
let context;
let visit = null;
let videoActive = false;

// Call synchronously from the map or sound button, including on mobile Safari.
function unlock() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    context ??= new Audio();
    if (context.state !== "running") context.resume().catch(console.warn);
  } catch (error) {
    console.warn("Áudio indisponível", error);
  }
}

function load(name) {
  if (!buffers.has(name)) {
    const pending = import(`./roomAudio/${name}.js`)
      .then(m => {
        const raw = atob(m.default);
        const bytes = new Uint8Array(raw.length);
        for (let i=0; i<raw.length; i++) bytes[i]=raw.charCodeAt(i);
        return bytes.buffer;
      })
      .then(bytes => context.decodeAudioData(bytes))
      .catch(error => {
        if (buffers.get(name) === pending) buffers.delete(name);
        console.warn("Falha ao carregar áudio", name, error);
      });
    buffers.set(name, pending);
  }
  return buffers.get(name);
}

async function play(name, loop = false) {
  const current = visit;
  if (!current || !name) return;
  const buffer = await load(name);
  // An earlier visit can finish decoding after a map jump, even to the same room.
  if (!buffer || current !== visit || (!loop && (document.hidden || videoActive))) return;
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  source.loop = loop;
  gain.gain.value = volume[name] ?? 0.55;
  source.connect(gain).connect(context.destination);
  sources.add(source);
  source.onended = () => {
    sources.delete(source);
    source.disconnect();
    gain.disconnect();
  };
  source.start();
}

function syncPlayback() {
  if (!context) return;
  const paused = !visit || document.hidden || videoActive;
  (paused ? context.suspend() : context.resume()).catch(console.warn);
}

function enter(room) {
  if (!context) return;
  visit = { room };
  document.addEventListener("visibilitychange", syncPlayback);
  syncPlayback();
  if (audio.music[room]) play(room, true);
  // These five short sounds total less than 100 KiB and need to hit a specific frame.
  for (const name of [...Object.keys(audio.props), ...Object.values(audio.emotes)]) load(name);
  return () => {
    visit = null;
    document.removeEventListener("visibilitychange", syncPlayback);
    for (const source of sources) source.stop();
    sources.clear();
    syncPlayback();
  };
}

export const sfx = {
  unlock,
  enter,
  clearCache: () => buffers.clear(),
  effect: name => play(name),
  setVideoActive(active) {
    videoActive = active;
    syncPlayback();
  },
};
