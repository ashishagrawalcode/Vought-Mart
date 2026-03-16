import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── NIGHT-VISION SCAN ─────────────────────────────────────────────────────────
function ScanReveal({ onDone }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let t0 = null;
    const DURATION = 800;

    const draw = (now) => {
      if (!t0) t0 = now;
      const p = Math.min((now - t0) / DURATION, 1);
      const W = canvas.width  = canvas.offsetWidth;
      const H = canvas.height = canvas.offsetHeight;
      ctx.clearRect(0, 0, W, H);

      // Dark pre-scan overlay fading out
      ctx.fillStyle = `rgba(0,12,0,${0.35 * (1 - p)})`;
      ctx.fillRect(0, 0, W, p * H);

      // Beam
      const beamY = p * H;
      const beam = ctx.createLinearGradient(0, beamY - 16, 0, beamY + 6);
      beam.addColorStop(0,   "rgba(0,255,80,0)");
      beam.addColorStop(0.4, `rgba(0,255,80,${0.2 * (1 - p * 0.6)})`);
      beam.addColorStop(0.75,"rgba(120,255,160,0.7)");
      beam.addColorStop(1,   "rgba(0,255,80,0)");
      ctx.fillStyle = beam;
      ctx.fillRect(0, beamY - 16, W, 22);

      // Hot edge
      ctx.shadowBlur = 20;
      ctx.shadowColor = "rgba(0,255,80,0.8)";
      ctx.fillStyle = `rgba(200,255,220,${0.8 * (1 - p)})`;
      ctx.fillRect(0, beamY, W, 1.5);
      ctx.shadowBlur = 0;

      // CRT lines
      for (let y = 0; y < H; y += 4) {
        ctx.fillStyle = "rgba(0,0,0,0.05)";
        ctx.fillRect(0, y, W, 1);
      }

      if (p < 1) rafRef.current = requestAnimationFrame(draw);
      else { ctx.clearRect(0, 0, W, H); onDone?.(); }
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <canvas ref={canvasRef} style={{
      position: "absolute", inset: 0,
      width: "100%", height: "100%",
      pointerEvents: "none", zIndex: 50,
    }} />
  );
}

// ── DECLASSIFY TEXT ───────────────────────────────────────────────────────────
function Declassify({ children, delay = 0, style = {} }) {
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);
  const NOISE = "█▓▒░╳╬■□◆⊕";

  useEffect(() => {
    const target = String(children);
    setText(target.split("").map(c => c === " " ? " " : NOISE[Math.floor(Math.random() * NOISE.length)]).join(""));
    let frame = 0;
    const FRAMES = 12;
    const id = setTimeout(() => {
      const iv = setInterval(() => {
        frame++;
        const revealed = Math.floor((frame / FRAMES) * target.length);
        setText(target.split("").map((c, i) =>
          i < revealed ? c : c === " " ? " " : NOISE[Math.floor(Math.random() * NOISE.length)]
        ).join(""));
        if (frame >= FRAMES) { clearInterval(iv); setText(target); setDone(true); }
      }, 30);
    }, delay);
    return () => clearTimeout(id);
  }, [children, delay]);

  return (
    <span style={{
      color: done ? "inherit" : "rgba(0,220,80,0.8)",
      transition: "color 0.25s",
      fontFamily: "inherit",
      ...style,
    }}>{text || children}</span>
  );
}

// ── BADGE ─────────────────────────────────────────────────────────────────────
const BADGES = {
  CLASSIFIED: { bg: "rgba(220,38,38,0.15)",  border: "#dc2626",         color: "#ff6060"  },
  RESTRICTED: { bg: "rgba(251,146,60,0.15)", border: "rgba(251,146,60,0.7)", color: "#fb923c" },
  AVAILABLE:  { bg: "rgba(34,197,94,0.12)",  border: "rgba(34,197,94,0.5)", color: "#4ade80" },
  LETHAL:     { bg: "rgba(220,38,38,0.2)",   border: "#ff2020",         color: "#ff4444"  },
};

// Maps suit codes → badge
const CODE_BADGE = {
  "V-001": "CLASSIFIED",  // Homelander
  "V-002": "AVAILABLE",   // Queen Maeve
  "V-003": "AVAILABLE",   // A-Train
  "V-004": "CLASSIFIED",  // Black Noir
  "V-005": "AVAILABLE",   // The Deep
  "V-006": "AVAILABLE",   // Starlight
  "V-007": "RESTRICTED",  // Soldier Boy — legally complicated
  "V-008": "RESTRICTED",  // Stormfront — extremely legally complicated
  "V-009": "AVAILABLE",   // Firecracker
  "V-010": "AVAILABLE",   // Supersonic
  "V-011": "AVAILABLE",   // Blue Hawk
  "V-012": "CLASSIFIED",  // Translucent
  "ROGUE": "RESTRICTED",  // Butcher
};

function Badge({ code }) {
  const label = CODE_BADGE[code] || "AVAILABLE";
  const cfg   = BADGES[label];
  return (
    <span style={{
      fontFamily:    "'Courier New', monospace",
      fontSize:       7,
      letterSpacing: "0.4em",
      textTransform: "uppercase",
      color:          cfg.color,
      background:     cfg.bg,
      border:        `1px solid ${cfg.border}`,
      padding:       "2px 6px",
      flexShrink:     0,
      lineHeight:     1.6,
    }}>{label}</span>
  );
}

// ── SINGLE CART ITEM ──────────────────────────────────────────────────────────
function CartItem({ item, index, scanDone, onRemove }) {
  const [hovered,   setHovered]   = useState(false);
  const [removing,  setRemoving]  = useState(false);
  const [holdPct,   setHoldPct]   = useState(0);   // 0–100 hold-to-delete progress
  const [holdDone,  setHoldDone]  = useState(false);
  const holdRef    = useRef(null);
  const startRef   = useRef(null);
  const HOLD_MS    = 600; // hold duration

  // ── Hold-to-delete logic ──────────────────────────────────────────────────
  const startHold = (e) => {
    e.preventDefault();
    startRef.current = performance.now();
    holdRef.current = setInterval(() => {
      const pct = Math.min(
        ((performance.now() - startRef.current) / HOLD_MS) * 100,
        100
      );
      setHoldPct(pct);
      if (pct >= 100) {
        clearInterval(holdRef.current);
        setHoldDone(true);
        setHoldPct(100);
        // Brief flash then remove
        setTimeout(() => {
          setRemoving(true);
          setTimeout(() => onRemove(item.id), 400);
        }, 120);
      }
    }, 16);
  };

  const cancelHold = () => {
    clearInterval(holdRef.current);
    setHoldPct(0);
    setHoldDone(false);
  };

  useEffect(() => () => clearInterval(holdRef.current), []);

  // Color transitions as hold progresses
  const holdColor = holdDone
    ? '#ffffff'
    : holdPct > 60
    ? `rgb(255,${Math.round(68 - holdPct * 0.4)},${Math.round(68 - holdPct * 0.4)})`
    : '#dc2626';

  return (
    <motion.div
      initial={{ opacity: 0, x: 28 }}
      animate={{
        opacity:  !removing ? 1 : 0,
        x:         removing ? 40 : 0,
        scale:     removing ? 0.96 : 1,
      }}
      transition={{ duration: 0.35, delay: scanDone ? index * 0.07 : 0 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); cancelHold(); }}
      style={{
        display:    'flex',
        gap:         12,
        padding:    '12px 14px',
        border:     `1px solid ${hovered ? 'rgba(220,38,38,0.4)' : 'rgba(255,255,255,0.07)'}`,
        background:  hovered ? 'rgba(220,38,38,0.05)' : 'rgba(255,255,255,0.025)',
        transition: 'border-color 0.2s, background 0.2s',
        position:   'relative',
        cursor:     'default',
        overflow:   'hidden',
      }}
    >
      {/* ── Removal flash overlay ── */}
      {holdDone && (
        <motion.div
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          style={{
            position:   'absolute', inset: 0, zIndex: 50,
            background: 'rgba(220,38,38,0.25)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Corner accents */}
      {[0, 1].map(i => (
        <div key={i} style={{
          position: 'absolute',
          top:    i === 0 ? 0 : 'auto', bottom: i === 1 ? 0 : 'auto',
          left:   i === 0 ? 0 : 'auto', right:  i === 1 ? 0 : 'auto',
          width: 7, height: 7,
          borderTop:    i === 0 ? `1px solid ${hovered ? '#dc2626' : 'rgba(255,255,255,0.12)'}` : 'none',
          borderLeft:   i === 0 ? `1px solid ${hovered ? '#dc2626' : 'rgba(255,255,255,0.12)'}` : 'none',
          borderBottom: i === 1 ? `1px solid ${hovered ? '#dc2626' : 'rgba(255,255,255,0.12)'}` : 'none',
          borderRight:  i === 1 ? `1px solid ${hovered ? '#dc2626' : 'rgba(255,255,255,0.12)'}` : 'none',
          transition: 'border-color 0.2s',
        }}/>
      ))}

      {/* Image */}
      <div style={{
        width: 60, height: 76, flexShrink: 0,
        background: '#000',
        border: '1px solid rgba(255,255,255,0.08)',
        overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
      }}>
        <img src={item.image} alt={item.name} style={{
          height: '125%', objectFit: 'contain',
          filter: hovered ? 'brightness(1.05)' : 'grayscale(80%) brightness(0.65)',
          transition: 'filter 0.4s',
        }}/>
        {!hovered && (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'rgba(0,30,5,0.35)',
            pointerEvents: 'none',
          }}/>
        )}
      </div>

      {/* Details */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        justifyContent: 'space-between', minWidth: 0,
      }}>
        <div>
          {/* ID + badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
            <span style={{
              fontFamily: "'Courier New', monospace",
              fontSize: 8, letterSpacing: '0.3em',
              color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase',
            }}>{item.code}</span>
            <Badge code={item.code} />
          </div>

          {/* Name */}
          <h3 style={{
            fontFamily: "'Oswald', sans-serif", fontWeight: 600,
            fontSize: 'clamp(16px,3vw,20px)', color: '#ffffff',
            letterSpacing: '0.06em', textTransform: 'uppercase',
            lineHeight: 1, marginBottom: 3,
          }}>
            {scanDone
              ? <Declassify delay={index * 70}>{item.name}</Declassify>
              : item.name}
          </h3>

          {item.stat && (
            <p style={{
              fontFamily: "'Courier New', monospace",
              fontSize: 8, letterSpacing: '0.22em',
              color: 'rgba(255,255,255,0.22)', textTransform: 'uppercase',
            }}>{item.stat}</p>
          )}
        </div>

        {/* Price + DELETE BUTTON */}
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginTop: 8, gap: 10,
        }}>
          <span style={{
            fontFamily: "'Oswald', sans-serif", fontWeight: 400,
            fontSize: 'clamp(12px,2vw,14px)',
            color: item.price === 'Classified'
              ? 'rgba(220,38,38,0.7)' : 'rgba(255,255,255,0.65)',
            letterSpacing: '0.05em',
          }}>{item.price}</span>

          {/* ── HOLD-TO-DELETE BUTTON ── */}
          <div style={{ position: 'relative', flexShrink: 0 }}>

            {/* Progress ring behind button */}
            <svg
              width="36" height="36"
              viewBox="0 0 36 36"
              style={{
                position: 'absolute', inset: 0,
                transform: 'rotate(-90deg)',
                pointerEvents: 'none',
              }}
            >
              {/* Track */}
              <circle
                cx="18" cy="18" r="15"
                fill="none"
                stroke="rgba(220,38,38,0.12)"
                strokeWidth="2"
              />
              {/* Fill arc */}
              <motion.circle
                cx="18" cy="18" r="15"
                fill="none"
                stroke={holdColor}
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 15}`}
                strokeDashoffset={`${2 * Math.PI * 15 * (1 - holdPct / 100)}`}
                style={{
                  filter: holdPct > 0
                    ? `drop-shadow(0 0 4px ${holdColor})`
                    : 'none',
                  transition: 'stroke 0.1s',
                }}
              />
            </svg>

            {/* The button itself */}
            <motion.button
              onMouseDown={startHold}
              onMouseUp={cancelHold}
              onMouseLeave={cancelHold}
              onTouchStart={startHold}
              onTouchEnd={cancelHold}
              animate={{
                scale: holdPct > 0 ? 0.88 : 1,
                background: holdDone
                  ? 'rgba(220,38,38,0.4)'
                  : holdPct > 0
                  ? 'rgba(220,38,38,0.18)'
                  : 'rgba(220,38,38,0.08)',
              }}
              transition={{ duration: 0.1 }}
              style={{
                width: 36, height: 36,
                borderRadius: '50%',
                border: `1px solid ${holdPct > 0 ? 'rgba(220,38,38,0.6)' : 'rgba(220,38,38,0.2)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer',
                position: 'relative', zIndex: 1,
                transition: 'border-color 0.15s',
                WebkitTapHighlightColor: 'transparent',
                userSelect: 'none',
              }}
            >
              {/* Icon: trash → X as hold progresses */}
              {holdPct < 50 ? (
                // Trash icon
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                  stroke={holdPct > 0 ? '#ff4444' : 'rgba(220,38,38,0.6)'}
                  strokeWidth="2" strokeLinecap="round"
                >
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14H6L5 6"/>
                  <path d="M10 11v6M14 11v6"/>
                  <path d="M9 6V4h6v2"/>
                </svg>
              ) : (
                // X icon when close to delete
                <motion.svg
                  initial={{ rotate: 0, scale: 0.7 }}
                  animate={{ rotate: 45, scale: 1 }}
                  transition={{ duration: 0.15 }}
                  width="13" height="13" viewBox="0 0 24 24" fill="none"
                  stroke={holdColor}
                  strokeWidth="2.5" strokeLinecap="round"
                >
                  <path d="M18 6L6 18M6 6l12 12"/>
                </motion.svg>
              )}
            </motion.button>

            {/* Tooltip — shows on hover before hold */}
            {hovered && holdPct === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.15 }}
                style={{
                  position:   'absolute',
                  bottom:      'calc(100% + 6px)',
                  right:        0,
                  whiteSpace:  'nowrap',
                  fontFamily:  "'Courier New', monospace",
                  fontSize:     7,
                  letterSpacing:'0.3em',
                  textTransform:'uppercase',
                  color:       'rgba(255,255,255,0.4)',
                  background:  'rgba(0,0,0,0.8)',
                  border:      '1px solid rgba(255,255,255,0.07)',
                  padding:     '3px 7px',
                  pointerEvents:'none',
                  zIndex:       60,
                }}
              >
                Hold to abort
              </motion.div>
            )}

            {/* Progress label during hold */}
            {holdPct > 0 && holdPct < 100 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{
                  position:   'absolute',
                  bottom:      'calc(100% + 6px)',
                  right:        0,
                  whiteSpace:  'nowrap',
                  fontFamily:  "'Courier New', monospace",
                  fontSize:     7,
                  letterSpacing:'0.3em',
                  textTransform:'uppercase',
                  color:       holdColor,
                  background:  'rgba(0,0,0,0.85)',
                  border:      `1px solid ${holdColor}44`,
                  padding:     '3px 7px',
                  pointerEvents:'none',
                  zIndex:       60,
                  boxShadow:   `0 0 8px ${holdColor}33`,
                }}
              >
                Aborting... {Math.round(holdPct)}%
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ── MAIN CART DRAWER ──────────────────────────────────────────────────────────
export default function CartDrawer({ isOpen, onClose, cartItems = [], onRemove }) {
  const [scanDone,   setScanDone]   = useState(false);
  const [wasOpen,    setWasOpen]    = useState(false);

  // Re-trigger scan every open
  useEffect(() => {
    if (isOpen && !wasOpen) setScanDone(false);
    setWasOpen(isOpen);
  }, [isOpen]);

  // Totals
  const subtotal = cartItems.reduce((sum, item) => {
    if (!item.price || item.price === "Classified") return sum;
    const n = parseFloat(item.price.replace(/[₹,]/g, ""));
    return sum + (isNaN(n) ? 0 : n);
  }, 0);
  const tax   = Math.round(subtotal * 0.15);
  const total = subtotal + tax;
  const fmt   = (n) => n === 0 ? "—" : `₹${n.toLocaleString("en-IN")}`;
  const isEmpty = cartItems.length === 0;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@300;400;600;700&display=swap');
        .noir-scroll::-webkit-scrollbar { width: 3px; }
        .noir-scroll::-webkit-scrollbar-track { background: transparent; }
        .noir-scroll::-webkit-scrollbar-thumb { background: rgba(220,38,38,0.3); border-radius: 2px; }
        @keyframes noir-blink { 0%,100%{opacity:1} 50%{opacity:0.1} }
        @keyframes noir-pulse-btn {
          0%,100% { box-shadow: 0 0 0 0 rgba(220,38,38,0.5), -2px 0 0 rgba(220,38,38,0.2); }
          50%      { box-shadow: 0 0 0 5px rgba(220,38,38,0), -2px 0 0 rgba(220,38,38,0.2); }
        }
      `}</style>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* BACKDROP */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              style={{
                position: "fixed", inset: 0, zIndex: 99998,
                background: "rgba(0,0,0,0.78)",
                backdropFilter: "blur(4px)",
                cursor: "pointer",
              }}
            />

            {/* PANEL */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: "fixed",
                top: 0, right: 0, bottom: 0,
                width: "min(100vw, 460px)",
                zIndex: 99999,
                background: "#050505",
                // Left border: red accent stripe
                borderLeft: "2px solid rgba(220,38,38,0.35)",
                boxShadow: "-20px 0 60px rgba(0,0,0,0.85), -4px 0 20px rgba(220,38,38,0.08)",
                display: "flex", flexDirection: "column",
                overflow: "hidden",
              }}
            >
              {/* Night-vision scan */}
              {!scanDone && <ScanReveal onDone={() => setScanDone(true)} />}

              {/* CRT scanlines */}
              <div style={{
                position: "absolute", inset: 0, pointerEvents: "none", zIndex: 40,
                backgroundImage: "repeating-linear-gradient(0deg,rgba(0,0,0,0.05) 0px,rgba(0,0,0,0.05) 1px,transparent 1px,transparent 4px)",
              }}/>

              {/* ── HEADER ── */}
              <div style={{
                padding: "18px 22px 14px",
                borderBottom: "1px solid rgba(255,255,255,0.07)",
                background: "linear-gradient(160deg, rgba(220,38,38,0.07) 0%, transparent 60%)",
                flexShrink: 0, position: "relative", zIndex: 10,
              }}>
                {/* Close */}
                <button onClick={onClose} style={{
                  position: "absolute", top: 16, right: 18,
                  background: "none", border: "1px solid rgba(255,255,255,0.08)",
                  color: "rgba(255,255,255,0.35)", cursor: "pointer",
                  width: 28, height: 28,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.15s",
                  clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = "rgba(220,38,38,0.12)";
                  e.currentTarget.style.borderColor = "rgba(220,38,38,0.5)";
                  e.currentTarget.style.color = "#ff4444";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = "none";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                  e.currentTarget.style.color = "rgba(255,255,255,0.35)";
                }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>

                {/* Clearance pill */}
                <div style={{
                  display: "flex", alignItems: "center", gap: 7, marginBottom: 9,
                }}>
                  <span style={{
                    width: 5, height: 5, borderRadius: "50%",
                    background: "#dc2626", display: "inline-block",
                    boxShadow: "0 0 6px 2px rgba(220,38,38,0.7)",
                    animation: "noir-blink 1.8s infinite",
                  }}/>
                  <span style={{
                    fontFamily: "'Courier New', monospace",
                    fontSize: 8, letterSpacing: "0.45em",
                    textTransform: "uppercase",
                    color: "rgba(220,38,38,0.75)",
                  }}>Security Clearance: Level 7</span>
                </div>

                {/* Title */}
                <h2 style={{
                  fontFamily: "'Oswald', sans-serif",
                  fontWeight: 700,
                  fontSize: "clamp(22px,4vw,26px)",
                  color: "#ffffff",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  lineHeight: 1, marginBottom: 4,
                }}>
                  {scanDone
                    ? <Declassify delay={0}>Acquisitions</Declassify>
                    : "Acquisitions"
                  }
                </h2>

                {/* Count */}
                <p style={{
                  fontFamily: "'Courier New', monospace",
                  fontSize: 8, letterSpacing: "0.3em",
                  textTransform: "uppercase",
                  color: "rgba(255,255,255,0.22)",
                }}>
                  {cartItems.length} unit{cartItems.length !== 1 ? "s" : ""} pending transfer
                  {" · "}
                  <span style={{ color: scanDone ? "rgba(0,220,80,0.55)" : "rgba(255,200,0,0.55)" }}>
                    {scanDone ? "Clearance verified" : "Scanning..."}
                  </span>
                </p>
              </div>

              {/* ── ITEMS ── */}
              <div
                className="noir-scroll"
                style={{
                  flex: 1, overflowY: "auto",
                  padding: "14px 18px",
                  display: "flex", flexDirection: "column", gap: 9,
                  zIndex: 10,
                }}
              >
                {isEmpty ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: scanDone ? 1 : 0 }}
                    transition={{ delay: 0.5 }}
                    style={{
                      flex: 1, display: "flex", flexDirection: "column",
                      alignItems: "center", justifyContent: "center",
                      gap: 14, padding: 40, textAlign: "center",
                    }}
                  >
                    {/* Noir mask SVG */}
                    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
                      <circle cx="26" cy="26" r="25" stroke="rgba(255,255,255,0.07)" strokeWidth="1"/>
                      <path d="M13 22 Q26 17 39 22 L39 33 Q26 40 13 33 Z"
                        stroke="rgba(255,255,255,0.12)" strokeWidth="1" fill="rgba(255,255,255,0.02)"/>
                      <ellipse cx="20" cy="26" rx="3" ry="2.5" fill="rgba(255,255,255,0.08)"/>
                      <ellipse cx="32" cy="26" rx="3" ry="2.5" fill="rgba(255,255,255,0.08)"/>
                      <path d="M20 32 Q26 34 32 32" stroke="rgba(255,255,255,0.06)" strokeWidth="1" fill="none"/>
                    </svg>
                    <div>
                      <p style={{
                        fontFamily: "'Oswald', sans-serif", fontWeight: 400,
                        fontSize: 13, letterSpacing: "0.3em",
                        textTransform: "uppercase", color: "rgba(255,255,255,0.25)",
                        marginBottom: 6,
                      }}>No Active Acquisitions</p>
                      <p style={{
                        fontFamily: "'Courier New', monospace",
                        fontSize: 8, letterSpacing: "0.35em",
                        textTransform: "uppercase", color: "rgba(220,38,38,0.35)",
                      }}>Return to the field</p>
                    </div>
                  </motion.div>
                ) : (
                  cartItems.map((item, i) => (
                    <CartItem
                      key={`${item.id}-${i}`}
                      item={item}
                      index={i}
                      scanDone={scanDone}
                      onRemove={onRemove}
                    />
                  ))
                )}
              </div>

              {/* ── FOOTER ── */}
              <div style={{
                padding: "14px 18px 18px",
                borderTop: "1px solid rgba(255,255,255,0.07)",
                background: "#030303",
                flexShrink: 0, zIndex: 10,
              }}>
                {/* Totals */}
                <div style={{
                  display: "flex", flexDirection: "column", gap: 5, marginBottom: 13,
                }}>
                  {[
                    { label: "Subtotal",         value: fmt(subtotal) },
                    { label: "Vought Tax (15%)", value: fmt(tax) },
                  ].map(row => (
                    <div key={row.label} style={{
                      display: "flex", justifyContent: "space-between",
                      fontFamily: "'Courier New', monospace",
                      fontSize: 9, letterSpacing: "0.25em",
                      textTransform: "uppercase",
                    }}>
                      <span style={{ color: "rgba(255,255,255,0.28)" }}>{row.label}</span>
                      <span style={{ color: "rgba(255,255,255,0.5)"  }}>{row.value}</span>
                    </div>
                  ))}
                  {/* Divider */}
                  <div style={{ height: 1, background: "rgba(255,255,255,0.07)", margin: "4px 0" }}/>
                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    fontFamily: "'Courier New', monospace",
                    fontSize: 10, letterSpacing: "0.22em",
                    textTransform: "uppercase",
                  }}>
                    <span style={{ color: "rgba(255,255,255,0.45)" }}>Total Authorization</span>
                    <span style={{
                      color: "#ff6060", fontWeight: 700,
                      fontFamily: "'Oswald', sans-serif",
                      fontSize: 14, letterSpacing: "0.06em",
                    }}>{fmt(total)}</span>
                  </div>
                </div>

                {/* CTA */}
                <button
                  disabled={isEmpty}
                  style={{
                    width: "100%",
                    background: isEmpty ? "rgba(255,255,255,0.03)" : "#dc2626",
                    border: `1px solid ${isEmpty ? "rgba(255,255,255,0.06)" : "rgba(220,38,38,0.8)"}`,
                    color: isEmpty ? "rgba(255,255,255,0.18)" : "#ffffff",
                    fontFamily: "'Oswald', sans-serif",
                    fontWeight: 700,
                    fontSize: "clamp(11px,2vw,13px)",
                    letterSpacing: "0.3em",
                    textTransform: "uppercase",
                    padding: "13px 20px",
                    cursor: isEmpty ? "not-allowed" : "pointer",
                    clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))",
                    transition: "background 0.2s, box-shadow 0.2s",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                    animation: !isEmpty ? "noir-pulse-btn 2.5s infinite" : "none",
                  }}
                  onMouseEnter={e => { if (!isEmpty) e.currentTarget.style.background = "#b91c1c"; }}
                  onMouseLeave={e => { if (!isEmpty) e.currentTarget.style.background = "#dc2626"; }}
                >
                  {!isEmpty && (
                    <span style={{
                      width: 5, height: 5, borderRadius: "50%",
                      background: "#fff", display: "inline-block",
                      animation: "noir-blink 1s infinite",
                    }}/>
                  )}
                  {isEmpty ? "No Active Acquisitions" : "Confirm DNA Signature"}
                </button>

                {/* Fine print */}
                <p style={{
                  fontFamily: "'Courier New', monospace",
                  fontSize: 7, letterSpacing: "0.28em",
                  textTransform: "uppercase",
                  color: "rgba(255,255,255,0.1)",
                  textAlign: "center", marginTop: 10, lineHeight: 1.7,
                }}>
                  By confirming you waive all legal rights per Vought §7.4.2
                </p>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}