import { useState, useRef, useEffect } from "react";
import { PORTRAITS } from "./data/portraits";
import { ELEMENT_ICONS } from "./data/elementIcons";
import { DPR_DATA } from "./data/dprData";
import { BEST_TEAMS } from "./data/bestTeams";
import { ENEMIES } from "./data/enemies";
import {
  MAIN_DPS,
  SUB_DPS,
  ROSTER_ORDER,
  DOUBLE_USABLE,
  ROVER_FORMS,
  UPCOMING_CHARS,
  PHRO_NAMES,
  CHARACTERS_BASE,
} from "./data/roster";

function isRover(name) {
  return ROVER_FORMS.includes(name);
}

const TEAM_COUNT = 30;

function roleOf(name) {
  return MAIN_DPS.includes(name) ? "main_dps" : SUB_DPS.includes(name) ? "sub_dps" : "support";
}

const CHARACTERS = CHARACTERS_BASE.map(c => ({
  ...c,
  role: roleOf(c.name),
})).sort((a, b) => {
  const ia = ROSTER_ORDER.indexOf(a.name);
  const ib = ROSTER_ORDER.indexOf(b.name);
  return ia < 0 && ib < 0 ? a.name.localeCompare(b.name) : ia < 0 ? 1 : ib < 0 ? -1 : ia - ib;
});

const ELEMENT_COLORS = {
  Glacio: "#67e8f9",
  Fusion: "#fb923c",
  Electro: "#c084fc",
  Aero: "#86efac",
  Spectro: "#fde68a",
  Havoc: "#f87171",
};

function formatDPR(n) {
  return n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(n);
}

function initials(name) {
  return name.startsWith("Rover:")
    ? "R"
    : name
        .split(" ")
        .map(word => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

function dprForSlots(slots) {
  const filled = slots.filter(Boolean);
  if (filled.length !== 3) {
    return null;
  }
  const key = filled
    .map(c => c.name)
    .sort()
    .join("|");
  return DPR_DATA[key] ? DPR_DATA[key] : null;
}

function Portrait({ char, size = 64, faded = false }) {
  const img = PORTRAITS[char.name];
  const elIcon = ELEMENT_ICONS[char.element];
  const color = ELEMENT_COLORS[char.element] || "#94a3b8";
  const badgeSize = size < 50 ? 12 : 16;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 8,
        overflow: "hidden",
        position: "relative",
        flexShrink: 0,
        opacity: faded ? 0.3 : 1,
        background: img ? "transparent" : `linear-gradient(135deg,${color}33,#0d1a2e)`,
      }}
    >
      {img ? (
        <img
          src={img}
          alt={char.name}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 15%",
            display: "block",
          }}
          draggable={false}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: size * 0.3,
            fontWeight: 700,
            color,
            fontFamily: "'Cinzel',serif",
          }}
        >
          {initials(char.name)}
        </div>
      )}
      {elIcon && (
        <div
          style={{
            position: "absolute",
            bottom: 1,
            right: 1,
            width: badgeSize,
            height: badgeSize,
            borderRadius: 3,
            overflow: "hidden",
            background: "rgba(0,0,0,0.5)",
          }}
        >
          <img
            src={elIcon}
            alt={char.element}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
            draggable={false}
          />
        </div>
      )}
    </div>
  );
}

function OwnedBadge({ owned, onToggle, size }) {
  const badgeSize = size < 60 ? 14 : 16;
  return (
    <button
      onClick={e => {
        e.stopPropagation();
        onToggle();
      }}
      onTouchStart={e => e.stopPropagation()}
      onContextMenu={e => e.preventDefault()}
      title={owned ? "Owned — click to mark as not owned" : "Not owned — click to mark as owned"}
      style={{
        position: "absolute",
        top: -4,
        right: -4,
        width: badgeSize,
        height: badgeSize,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
        cursor: "pointer",
        zIndex: 6,
        background: owned ? "#0DB9D7" : "rgba(6,11,20,0.9)",
        border: `1.5px solid ${owned ? "#0DB9D7" : "rgba(148,163,184,0.4)"}`,
        boxShadow: owned ? "0 0 6px rgba(13,185,215,0.6)" : "none",
      }}
    >
      {owned && (
        <span style={{ fontSize: badgeSize * 0.6, color: "#060B14", fontWeight: 900, lineHeight: 1 }}>✓</span>
      )}
    </button>
  );
}

function DPRRow({ slots }) {
  const filled = slots.filter(Boolean);
  const dpr = dprForSlots(slots);
  return filled.length === 3 && !dpr ? (
    <PhroButton slots={slots} />
  ) : dpr ? (
    <div
      style={{
        marginTop: 8,
        paddingTop: 8,
        borderTop: "1px solid rgba(13,185,215,0.1)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span
          style={{
            fontSize: 7,
            color: "rgba(201,168,76,0.5)",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            fontFamily: "'Rajdhani',sans-serif",
          }}
        >
          DPR
        </span>
        <span
          style={{ fontSize: 18, fontWeight: 700, color: "#C9A84C", fontFamily: "'Rajdhani',sans-serif" }}
        >
          {formatDPR(dpr)}
        </span>
      </div>
      <span
        style={{
          fontSize: 7,
          color: "rgba(13,185,215,0.3)",
          fontFamily: "'Rajdhani',sans-serif",
          letterSpacing: "0.06em",
        }}
      >
        from sheet
      </span>
    </div>
  ) : null;
}

function PhroButton({ slots }) {
  const [copied, setCopied] = useState(false);
  const filled = slots.filter(Boolean);
  function simulate() {
    const lines = filled.map((c, i) => {
      const slug = PHRO_NAMES[c.name] || c.name.toLowerCase().replace(/[^a-z0-9()]/g, "");
      return `${i + 1}P: ${slug}`;
    });
    navigator.clipboard.writeText(lines.join("  ")).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
    window.open("https://phro.love/team-simulator?lang=en", "_blank");
  }
  return (
    <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid rgba(13,185,215,0.08)" }}>
      <button
        onClick={simulate}
        style={{
          width: "100%",
          padding: "6px 0",
          borderRadius: 6,
          cursor: "pointer",
          background: copied ? "rgba(74,222,128,0.08)" : "rgba(13,185,215,0.05)",
          border: `1px solid ${copied ? "rgba(74,222,128,0.4)" : "rgba(13,185,215,0.15)"}`,
          color: copied ? "#4ade80" : "rgba(13,185,215,0.7)",
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: "0.1em",
          fontFamily: "'Rajdhani',sans-serif",
          transition: "all 0.2s",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        }}
      >
        <span>
          {copied
            ? "✓ COPIED — PASTE IN SIMULATOR"
            : "Sheet has no data for this team — Simulate on phro.love"}
        </span>
      </button>
      {copied && (
        <div style={{ marginTop: 4, display: "flex", gap: 4 }}>
          {filled.map((c, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                textAlign: "center",
                background: "rgba(6,11,20,0.8)",
                borderRadius: 5,
                padding: "3px 4px",
                border: "1px solid rgba(13,185,215,0.1)",
              }}
            >
              <div
                style={{ fontSize: 6.5, color: "rgba(13,185,215,0.4)", fontFamily: "'Rajdhani',sans-serif" }}
              >
                {i + 1}P
              </div>
              <div
                style={{
                  fontSize: 8,
                  fontWeight: 700,
                  color: "#0DB9D7",
                  fontFamily: "'Rajdhani',sans-serif",
                  wordBreak: "break-all",
                }}
              >
                {PHRO_NAMES[c.name] || c.name.toLowerCase()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Desktop drag-and-drop slot
function DesktopSlot({
  char,
  id,
  onDrop,
  onRemove,
  onDragStart,
  onTouchStartSlot,
  label,
  selected,
  onSelect,
  compact,
}) {
  const [over, setOver] = useState(false);
  const color = char ? ELEMENT_COLORS[char.element] || "#94a3b8" : null;
  const slotSize = compact ? 46 : 92;
  const portraitSize = compact ? 42 : 86;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: compact ? 1 : 3 }}>
      {!compact && (
        <div
          style={{
            fontSize: 8,
            color: "rgba(13,185,215,0.4)",
            textTransform: "uppercase",
            letterSpacing: "0.12em",
            fontWeight: 700,
            fontFamily: "'Rajdhani',sans-serif",
          }}
        >
          {label}
        </div>
      )}
      <div
        data-slot-id={id}
        onClick={() => {
          if (!char) {
            onSelect();
          }
        }}
        onDragOver={e => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={e => {
          e.preventDefault();
          setOver(false);
          onDrop(id);
        }}
        style={{
          width: slotSize,
          height: compact ? slotSize : 100,
          borderRadius: compact ? 7 : 10,
          position: "relative",
          cursor: char ? "default" : "pointer",
          border: over
            ? "2px dashed #38bdf8"
            : selected
            ? "2px solid #38bdf8"
            : char
            ? `2px solid ${color}50`
            : "2px dashed rgba(30,58,95,0.5)",
          background: over
            ? "rgba(56,189,248,0.08)"
            : selected
            ? "rgba(56,189,248,0.1)"
            : char
            ? `linear-gradient(145deg,${color}15,#060B14)`
            : "rgba(6,11,20,0.8)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.12s",
          boxShadow: selected
            ? "0 0 0 2px rgba(56,189,248,0.25)"
            : char && !over
            ? `0 0 14px ${color}18`
            : "none",
        }}
      >
        {char ? (
          <div
            draggable
            onDragStart={() => onDragStart(char, id)}
            onTouchStart={onTouchStartSlot ? e => onTouchStartSlot(char, id, e) : undefined}
            style={{
              cursor: "grab",
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Portrait char={char} size={portraitSize} />
            <button
              onClick={e => {
                e.stopPropagation();
                onRemove(id);
              }}
              onContextMenu={e => e.preventDefault()}
              style={{
                position: "absolute",
                top: compact ? 0 : 2,
                left: compact ? 0 : 2,
                width: compact ? 14 : 18,
                height: compact ? 14 : 18,
                borderRadius: "50%",
                background: "rgba(239,68,68,0.2)",
                border: "1px solid rgba(239,68,68,0.6)",
                color: "#ef4444",
                fontSize: compact ? 9 : 12,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 0,
                fontWeight: 700,
                zIndex: 10,
              }}
            >
              ×
            </button>
          </div>
        ) : (
          <div style={{ color: selected ? "#38bdf8" : "rgba(30,58,95,0.6)", fontSize: compact ? 16 : 22 }}>
            ＋
          </div>
        )}
      </div>
      {char && !compact && (
        <div
          style={{
            fontSize: 10,
            textAlign: "center",
            maxWidth: 92,
            color: ELEMENT_COLORS[char.element],
            lineHeight: 1.2,
            fontWeight: 700,
            fontFamily: "'Rajdhani',sans-serif",
          }}
        >
          {char.name}
        </div>
      )}
    </div>
  );
}

// Mobile tap-to-assign slot
function MobileSlot({ char, label, selected, onSelect, onRemove, slotId, handleTouchStart }) {
  const color = char ? ELEMENT_COLORS[char.element] || "#94a3b8" : "#1e3a5f";
  return (
    <div
      onClick={onSelect}
      data-slot-id={slotId}
      style={{
        flex: 1,
        height: 80,
        borderRadius: 10,
        position: "relative",
        border: selected ? "2px solid #38bdf8" : char ? `2px solid ${color}60` : "2px dashed #1e3a5f",
        background: selected
          ? "rgba(56,189,248,0.08)"
          : char
          ? `linear-gradient(145deg,${color}15,#080d14)`
          : "#080d14",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        transition: "all 0.15s",
        overflow: "hidden",
        boxShadow: selected ? "0 0 0 2px rgba(56,189,248,0.2)" : "none",
      }}
    >
      {char ? (
        <>
          <div
            draggable
            onDragStart={() => {}}
            onTouchStart={handleTouchStart ? e => handleTouchStart(char, slotId, e) : undefined}
            onContextMenu={e => e.preventDefault()}
            style={{ position: "absolute", inset: 0, WebkitTouchCallout: "none" }}
          >
            <Portrait char={char} size={80} />
          </div>
          {DOUBLE_USABLE.includes(char.name) && (
            <div
              style={{
                position: "absolute",
                top: 2,
                right: 2,
                background: "#0ea5e9",
                borderRadius: 3,
                fontSize: 7,
                fontWeight: 800,
                color: "#fff",
                padding: "1px 3px",
                zIndex: 5,
              }}
            >
              2×
            </div>
          )}
          <button
            onClick={e => {
              e.stopPropagation();
              onRemove();
            }}
            onContextMenu={e => e.preventDefault()}
            style={{
              position: "absolute",
              top: 2,
              left: 2,
              width: 18,
              height: 18,
              borderRadius: "50%",
              background: "rgba(239,68,68,0.4)",
              border: "1px solid #ef4444",
              color: "#fff",
              fontSize: 11,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
              fontWeight: 700,
              zIndex: 10,
            }}
          >
            ×
          </button>
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              background: "linear-gradient(to top,rgba(0,0,0,0.85),transparent)",
              padding: "3px 4px",
              fontSize: 10,
              color: "#e2e8f0",
              textAlign: "center",
              lineHeight: 1.2,
              fontWeight: 700,
              fontFamily: "'Rajdhani',sans-serif",
            }}
          >
            {char.name}
          </div>
        </>
      ) : (
        <>
          <div
            style={{
              fontSize: 8,
              color: "#334155",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              fontWeight: 600,
              fontFamily: "'Rajdhani',sans-serif",
            }}
          >
            {label}
          </div>
          <div style={{ fontSize: 20, color: selected ? "#38bdf8" : "#1e3a5f" }}>＋</div>
        </>
      )}
    </div>
  );
}

function RosterFilters({ rar: stars, setRar: setStars, ele: element, setEle: setElement }) {
  const starButton = (value, label, color) => {
    const active = stars === value;
    return (
      <button
        key={value}
        onClick={() => setStars(active ? null : value)}
        style={{
          padding: "4px 9px",
          borderRadius: 5,
          fontSize: 9,
          fontWeight: 700,
          cursor: "pointer",
          fontFamily: "'Rajdhani',sans-serif",
          letterSpacing: "0.06em",
          transition: "all 0.15s",
          background: active ? `${color}22` : "transparent",
          border: `1px solid ${active ? color + "70" : "rgba(255,255,255,0.15)"}`,
          color: active ? color : "rgba(255,255,255,0.4)",
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </button>
    );
  };
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 5, marginTop: 6 }}>
      {starButton(5, "5★", "#C9A84C")}
      {starButton(4, "4★", "#a78bfa")}
      <div style={{ width: 1, height: 16, background: "rgba(255,255,255,0.1)", margin: "0 2px" }} />
      {["Fusion", "Glacio", "Electro", "Aero", "Spectro", "Havoc"].map(el => {
        const active = element === el;
        const color = ELEMENT_COLORS[el] || "#94a3b8";
        return (
          <button
            key={el}
            title={el}
            onClick={() => setElement(active ? null : el)}
            style={{
              width: 26,
              height: 24,
              padding: 0,
              borderRadius: 5,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.15s",
              background: active ? `${color}30` : "transparent",
              border: `1px solid ${active ? color : "rgba(255,255,255,0.12)"}`,
              opacity: element && !active ? 0.45 : 1,
            }}
          >
            {ELEMENT_ICONS[el] ? (
              <img src={ELEMENT_ICONS[el]} alt={el} style={{ width: 16, height: 16 }} />
            ) : (
              el[0]
            )}
          </button>
        );
      })}
    </div>
  );
}

function EnemyPanel({ compact }) {
  const [open, setOpen] = useState(() => {
    try {
      const saved = localStorage.getItem("wuwa-enemies-open-v1");
      return saved === null ? true : JSON.parse(saved);
    } catch {
      return true;
    }
  });
  function toggle() {
    setOpen(prev => {
      const next = !prev;
      try {
        localStorage.setItem("wuwa-enemies-open-v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  }
  return (
    <div
      style={{
        background: "linear-gradient(135deg,rgba(13,24,40,0.9),rgba(6,11,20,0.95))",
        border: "1px solid rgba(201,168,76,0.2)",
        borderRadius: compact ? 10 : 12,
        padding: compact ? "8px 10px" : "10px 14px",
        marginBottom: compact ? 6 : 10,
      }}
    >
      <div onClick={toggle} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
        <div
          style={{
            fontSize: compact ? 10 : 11,
            fontWeight: 700,
            color: "#C9A84C",
            fontFamily: "'Cinzel',serif",
            letterSpacing: "0.08em",
          }}
        >
          ENEMIES
        </div>
        <div
          style={{
            flex: 1,
            fontSize: 9,
            color: "rgba(148,163,184,0.5)",
            fontFamily: "'Rajdhani',sans-serif",
            letterSpacing: "0.06em",
          }}
        >
          {"VERSION "}
          {ENEMIES.version}
          {" · SAME ORDER EVERY ROUND"}
        </div>
        <div style={{ fontSize: 10, color: "rgba(201,168,76,0.7)" }}>{open ? "▾" : "▸"}</div>
      </div>
      {open && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: compact ? "1fr" : "repeat(auto-fill,minmax(170px,1fr))",
            gap: compact ? 5 : 8,
            marginTop: compact ? 7 : 10,
          }}
        >
          {ENEMIES.list.map((enemy, i) => {
            const color = (enemy.element && ELEMENT_COLORS[enemy.element]) || "#94a3b8";
            const icon = enemy.element && ELEMENT_ICONS[enemy.element];
            return (
              <div
                key={enemy.name}
                style={{
                  border: `1px solid ${color}40`,
                  background: `linear-gradient(135deg,${color}12,transparent)`,
                  borderRadius: 8,
                  padding: compact ? "6px 8px" : "8px 10px",
                  fontFamily: "'Rajdhani',sans-serif",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                  <div
                    style={{ fontSize: 9, fontWeight: 700, color: "#C9A84C", fontFamily: "'Cinzel',serif" }}
                  >
                    {i + 1}
                  </div>
                  <div style={{ flex: 1, fontSize: 12, fontWeight: 700, color: "#E8EEF4" }}>{enemy.name}</div>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 7,
                    marginBottom: 6,
                    padding: "5px 8px",
                    borderRadius: 6,
                    border: `1px solid ${color}80`,
                    background: `${color}22`,
                  }}
                >
                  {icon ? (
                    <img src={icon} alt={enemy.element} style={{ width: 24, height: 24 }} />
                  ) : (
                    <div
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: "50%",
                        border: `2px solid ${color}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 12,
                        fontWeight: 700,
                        color,
                      }}
                    >
                      =
                    </div>
                  )}
                  <div style={{ lineHeight: 1.05 }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color, letterSpacing: "0.06em" }}>
                      {enemy.element ? enemy.element.toUpperCase() + " RES" : "NO RES"}
                    </div>
                    <div style={{ fontSize: 9, color: "rgba(226,232,240,0.55)", letterSpacing: "0.04em" }}>
                      {enemy.element ? "Avoid " + enemy.element + " DMG" : "Equal RES to every element"}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 10, lineHeight: 1.3, color: "rgba(226,232,240,0.75)" }}>
                  {enemy.tip}
                </div>
                {enemy.round2 && (
                  <div style={{ fontSize: 9, lineHeight: 1.3, color: "rgba(248,113,113,0.8)", marginTop: 3 }}>
                    {"Round 2+: "}
                    {enemy.round2}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Index of the team card being dragged to a new position
let draggedTeam = null;

function MobileTeamCard({
  team,
  teamIdx,
  selectedSlot,
  onSelectSlot,
  onRemoveFromSlot,
  onClear,
  handleTouchStart,
  onMove,
  isLast,
}) {
  const isActiveTeam = selectedSlot !== null && selectedSlot[0] === teamIdx;
  const dpr = dprForSlots(team.slots);
  const filled = team.slots.filter(Boolean);
  return (
    <div
      style={{
        background: isActiveTeam
          ? "linear-gradient(135deg,rgba(13,185,215,0.06),rgba(6,11,20,0.98))"
          : "linear-gradient(135deg,rgba(13,24,40,0.9),rgba(6,11,20,0.95))",
        border: `1px solid ${isActiveTeam ? "rgba(13,185,215,0.3)" : "rgba(13,185,215,0.08)"}`,
        borderRadius: 10,
        padding: "9px 11px",
        marginBottom: 6,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 7 }}>
        <div
          style={{
            background: "linear-gradient(135deg,rgba(201,168,76,0.15),rgba(201,168,76,0.05))",
            border: "1px solid rgba(201,168,76,0.3)",
            borderRadius: 4,
            padding: "2px 7px",
            fontSize: 9,
            fontWeight: 700,
            color: "#C9A84C",
            fontFamily: "'Cinzel',serif",
            letterSpacing: "0.06em",
          }}
        >
          T{teamIdx + 1}
        </div>
        <div
          style={{
            flex: 1,
            color: "rgba(148,163,184,0.5)",
            fontSize: 10,
            fontFamily: "'Rajdhani',sans-serif",
          }}
        >
          {"Team "}
          {teamIdx + 1}
        </div>
        {dpr && (
          <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
            <span style={{ fontSize: 7, color: "rgba(201,168,76,0.5)", fontFamily: "'Rajdhani',sans-serif" }}>
              DPR
            </span>
            <span
              style={{ fontSize: 12, fontWeight: 700, color: "#C9A84C", fontFamily: "'Rajdhani',sans-serif" }}
            >
              {formatDPR(dpr)}
            </span>
          </div>
        )}
        <button
          onClick={e => {
            e.stopPropagation();
            onMove(teamIdx - 1);
          }}
          disabled={teamIdx === 0}
          style={{
            background: "transparent",
            border: "1px solid rgba(201,168,76,0.25)",
            borderRadius: 4,
            color: "rgba(201,168,76,0.7)",
            fontSize: 9,
            padding: "1px 5px",
            cursor: "pointer",
            opacity: teamIdx === 0 ? 0.3 : 1,
          }}
        >
          ▲
        </button>
        <button
          onClick={e => {
            e.stopPropagation();
            onMove(teamIdx + 1);
          }}
          disabled={isLast}
          style={{
            background: "transparent",
            border: "1px solid rgba(201,168,76,0.25)",
            borderRadius: 4,
            color: "rgba(201,168,76,0.7)",
            fontSize: 9,
            padding: "1px 5px",
            cursor: "pointer",
            opacity: isLast ? 0.3 : 1,
          }}
        >
          ▼
        </button>
        {filled.length > 0 && (
          <button
            onClick={onClear}
            style={{
              background: "transparent",
              border: "1px solid rgba(239,68,68,0.2)",
              borderRadius: 4,
              color: "rgba(239,68,68,0.5)",
              fontSize: 9,
              padding: "1px 5px",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        )}
      </div>
      <div style={{ display: "flex", gap: 5 }}>
        {["DPS", "Sub", "Supp"].map((label, i) => (
          <MobileSlot
            key={i}
            char={team.slots[i]}
            label={label}
            slotId={`${teamIdx}-${i}`}
            selected={isActiveTeam && selectedSlot[1] === i}
            onSelect={() => onSelectSlot(teamIdx, i)}
            onRemove={() => onRemoveFromSlot(`${teamIdx}-${i}`)}
            handleTouchStart={handleTouchStart}
          />
        ))}
      </div>
      <DPRRow slots={team.slots} />
    </div>
  );
}

function Overview({ teams }) {
  const builtCount = teams.filter(t => t.slots.some(Boolean)).length;
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "16px 18px" }}>
      <div style={{ marginBottom: 14 }}>
        <div
          style={{
            fontSize: 16,
            fontWeight: 800,
            color: "#C9A84C",
            fontFamily: "'Cinzel',serif",
            letterSpacing: "0.04em",
          }}
        >
          TEAM OVERVIEW
        </div>
        <div
          style={{
            fontSize: 9,
            color: "rgba(255,255,255,0.3)",
            fontFamily: "'Rajdhani',sans-serif",
            letterSpacing: "0.08em",
            marginTop: 2,
          }}
        >
          {builtCount}
          {" / "}
          {teams.length}
          {" TEAMS BUILT"}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))", gap: 8 }}>
        {teams.map((team, i) => {
          const dpr = dprForSlots(team.slots);
          const isEmpty = team.slots.filter(Boolean).length === 0;
          return (
            <div
              key={team.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 10px",
                borderRadius: 9,
                background: isEmpty
                  ? "rgba(13,24,40,0.35)"
                  : "linear-gradient(135deg,rgba(13,24,40,0.9),rgba(6,11,20,0.95))",
                border: `1px solid ${isEmpty ? "rgba(13,185,215,0.05)" : "rgba(13,185,215,0.1)"}`,
                opacity: isEmpty ? 0.45 : 1,
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg,rgba(201,168,76,0.15),rgba(201,168,76,0.05))",
                  border: "1px solid rgba(201,168,76,0.3)",
                  borderRadius: 4,
                  padding: "3px 7px",
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#C9A84C",
                  fontFamily: "'Cinzel',serif",
                  flexShrink: 0,
                }}
              >
                T{i + 1}
              </div>
              <div style={{ display: "flex", gap: 4, flex: 1, minWidth: 0 }}>
                {[0, 1, 2].map(slot => {
                  const char = team.slots[slot];
                  return char ? (
                    <Portrait key={slot} char={char} size={34} />
                  ) : (
                    <div
                      key={slot}
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 6,
                        border: "1px dashed rgba(255,255,255,0.1)",
                        flexShrink: 0,
                      }}
                    />
                  );
                })}
              </div>
              {dpr && (
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#C9A84C",
                    fontFamily: "'Rajdhani',sans-serif",
                    flexShrink: 0,
                  }}
                >
                  {formatDPR(dpr)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const MAIN_DPS_BY_RELEASE = MAIN_DPS.slice().sort((a, b) => {
  const ia = ROSTER_ORDER.indexOf(a);
  const ib = ROSTER_ORDER.indexOf(b);
  return ia < 0 && ib < 0 ? a.localeCompare(b) : ia < 0 ? 1 : ib < 0 ? -1 : ia - ib;
});

function BestTeams({ hideLeaks }) {
  const names = hideLeaks
    ? MAIN_DPS_BY_RELEASE.filter(name => !UPCOMING_CHARS.includes(name))
    : MAIN_DPS_BY_RELEASE;
  const [selected, setSelected] = useState(names[0]);
  const current = names.includes(selected) ? selected : names[0];
  const setups = [...(BEST_TEAMS[current] || [])].sort((a, b) => b.t - a.t);
  const best = setups[0]?.t || 1;
  const char = CHARACTERS.find(c => c.name === current);
  const color = (char && ELEMENT_COLORS[char.element]) || "#94a3b8";
  return (
    <div style={{ display: "flex", height: "100%", overflow: "hidden", width: "100%" }}>
      <div
        style={{
          width: 150,
          flexShrink: 0,
          background: "linear-gradient(180deg,#0A1220,#060B14)",
          borderRight: "1px solid rgba(13,185,215,0.08)",
          overflowY: "auto",
          padding: "8px 6px",
        }}
      >
        <div
          style={{
            fontSize: 8,
            color: "rgba(13,185,215,0.4)",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            fontFamily: "'Rajdhani',sans-serif",
            fontWeight: 700,
            padding: "4px 6px 8px",
          }}
        >
          RESONATOR
        </div>
        {names.map(name => {
          const rowChar = CHARACTERS.find(c => c.name === name);
          const active = current === name;
          const rowColor = (rowChar && ELEMENT_COLORS[rowChar.element]) || "#94a3b8";
          return (
            <div
              key={name}
              onClick={() => setSelected(name)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "5px 7px",
                borderRadius: 7,
                marginBottom: 3,
                cursor: "pointer",
                background: active
                  ? `linear-gradient(135deg,${rowColor}18,rgba(13,185,215,0.06))`
                  : "transparent",
                border: `1px solid ${active ? rowColor + "40" : "transparent"}`,
                transition: "all 0.12s",
              }}
            >
              {rowChar && <Portrait char={rowChar} size={32} />}
              <div
                style={{
                  fontSize: 9.5,
                  fontWeight: active ? 700 : 500,
                  color: active ? rowColor : "rgba(200,210,220,0.5)",
                  fontFamily: "'Rajdhani',sans-serif",
                  lineHeight: 1.2,
                }}
              >
                {name}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          {char && <Portrait char={char} size={48} />}
          <div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 800,
                color,
                fontFamily: "'Cinzel',serif",
                letterSpacing: "0.04em",
              }}
            >
              {current}
            </div>
            <div
              style={{
                fontSize: 9,
                color: "rgba(255,255,255,0.3)",
                fontFamily: "'Rajdhani',sans-serif",
                letterSpacing: "0.08em",
                marginTop: 2,
              }}
            >
              {setups.length > 0 ? `${setups.length} TEAM SETUPS · SORTED BY DPR` : "NO SHEET DATA YET"}
            </div>
          </div>
          {setups.length > 0 && (
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <div
                style={{
                  fontSize: 8,
                  color: "rgba(255,255,255,0.25)",
                  fontFamily: "'Rajdhani',sans-serif",
                  letterSpacing: "0.08em",
                }}
              >
                BEST
              </div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 800,
                  color: "#C9A84C",
                  fontFamily: "'Rajdhani',sans-serif",
                }}
              >
                {formatDPR(setups[0]?.t || 0)}
              </div>
            </div>
          )}
        </div>
        {setups.length === 0 && (
          <div
            style={{
              padding: "30px 10px",
              textAlign: "center",
              color: "rgba(255,255,255,0.2)",
              fontFamily: "'Rajdhani',sans-serif",
              fontSize: 11,
              border: "1px dashed rgba(255,255,255,0.08)",
              borderRadius: 10,
            }}
          >
            {"No team compositions in the sheet yet for "}
            {current}.
          </div>
        )}
        {setups.map((setup, i) => {
          const barWidth = Math.round((setup.t / best) * 100);
          const isBest = i === 0;
          const pct = Math.round(setup.p * 100);
          const textColor = isBest
            ? "#C9A84C"
            : setup.p >= 1
            ? "#4ade80"
            : setup.p >= 0.95
            ? "rgba(200,210,220,0.7)"
            : "rgba(200,210,220,0.4)";
          return (
            <div
              key={i}
              style={{
                marginBottom: 6,
                borderRadius: 9,
                overflow: "hidden",
                background: isBest
                  ? "linear-gradient(135deg,rgba(201,168,76,0.08),rgba(13,24,40,0.9))"
                  : "linear-gradient(135deg,rgba(13,24,40,0.7),rgba(6,11,20,0.9))",
                border: `1px solid ${isBest ? "rgba(201,168,76,0.3)" : "rgba(13,185,215,0.07)"}`,
              }}
            >
              <div style={{ height: 2, background: "rgba(255,255,255,0.04)" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${barWidth}%`,
                    background: isBest ? "#C9A84C" : color,
                    transition: "width 0.5s ease",
                    opacity: 0.7,
                  }}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px" }}>
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    background: isBest ? "rgba(201,168,76,0.15)" : "rgba(255,255,255,0.04)",
                    border: `1px solid ${isBest ? "rgba(201,168,76,0.4)" : "rgba(255,255,255,0.06)"}`,
                    fontSize: 9,
                    fontWeight: 800,
                    color: isBest ? "#C9A84C" : "rgba(255,255,255,0.3)",
                    fontFamily: "'Rajdhani',sans-serif",
                  }}
                >
                  {i + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: isBest ? 700 : 500,
                      color: textColor,
                      fontFamily: "'Rajdhani',sans-serif",
                      lineHeight: 1.3,
                    }}
                  >
                    {isBest && (
                      <span
                        style={{ fontSize: 8, color: "#C9A84C", marginRight: 6, letterSpacing: "0.08em" }}
                      >
                        ★ BEST
                      </span>
                    )}
                    {setup.s}
                  </div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: textColor,
                      fontFamily: "'Rajdhani',sans-serif",
                    }}
                  >
                    {formatDPR(setup.t)}
                  </div>
                  <div
                    style={{
                      fontSize: 8,
                      color: `${textColor}80`,
                      fontFamily: "'Rajdhani',sans-serif",
                      marginTop: 1,
                    }}
                  >
                    {pct}%
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <div
          style={{
            fontSize: 7.5,
            color: "rgba(255,255,255,0.15)",
            fontFamily: "'Rajdhani',sans-serif",
            textAlign: "right",
            marginTop: 8,
            letterSpacing: "0.06em",
          }}
        >
          source: DPR_Calc_Results sheet · S0R1 sig weapon unless noted
        </div>
      </div>
    </div>
  );
}

const EMPTY_TEAMS = Array.from({ length: TEAM_COUNT }, (_, i) => ({
  id: i,
  name: `Team ${i + 1}`,
  slots: [null, null, null],
}));

function serializeTeams(teams) {
  return teams.map(t => ({ id: t.id, name: t.name, slots: t.slots.map(s => (s ? s.name : null)) }));
}

function deserializeTeams(saved) {
  const teams = saved.map((t, i) => ({
    id: t.id ?? i,
    name: t.name ?? `Team ${i + 1}`,
    slots: t.slots.map(name => (name && CHARACTERS.find(c => c.name === name)) || null),
  }));
  let maxId = teams.reduce((max, t) => Math.max(max, typeof t.id === "number" ? t.id : -1), -1);
  while (teams.length < TEAM_COUNT) {
    teams.push({ id: ++maxId, name: `Team ${teams.length + 1}`, slots: [null, null, null] });
  }
  return teams;
}

export default function App() {
  const [teams, setTeams] = useState(EMPTY_TEAMS);
  const [view, setView] = useState("builder");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState(null);
  const [zoom, setZoom] = useState(() => {
    try {
      const saved = parseFloat(localStorage.getItem("wuwa-zoom-v1"));
      return [0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6].includes(saved) ? saved : 1;
    } catch {
      return 1;
    }
  });
  const [compact, setCompact] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  const [owned, setOwned] = useState(new Set());
  const [ownedOnly, setOwnedOnly] = useState(false);
  const [hideLeaks, setHideLeaks] = useState(true);
  const [showLeakConfirm, setShowLeakConfirm] = useState(false);
  const [starFilter, setStarFilter] = useState(null);
  const [elementFilter, setElementFilter] = useState(null);
  const dragData = useRef(null);
  const ghostEl = useRef(null);
  const touchStartData = useRef(null);
  const longPressTimer = useRef(null);
  const isDragging = useRef(false);
  const loaded = useRef(false);
  const saveTimer = useRef(null);
  const teamsPanel = useRef(null);
  const autoScrollTimer = useRef(null);
  const isMobile = width < 768;
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  useEffect(() => {
    const stop = () => clearInterval(autoScrollTimer.current);
    window.addEventListener("dragend", stop);
    window.addEventListener("drop", stop);
    return () => {
      window.removeEventListener("dragend", stop);
      window.removeEventListener("drop", stop);
    };
  }, []);
  if (!loaded.current) {
    loaded.current = true;
    try {
      const saved = localStorage.getItem("wuwa-teams-v2");
      if (saved) {
        setTeams(deserializeTeams(JSON.parse(saved)));
      }
    } catch {}
    try {
      const saved = localStorage.getItem("wuwa-owned-v1");
      if (saved) {
        setOwned(new Set(JSON.parse(saved)));
      }
    } catch {}
    try {
      const saved = localStorage.getItem("wuwa-ownedonly-v1");
      if (saved) {
        setOwnedOnly(JSON.parse(saved));
      }
    } catch {}
    try {
      const saved = localStorage.getItem("wuwa-hideleaks-v1");
      if (saved) {
        setHideLeaks(JSON.parse(saved));
      }
    } catch {}
    try {
      const saved = localStorage.getItem("wuwa-compactview-v1");
      if (saved) {
        setCompact(JSON.parse(saved));
      }
    } catch {}
  }
  function persist(next) {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem("wuwa-teams-v2", JSON.stringify(serializeTeams(next)));
      } catch {}
    }, 500);
  }
  function updateTeams(fn) {
    setTeams(prev => {
      const next = fn(prev);
      persist(next);
      return next;
    });
  }
  function toggleOwned(name) {
    setOwned(prev => {
      const next = new Set(prev);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      try {
        localStorage.setItem("wuwa-owned-v1", JSON.stringify([...next]));
      } catch {}
      return next;
    });
  }
  function toggleOwnedOnly() {
    setOwnedOnly(prev => {
      const next = !prev;
      try {
        localStorage.setItem("wuwa-ownedonly-v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  }
  function toggleLeaks() {
    if (hideLeaks) {
      setShowLeakConfirm(true);
    } else {
      setHideLeaks(true);
      try {
        localStorage.setItem("wuwa-hideleaks-v1", JSON.stringify(true));
      } catch {}
    }
  }
  function confirmShowLeaks() {
    setHideLeaks(false);
    try {
      localStorage.setItem("wuwa-hideleaks-v1", JSON.stringify(false));
    } catch {}
    setShowLeakConfirm(false);
  }
  function toggleCompact() {
    setCompact(prev => {
      const next = !prev;
      try {
        localStorage.setItem("wuwa-compactview-v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  }
  const usageCounts = {};
  teams.forEach(t =>
    t.slots.forEach(s => {
      if (s) {
        usageCounts[s.name] = (usageCounts[s.name] || 0) + 1;
      }
    })
  );
  const activeRover = ROVER_FORMS.find(name => usageCounts[name] > 0) || null;
  const isMaxedOut = name =>
    isRover(name) && activeRover && activeRover !== name
      ? true
      : (usageCounts[name] || 0) >= (DOUBLE_USABLE.includes(name) ? 2 : 1);
  function handleDragStart(char, fromId) {
    dragData.current = {
      char,
      fromId,
    };
  }
  function handleDrop(toId) {
    if (!dragData.current) {
      return;
    }
    const { char, fromId } = dragData.current;
    const [toTeam, toSlot] = toId.split("-").map(Number);
    const next = teams.map(t => ({
      ...t,
      slots: [...t.slots],
    }));
    if (fromId) {
      const [fromTeam, fromSlot] = fromId.split("-").map(Number);
      const displaced = next[toTeam].slots[toSlot];
      next[toTeam].slots[toSlot] = char;
      next[fromTeam].slots[fromSlot] = displaced;
    } else {
      if (isRover(char.name) && activeRover && activeRover !== char.name) {
        dragData.current = null;
        return;
      }
      if (
        teams.reduce(
          (sum, t, ti) =>
            sum +
            t.slots.filter((s, si) => s?.name === char.name && !(ti === toTeam && si === toSlot)).length,
          0
        ) >= (DOUBLE_USABLE.includes(char.name) ? 2 : 1)
      ) {
        dragData.current = null;
        return;
      }
      next[toTeam].slots[toSlot] = char;
    }
    updateTeams(() => next);
    dragData.current = null;
  }
  function handleDropOnRoster() {
    if (dragData.current?.fromId) {
      const [fromTeam, fromSlot] = dragData.current.fromId.split("-").map(Number);
      updateTeams(prev =>
        prev.map((t, ti) =>
          ti === fromTeam
            ? {
                ...t,
                slots: t.slots.map((c, si) => (si === fromSlot ? null : c)),
              }
            : t
        )
      );
    }
    dragData.current = null;
  }
  function removeFromSlot(id) {
    const [teamIdx, slotIdx] = id.split("-").map(Number);
    updateTeams(prev =>
      prev.map((t, ti) =>
        ti === teamIdx
          ? {
              ...t,
              slots: t.slots.map((c, si) => (si === slotIdx ? null : c)),
            }
          : t
      )
    );
  }
  function clearTeam(idx) {
    updateTeams(prev =>
      prev.map((t, i) =>
        i === idx
          ? {
              ...t,
              slots: [null, null, null],
            }
          : t
      )
    );
  }
  function clearAll() {
    updateTeams(() => EMPTY_TEAMS);
  }
  function moveTeam(from, to) {
    setSelectedSlot(null);
    if (from !== to && to >= 0 && to < teams.length) {
      updateTeams(prev => {
        const next = [...prev];
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        return next;
      });
    }
  }
  function selectSlot(teamIdx, slotIdx) {
    if (selectedSlot && selectedSlot[0] === teamIdx && selectedSlot[1] === slotIdx) {
      setSelectedSlot(null);
      return;
    }
    setSelectedSlot([teamIdx, slotIdx]);
  }
  function assignToSelectedSlot(char) {
    if (!selectedSlot) {
      return;
    }
    const [teamIdx, slotIdx] = selectedSlot;
    if (
      (isRover(char.name) && activeRover && activeRover !== char.name) ||
      teams.reduce(
        (sum, t, ti) =>
          sum +
          t.slots.filter((s, si) => s?.name === char.name && !(ti === teamIdx && si === slotIdx)).length,
        0
      ) >= (DOUBLE_USABLE.includes(char.name) ? 2 : 1)
    ) {
      return;
    }
    const next = teams.map((t, ti) =>
      ti === teamIdx
        ? {
            ...t,
            slots: t.slots.map((c, si) => (si === slotIdx ? char : c)),
          }
        : t
    );
    updateTeams(() => next);
    let nextSlot = null;
    for (let i = slotIdx + 1; i < 3; i++) {
      if (!next[teamIdx].slots[i]) {
        nextSlot = [teamIdx, i];
        break;
      }
    }
    if (!nextSlot) {
      for (let ti = teamIdx + 1; ti < TEAM_COUNT; ti++) {
        for (let si = 0; si < 3; si++) {
          if (!next[ti].slots[si]) {
            nextSlot = [ti, si];
            break;
          }
        }
        if (nextSlot) {
          break;
        }
      }
    }
    setSelectedSlot(nextSlot);
  }
  function handlePanelDragOver(e) {
    e.preventDefault();
    const panel = teamsPanel.current;
    if (!panel) {
      return;
    }
    const rect = panel.getBoundingClientRect();
    const edge = 70;
    const y = e.clientY;
    clearInterval(autoScrollTimer.current);
    if (y < rect.top + edge) {
      const speed = Math.max(2, (edge - (y - rect.top)) / 3);
      autoScrollTimer.current = setInterval(() => {
        panel.scrollTop -= speed;
      }, 16);
    } else if (y > rect.bottom - edge) {
      const speed = Math.max(2, (edge - (rect.bottom - y)) / 3);
      autoScrollTimer.current = setInterval(() => {
        panel.scrollTop += speed;
      }, 16);
    }
  }
  function stopAutoScroll() {
    clearInterval(autoScrollTimer.current);
  }
  function makeGhost(char, x, y) {
    const el = document.createElement("div");
    el.style.cssText =
      "position:fixed;pointer-events:none;z-index:9999;opacity:0.9;transform:translate(-50%,-50%);border-radius:8px;overflow:hidden;width:64px;height:64px;border:2px solid #38bdf8;box-shadow:0 0 16px rgba(56,189,248,0.5);";
    const img = PORTRAITS[char.name];
    if (img) {
      el.style.backgroundImage = `url(${img})`;
      el.style.backgroundSize = "cover";
      el.style.backgroundPosition = "center top";
    } else {
      el.style.background = "#0d1a2e";
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
      el.style.color = "#e2e8f0";
      el.style.fontWeight = "700";
      el.textContent = char.name[0];
    }
    document.body.appendChild(el);
    el.style.left = x + "px";
    el.style.top = y + "px";
    ghostEl.current = el;
    if (navigator.vibrate) {
      navigator.vibrate(25);
    }
  }
  function endTouchDrag() {
    clearTimeout(longPressTimer.current);
    if (ghostEl.current) {
      document.body.removeChild(ghostEl.current);
      ghostEl.current = null;
    }
    document.removeEventListener("touchmove", onTouchMoveDrag);
    document.removeEventListener("touchend", onTouchEndDrag);
    dragData.current = null;
    touchStartData.current = null;
    isDragging.current = false;
  }
  function onTouchMoveDrag(e) {
    if (!isDragging.current) {
      return;
    }
    e.preventDefault();
    const touch = e.touches[0];
    if (ghostEl.current) {
      ghostEl.current.style.left = touch.clientX + "px";
      ghostEl.current.style.top = touch.clientY + "px";
    }
  }
  function onTouchEndDrag(e) {
    if (!isDragging.current) {
      endTouchDrag();
      return;
    }
    const touch = e.changedTouches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    if (target) {
      if (target.closest("[data-roster]") && dragData.current?.fromId) {
        removeFromSlot(dragData.current.fromId);
      } else {
        const slotEl = target.closest("[data-slot-id]");
        if (slotEl && dragData.current) {
          handleDrop(slotEl.getAttribute("data-slot-id"));
        }
      }
    }
    endTouchDrag();
  }
  function handleTouchStart(char, fromId, e) {
    clearTimeout(longPressTimer.current);
    const touch = e.touches[0];
    touchStartData.current = {
      char,
      fromId,
      x: touch.clientX,
      y: touch.clientY,
    };
    isDragging.current = false;
    const onMove = ev => {
      const mt = ev.touches[0];
      if (
        Math.abs(mt.clientX - touchStartData.current.x) > 8 ||
        Math.abs(mt.clientY - touchStartData.current.y) > 8
      ) {
        clearTimeout(longPressTimer.current);
        touchStartData.current = null;
        document.removeEventListener("touchmove", onMove);
        document.removeEventListener("touchend", onEnd);
      }
    };
    const onEnd = () => {
      clearTimeout(longPressTimer.current);
      touchStartData.current = null;
      document.removeEventListener("touchmove", onMove);
    };
    document.addEventListener("touchmove", onMove, { passive: true });
    document.addEventListener("touchend", onEnd, { once: true });
    longPressTimer.current = setTimeout(() => {
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
      if (!touchStartData.current) {
        return;
      }
      const { char: c, fromId: f, x, y } = touchStartData.current;
      dragData.current = { char: c, fromId: f };
      isDragging.current = true;
      makeGhost(c, x, y);
      document.addEventListener("touchmove", onTouchMoveDrag, { passive: false });
      document.addEventListener("touchend", onTouchEndDrag, { once: true });
    }, 500);
  }
  const visibleChars = CHARACTERS.filter(
    c =>
      !(
        (search && !c.name.toLowerCase().includes(search.toLowerCase())) ||
        (roleFilter && c.role !== roleFilter) ||
        (ownedOnly && !owned.has(c.name)) ||
        (hideLeaks && UPCOMING_CHARS.includes(c.name)) ||
        (starFilter && c.stars !== starFilter) ||
        (elementFilter && c.element !== elementFilter)
      )
  );
  const ZOOM_LEVELS = [0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6];
  const ROLE_COLORS = { main_dps: "#f87171", sub_dps: "#fb923c", support: "#34d399" };
  const toggleButton = (active, label, onClick, color = "#0DB9D7", large = false) => (
    <button
      onClick={onClick}
      style={{
        padding: large ? "7px 16px" : "4px 9px",
        borderRadius: large ? 7 : 5,
        fontSize: large ? 11 : 8.5,
        fontWeight: 700,
        cursor: "pointer",
        fontFamily: "'Rajdhani',sans-serif",
        letterSpacing: "0.06em",
        transition: "all 0.15s",
        background: active ? `${color}22` : "transparent",
        border: `1px solid ${active ? color + "70" : "rgba(255,255,255,0.15)"}`,
        color: active ? color : "rgba(255,255,255,0.4)",
        display: "flex",
        alignItems: "center",
        gap: large ? 8 : 5,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: large ? 9 : 7,
          height: large ? 9 : 7,
          borderRadius: "50%",
          background: active ? color : "transparent",
          border: `1px solid ${active ? color : "rgba(255,255,255,0.3)"}`,
        }}
      />
      {label}
    </button>
  );
  const leakDialog = showLeakConfirm && (
    <div
      onClick={() => setShowLeakConfirm(false)}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "linear-gradient(160deg,#0f1a2e,#060B14)",
          border: "1px solid rgba(201,168,76,0.3)",
          borderRadius: 12,
          padding: "20px 22px",
          maxWidth: 340,
          boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
        }}
      >
        <div
          style={{
            fontSize: 14,
            fontWeight: 800,
            color: "#C9A84C",
            fontFamily: "'Cinzel',serif",
            letterSpacing: "0.04em",
            marginBottom: 8,
          }}
        >
          Show unconfirmed characters?
        </div>
        <div
          style={{
            fontSize: 11,
            color: "rgba(255,255,255,0.55)",
            fontFamily: "'Rajdhani',sans-serif",
            lineHeight: 1.5,
            marginBottom: 16,
          }}
        >
          This reveals characters that aren't officially confirmed or released yet (currently: Hsin, Suoming).
          If you'd rather avoid spoilers, hit cancel.
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button
            onClick={() => setShowLeakConfirm(false)}
            style={{
              padding: "7px 14px",
              borderRadius: 6,
              fontSize: 10,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "'Rajdhani',sans-serif",
              letterSpacing: "0.06em",
              background: "transparent",
              border: "1px solid rgba(255,255,255,0.15)",
              color: "rgba(255,255,255,0.6)",
            }}
          >
            CANCEL
          </button>
          <button
            onClick={confirmShowLeaks}
            style={{
              padding: "7px 14px",
              borderRadius: 6,
              fontSize: 10,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "'Rajdhani',sans-serif",
              letterSpacing: "0.06em",
              background: "rgba(201,168,76,0.15)",
              border: "1px solid rgba(201,168,76,0.5)",
              color: "#C9A84C",
            }}
          >
            YES, SHOW THEM
          </button>
        </div>
      </div>
    </div>
  );
  return isMobile ? (
    <>
      {leakDialog}
      <div
        style={{
          height: "100dvh",
          display: "flex",
          flexDirection: "column",
          background: "#060B14",
          color: "#E8EEF4",
          fontFamily: "'Rajdhani',system-ui,sans-serif",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            background: "linear-gradient(180deg,#0A1220,#060B14)",
            borderBottom: "1px solid rgba(13,185,215,0.1)",
            padding: "0 14px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            height: 48,
            flexShrink: 0,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 1,
              background:
                "linear-gradient(90deg,transparent,rgba(13,185,215,0.35),rgba(201,168,76,0.25),transparent)",
            }}
          />
          <div
            style={{
              fontFamily: "'Cinzel',serif",
              fontSize: 12,
              fontWeight: 700,
              flex: 1,
              background: "linear-gradient(90deg,#E8EEF4,#C9A84C,#E8EEF4)",
              backgroundSize: "200% auto",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              letterSpacing: "0.06em",
            }}
          >
            ENDSTATE MATRIX
          </div>
          <div
            style={{
              display: "flex",
              gap: 2,
              background: "rgba(13,185,215,0.05)",
              borderRadius: 6,
              padding: "2px",
            }}
          >
            {[
              { id: "builder", label: "BUILD" },
              { id: "overview", label: "VIEW" },
              { id: "teams", label: "TEAMS" },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setView(tab.id)}
                style={{
                  padding: "3px 8px",
                  borderRadius: 4,
                  fontSize: 8.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "'Rajdhani',sans-serif",
                  letterSpacing: "0.06em",
                  transition: "all 0.15s",
                  background: view === tab.id ? "rgba(13,185,215,0.2)" : "transparent",
                  border: `1px solid ${view === tab.id ? "rgba(13,185,215,0.5)" : "transparent"}`,
                  color: view === tab.id ? "#0DB9D7" : "rgba(255,255,255,0.3)",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {view === "builder" && (
            <button
              onClick={clearAll}
              style={{
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.25)",
                borderRadius: 5,
                color: "rgba(239,68,68,0.8)",
                fontSize: 9,
                fontWeight: 700,
                padding: "4px 9px",
                cursor: "pointer",
                fontFamily: "'Rajdhani',sans-serif",
                letterSpacing: "0.1em",
              }}
            >
              CLEAR
            </button>
          )}
        </div>
        {view === "overview" && <Overview teams={teams} />}
        {view === "teams" && (
          <div style={{ flex: 1, overflowY: "auto" }}>
            <BestTeams hideLeaks={hideLeaks} />
          </div>
        )}
        {view === "builder" && (
          <div
            style={{ flex: 1, overflowY: "auto", padding: "8px 8px 0", WebkitOverflowScrolling: "touch" }}
            onClick={() => selectedSlot && setSelectedSlot(null)}
          >
            <EnemyPanel compact />
            {teams.map((t, i) => (
              <MobileTeamCard
                key={t.id}
                team={t}
                teamIdx={i}
                onMove={to => moveTeam(i, to)}
                isLast={i === teams.length - 1}
                selectedSlot={selectedSlot}
                onSelectSlot={selectSlot}
                onRemoveFromSlot={removeFromSlot}
                onClear={() => clearTeam(i)}
                handleTouchStart={handleTouchStart}
              />
            ))}
            <div style={{ height: 8 }} />
          </div>
        )}
        {view === "builder" && (
          <div
            data-roster="true"
            style={{
              background: "linear-gradient(180deg,#0A1220,#060B14)",
              borderTop: "1px solid rgba(13,185,215,0.1)",
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              maxHeight: "46vh",
            }}
          >
            <div style={{ display: "flex", borderBottom: "1px solid rgba(13,185,215,0.08)" }}>
              {[
                { k: null, l: "ALL" },
                { k: "main_dps", l: "MAIN" },
                { k: "sub_dps", l: "SUB" },
                { k: "support", l: "SUPP" },
              ].map(({ k, l }) => (
                <button
                  key={l}
                  onClick={() => setRoleFilter(k)}
                  style={{
                    flex: 1,
                    padding: "8px 0",
                    fontSize: 10,
                    fontWeight: 700,
                    cursor: "pointer",
                    background: roleFilter === k ? `${k ? ROLE_COLORS[k] : "#0DB9D7"}12` : "transparent",
                    border: "none",
                    borderBottom: `2px solid ${
                      roleFilter === k ? (k ? ROLE_COLORS[k] : "#0DB9D7") : "transparent"
                    }`,
                    color: roleFilter === k ? (k ? ROLE_COLORS[k] : "#0DB9D7") : "rgba(255,255,255,0.25)",
                    fontFamily: "'Rajdhani',sans-serif",
                    letterSpacing: "0.1em",
                    transition: "all 0.15s",
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
            <div style={{ padding: "6px 8px" }}>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search resonators..."
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  background: "rgba(13,185,215,0.05)",
                  border: "1px solid rgba(13,185,215,0.12)",
                  borderRadius: 6,
                  padding: "5px 10px",
                  color: "#E8EEF4",
                  fontSize: 11,
                  outline: "none",
                  fontFamily: "'Rajdhani',sans-serif",
                }}
              />
              <div style={{ display: "flex", gap: 5, marginTop: 6 }}>
                {toggleButton(ownedOnly, "OWNED ONLY", toggleOwnedOnly, "#0DB9D7")}
              </div>
              <RosterFilters
                rar={starFilter}
                setRar={setStarFilter}
                ele={elementFilter}
                setEle={setElementFilter}
              />
            </div>
            <div
              style={{
                overflowY: "auto",
                padding: "0 10px 8px 8px",
                scrollbarGutter: "stable",
                WebkitOverflowScrolling: "touch",
              }}
            >
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 5 }}>
                {visibleChars.map(c => {
                  const maxed = isMaxedOut(c.name);
                  const isOwned = owned.has(c.name);
                  return (
                    <div
                      key={c.name}
                      onClick={() => !maxed && (selectedSlot ? assignToSelectedSlot(c) : null)}
                      onTouchStart={maxed ? undefined : e => handleTouchStart(c, null, e)}
                      onContextMenu={e => e.preventDefault()}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 2,
                        userSelect: "none",
                        paddingBottom: 3,
                        cursor: maxed ? "default" : "pointer",
                        opacity: maxed ? 0.3 : 1,
                        WebkitTouchCallout: "none",
                        WebkitUserSelect: "none",
                      }}
                    >
                      <div style={{ position: "relative" }}>
                        <Portrait char={c} size={52} />
                        <OwnedBadge owned={isOwned} onToggle={() => toggleOwned(c.name)} size={52} />
                      </div>
                      <div
                        style={{
                          fontSize: 7.5,
                          textAlign: "center",
                          color: "rgba(148,163,184,0.8)",
                          maxWidth: 58,
                          lineHeight: 1.1,
                          wordBreak: "break-word",
                        }}
                      >
                        {c.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {selectedSlot ? (
              <div
                style={{
                  textAlign: "center",
                  fontSize: 9,
                  color: "#0DB9D7",
                  letterSpacing: "0.06em",
                  padding: "5px",
                  background: "rgba(13,185,215,0.06)",
                  borderTop: "1px solid rgba(13,185,215,0.15)",
                  fontFamily: "'Rajdhani',sans-serif",
                  fontWeight: 600,
                }}
              >
                TAP A RESONATOR TO ASSIGN · TAP SLOT TO CANCEL
              </div>
            ) : (
              <div
                style={{
                  textAlign: "center",
                  fontSize: 9,
                  color: "rgba(255,255,255,0.15)",
                  padding: "5px",
                  fontFamily: "'Rajdhani',sans-serif",
                  letterSpacing: "0.06em",
                }}
              >
                TAP A SLOT TO ASSIGN A RESONATOR
              </div>
            )}
          </div>
        )}
      </div>
    </>
  ) : (
    <>
      {leakDialog}
      <div
        style={{
          height: `calc(100vh / ${zoom})`,
          overflow: "hidden",
          background: "#060B14",
          color: "#E8EEF4",
          fontFamily: "'Rajdhani',system-ui,sans-serif",
          display: "flex",
          flexDirection: "column",
          zoom,
        }}
      >
        <div
          style={{
            background: "linear-gradient(180deg,#0A1220,#060B14)",
            borderBottom: "1px solid rgba(13,185,215,0.12)",
            padding: "0 18px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
            minHeight: 56,
            flexShrink: 0,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 1,
              background:
                "linear-gradient(90deg,transparent,rgba(13,185,215,0.4),rgba(201,168,76,0.3),transparent)",
            }}
          />
          <div>
            <div
              style={{
                fontFamily: "'Cinzel',serif",
                fontSize: 15,
                fontWeight: 700,
                background: "linear-gradient(90deg,#E8EEF4,#C9A84C,#E8EEF4)",
                backgroundSize: "200% auto",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                letterSpacing: "0.08em",
              }}
            >
              WUTHERING WAVES — ENDSTATE MATRIX
            </div>
            <div style={{ fontSize: 9, color: "rgba(13,185,215,0.6)", letterSpacing: "0.1em" }}>
              {DOUBLE_USABLE.map(name => (name === "Shorekeeper" ? "SK" : name.toUpperCase())).join(" · ")}{" "}
              USABLE 2×
            </div>
          </div>
          {view === "builder" && (
            <button
              onClick={clearAll}
              style={{
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.25)",
                borderRadius: 5,
                color: "rgba(239,68,68,0.8)",
                fontSize: 9,
                fontWeight: 700,
                padding: "4px 10px",
                cursor: "pointer",
                fontFamily: "'Rajdhani',sans-serif",
                letterSpacing: "0.1em",
              }}
            >
              CLEAR ALL
            </button>
          )}
          <div
            style={{
              display: "flex",
              gap: 3,
              background: "rgba(13,185,215,0.05)",
              borderRadius: 7,
              padding: "3px",
            }}
          >
            {[
              { id: "builder", label: "TEAM BUILDER" },
              { id: "overview", label: "OVERVIEW" },
              { id: "teams", label: "BEST TEAMS" },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setView(tab.id)}
                style={{
                  padding: "4px 12px",
                  borderRadius: 5,
                  fontSize: 9,
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "'Rajdhani',sans-serif",
                  letterSpacing: "0.08em",
                  transition: "all 0.15s",
                  background: view === tab.id ? "rgba(13,185,215,0.2)" : "transparent",
                  border: `1px solid ${view === tab.id ? "rgba(13,185,215,0.5)" : "transparent"}`,
                  color: view === tab.id ? "#0DB9D7" : "rgba(255,255,255,0.3)",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {view === "builder" && (
            <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
              <span
                style={{
                  fontSize: 8,
                  color: "rgba(255,255,255,0.25)",
                  fontFamily: "'Rajdhani',sans-serif",
                  letterSpacing: "0.08em",
                }}
              >
                ZOOM
              </span>
              {ZOOM_LEVELS.map(z => (
                <button
                  key={z}
                  onClick={() => {
                    setZoom(z);
                    try {
                      localStorage.setItem("wuwa-zoom-v1", JSON.stringify(z));
                    } catch {}
                  }}
                  style={{
                    minWidth: 28,
                    height: 20,
                    borderRadius: 3,
                    fontSize: 9,
                    cursor: "pointer",
                    fontWeight: 700,
                    background: zoom === z ? "rgba(13,185,215,0.2)" : "transparent",
                    border: `1px solid ${zoom === z ? "rgba(13,185,215,0.5)" : "rgba(255,255,255,0.08)"}`,
                    color: zoom === z ? "#0DB9D7" : "rgba(255,255,255,0.3)",
                    fontFamily: "'Rajdhani',sans-serif",
                  }}
                >
                  {Math.round(z * 100)}%
                </button>
              ))}
            </div>
          )}
          {view === "builder" && toggleButton(compact, "COMPACT", toggleCompact, "#a78bfa")}
          <div style={{ marginLeft: "auto", display: "flex", gap: 5 }}>
            {DOUBLE_USABLE.map(name => {
              const char = CHARACTERS.find(c => c.name === name);
              const used = usageCounts[name] || 0;
              return (
                <div
                  key={name}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    background: "rgba(13,185,215,0.06)",
                    border: "1px solid rgba(13,185,215,0.15)",
                    borderRadius: 6,
                    padding: "3px 7px",
                  }}
                >
                  {char && <Portrait char={char} size={22} />}
                  <div>
                    <div
                      style={{
                        fontSize: 9,
                        color: "rgba(13,185,215,0.9)",
                        fontWeight: 600,
                        fontFamily: "'Rajdhani',sans-serif",
                        letterSpacing: "0.04em",
                      }}
                    >
                      {name}
                    </div>
                    <div style={{ display: "flex", gap: 3, marginTop: 2 }}>
                      {[0, 1].map(i => (
                        <div
                          key={i}
                          style={{
                            width: 12,
                            height: 4,
                            borderRadius: 2,
                            background: i < used ? "#0DB9D7" : "rgba(13,185,215,0.12)",
                            transition: "background 0.3s",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {view === "teams" && (
          <div style={{ flex: 1, overflow: "hidden", display: "flex" }}>
            <BestTeams hideLeaks={hideLeaks} />
          </div>
        )}
        {view === "overview" && (
          <div style={{ flex: 1, overflow: "hidden", display: "flex" }}>
            <Overview teams={teams} />
          </div>
        )}
        {view === "builder" && (
          <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
            <div
              data-roster="true"
              onDragOver={e => e.preventDefault()}
              onDrop={e => {
                e.preventDefault();
                handleDropOnRoster();
              }}
              style={{
                width: 320,
                flexShrink: 0,
                background: "linear-gradient(180deg,#0A1220,#060B14)",
                borderRight: "1px solid rgba(13,185,215,0.08)",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              <div style={{ padding: "10px 10px 8px", borderBottom: "1px solid rgba(13,185,215,0.08)" }}>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search resonators..."
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    background: "rgba(13,185,215,0.05)",
                    border: "1px solid rgba(13,185,215,0.15)",
                    borderRadius: 6,
                    padding: "7px 12px",
                    color: "#E8EEF4",
                    fontSize: 11,
                    outline: "none",
                    fontFamily: "'Rajdhani',sans-serif",
                    letterSpacing: "0.04em",
                  }}
                />
                <div style={{ display: "flex", gap: 3, marginTop: 8 }}>
                  {[
                    { k: null, l: "ALL" },
                    { k: "main_dps", l: "MAIN" },
                    { k: "sub_dps", l: "SUB" },
                    { k: "support", l: "SUPP" },
                  ].map(({ k, l }) => (
                    <button
                      key={l}
                      onClick={() => setRoleFilter(roleFilter === k ? null : k)}
                      style={{
                        flex: 1,
                        padding: "5px 0",
                        borderRadius: 4,
                        fontSize: 9,
                        cursor: "pointer",
                        fontFamily: "'Rajdhani',sans-serif",
                        fontWeight: 700,
                        letterSpacing: "0.1em",
                        transition: "all 0.15s",
                        background:
                          roleFilter === k
                            ? k
                              ? `${ROLE_COLORS[k]}25`
                              : "rgba(13,185,215,0.15)"
                            : "transparent",
                        border:
                          roleFilter === k
                            ? `1px solid ${k ? ROLE_COLORS[k] : "#0DB9D7"}`
                            : "1px solid rgba(255,255,255,0.06)",
                        color: roleFilter === k ? (k ? ROLE_COLORS[k] : "#0DB9D7") : "rgba(255,255,255,0.28)",
                      }}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 5, marginTop: 8 }}>
                  {toggleButton(ownedOnly, "OWNED ONLY", toggleOwnedOnly, "#0DB9D7")}
                </div>
                <RosterFilters
                  rar={starFilter}
                  setRar={setStarFilter}
                  ele={elementFilter}
                  setEle={setElementFilter}
                />
              </div>
              <div
                style={{ flex: 1, overflowY: "auto", padding: "8px 10px 8px 6px", scrollbarGutter: "stable" }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
                  {visibleChars.map(c => {
                    const maxed = isMaxedOut(c.name);
                    const isOwned = owned.has(c.name);
                    return (
                      <div
                        key={c.name}
                        draggable={!maxed}
                        onDragStart={() => !maxed && (dragData.current = { char: c, fromId: null })}
                        onClick={() => !maxed && selectedSlot && assignToSelectedSlot(c)}
                        onTouchStart={maxed ? undefined : e => handleTouchStart(c, null, e)}
                        onContextMenu={e => e.preventDefault()}
                        title={
                          isRover(c.name) && activeRover && activeRover !== c.name
                            ? `Already using ${activeRover} — Rover variants share one unit`
                            : c.name
                        }
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 2,
                          cursor: maxed ? "not-allowed" : selectedSlot ? "pointer" : "grab",
                          userSelect: "none",
                          paddingBottom: 4,
                          WebkitTouchCallout: "none",
                          WebkitUserSelect: "none",
                        }}
                      >
                        <div style={{ position: "relative" }}>
                          <Portrait char={c} size={68} faded={maxed} />
                          <OwnedBadge owned={isOwned} onToggle={() => toggleOwned(c.name)} size={68} />
                        </div>
                        <div
                          style={{
                            fontSize: 8.5,
                            textAlign: "center",
                            color: maxed ? "#334155" : "rgba(148,163,184,0.75)",
                            maxWidth: 72,
                            lineHeight: 1.2,
                            wordBreak: "break-word",
                            fontFamily: "'Rajdhani',sans-serif",
                            fontWeight: 600,
                          }}
                        >
                          {c.name}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              {selectedSlot && (
                <div
                  style={{
                    textAlign: "center",
                    fontSize: 9,
                    color: "#0DB9D7",
                    letterSpacing: "0.06em",
                    padding: "6px",
                    background: "rgba(13,185,215,0.06)",
                    borderTop: "1px solid rgba(13,185,215,0.15)",
                    fontFamily: "'Rajdhani',sans-serif",
                    fontWeight: 600,
                    flexShrink: 0,
                  }}
                >
                  CLICK A RESONATOR TO ASSIGN · CLICK SLOT AGAIN TO CANCEL
                </div>
              )}
            </div>
            <div
              ref={teamsPanel}
              onDragOver={handlePanelDragOver}
              onDragLeave={stopAutoScroll}
              onDrop={stopAutoScroll}
              onClick={e => {
                if (e.target === e.currentTarget && selectedSlot) {
                  setSelectedSlot(null);
                }
              }}
              style={{ flex: 1, overflowY: "auto", padding: "12px 10px" }}
            >
              <EnemyPanel />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: compact ? "repeat(4,1fr)" : "repeat(2,1fr)",
                  gap: compact ? 6 : 10,
                }}
              >
                {teams.map((t, i) => {
                  const dpr = dprForSlots(t.slots);
                  return (
                    <div
                      key={t.id}
                      onDragOver={e => {
                        if (draggedTeam !== null) {
                          e.preventDefault();
                          e.currentTarget.style.outline = "2px dashed #C9A84C";
                        }
                      }}
                      onDragLeave={e => {
                        if (!e.currentTarget.contains(e.relatedTarget)) {
                          e.currentTarget.style.outline = "";
                        }
                      }}
                      onDrop={e => {
                        e.currentTarget.style.outline = "";
                        if (draggedTeam === null) {
                          return;
                        }
                        e.preventDefault();
                        const from = draggedTeam;
                        draggedTeam = null;
                        moveTeam(from, i);
                      }}
                      style={{
                        outlineOffset: 2,
                        background: "linear-gradient(135deg,rgba(13,24,40,0.9),rgba(6,11,20,0.95))",
                        border: "1px solid rgba(13,185,215,0.08)",
                        borderRadius: compact ? 9 : 12,
                        padding: compact ? "7px 8px" : "12px 14px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: compact ? 4 : 8,
                          marginBottom: compact ? 5 : 10,
                        }}
                      >
                        <div
                          draggable
                          title="Drag to reorder"
                          onDragStart={e => {
                            draggedTeam = i;
                            e.dataTransfer.effectAllowed = "move";
                            try {
                              e.dataTransfer.setData("text/plain", "team");
                            } catch {}
                          }}
                          onDragEnd={() => {
                            draggedTeam = null;
                          }}
                          style={{
                            cursor: "grab",
                            background: "linear-gradient(135deg,rgba(201,168,76,0.15),rgba(201,168,76,0.05))",
                            border: "1px solid rgba(201,168,76,0.3)",
                            borderRadius: 4,
                            padding: compact ? "1px 5px" : "2px 8px",
                            fontSize: compact ? 8.5 : 10,
                            fontWeight: 700,
                            color: "#C9A84C",
                            fontFamily: "'Cinzel',serif",
                            letterSpacing: "0.06em",
                          }}
                        >
                          <span style={{ opacity: 0.6, marginRight: 4, fontFamily: "system-ui" }}>⋮⋮</span>T
                          {i + 1}
                        </div>
                        {!compact && (
                          <div
                            style={{
                              flex: 1,
                              color: "rgba(148,163,184,0.45)",
                              fontSize: 11,
                              fontFamily: "'Rajdhani',sans-serif",
                              fontWeight: 600,
                            }}
                          >
                            {"Team "}
                            {i + 1}
                          </div>
                        )}
                        {dpr && (
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: compact ? 3 : 5,
                              marginLeft: compact ? "auto" : 0,
                            }}
                          >
                            {!compact && (
                              <span
                                style={{
                                  fontSize: 7,
                                  color: "rgba(201,168,76,0.5)",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.1em",
                                  fontFamily: "'Rajdhani',sans-serif",
                                }}
                              >
                                DPR
                              </span>
                            )}
                            <span
                              style={{
                                fontSize: compact ? 10 : 14,
                                fontWeight: 700,
                                color: "#C9A84C",
                                fontFamily: "'Rajdhani',sans-serif",
                              }}
                            >
                              {formatDPR(dpr)}
                            </span>
                          </div>
                        )}
                        {!compact && t.slots.some(Boolean) && (
                          <button
                            onClick={() => clearTeam(i)}
                            style={{
                              background: "transparent",
                              border: "1px solid rgba(239,68,68,0.2)",
                              borderRadius: 4,
                              color: "rgba(239,68,68,0.5)",
                              fontSize: 9,
                              padding: "2px 6px",
                              cursor: "pointer",
                              fontFamily: "'Rajdhani',sans-serif",
                            }}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      <div style={{ display: "flex", gap: compact ? 4 : 8, justifyContent: "center" }}>
                        {["DPS", "Sub", "Supp"].map((label, si) => (
                          <DesktopSlot
                            key={si}
                            char={t.slots[si]}
                            id={`${i}-${si}`}
                            label={label}
                            onDrop={handleDrop}
                            onRemove={removeFromSlot}
                            onDragStart={handleDragStart}
                            onTouchStartSlot={handleTouchStart}
                            selected={selectedSlot && selectedSlot[0] === i && selectedSlot[1] === si}
                            onSelect={() => selectSlot(i, si)}
                            compact={compact}
                          />
                        ))}
                      </div>
                      {!compact && <DPRRow slots={t.slots} />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
