import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CustomCursor() {
  const [pos,     setPos]     = useState({ x: -100, y: -100 });
  const [angle,   setAngle]   = useState(0);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [clicks,  setClicks]  = useState([]);
  const angleRef  = useRef(0);
  const rafRef    = useRef(null);
  const speedRef  = useRef(0.6);

  // Spin loop
  useEffect(() => {
    const spin = () => {
      angleRef.current = (angleRef.current + speedRef.current) % 360;
      setAngle(angleRef.current);
      rafRef.current = requestAnimationFrame(spin);
    };
    rafRef.current = requestAnimationFrame(spin);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  useEffect(() => {
    speedRef.current = pressed ? 4.5 : hovered ? 2.0 : 0.6;
  }, [hovered, pressed]);

  // Mouse events
  useEffect(() => {
    const onMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
      const el = document.elementFromPoint(e.clientX, e.clientY);
      setHovered(!!el?.closest('button, a, [role="button"]'));
    };
    const onDown = (e) => {
      setPressed(true);
      const id = Date.now() + Math.random();
      setClicks(p => [...p, { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => setClicks(p => p.filter(c => c.id !== id)), 800);
    };
    const onUp = () => setPressed(false);

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup',   onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup',   onUp);
    };
  }, []);

  const RED   = '#dc2626';
  const GOLD  = '#fbbf24';
  const WHITE = '#ffffff';

  const ringColor = pressed ? WHITE : hovered ? GOLD  : RED;
  const starColor = pressed ? WHITE : hovered ? GOLD  : RED;
  const glowColor = pressed ? WHITE : hovered ? GOLD  : RED;

  // Shared style — same pattern as your working cursor
  const base = {
    position:      'fixed',
    top:            0,
    left:           0,
    pointerEvents: 'none',
    zIndex:         999999,
  };

  return (
    <>
      <style>{`* { cursor: none !important; }`}</style>

      {/* ── GHOST AURA ── */}
      <motion.div
        style={{ ...base }}
        animate={{
          x: pos.x - (pressed ? 45 : hovered ? 36 : 26),
          y: pos.y - (pressed ? 45 : hovered ? 36 : 26),
        }}
        transition={{ type: 'spring', stiffness: 90, damping: 18, mass: 1 }}
      >
        <motion.div
          animate={{
            width:   pressed ? 90  : hovered ? 72  : 52,
            height:  pressed ? 90  : hovered ? 72  : 52,
            opacity: pressed ? 0.2 : hovered ? 0.15 : 0.08,
          }}
          transition={{ duration: 0.3 }}
          style={{
            borderRadius: '50%',
            background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`,
          }}
        />
      </motion.div>

      {/* ── SPINNING OUTER RING ── */}
      <motion.div
        style={{ ...base }}
        animate={{
          x: pos.x - (pressed ? 19 : hovered ? 29 : 22),
          y: pos.y - (pressed ? 19 : hovered ? 29 : 22),
        }}
        transition={{ type: 'spring', stiffness: 160, damping: 20, mass: 0.7 }}
      >
        <motion.svg
          animate={{
            width:  pressed ? 38  : hovered ? 58 : 44,
            height: pressed ? 38  : hovered ? 58 : 44,
            rotate: angle,
          }}
          transition={{
            width:  { duration: 0.2, ease: [0.16,1,0.3,1] },
            height: { duration: 0.2, ease: [0.16,1,0.3,1] },
            rotate: { duration: 0 }, // instant — driven by rAF
          }}
          viewBox="0 0 44 44"
          fill="none"
          style={{ display: 'block', filter: `drop-shadow(0 0 5px ${glowColor})` }}
        >
          {/* Main dashed ring */}
          <circle
            cx="22" cy="22" r="19"
            stroke={ringColor}
            strokeWidth={pressed ? 2 : hovered ? 1.5 : 1}
            strokeDasharray={pressed ? '2 2' : hovered ? '3 2' : '5 3'}
            opacity="0.9"
          />
          {/* Secondary inner ring on hover */}
          {hovered && !pressed && (
            <circle
              cx="22" cy="22" r="13"
              stroke={GOLD}
              strokeWidth="0.7"
              strokeDasharray="2 5"
              opacity="0.5"
            />
          )}
          {/* Cardinal ticks */}
          {[0, 90, 180, 270].map(deg => {
            const rad = (deg * Math.PI) / 180;
            const i1 = pressed ? 13 : hovered ? 15 : 14;
            const i2 = pressed ? 20 : hovered ? 21 : 20;
            return (
              <line
                key={deg}
                x1={22 + Math.cos(rad) * i1} y1={22 + Math.sin(rad) * i1}
                x2={22 + Math.cos(rad) * i2} y2={22 + Math.sin(rad) * i2}
                stroke={ringColor}
                strokeWidth={pressed ? 2.5 : hovered ? 1.8 : 1.4}
                strokeLinecap="round"
              />
            );
          })}
          {/* Diagonal minor ticks on hover/press */}
          {(hovered || pressed) && [45, 135, 225, 315].map(deg => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={22 + Math.cos(rad) * 17} y1={22 + Math.sin(rad) * 17}
                x2={22 + Math.cos(rad) * 20} y2={22 + Math.sin(rad) * 20}
                stroke={ringColor}
                strokeWidth="0.9"
                strokeLinecap="round"
                opacity="0.5"
              />
            );
          })}
        </motion.svg>
      </motion.div>

      {/* ── COUNTER-ROTATING INNER RING ── */}
      {hovered && (
        <motion.div
          style={{ ...base }}
          initial={{ opacity: 0 }}
          animate={{
            x:       pos.x - 13,
            y:       pos.y - 13,
            opacity: 0.45,
            rotate: -angle * 1.6,
          }}
          transition={{
            x:       { type: 'spring', stiffness: 300, damping: 25 },
            y:       { type: 'spring', stiffness: 300, damping: 25 },
            opacity: { duration: 0.15 },
            rotate:  { duration: 0 },
          }}
        >
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none" style={{ display: 'block' }}>
            <circle
              cx="13" cy="13" r="11"
              stroke={GOLD}
              strokeWidth="0.7"
              strokeDasharray="1.5 4"
            />
          </svg>
        </motion.div>
      )}

      {/* ── VOUGHT STAR ── */}
      <motion.div
        style={{ ...base }}
        animate={{
          x: pos.x - (pressed ? 7 : hovered ? 14 : 10),
          y: pos.y - (pressed ? 7 : hovered ? 14 : 10),
        }}
        transition={{ type: 'spring', stiffness: 500, damping: 30, mass: 0.3 }}
      >
        <motion.svg
          animate={{
            width:  pressed ? 14 : hovered ? 28 : 20,
            height: pressed ? 14 : hovered ? 28 : 20,
            rotate: pressed ? 45 : hovered ? 15 : 0,
          }}
          transition={{ duration: 0.18, ease: [0.16,1,0.3,1] }}
          viewBox="0 0 20 20"
          fill="none"
          style={{
            display: 'block',
            filter: `drop-shadow(0 0 6px ${starColor}) drop-shadow(0 0 3px #fff5)`,
          }}
        >
          {/* Outer 4-point star */}
          <path
            d="M10 0 L12 7.5 L20 10 L12 12.5 L10 20 L8 12.5 L0 10 L8 7.5 Z"
            fill={starColor}
          />
          {/* Inner cutout */}
          <path
            d="M10 4.5 L11.4 9 L16 10 L11.4 11 L10 15.5 L8.6 11 L4 10 L8.6 9 Z"
            fill={pressed ? RED : '#080808'}
          />
          {/* Center jewel */}
          <circle cx="10" cy="10" r="2.2" fill={pressed ? WHITE : starColor} />
          {/* Tip diamonds */}
          {[[10,1],[19,10],[10,19],[1,10]].map(([cx,cy],i) => (
            <rect
              key={i}
              x={cx-1.2} y={cy-1.2}
              width="2.4" height="2.4"
              fill={hovered ? GOLD : WHITE}
              opacity={pressed ? 1 : 0.85}
              transform={`rotate(45 ${cx} ${cy})`}
            />
          ))}
        </motion.svg>
      </motion.div>

      {/* ── CLICK BURSTS ── */}
      <AnimatePresence>
        {clicks.map(click => (
          <div
            key={click.id}
            style={{
              ...base,
              left: click.x,
              top:  click.y,
            }}
          >
            {/* Ring 1 — large red */}
            <motion.div
              initial={{ width:4, height:4, opacity:1, translateX:'-50%', translateY:'-50%' }}
              animate={{ width:68, height:68, opacity:0, translateX:'-50%', translateY:'-50%' }}
              transition={{ duration:0.6, ease:'easeOut' }}
              style={{
                position:'absolute', borderRadius:'50%',
                border:`1.5px solid ${RED}`,
                boxShadow:`0 0 12px 4px rgba(220,38,38,0.5)`,
              }}
            />
            {/* Ring 2 — gold */}
            <motion.div
              initial={{ width:4, height:4, opacity:0.9, translateX:'-50%', translateY:'-50%' }}
              animate={{ width:40, height:40, opacity:0,  translateX:'-50%', translateY:'-50%' }}
              transition={{ duration:0.4, ease:'easeOut', delay:0.05 }}
              style={{
                position:'absolute', borderRadius:'50%',
                border:`1px solid ${GOLD}`,
                boxShadow:`0 0 8px 2px rgba(251,191,36,0.4)`,
              }}
            />
            {/* Ring 3 — white */}
            <motion.div
              initial={{ width:4, height:4, opacity:1, translateX:'-50%', translateY:'-50%' }}
              animate={{ width:20, height:20, opacity:0, translateX:'-50%', translateY:'-50%' }}
              transition={{ duration:0.25, ease:'easeOut' }}
              style={{
                position:'absolute', borderRadius:'50%',
                border:`1.5px solid white`,
              }}
            />
            {/* 8 spokes alternating red/gold */}
            {[0,45,90,135,180,225,270,315].map((deg, i) => (
              <motion.div
                key={deg}
                initial={{ opacity:0.9, scaleX:0 }}
                animate={{ opacity:0,   scaleX:1 }}
                transition={{ duration:0.4, ease:'easeOut', delay: i%2===0 ? 0 : 0.06 }}
                style={{
                  position:       'absolute',
                  top:0, left:0,
                  width:           i%2===0 ? 28 : 18,
                  height:          1.2,
                  background:     `linear-gradient(90deg, ${i%2===0 ? RED : GOLD}, transparent)`,
                  transformOrigin:'0 50%',
                  transform:      `rotate(${deg}deg)`,
                  boxShadow:      `0 0 4px 1px ${i%2===0 ? 'rgba(220,38,38,0.5)' : 'rgba(251,191,36,0.4)'}`,
                }}
              />
            ))}
            {/* Gold star flash */}
            <motion.svg
              viewBox="0 0 20 20"
              initial={{ width:8,  height:8,  opacity:1, rotate:0,  translateX:'-50%', translateY:'-50%' }}
              animate={{ width:44, height:44, opacity:0, rotate:90, translateX:'-50%', translateY:'-50%' }}
              transition={{ duration:0.5, ease:'easeOut' }}
              style={{ position:'absolute', filter:`drop-shadow(0 0 8px ${GOLD})` }}
            >
              <path d="M10 0 L12 7.5 L20 10 L12 12.5 L10 20 L8 12.5 L0 10 L8 7.5 Z" fill={GOLD}/>
            </motion.svg>
            {/* 6 particle sparks */}
            {[0,60,120,180,240,300].map((deg, i) => {
              const rad = (deg * Math.PI) / 180;
              const d   = 30 + i * 3;
              return (
                <motion.div
                  key={deg}
                  initial={{ opacity:1, x:0, y:0 }}
                  animate={{ opacity:0, x: Math.cos(rad)*d, y: Math.sin(rad)*d }}
                  transition={{ duration:0.55, ease:'easeOut', delay:i*0.02 }}
                  style={{
                    position:     'absolute',
                    width:4, height:4,
                    borderRadius: '50%',
                    translateX:   '-50%', translateY: '-50%',
                    background:    i%2===0 ? RED : GOLD,
                    boxShadow:    `0 0 5px 2px ${i%2===0 ? 'rgba(220,38,38,0.6)' : 'rgba(251,191,36,0.5)'}`,
                  }}
                />
              );
            })}
          </div>
        ))}
      </AnimatePresence>
    </>
  );
}