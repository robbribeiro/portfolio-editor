// Authentic Club Penguin 1:1.2 seamless pear-shaped cel-shaded sprite
// Supports 8-direction facing (front/side/back), walking waddle, dancing, sitting, and emotes/chat bubbles
export default function PenguinAvatar({
  x,
  y,
  name = "ROB",
  color = "#0055d4",
  lightColor = "#2b82ff",
  darkColor = "#003388",
  hasHeadphones = true,
  dir = "S", // N, NE, E, SE, S, SW, W, NW
  walking = false,
  action = "idle", // idle | dance | sit
  bubble = "",
  emote = "",
  onClick,
  zIndex = 30,
}) {
  const isBack = dir === "N" || dir === "NE" || dir === "NW";
  const isLeft = dir === "W" || dir === "NW" || dir === "SW";
  const isSide = dir === "E" || dir === "W";
  const isDiag = dir === "SE" || dir === "SW" || dir === "NE" || dir === "NW";

  const Interactive = onClick ? "button" : "div";
  const gradId = `pg-${name.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <Interactive
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`absolute -translate-x-1/2 -translate-y-[82%] select-none border-0 bg-transparent p-0 ${
        onClick ? "cursor-pointer" : "pointer-events-none"
      }`}
      style={{ left: `${x}%`, top: `${y}%`, zIndex }}
      aria-label={onClick ? name : undefined}
    >
      {/* Classic Club Penguin Emote Bubble */}
      {emote && (
        <div className="pointer-events-none absolute -top-12 left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border-2 border-slate-900 bg-white text-lg shadow-md">
          {emote}
          <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-slate-900 bg-white" />
        </div>
      )}

      {/* Classic White Speech Bubble */}
      {!emote && bubble && (
        <div className="pointer-events-none absolute -top-11 left-1/2 max-w-[200px] -translate-x-1/2 truncate rounded-xl border-2 border-slate-900 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-900 shadow-md">
          {bubble}
          <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-slate-900 bg-white" />
        </div>
      )}

      {/* Ground oval shadow */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 h-3.5 w-11 -translate-x-1/2 rounded-full bg-slate-950/32" />

      {/* Penguin Body Container */}
      <div
        className={`relative mx-auto h-14 w-12 sm:h-[68px] sm:w-[58px] ${
          walking
            ? "penguin-walking"
            : action === "dance"
              ? "animate-bounce"
              : ""
        }`}
        style={{ transform: isLeft ? "scaleX(-1)" : "scaleX(1)" }}
      >
        <svg viewBox="0 0 88 102" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id={gradId} cx="38%" cy="24%" r="72%">
              <stop offset="0%" stopColor={lightColor} />
              <stop offset="52%" stopColor={color} />
              <stop offset="100%" stopColor={darkColor} />
            </radialGradient>
          </defs>

          {/* Feet (tucked forward when sitting) */}
          {action === "sit" ? (
            <>
              <ellipse cx="32" cy="84" rx="9" ry="5.5" fill="#ff9f0a" stroke="#111827" strokeWidth="2.6" />
              <ellipse cx="56" cy="84" rx="9" ry="5.5" fill="#ff9f0a" stroke="#111827" strokeWidth="2.6" />
            </>
          ) : (
            <>
              <ellipse cx="31" cy="89" rx="10" ry="5" fill="#ff9f0a" stroke="#111827" strokeWidth="2.6" transform="rotate(-10 31 89)" />
              <ellipse cx="57" cy="89" rx="10" ry="5" fill="#ff9f0a" stroke="#111827" strokeWidth="2.6" transform="rotate(10 57 89)" />
            </>
          )}

          {/* Back / Left Flipper */}
          <path
            d={
              action === "dance"
                ? "M18 48 C4 36, 7 24, 19 32 C23 36, 23 44, 18 48 Z"
                : "M19 47 C7 54, 8 68, 20 71 C23 66, 24 56, 19 47 Z"
            }
            fill={darkColor}
            stroke="#111827"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          {/* Seamless 1:1.2 Stout Egg/Pear Club Penguin Body (head merges smoothly into torso!) */}
          <path
            d="M44 14 C60 14, 67 27, 69 47 C71 68, 63 87, 44 87 C25 87, 17 68, 19 47 C21 27, 28 14, 44 14 Z"
            fill={`url(#${gradId})`}
            stroke="#111827"
            strokeWidth="2.8"
          />

          {/* Subtle glossy forehead specular highlight */}
          <ellipse cx="38" cy="23" rx="9" ry="4.5" fill="rgba(255,255,255,0.22)" transform="rotate(-12 38 23)" />

          {/* White Belly (hidden when facing back) */}
          {!isBack && (
            <path
              d={
                isSide
                  ? "M52 44 C62 45, 66 57, 64 70 C63 79, 57 83, 49 83 C46 76, 46 54, 52 44 Z"
                  : isDiag
                    ? "M48 44 C59 44, 64 56, 63 69 C62 79, 55 83, 46 83 C37 83, 33 78, 33 68 C33 55, 38 44, 48 44 Z"
                    : "M44 45 C55 45, 61 56, 60 69 C59 79, 52 83, 44 83 C36 83, 29 79, 28 69 C27 56, 33 45, 44 45 Z"
              }
              fill="#f8fafc"
              stroke="#111827"
              strokeWidth="1.9"
            />
          )}

          {/* Right / Front Flipper */}
          <path
            d={
              action === "dance"
                ? "M69 48 C83 36, 80 24, 68 32 C64 36, 64 44, 69 48 Z"
                : "M69 47 C81 54, 80 68, 68 71 C65 66, 64 56, 69 47 Z"
            }
            fill={color}
            stroke="#111827"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          {/* Studio Headphones (visible from all 8 angles!) */}
          {hasHeadphones && (
            <>
              <path
                d="M23 31 C23 9, 65 9, 65 31"
                fill="none"
                stroke="#111827"
                strokeWidth="6.2"
                strokeLinecap="round"
              />
              <path
                d="M23 31 C23 10.5, 65 10.5, 65 31"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <rect x="17" y="25" width="8.5" height="14" rx="4" fill="#1e293b" stroke="#111827" strokeWidth="2.2" />
              <rect x="62.5" y="25" width="8.5" height="14" rx="4" fill="#1e293b" stroke="#111827" strokeWidth="2.2" />
            </>
          )}

          {/* Face: Eyes & Beak (shifted by direction, hidden when facing back) */}
          {!isBack && (
            <g transform={isSide ? "translate(9, 0)" : isDiag ? "translate(4.5, 0)" : "translate(0, 0)"}>
              <ellipse cx="38" cy="30" rx="4.2" ry="5.6" fill="#ffffff" stroke="#111827" strokeWidth="1.9" />
              <ellipse cx="50" cy="30" rx="4.2" ry="5.6" fill="#ffffff" stroke="#111827" strokeWidth="1.9" />
              <circle cx={isSide || isDiag ? 39.8 : 38.8} cy="30.5" r="2.1" fill="#111827" />
              <circle cx={isSide || isDiag ? 51.8 : 50.8} cy="30.5" r="2.1" fill="#111827" />
              <circle cx={isSide || isDiag ? 40.5 : 39.5} cy="29.3" r="0.8" fill="#ffffff" />
              <circle cx={isSide || isDiag ? 52.5 : 51.5} cy="29.3" r="0.8" fill="#ffffff" />

              {/* Classic Club Penguin 2-tone Orange Beak */}
              <path
                d={
                  isSide
                    ? "M44 35 Q56 33 63 38 Q54 45 43 40 Z"
                    : "M35 36 Q44 32 53 36 Q44 45 35 36 Z"
                }
                fill="#ffaa00"
                stroke="#111827"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d={isSide ? "M46 37 Q54 36 59 38" : "M38 36.5 Q44 38.5 50 36.5"}
                fill="none"
                stroke="#b45309"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </g>
          )}
        </svg>
      </div>

      {/* Classic crisp username below feet */}
      <span className="pointer-events-none -mt-1 block text-center text-[11px] leading-none font-bold text-slate-950 [text-shadow:0_1px_0_rgba(255,255,255,0.95),0_0_4px_rgba(255,255,255,0.9)]">
        {name}
      </span>
    </Interactive>
  );
}
