import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';

// ── STARLIGHT BURST CANVAS ────────────────────────────────────────────────────
// Rays of light explode from center when footer enters view
function StarlightBurst({ triggered }) {
  const canvasRef = useRef(null);
  const raf = useRef(null);
  const t0 = useRef(null);
  const triggeredRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let progress = 0;

    const rays = Array.from({ length: 32 }, (_, i) => ({
      angle: (i / 32) * Math.PI * 2 + (Math.random() - 0.5) * 0.15,
      length: 0.3 + Math.random() * 0.5,
      width: 0.4 + Math.random() * 1.2,
      speed: 0.6 + Math.random() * 0.8,
      opacity: 0.15 + Math.random() * 0.35,
      offset: Math.random() * 0.3,
    }));

    const particles = Array.from({ length: 80 }, () => ({
      angle: Math.random() * Math.PI * 2,
      speed: 0.002 + Math.random() * 0.006,
      r: 0,
      maxR: 0.15 + Math.random() * 0.4,
      size: 0.5 + Math.random() * 1.5,
      opacity: 0.4 + Math.random() * 0.5,
      delay: Math.random() * 0.4,
    }));

    const draw = (now) => {
      if (!t0.current) t0.current = now;
      const elapsed = (now - t0.current) / 1000;

      const dpr = window.devicePixelRatio || 1;
      canvas.width  = canvas.offsetWidth  * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      if (!triggeredRef.current) {
        raf.current = requestAnimationFrame(draw);
        return;
      }

      progress = Math.min(elapsed / 2.2, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      const cx = W / 2;
      const cy = H * 0.38;
      const maxLen = Math.sqrt(W * W + H * H) * 0.7;

      // Central glow
      const glowSize = maxLen * 0.18 * ease;
      const cGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowSize);
      cGlow.addColorStop(0, `rgba(255,255,255,${0.12 * ease})`);
      cGlow.addColorStop(0.3, `rgba(255,230,180,${0.06 * ease})`);
      cGlow.addColorStop(1, 'rgba(255,200,100,0)');
      ctx.fillStyle = cGlow;
      ctx.fillRect(0, 0, W, H);

      // Rays
      rays.forEach(ray => {
        const rProgress = Math.max(0, Math.min((progress - ray.offset) / (1 - ray.offset), 1));
        if (rProgress <= 0) return;
        const rEase = 1 - Math.pow(1 - rProgress, 2);
        const len = maxLen * ray.length * rEase;
        const fadeEnd = Math.min(1, rProgress * 3);
        const fadeOut = rProgress > 0.7 ? 1 - (rProgress - 0.7) / 0.3 : 1;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ray.angle);
        const rGrad = ctx.createLinearGradient(0, 0, len, 0);
        rGrad.addColorStop(0, `rgba(255,245,200,${ray.opacity * fadeEnd * fadeOut})`);
        rGrad.addColorStop(0.4, `rgba(255,220,120,${ray.opacity * 0.6 * fadeOut})`);
        rGrad.addColorStop(1, 'rgba(255,200,80,0)');
        ctx.strokeStyle = rGrad;
        ctx.lineWidth = ray.width * (W / 800);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(len, 0);
        ctx.stroke();
        ctx.restore();
      });

      // Particles flying outward
      particles.forEach(p => {
        const pProgress = Math.max(0, Math.min((progress - p.delay) / (1 - p.delay), 1));
        if (pProgress <= 0) return;
        const pEase = 1 - Math.pow(1 - pProgress, 2);
        const r = p.maxR * Math.min(W, H) * pEase;
        const px = cx + Math.cos(p.angle) * r;
        const py = cy + Math.sin(p.angle) * r;
        const fade = pProgress > 0.6 ? 1 - (pProgress - 0.6) / 0.4 : 1;
        ctx.beginPath();
        ctx.arc(px, py, p.size * (W / 800), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,230,150,${p.opacity * fade})`;
        ctx.fill();
      });

      raf.current = requestAnimationFrame(draw);
    };

    raf.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  useEffect(() => {
    if (triggered) {
      triggeredRef.current = true;
      t0.current = null;
    }
  }, [triggered]);

  return (
    <canvas ref={canvasRef} style={{
      position: 'absolute', inset: 0,
      width: '100%', height: '100%',
      pointerEvents: 'none',
    }} />
  );
}

// ── LIGHTNING ARC (A-Train sonic / Starlight electric) ────────────────────────
function LightningBorder({ triggered }) {
  const canvasRef = useRef(null);
  const raf = useRef(null);

  useEffect(() => {
  const canvas = canvasRef.current;
  const ctx = canvas.getContext('2d');
  let progress = 0;
  let t0 = null;
  const DURATION = 1000;

  const buildArc = (x1, y1, x2, y2, roughness, segs) => {
    const pts = [{ x: x1, y: y1 }];
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      pts.push({
        x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * roughness,
        y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * roughness * 0.3,
      });
    }
    pts.push({ x: x2, y: y2 });
    return pts;
  };

  const drawArc = (pts, progress, color, width) => {
    if (!pts || pts.length < 2) return; // ← guard against empty/undefined
    const end = Math.floor(pts.length * progress);
    if (end < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i <= end; i++) {
      if (!pts[i]) break; // ← guard against out-of-bounds
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  const draw = (now) => {
    if (!t0 && triggered) t0 = now;

    const dpr = window.devicePixelRatio || 1;
    canvas.width  = canvas.offsetWidth  * dpr;
    canvas.height = canvas.offsetHeight * dpr;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    if (!t0 || W === 0 || H === 0) { // ← don't draw if canvas has no size yet
      raf.current = requestAnimationFrame(draw);
      return;
    }

    const elapsed = now - t0;
    progress = Math.min(elapsed / DURATION, 1);

    // Build arcs fresh each frame (lightning jitter)
    const arcs = [
      buildArc(0,        2, W * 0.4, 2, 12, 40),
      buildArc(W * 0.6,  2, W,       2, 12, 40),
      buildArc(W * 0.35, 2, W * 0.65, 2, 8,  20),
    ];

    // Glow pass
    ctx.shadowBlur = 12;
    ctx.shadowColor = 'rgba(255,220,100,0.6)';
    arcs.forEach((arc, i) => {
      const p    = Math.max(0, Math.min(progress * 1.4 - i * 0.15, 1));
      const fade = progress > 0.7 ? 1 - (progress - 0.7) / 0.3 : 1;
      drawArc(arc, p, `rgba(255,240,180,${0.4 * fade})`, 3);
    });

    // Core pass
    ctx.shadowBlur = 0;
    arcs.forEach((arc, i) => {
      const p    = Math.max(0, Math.min(progress * 1.4 - i * 0.15, 1));
      const fade = progress > 0.7 ? 1 - (progress - 0.7) / 0.3 : 1;
      drawArc(arc, p, `rgba(255,255,255,${0.7 * fade})`, 1);
    });

    if (progress < 1) raf.current = requestAnimationFrame(draw);
  };

  raf.current = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(raf.current);
}, [triggered]);

  return (
    <canvas ref={canvasRef} style={{
      position: 'absolute', top: 0, left: 0,
      width: '100%', height: 4,
      pointerEvents: 'none', zIndex: 4,
    }} />
  );
}

// ── SHOCKWAVE CRACK LINE ──────────────────────────────────────────────────────
// A-Train's impact crack that splits the top of the footer
function ShockwaveCrack({ triggered }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (triggered) setTimeout(() => setShow(true), 300);
  }, [triggered]);

  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0,
      height: 3, overflow: 'visible', zIndex: 3,
    }}>
      {/* Main crack line — shoots from center outward */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: show ? 1 : 0 }}
        transition={{ duration: 0.45, ease: 'linear' }}
        style={{
          position: 'absolute', top: 0, left: 0, right: 0,
          height: 1,
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,220,100,0.6) 20%, rgba(255,255,255,0.9) 50%, rgba(255,220,100,0.6) 80%, transparent 100%)',
          boxShadow: '0 0 8px 3px rgba(255,200,80,0.5), 0 0 20px 6px rgba(255,180,50,0.2)',
          transformOrigin: 'center',
        }}
      />
      {/* Crack fragments */}
      {show && [-38, -18, 0, 18, 38].map((offset, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scaleY: 0 }}
          animate={{ opacity: [0, 0.6, 0], scaleY: [0, 1, 1] }}
          transition={{ duration: 0.6, delay: 0.2 + i * 0.04 }}
          style={{
            position: 'absolute',
            top: 0, left: `calc(50% + ${offset}%)`,
            width: 1, height: 8 + Math.abs(offset) * 0.15,
            background: 'rgba(255,220,100,0.5)',
            transformOrigin: 'top',
            boxShadow: '0 0 4px 1px rgba(255,200,80,0.4)',
          }}
        />
      ))}
    </div>
  );
}

// ── FOOTER LINK ───────────────────────────────────────────────────────────────
function FooterLink({ children, href }) {
  const [hovered, setHovered] = useState(false);
  return (
    
      <a href={href || '#'}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        fontFamily: "'Oswald', sans-serif",
        fontWeight: 300,
        fontSize: 'clamp(10px, 1.8vw, 12px)',
        letterSpacing: '0.35em',
        textTransform: 'uppercase',
        textDecoration: 'none',
        color: hovered ? '#fff' : 'rgba(255,255,255,0.3)',
        transition: 'color 0.2s',
        display: 'block',
        paddingBottom: 2,
        position: 'relative',
      }}
    >
      {children}
      <motion.span
        initial={false}
        animate={{ scaleX: hovered ? 1 : 0, opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.14, ease: 'linear' }}
        style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          height: 1, display: 'block', transformOrigin: 'left',
          background: 'linear-gradient(90deg, #dc2626, rgba(220,38,38,0.3))',
          boxShadow: '0 0 4px 1px rgba(220,38,38,0.5)',
        }}
      />
    </a>
  );
}

// ── SOCIAL ICON BUTTON ────────────────────────────────────────────────────────
function SocialBtn({ children, label }) {
  const [h, setH] = useState(false);
  return (
    <motion.button
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.93 }}
      aria-label={label}
      style={{
        width: 36, height: 36,
        background: h ? 'rgba(220,38,38,0.12)' : 'transparent',
        border: `1px solid ${h ? 'rgba(220,38,38,0.5)' : 'rgba(255,255,255,0.08)'}`,
        color: h ? '#dc2626' : 'rgba(255,255,255,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer',
        transition: 'all 0.2s',
        clipPath: 'polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))',
      }}
    >
      {children}
    </motion.button>
  );
}

// ── MAIN FOOTER ───────────────────────────────────────────────────────────────
export default function Footer() {
  const footerRef = useRef(null);
  const isInView = useInView(footerRef, { once: true, margin: '-80px' });
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    if (isInView) setTriggered(true);
  }, [isInView]);

  const COLS = [
    {
      heading: 'The Roster',
      links: ['Homelander', 'Starlight', 'Black Noir', 'A-Train', 'The Deep', 'Butcher'],
    },
    {
      heading: 'Vought',
      links: ['About VoughtMart', 'Investor Relations', 'Press Room', 'Careers', 'Compound V Program'],
    },
    {
      heading: 'Legal',
      links: ['Terms of Acquisition', 'Privacy Protocol', 'Classified EULA', 'Supe Liability Waiver'],
    },
  ];

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Oswald:wght@300;400;600;700&display=swap" rel="stylesheet" />

      <footer
        ref={footerRef}
        style={{
          position: 'relative',
          background: '#030303',
          overflow: 'hidden',
          borderTop: '1px solid rgba(255,255,255,0.04)',
        }}
      >
        {/* ── STARLIGHT BURST CANVAS ── */}
        <StarlightBurst triggered={triggered} />

        {/* ── LIGHTNING TOP BORDER ── */}
        <LightningBorder triggered={triggered} />

        {/* ── SHOCKWAVE CRACK ── */}
        <ShockwaveCrack triggered={triggered} />

        {/* Scanlines */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.06) 0px, rgba(0,0,0,0.06) 1px, transparent 1px, transparent 4px)',
        }} />

        {/* ── TOP SECTION: BIG LOGO ── */}
        <div style={{
          position: 'relative', zIndex: 5,
          borderBottom: '1px solid rgba(255,255,255,0.04)',
          padding: 'clamp(40px, 8vh, 80px) clamp(20px, 6vw, 80px) clamp(32px, 6vh, 60px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          textAlign: 'center',
        }}>

          {/* VOUGHT STAR */}
          <motion.div
            initial={{ scale: 0, rotate: -30, opacity: 0 }}
            animate={triggered ? { scale: 1, rotate: 0, opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <svg width="clamp(28px,5vw,44px)" height="clamp(28px,5vw,44px)" viewBox="0 0 32 32" fill="none">
              <polygon points="16,2 19,12 30,12 21,19 24,30 16,23 8,30 11,19 2,12 13,12"
                fill="#dc2626" stroke="#ff4d6d" strokeWidth="0.5"/>
              <polygon points="16,7 18,13 24,13 19,17 21,23 16,19 11,23 13,17 8,13 14,13"
                fill="#030303"/>
            </svg>
          </motion.div>

          {/* LOGO TEXT */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={triggered ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2 style={{
              fontFamily: 'CharlieDontSurf, sans-serif',
              fontSize: 'clamp(36px, 9vw, 88px)',
              color: '#fff',
              letterSpacing: '0.06em',
              lineHeight: 0.9,
              margin: 0,
            }}>
              VOUGHT<span style={{ color: '#dc2626' }}>MART</span>
            </h2>
            <p style={{
              fontFamily: "'Oswald', sans-serif",
              fontWeight: 300,
              fontSize: 'clamp(7px, 1.4vw, 10px)',
              letterSpacing: '0.55em',
              color: 'rgba(220,38,38,0.4)',
              textTransform: 'uppercase',
              marginTop: 6,
            }}>
              Where Power Meets Commerce · Est. 1983
            </p>
          </motion.div>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={triggered ? { opacity: 1 } : {}}
            transition={{ duration: 0.5, delay: 0.45 }}
            style={{
              fontFamily: "'Courier New', monospace",
              fontSize: 'clamp(8px, 1.5vw, 11px)',
              letterSpacing: '0.3em',
              color: 'rgba(255,255,255,0.18)',
              textTransform: 'uppercase',
              maxWidth: 420,
            }}
          >
            "Saving the world is our business. Shopping here is yours."
          </motion.p>
        </div>

        {/* ── MIDDLE SECTION: LINKS GRID ── */}
        <div style={{
          position: 'relative', zIndex: 5,
          padding: 'clamp(32px, 6vh, 64px) clamp(20px, 6vw, 80px)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))',
          gap: 'clamp(28px, 5vw, 60px)',
          borderBottom: '1px solid rgba(255,255,255,0.04)',
        }}>
          {COLS.map((col, ci) => (
            <motion.div
              key={col.heading}
              initial={{ opacity: 0, y: 20 }}
              animate={triggered ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.3 + ci * 0.1 }}
            >
              {/* Column header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <div style={{ width: 16, height: 1.5, background: '#dc2626', flexShrink: 0 }} />
                <span style={{
                  fontFamily: "'Oswald', sans-serif",
                  fontWeight: 600,
                  fontSize: 'clamp(9px, 1.6vw, 11px)',
                  letterSpacing: '0.45em',
                  color: 'rgba(255,255,255,0.55)',
                  textTransform: 'uppercase',
                }}>
                  {col.heading}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {col.links.map(link => (
                  <FooterLink key={link}>{link}</FooterLink>
                ))}
              </div>
            </motion.div>
          ))}

          {/* 4th col: Newsletter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={triggered ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{ width: 16, height: 1.5, background: '#dc2626', flexShrink: 0 }} />
              <span style={{
                fontFamily: "'Oswald', sans-serif",
                fontWeight: 600,
                fontSize: 'clamp(9px, 1.6vw, 11px)',
                letterSpacing: '0.45em',
                color: 'rgba(255,255,255,0.55)',
                textTransform: 'uppercase',
              }}>
                Intel Feed
              </span>
            </div>
            <p style={{
              fontFamily: "'Courier New', monospace",
              fontSize: 'clamp(8px, 1.4vw, 10px)',
              letterSpacing: '0.2em',
              color: 'rgba(255,255,255,0.25)',
              textTransform: 'uppercase',
              lineHeight: 1.8,
              marginBottom: 14,
            }}>
              Receive classified drops, threat updates, and compound V availability alerts.
            </p>
            {/* Email input */}
            <div style={{
              display: 'flex',
              border: '1px solid rgba(255,255,255,0.08)',
              overflow: 'hidden',
              clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%)',
            }}>
              <input
                type="email"
                placeholder="your@email.com"
                style={{
                  flex: 1, background: 'transparent',
                  border: 'none', outline: 'none',
                  fontFamily: "'Courier New', monospace",
                  fontSize: 10, letterSpacing: '0.2em',
                  color: '#fff', padding: '9px 12px',
                  textTransform: 'lowercase',
                }}
              />
              <button style={{
                background: '#dc2626',
                border: 'none', cursor: 'pointer',
                padding: '0 14px',
                fontFamily: "'Oswald', sans-serif",
                fontWeight: 600, fontSize: 9,
                letterSpacing: '0.35em',
                color: '#fff', textTransform: 'uppercase',
                transition: 'background 0.2s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = '#b91c1c'}
                onMouseLeave={e => e.currentTarget.style.background = '#dc2626'}
              >
                Join
              </button>
            </div>
          </motion.div>
        </div>

        {/* ── BOTTOM BAR ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={triggered ? { opacity: 1 } : {}}
          transition={{ duration: 0.5, delay: 0.7 }}
          style={{
            position: 'relative', zIndex: 5,
            padding: 'clamp(16px, 3vh, 24px) clamp(20px, 6vw, 80px)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
          }}
        >
          {/* Copyright */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{
              fontFamily: "'Courier New', monospace",
              fontSize: 'clamp(7px, 1.3vw, 9px)',
              letterSpacing: '0.35em',
              color: 'rgba(255,255,255,0.15)',
              textTransform: 'uppercase',
            }}>
              © 2024 Vought International Inc. All rights reserved.
            </span>
            <span style={{
              fontFamily: "'Courier New', monospace",
              fontSize: 'clamp(6px, 1.1vw, 8px)',
              letterSpacing: '0.3em',
              color: 'rgba(220,38,38,0.3)',
              textTransform: 'uppercase',
            }}>
              Unauthorized use of this site may result in Compound V exposure.
            </span>
          </div>

          {/* Social buttons */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {/* X / Twitter */}
            <SocialBtn label="Twitter">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.264 5.633z"/>
              </svg>
            </SocialBtn>
            {/* Instagram */}
            <SocialBtn label="Instagram">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                <circle cx="12" cy="12" r="4"/>
                <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/>
              </svg>
            </SocialBtn>
            {/* YouTube */}
            <SocialBtn label="YouTube">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M23 7s-.3-2-1.2-2.8c-1.1-1.2-2.4-1.2-3-1.3C16.3 2.8 12 2.8 12 2.8s-4.3 0-6.8.1c-.6.1-1.9.1-3 1.3C1.3 5 1 7 1 7S.7 9.3.7 11.5v2.1C.7 15.8 1 18 1 18s.3 2 1.2 2.8c1.1 1.2 2.6 1.1 3.3 1.2C7.3 22.2 12 22.2 12 22.2s4.3 0 6.8-.2c.6-.1 1.9-.1 3-1.3.9-.8 1.2-2.8 1.2-2.8s.3-2.2.3-4.4v-2.1C23.3 9.3 23 7 23 7zM9.7 15.5V8.4l8 3.6-8 3.5z"/>
              </svg>
            </SocialBtn>
          </div>

          {/* Threat status */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 7,
            fontFamily: "'Courier New', monospace",
            fontSize: 'clamp(7px, 1.3vw, 9px)',
            letterSpacing: '0.35em',
            color: 'rgba(220,38,38,0.45)',
            textTransform: 'uppercase',
            border: '1px solid rgba(220,38,38,0.12)',
            padding: '5px 12px',
          }}>
            <motion.span
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              style={{
                width: 4, height: 4, borderRadius: '50%',
                background: '#dc2626', display: 'inline-block',
                boxShadow: '0 0 5px 2px rgba(220,38,38,0.6)',
              }}
            />
            System Status: Operational
          </div>
        </motion.div>

      </footer>
    </>
  );
}