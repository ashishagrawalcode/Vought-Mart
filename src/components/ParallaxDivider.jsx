import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'framer-motion';
import { useRef, useEffect, useState, useCallback } from 'react';

// ── FILM GRAIN ────────────────────────────────────────────────────────────────
function Grain() {
  const ref = useRef(null);
  const raf = useRef(null);
  const frame = useRef(0);
  useEffect(() => {
    const c = ref.current;
    const ctx = c.getContext('2d');
    const tick = () => {
      if (frame.current % 3 === 0) {
        c.width = c.offsetWidth || 2;
        c.height = c.offsetHeight || 2;
        const d = ctx.createImageData(c.width, c.height);
        for (let i = 0; i < d.data.length; i += 4) {
          const v = Math.random() * 255;
          d.data[i] = v; d.data[i+1] = v; d.data[i+2] = v;
          d.data[i+3] = Math.random() * 22;
        }
        ctx.putImageData(d, 0, 0);
      }
      frame.current++;
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, []);
  return (
    <canvas ref={ref} style={{
      position: 'absolute', inset: 0,
      width: '100%', height: '100%',
      pointerEvents: 'none', zIndex: 8,
      opacity: 0.045, mixBlendMode: 'overlay',
    }} />
  );
}

// ── ANIMATED COUNTER ──────────────────────────────────────────────────────────
function Counter({ to, suffix = '', label, inView, delay = 0 }) {
  const [val, setVal] = useState(0);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!inView || started) return;
    setStarted(true);
    const timer = setTimeout(() => {
      let start = null;
      const DURATION = 2000;
      const step = (now) => {
        if (!start) start = now;
        const p = Math.min((now - start) / DURATION, 1);
        const ease = 1 - Math.pow(1 - p, 4);
        setVal(Math.round(to * ease));
        if (p < 1) requestAnimationFrame(step);
        else setVal(to);
      };
      requestAnimationFrame(step);
    }, delay);
    return () => clearTimeout(timer);
  }, [inView, started]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: delay / 1000 + 0.3, ease: [0.16,1,0.3,1] }}
      style={{ textAlign: 'center' }}
    >
      <div style={{
        fontFamily:   "'Oswald', sans-serif",
        fontWeight:    700,
        fontSize:     'clamp(28px,5vw,52px)',
        color:        '#ffffff',
        lineHeight:    1,
        letterSpacing:'-0.02em',
        fontVariantNumeric: 'tabular-nums',
      }}>
        {val.toLocaleString('en-IN')}{suffix}
        <span style={{ color: '#dc2626', fontSize: '0.5em', marginLeft: 1 }}>+</span>
      </div>
      <div style={{
        fontFamily:   "'Courier New', monospace",
        fontSize:     'clamp(6px,1.2vw,8px)',
        letterSpacing:'0.45em',
        color:        'rgba(220,38,38,0.5)',
        textTransform:'uppercase',
        marginTop:     6,
        whiteSpace:   'nowrap',
      }}>{label}</div>
    </motion.div>
  );
}

// ── GLITCH WORD ───────────────────────────────────────────────────────────────
function GlitchWord({ children, color = '#ffffff', delay = 0 }) {
  const [g, setG] = useState(false);
  useEffect(() => {
    const next = () => {
      setTimeout(() => {
        setG(true);
        setTimeout(() => setG(false), 160);
        setTimeout(next, 2400 + Math.random() * 2000);
      }, delay);
    };
    const id = setTimeout(next, 1200 + delay);
    return () => clearTimeout(id);
  }, []);

  return (
    <span style={{ position: 'relative', display: 'inline-block', color }}>
      {children}
      {/* Red RGB shift */}
      <span aria-hidden style={{
        position: 'absolute', inset: 0, color: '#ff2020',
        clipPath: g ? 'inset(28% 0 42% 0)' : 'inset(50% 0 50% 0)',
        transform: g ? 'translateX(-5px) skewX(-2deg)' : 'none',
        transition: g ? 'none' : 'clip-path 0.04s, transform 0.04s',
        opacity: g ? 0.85 : 0,
        pointerEvents: 'none',
      }}>{children}</span>
      {/* Cyan RGB shift */}
      <span aria-hidden style={{
        position: 'absolute', inset: 0, color: '#00e5ff',
        clipPath: g ? 'inset(55% 0 18% 0)' : 'inset(50% 0 50% 0)',
        transform: g ? 'translateX(5px) skewX(2deg)' : 'none',
        transition: g ? 'none' : 'clip-path 0.04s, transform 0.04s',
        opacity: g ? 0.45 : 0,
        pointerEvents: 'none',
      }}>{children}</span>
    </span>
  );
}

// ── BROADCAST TICKER ──────────────────────────────────────────────────────────
function Ticker() {
  const items = [
    '⬥ COMPOUND V: ACTIVE',
    '⬥ THREAT LEVEL: OMEGA',
    '⬥ 7 ACTIVE SUPES',
    '⬥ VOUGHT STOCK: ▲ 4.8%',
    '⬥ CLEARANCE: MAXIMUM',
    '⬥ AUTHORIZED PERSONNEL ONLY',
    '⬥ BIOLOGICAL ASSETS AVAILABLE',
  ];
  const str = items.join('     ');
  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0,
      height: 'clamp(22px,3.5vh,28px)', zIndex: 20,
      background: '#dc2626',
      overflow: 'hidden',
      display: 'flex', alignItems: 'center',
      borderTop: '1px solid rgba(255,80,80,0.4)',
    }}>
      <motion.div
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
        style={{
          display: 'flex', whiteSpace: 'nowrap', paddingLeft: '100vw',
          fontFamily: "'Courier New', monospace",
          fontSize: 'clamp(7px,1.3vw,9px)',
          letterSpacing: '0.3em',
          color: '#fff',
          textTransform: 'uppercase',
          userSelect: 'none',
        }}
      >
        {str}{'     '}{str}
      </motion.div>
    </div>
  );
}

// ── LASER SLASH CANVAS ────────────────────────────────────────────────────────
function LaserSlash({ triggered }) {
  const ref = useRef(null);
  const raf = useRef(null);
  useEffect(() => {
    if (!triggered) return;
    const c = ref.current;
    const ctx = c.getContext('2d');
    let t0 = null;
    const DURATION = 600;

    const draw = (now) => {
      if (!t0) t0 = now;
      const p = Math.min((now - t0) / DURATION, 1);
      const W = c.width = c.offsetWidth;
      const H = c.height = c.offsetHeight;
      ctx.clearRect(0, 0, W, H);

      if (p < 0.5) {
        // Phase 1: beam sweeps across
        const progress = p / 0.5;
        const endX = progress * W * 1.1;
        const y = H * 0.5 + Math.sin(-0.032) * (endX - W * 0.5);
        ctx.save();
        ctx.shadowBlur = 24;
        ctx.shadowColor = 'rgba(220,38,38,0.9)';
        // Outer glow
        ctx.beginPath();
        ctx.moveTo(-20, H * 0.5 + 20);
        ctx.lineTo(endX, y);
        ctx.strokeStyle = 'rgba(220,38,38,0.4)';
        ctx.lineWidth = 10;
        ctx.stroke();
        // Core
        ctx.beginPath();
        ctx.moveTo(-20, H * 0.5 + 20);
        ctx.lineTo(endX, y);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      } else {
        // Phase 2: scar fades
        const fade = 1 - (p - 0.5) / 0.5;
        const y1 = H * 0.5 + 20;
        const y2 = H * 0.5 - Math.sin(0.032) * W;
        ctx.save();
        ctx.shadowBlur = 12 * fade;
        ctx.shadowColor = `rgba(220,38,38,${fade})`;
        ctx.beginPath();
        ctx.moveTo(0, y1);
        ctx.lineTo(W, y2);
        ctx.strokeStyle = `rgba(220,38,38,${0.35 * fade})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      if (p < 1) raf.current = requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, W, H);
    };
    raf.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf.current);
  }, [triggered]);

  return (
    <canvas ref={ref} style={{
      position: 'absolute', inset: 0,
      width: '100%', height: '100%',
      pointerEvents: 'none', zIndex: 12,
    }} />
  );
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function ParallaxDivider() {
  const containerRef = useRef(null);
  const [inView,   setInView]   = useState(false);
  const [triggered, setTriggered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.matchMedia('(max-width: 768px)').matches);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !triggered) {
          setInView(true);
          setTimeout(() => setTriggered(true), 200);
        }
      },
      { threshold: 0.35 }
    );
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, [triggered]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Smooth spring on scroll value
  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 20 });

  const bgY    = useTransform(smooth, [0,1], ['0%',   '-30%']);
  const textX  = useTransform(smooth, [0,1], ['2%',   '-2%']);
  const lineX  = useTransform(smooth, [0,1], ['-4%',  '4%']);
  const statsY = useTransform(smooth, [0,1], ['6%',   '-6%']);

  const STATS = [
    { to: 185000, suffix: '',  label: 'Civilians Protected', delay: 0   },
    { to: 7,      suffix: '',  label: 'Active Supes',        delay: 150 },
    { to: 99,     suffix: '%', label: 'Compliance Rate',     delay: 300 },
    { to: 1983,   suffix: '',  label: 'Est. Year',           delay: 450 },
  ];

  return (
    <div
      ref={containerRef}
      style={{
        position:   'relative',
        height:     isMobile ? '70vh' : 'clamp(58vh,68vh,76vh)',
        background: '#050505',
        overflow:   'hidden',
      }}
    >

      {/* ── LAYER 0: Diagonal stripe BG ── */}
      <motion.div
        style={{ y: bgY }}
        aria-hidden
        style={{
          position: 'absolute', inset: '-20%', zIndex: 0,
          backgroundImage: `repeating-linear-gradient(
            -52deg,
            transparent 0px, transparent 48px,
            rgba(220,38,38,0.022) 48px, rgba(220,38,38,0.022) 49px
          )`,
        }}
      />

      {/* ── LAYER 1: Deep centre glow ── */}
      <motion.div
        animate={inView
          ? { opacity: [0.05,0.13,0.05], scale: [1,1.06,1] }
          : { opacity: 0 }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
          background: 'radial-gradient(ellipse 65% 60% at 50% 50%, rgba(220,38,38,0.16) 0%, transparent 70%)',
        }}
      />

      {/* ── LAYER 2: Horizontal rules with parallax ── */}
      <motion.div style={{ x: lineX, position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }}>
        {/* Top thick rule */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={triggered ? { scaleX: 1 } : {}}
          transition={{ duration: 1.2, ease: [0.16,1,0.3,1], delay: 0.1 }}
          style={{
            position: 'absolute',
            top: isMobile ? '14%' : '16%',
            left: 0, right: 0, height: 1,
            transformOrigin: 'left',
            background: 'linear-gradient(90deg, transparent 0%, rgba(220,38,38,0.2) 15%, rgba(220,38,38,0.55) 50%, rgba(220,38,38,0.2) 85%, transparent 100%)',
            boxShadow: '0 0 8px 1px rgba(220,38,38,0.15)',
          }}
        />
        {/* Top thin accent */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={triggered ? { scaleX: 1 } : {}}
          transition={{ duration: 1.0, ease: 'linear', delay: 0.3 }}
          style={{
            position: 'absolute',
            top: isMobile ? 'calc(14% - 5px)' : 'calc(16% - 5px)',
            left: '12%', right: '12%', height: 1,
            transformOrigin: 'left',
            background: 'rgba(220,38,38,0.12)',
          }}
        />
        {/* Bottom thick rule */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={triggered ? { scaleX: 1 } : {}}
          transition={{ duration: 1.2, ease: [0.16,1,0.3,1], delay: 0.2 }}
          style={{
            position: 'absolute',
            bottom: isMobile ? '18%' : '20%',
            left: 0, right: 0, height: 1,
            transformOrigin: 'right',
            background: 'linear-gradient(90deg, transparent 0%, rgba(220,38,38,0.2) 15%, rgba(220,38,38,0.55) 50%, rgba(220,38,38,0.2) 85%, transparent 100%)',
            boxShadow: '0 0 8px 1px rgba(220,38,38,0.15)',
          }}
        />
        {/* Bottom thin accent */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={triggered ? { scaleX: 1 } : {}}
          transition={{ duration: 1.0, ease: 'linear', delay: 0.4 }}
          style={{
            position: 'absolute',
            bottom: isMobile ? 'calc(18% - 5px)' : 'calc(20% - 5px)',
            left: '12%', right: '12%', height: 1,
            transformOrigin: 'right',
            background: 'rgba(220,38,38,0.12)',
          }}
        />
      </motion.div>

      {/* ── LAYER 3: Laser slash canvas ── */}
      <LaserSlash triggered={triggered} />

      {/* ── LAYER 4: Main content ── */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 10,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: `0 clamp(16px,6vw,80px) clamp(28px,4vh,40px)`,
        gap: 'clamp(18px,3.5vh,32px)',
      }}>

        {/* Eyebrow line */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={{
            display: 'flex', alignItems: 'center',
            gap: 12,
          }}
        >
          <motion.div
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
            style={{
              width: 'clamp(20px,4vw,40px)', height: 1,
              background: '#dc2626',
              transformOrigin: 'right',
            }}
          />
          <span style={{
            fontFamily:   "'Courier New', monospace",
            fontSize:     'clamp(7px,1.2vw,9px)',
            letterSpacing:'0.5em',
            color:        'rgba(220,38,38,0.65)',
            textTransform:'uppercase',
            whiteSpace:   'nowrap',
          }}>
            Vought International · Asset Division
          </span>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
            style={{
              width: 'clamp(20px,4vw,40px)', height: 1,
              background: '#dc2626',
              transformOrigin: 'left',
            }}
          />
        </motion.div>

        {/* THE headline */}
        <motion.div
          style={{ x: textX, textAlign: 'center' }}
          initial={{ opacity: 0, y: 28 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.16,1,0.3,1] }}
        >
          <h2 style={{
            fontFamily:   "'Oswald', sans-serif",
            fontWeight:    700,
            fontSize:     'clamp(38px,9vw,108px)',
            lineHeight:    0.88,
            letterSpacing:'-0.03em',
            textTransform:'uppercase',
            margin:        0,
            // Prevent text overflow on narrow screens
            wordBreak:    'break-word',
          }}>
            <GlitchWord color="#ffffff" delay={0}>Own</GlitchWord>
            {' '}
            <GlitchWord color="#ffffff" delay={400}>The</GlitchWord>
            <br />
            <GlitchWord color="#dc2626" delay={800}>
              <span style={{
                textShadow: '0 0 50px rgba(220,38,38,0.6), 0 0 100px rgba(220,38,38,0.2)',
                fontStyle:  'italic',
              }}>
                Power.
              </span>
            </GlitchWord>
          </h2>

          {/* Subline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ delay: 0.7, duration: 0.6 }}
            style={{
              fontFamily:   "'Courier New', monospace",
              fontSize:     'clamp(7px,1.3vw,10px)',
              letterSpacing:'0.35em',
              color:        'rgba(255,255,255,0.18)',
              textTransform:'uppercase',
              marginTop:     'clamp(10px,2vh,18px)',
              display:      'block',
            }}
          >
            Select your biological asset below ↓
          </motion.p>
        </motion.div>

        {/* Stats panel */}
        <motion.div
          style={{ y: statsY }}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.5 }}
          style={{
            display:       'flex',
            gap:           'clamp(16px,4vw,56px)',
            alignItems:    'center',
            flexWrap:      'wrap',
            justifyContent:'center',
            padding:       'clamp(12px,2.5vh,20px) clamp(16px,4vw,44px)',
            border:        '1px solid rgba(220,38,38,0.12)',
            background:    'rgba(220,38,38,0.03)',
            backdropFilter:'blur(10px)',
            position:      'relative',
            overflow:      'hidden',
          }}
        >
          {/* Corner accents */}
          {[
            { top:0, left:0,  bT:'1px solid #dc2626', bL:'1px solid #dc2626' },
            { top:0, right:0, bT:'1px solid #dc2626', bR:'1px solid #dc2626' },
            { bottom:0, left:0,  bB:'1px solid #dc2626', bL:'1px solid #dc2626' },
            { bottom:0, right:0, bB:'1px solid #dc2626', bR:'1px solid #dc2626' },
          ].map(({ bT,bR,bB,bL, ...pos }, i) => (
            <span key={i} style={{
              position:'absolute', width:10, height:10,
              borderTop:bT, borderRight:bR, borderBottom:bB, borderLeft:bL,
              ...pos,
            }}/>
          ))}

          {/* Inner scan line animation */}
          <motion.div
            animate={inView
              ? { x: ['-110%', '110%'] }
              : {}}
            transition={{ duration: 2.2, delay: 0.8, ease: 'easeInOut' }}
            style={{
              position:  'absolute', inset: 0,
              background:'linear-gradient(90deg, transparent, rgba(220,38,38,0.06) 40%, rgba(220,38,38,0.1) 50%, rgba(220,38,38,0.06) 60%, transparent)',
              pointerEvents:'none', zIndex: 0,
            }}
          />

          {STATS.map(({ to, suffix, label, delay }, i) => (
            <div key={label} style={{ display:'flex', alignItems:'center', gap:'clamp(16px,4vw,56px)' }}>
              <Counter
                to={to} suffix={suffix} label={label}
                inView={inView} delay={delay}
              />
              {i < STATS.length - 1 && (
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={inView ? { scaleY: 1 } : {}}
                  transition={{ duration: 0.5, delay: 0.6 + i * 0.1 }}
                  style={{
                    width: 1, height: 'clamp(28px,5vh,44px)', flexShrink: 0,
                    background: 'rgba(220,38,38,0.18)',
                    transformOrigin: 'top',
                  }}
                />
              )}
            </div>
          ))}
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 1.1 }}
          style={{
            display:'flex', flexDirection:'column',
            alignItems:'center', gap: 6,
          }}
        >
          <motion.div
            animate={inView ? { y: [0, 6, 0] } : {}}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              width: 1, height: 'clamp(18px,3vh,28px)',
              background:'linear-gradient(to bottom, rgba(220,38,38,0.6), transparent)',
            }}
          />
          <span style={{
            fontFamily:   "'Courier New', monospace",
            fontSize:     'clamp(6px,1vw,7px)',
            letterSpacing:'0.5em',
            color:        'rgba(255,255,255,0.12)',
            textTransform:'uppercase',
          }}>Scroll</span>
        </motion.div>

      </div>

      {/* ── LAYER 5: CRT horizontal scanlines ── */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 6, pointerEvents: 'none',
        backgroundImage:'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,0.07) 3px,rgba(0,0,0,0.07) 4px)',
      }} />

      {/* ── LAYER 6: Moving scan beam ── */}
      <motion.div
        animate={inView ? { y: ['-4%', '106%'] } : {}}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear', repeatDelay: 2 }}
        style={{
          position:'absolute', left:0, right:0, height: 80, zIndex: 7,
          pointerEvents:'none',
          background:'linear-gradient(to bottom, transparent, rgba(220,38,38,0.03) 40%, rgba(220,38,38,0.06) 50%, rgba(220,38,38,0.03) 60%, transparent)',
        }}
      />

      {/* ── LAYER 7: Film grain ── */}
      <Grain />

      {/* ── LAYER 8: Edge vignette ── */}
      <div style={{
        position:'absolute', inset:0, zIndex:9, pointerEvents:'none',
        background:'radial-gradient(ellipse 110% 100% at 50% 50%, transparent 45%, rgba(0,0,0,0.72) 100%)',
      }}/>

      {/* ── LAYER 9: Broadcast ticker ── */}
      <Ticker />

    </div>
  );
}