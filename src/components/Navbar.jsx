import { motion, useScroll, useMotionValueEvent, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';

const TICKER_ITEMS = [
  "THREAT LEVEL: EXTREME",
  "COMPOUND V — BATCH #774 APPROVED",
  "THE SEVEN DEPLOYED — MIDWESTERN SECTOR",
  "VOUGHT STOCK +12.4% ▲",
  "PUBLIC TRUST INDEX: 94.7%",
  "HOMELANDER APPROVED THIS MESSAGE",
  "UNAUTHORIZED SUPES WILL BE PROSECUTED",
].join("   ◆   ");

const LINKS = [
  { label: 'The Roster', href: '#roster'   },
  { label: 'Compound V', href: '#compound' },
  { label: 'Investors',  href: '#footer'   },
];

// ── VOUGHT STAR ───────────────────────────────────────────────────────────────
function VoughtStar({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={{ flexShrink:0 }}>
      <polygon points="16,2 19,12 30,12 21,19 24,30 16,23 8,30 11,19 2,12 13,12"
        fill="#dc2626" stroke="#ff4d6d" strokeWidth="0.5"/>
      <polygon points="16,7 18,13 24,13 19,17 21,23 16,19 11,23 13,17 8,13 14,13"
        fill="#050505"/>
    </svg>
  );
}

// ── GLITCH LOGO ───────────────────────────────────────────────────────────────
function GlitchLogo({ small }) {
  const [g, setG]   = useState(false);
  const timer       = useRef(null);

  useEffect(() => {
    const schedule = () => {
      timer.current = setTimeout(() => {
        setG(true);
        setTimeout(() => { setG(false); schedule(); }, 90 + Math.random() * 80);
      }, 4000 + Math.random() * 5000);
    };
    schedule();
    return () => clearTimeout(timer.current);
  }, []);

  const sz = small ? 18 : 22;

  const base = {
    fontFamily: 'CharlieDontSurf, sans-serif',
    fontSize:    sz,
    letterSpacing:'0.06em',
    lineHeight:   1,
  };

  return (
    <div style={{ position:'relative', display:'inline-block' }}>
      <span style={{ ...base, color:'#fff', display:'block' }}>
        VOUGHT<span style={{ color:'#dc2626' }}>MART</span>
      </span>
      {g && <>
        <span aria-hidden style={{
          ...base, color:'#dc2626',
          position:'absolute', inset:0, display:'block',
          clipPath:'polygon(0 20%,100% 20%,100% 48%,0 48%)',
          transform:'translate(3px,0)', pointerEvents:'none',
        }}>VOUGHT<span style={{color:'#dc2626'}}>MART</span></span>
        <span aria-hidden style={{
          ...base, color:'#3b82f6',
          position:'absolute', inset:0, display:'block',
          clipPath:'polygon(0 58%,100% 58%,100% 78%,0 78%)',
          transform:'translate(-3px,0)', pointerEvents:'none', opacity:0.7,
        }}>VOUGHT<span style={{color:'#3b82f6'}}>MART</span></span>
      </>}
      {!small && (
        <span style={{
          display:'block',
          fontFamily:"'Oswald', sans-serif",
          fontWeight:300, fontSize:6,
          letterSpacing:'0.5em',
          color:'rgba(220,38,38,0.45)',
          textTransform:'uppercase', marginTop:1,
        }}>Compound V™</span>
      )}
    </div>
  );
}

// ── NAV LINK ──────────────────────────────────────────────────────────────────
function NavLink({ children, href, danger }) {
  const [hovered, setHovered] = useState(false);
  return (
    
      <a href={href || '#'}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position:'relative',
        fontFamily:"'Oswald', sans-serif",
        fontWeight:400, fontSize:11,
        letterSpacing:'0.35em', textTransform:'uppercase',
        textDecoration:'none', paddingBottom:4,
        display:'inline-block', transition:'color 0.2s',
        color: hovered ? '#fff' : danger ? 'rgba(220,38,38,0.75)' : 'rgba(255,255,255,0.38)',
      }}
    >
      {children}
      <motion.span
        initial={false}
        animate={{ scaleX: hovered ? 1 : 0, opacity: hovered ? 1 : 0 }}
        transition={{ duration:0.15, ease:'linear' }}
        style={{
          position:'absolute', bottom:0, left:0, right:0,
          height:1, display:'block', transformOrigin:'left',
          background: danger
            ? 'linear-gradient(90deg,#dc2626,#ff6b6b,#dc2626)'
            : 'linear-gradient(90deg,#fff,rgba(255,255,255,0.3))',
          boxShadow: danger
            ? '0 0 6px 2px rgba(220,38,38,0.6)'
            : '0 0 4px 1px rgba(255,255,255,0.4)',
        }}
      />
      <motion.span
        initial={false}
        animate={{ opacity: hovered ? 1 : 0, x: hovered ? 0 : 3 }}
        transition={{ duration:0.15 }}
        style={{
          position:'absolute', top:1, left:-6,
          width:4, height:'55%', display:'block',
          borderLeft:`1px solid ${danger ? '#dc2626' : 'rgba(255,255,255,0.35)'}`,
          borderTop:`1px solid ${danger ? '#dc2626' : 'rgba(255,255,255,0.35)'}`,
        }}
      />
      <motion.span
        initial={false}
        animate={{ opacity: hovered ? 1 : 0, x: hovered ? 0 : -3 }}
        transition={{ duration:0.15 }}
        style={{
          position:'absolute', top:1, right:-6,
          width:4, height:'55%', display:'block',
          borderRight:`1px solid ${danger ? '#dc2626' : 'rgba(255,255,255,0.35)'}`,
          borderTop:`1px solid ${danger ? '#dc2626' : 'rgba(255,255,255,0.35)'}`,
        }}
      />
    </a>
  );
}

// ── CART BUTTON ───────────────────────────────────────────────────────────────
function CartButton({ cartCount, openCart, compact }) {
  const [flash, setFlash] = useState(false);
  const prev = useRef(cartCount);

  useEffect(() => {
    if (cartCount !== prev.current) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 600);
      prev.current = cartCount;
      return () => clearTimeout(t);
    }
  }, [cartCount]);

  return (
    <motion.button
      onClick={() => openCart?.()}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.93 }}
      style={{
        position:'relative',
        display:'flex', alignItems:'center',
        gap: compact ? 5 : 8,
        fontFamily:"'Oswald', sans-serif",
        fontWeight:400,
        fontSize: compact ? 9 : 10,
        letterSpacing:'0.3em', textTransform:'uppercase',
        color: flash ? '#000' : '#fff',
        background: flash ? '#dc2626' : 'transparent',
        border:`1px solid ${flash ? '#dc2626' : 'rgba(255,255,255,0.1)'}`,
        padding: compact ? '6px 10px' : '7px 14px',
        cursor:'pointer',
        transition:'all 0.15s ease',
        clipPath:'polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))',
        whiteSpace:'nowrap',
      }}
    >
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
        <line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 01-8 0"/>
      </svg>
      {!compact && 'Acquire'}
      <AnimatePresence mode="wait">
        <motion.span
          key={cartCount}
          initial={{ scale:1.8, opacity:0 }}
          animate={{ scale:1,   opacity:1 }}
          exit={{ scale:0, opacity:0 }}
          transition={{ type:'spring', stiffness:500, damping:22 }}
          style={{
            fontFamily:"'Courier New', monospace",
            fontSize:10, fontWeight:700,
            background: flash ? 'rgba(0,0,0,0.15)' : 'rgba(220,38,38,0.2)',
            border:`1px solid ${flash ? 'rgba(0,0,0,0.2)' : 'rgba(220,38,38,0.45)'}`,
            padding:'0 5px', minWidth:20,
            textAlign:'center', lineHeight:'18px',
            display:'inline-block',
          }}
        >
          {cartCount}
        </motion.span>
      </AnimatePresence>
      {/* Corner pip */}
      <span style={{
        position:'absolute', top:-1, right:-1,
        width:6, height:6, background:'#dc2626',
        clipPath:'polygon(100% 0,100% 100%,0 0)',
      }}/>
    </motion.button>
  );
}

// ── LIVE DOT ──────────────────────────────────────────────────────────────────
function LiveDot() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const t = setInterval(() => setOn(v => !v), 900);
    return () => clearInterval(t);
  }, []);
  return (
    <span style={{
      fontFamily:"'Courier New', monospace",
      fontSize:7, letterSpacing:'0.4em',
      color: on ? '#fff' : 'rgba(255,255,255,0.3)',
      textTransform:'uppercase', transition:'color 0.3s',
      whiteSpace:'nowrap',
    }}>● LIVE</span>
  );
}

// ── HAMBURGER ICON ────────────────────────────────────────────────────────────
function Hamburger({ open, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="Toggle navigation"
      style={{
        background:'transparent',
        border:'1px solid rgba(255,255,255,0.1)',
        padding:'8px',
        cursor:'pointer',
        display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center',
        gap:5, width:38, height:38,
        flexShrink:0,
        clipPath:'polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))',
        transition:'border-color 0.2s',
        borderColor: open ? 'rgba(220,38,38,0.5)' : 'rgba(255,255,255,0.1)',
      }}
    >
      {/* Top bar */}
      <motion.span
        animate={{
          rotate: open ? 45 : 0,
          y:      open ? 7 : 0,
        }}
        transition={{ duration:0.22, ease:[0.16,1,0.3,1] }}
        style={{
          display:'block', width:18, height:1.5,
          background:'#fff', transformOrigin:'center',
        }}
      />
      {/* Middle bar */}
      <motion.span
        animate={{ opacity: open ? 0 : 1, scaleX: open ? 0.3 : 1 }}
        transition={{ duration:0.18 }}
        style={{
          display:'block', width:18, height:1.5,
          background:'#dc2626', transformOrigin:'center',
        }}
      />
      {/* Bottom bar */}
      <motion.span
        animate={{
          rotate: open ? -45 : 0,
          y:      open ? -7 : 0,
        }}
        transition={{ duration:0.22, ease:[0.16,1,0.3,1] }}
        style={{
          display:'block', width:18, height:1.5,
          background:'#fff', transformOrigin:'center',
        }}
      />
    </button>
  );
}

// ── MOBILE MENU PANEL ─────────────────────────────────────────────────────────
function MobileMenu({ open, onClose, cartCount, openCart }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity:0 }}
            animate={{ opacity:1 }}
            exit={{ opacity:0 }}
            transition={{ duration:0.2 }}
            onClick={onClose}
            style={{
              position:'fixed', inset:0, zIndex:9997,
              background:'rgba(0,0,0,0.6)',
              backdropFilter:'blur(4px)',
            }}
          />

          {/* Panel */}
          <motion.div
            initial={{ x:'100%' }}
            animate={{ x:0 }}
            exit={{ x:'100%' }}
            transition={{ type:'tween', duration:0.28, ease:[0.16,1,0.3,1] }}
            style={{
              position:'fixed', top:0, right:0, bottom:0,
              width: 'min(80vw, 300px)',
              zIndex:9998,
              background:'#030303',
              borderLeft:'2px solid rgba(220,38,38,0.3)',
              boxShadow:'-12px 0 40px rgba(0,0,0,0.8)',
              display:'flex', flexDirection:'column',
              overflow:'hidden',
            }}
          >
            {/* CRT scanlines */}
            <div style={{
              position:'absolute', inset:0, pointerEvents:'none',
              backgroundImage:'repeating-linear-gradient(0deg,rgba(0,0,0,0.05) 0,rgba(0,0,0,0.05) 1px,transparent 1px,transparent 4px)',
              zIndex:0,
            }}/>

            {/* Header */}
            <div style={{
              padding:'18px 20px 14px',
              borderBottom:'1px solid rgba(255,255,255,0.06)',
              display:'flex', alignItems:'center',
              justifyContent:'space-between',
              flexShrink:0, position:'relative', zIndex:1,
            }}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <VoughtStar size={14}/>
                <GlitchLogo small />
              </div>
              {/* Close */}
              <button
                onClick={onClose}
                style={{
                  background:'none',
                  border:'1px solid rgba(255,255,255,0.08)',
                  color:'rgba(255,255,255,0.4)',
                  width:28, height:28,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  cursor:'pointer', transition:'all 0.15s',
                  clipPath:'polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(220,38,38,0.12)';
                  e.currentTarget.style.borderColor = 'rgba(220,38,38,0.5)';
                  e.currentTarget.style.color = '#ff4444';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'none';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                  e.currentTarget.style.color = 'rgba(255,255,255,0.4)';
                }}
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>

            {/* Clearance strip */}
            <div style={{
              padding:'6px 20px',
              background:'rgba(220,38,38,0.06)',
              borderBottom:'1px solid rgba(220,38,38,0.1)',
              display:'flex', alignItems:'center', gap:7,
              flexShrink:0, position:'relative', zIndex:1,
            }}>
              <motion.span
                animate={{ opacity:[1,0.2,1] }}
                transition={{ duration:1.4, repeat:Infinity }}
                style={{
                  width:4, height:4, borderRadius:'50%',
                  background:'#dc2626', display:'inline-block',
                  boxShadow:'0 0 5px 2px rgba(220,38,38,0.7)',
                }}
              />
              <span style={{
                fontFamily:"'Courier New', monospace",
                fontSize:7, letterSpacing:'0.4em',
                color:'rgba(220,38,38,0.6)',
                textTransform:'uppercase',
              }}>Clearance: Public</span>
            </div>

            {/* Nav links */}
            <nav style={{
              flex:1, overflowY:'auto',
              padding:'8px 0',
              position:'relative', zIndex:1,
            }}>
              {[...LINKS, { label: 'Own A Suit', href: '#roster', danger: true }].map((item, i) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  onClick={onClose}
                  initial={{ opacity:0, x:20 }}
                  animate={{ opacity:1, x:0 }}
                  transition={{ delay: i * 0.06, duration:0.25, ease:[0.16,1,0.3,1] }}
                  style={{
                    display:'flex', alignItems:'center', gap:14,
                    padding:'14px 20px',
                    fontFamily:"'Oswald', sans-serif",
                    fontWeight:400, fontSize:13,
                    letterSpacing:'0.4em', textTransform:'uppercase',
                    textDecoration:'none',
                    color: item.danger ? '#dc2626' : 'rgba(255,255,255,0.55)',
                    borderBottom:'1px solid rgba(255,255,255,0.04)',
                    transition:'all 0.15s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.color = '#fff';
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                    e.currentTarget.style.paddingLeft = '26px';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.color = item.danger ? '#dc2626' : 'rgba(255,255,255,0.55)';
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.paddingLeft = '20px';
                  }}
                >
                  <span style={{
                    fontFamily:"'Courier New', monospace",
                    fontSize:7, letterSpacing:'0.3em',
                    color: item.danger ? 'rgba(220,38,38,0.4)' : 'rgba(255,255,255,0.15)',
                    flexShrink:0, minWidth:16,
                  }}>0{i + 1}</span>
                  <span style={{
                    width:2, height:14, flexShrink:0,
                    background: item.danger ? '#dc2626' : 'rgba(255,255,255,0.1)',
                  }}/>
                  {item.label}
                  <svg style={{ marginLeft:'auto', flexShrink:0, opacity:0.3 }}
                    width="8" height="8" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2">
                    <path d="M9 18l6-6-6-6"/>
                  </svg>
                </motion.a>
              ))}
            </nav>

            {/* Cart in mobile menu */}
            <div style={{
              padding:'14px 20px',
              borderTop:'1px solid rgba(255,255,255,0.06)',
              flexShrink:0, position:'relative', zIndex:1,
            }}>
              <CartButton
                cartCount={cartCount}
                openCart={() => { openCart?.(); onClose(); }}
                compact={false}
              />
            </div>

            {/* Footer */}
            <div style={{
              padding:'10px 20px',
              background:'rgba(220,38,38,0.03)',
              borderTop:'1px solid rgba(220,38,38,0.08)',
              flexShrink:0, position:'relative', zIndex:1,
            }}>
              <p style={{
                fontFamily:"'Courier New', monospace",
                fontSize:6, letterSpacing:'0.4em',
                color:'rgba(255,255,255,0.1)',
                textTransform:'uppercase', margin:0,
              }}>
                © Vought International · All rights reserved
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ── MAIN NAVBAR ───────────────────────────────────────────────────────────────
export default function Navbar({ cartCount = 0, openCart }) {
  const { scrollY }                 = useScroll();
  const [scrolled, setScrolled]     = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 40));

  // Lock body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Oswald:wght@300;400;500&display=swap" rel="stylesheet"/>

      <motion.nav
        initial={{ y:-60, opacity:0 }}
        animate={{ y:0, opacity:1 }}
        transition={{ duration:0.55, ease:[0.16,1,0.3,1] }}
        style={{
          position:'sticky', top:0, zIndex:9999,
          backdropFilter:'blur(20px)',
          WebkitBackdropFilter:'blur(20px)',
          background: scrolled ? 'rgba(3,3,3,0.97)' : 'rgba(3,3,3,0.55)',
          borderBottom:`1px solid ${scrolled ? 'rgba(220,38,38,0.2)' : 'rgba(220,38,38,0.08)'}`,
          transition:'background 0.3s, border-color 0.3s',
        }}
      >
        {/* ── ALERT STRIP ── */}
        <motion.div
          initial={{ scaleX:0 }} animate={{ scaleX:1 }}
          transition={{ duration:0.5, delay:0.25, ease:'linear' }}
          style={{
            transformOrigin:'left',
            background:'#dc2626',
            padding:'3px 16px',
            display:'flex', alignItems:'center',
            justifyContent:'space-between', gap:12,
            overflow:'hidden',
          }}
        >
          <LiveDot />
          <span style={{
            fontFamily:'CharlieDontSurf, sans-serif',
            fontSize:'clamp(6px,1.5vw,8px)',
            letterSpacing:'0.4em',
            color:'rgba(255,255,255,0.9)',
            textTransform:'uppercase',
            whiteSpace:'nowrap', overflow:'hidden',
            textOverflow:'ellipsis', flex:1, textAlign:'center',
          }}>
            Vought International — Authorized Retail Portal
          </span>
          <span className="hidden sm:block" style={{
            fontFamily:"'Courier New', monospace",
            fontSize:7, letterSpacing:'0.3em',
            color:'rgba(255,255,255,0.4)',
            textTransform:'uppercase', whiteSpace:'nowrap',
          }}>SEC.LVL: PUBLIC</span>
        </motion.div>

        {/* ── MAIN ROW ── */}
        <div style={{
          display:'flex', alignItems:'center',
          justifyContent:'space-between',
          padding:'clamp(8px,1.5vw,12px) clamp(12px,3vw,28px)',
          gap:12,
        }}>
          {/* LOGO */}
          <motion.div
            initial={{ opacity:0, x:-16 }}
            animate={{ opacity:1, x:0 }}
            transition={{ duration:0.45, delay:0.35 }}
            style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}
          >
            <VoughtStar />
            <GlitchLogo />
          </motion.div>

          {/* DESKTOP LINKS */}
            <motion.div
              initial={{ opacity:0, y:-6 }}
              animate={{ opacity:1, y:0 }}
              transition={{ duration:0.45, delay:0.45 }}
              style={{ display:'none', alignItems:'center', gap:32 }}
              className="md:flex"
            >
              {LINKS.map(link => (
                <NavLink key={link.label} href={link.href}>
                  {link.label}
                </NavLink>
              ))}
              <NavLink danger href="#roster">Own A Suit</NavLink>
            </motion.div>

          {/* RIGHT SIDE */}
          <motion.div
            initial={{ opacity:0, x:16 }}
            animate={{ opacity:1, x:0 }}
            transition={{ duration:0.45, delay:0.4 }}
            style={{ display:'flex', alignItems:'center', gap:10, flexShrink:0 }}
          >
            {/* Threat badge — desktop only */}
            <div style={{
              display:'none', alignItems:'center', gap:6,
              fontFamily:"'Oswald', sans-serif",
              fontWeight:300, fontSize:8,
              letterSpacing:'0.4em',
              color:'rgba(220,38,38,0.5)',
              textTransform:'uppercase',
              border:'1px solid rgba(220,38,38,0.12)',
              padding:'5px 10px',
              whiteSpace:'nowrap',
            }}
              className="md:flex"
            >
              <span style={{
                width:4, height:4, borderRadius:'50%',
                background:'#dc2626',
                boxShadow:'0 0 5px 2px rgba(220,38,38,0.7)',
                display:'inline-block',
                animation:'vought-pulse 1.4s ease infinite',
              }}/>
              Threat: MAX
            </div>

            {/* Cart — always visible on desktop, hidden on mobile (in menu instead) */}
            <div className="hidden md:block">
              <CartButton cartCount={cartCount} openCart={openCart} />
            </div>

            {/* Cart icon only on mobile */}
            <motion.button
              onClick={() => openCart?.()}
              whileTap={{ scale:0.9 }}
              className="flex md:hidden"
              style={{
                position:'relative',
                background:'transparent',
                border:'1px solid rgba(255,255,255,0.1)',
                color:'#fff', cursor:'pointer',
                width:36, height:36,
                display:'flex', alignItems:'center', justifyContent:'center',
                clipPath:'polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))',
                flexShrink:0,
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
              {/* Count badge */}
              {cartCount > 0 && (
                <motion.span
                  initial={{ scale:0 }} animate={{ scale:1 }}
                  style={{
                    position:'absolute', top:-4, right:-4,
                    width:16, height:16, borderRadius:'50%',
                    background:'#dc2626',
                    fontFamily:"'Courier New', monospace",
                    fontSize:8, fontWeight:700,
                    color:'#fff',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    boxShadow:'0 0 6px 2px rgba(220,38,38,0.5)',
                  }}
                >{cartCount}</motion.span>
              )}
            </motion.button>

            {/* Hamburger — mobile only */}
            <div className="flex md:hidden">
              <Hamburger open={mobileOpen} onClick={() => setMobileOpen(v => !v)} />
            </div>
          </motion.div>
        </div>

        {/* ── TICKER ── */}
        <div style={{
          borderTop:'1px solid rgba(220,38,38,0.08)',
          background:'rgba(220,38,38,0.02)',
          height:16, overflow:'hidden',
          display:'flex', alignItems:'center',
        }}>
          <motion.div
            animate={{ x:['0%','-50%'] }}
            transition={{ duration:32, ease:'linear', repeat:Infinity }}
            style={{ display:'inline-flex', whiteSpace:'nowrap' }}
          >
            {[TICKER_ITEMS, TICKER_ITEMS].map((txt, i) => (
              <span key={i} style={{
                fontFamily:"'Courier New', monospace",
                fontSize:7, letterSpacing:'0.28em',
                color:'rgba(220,38,38,0.4)',
                textTransform:'uppercase', paddingRight:60,
              }}>{txt}</span>
            ))}
          </motion.div>
        </div>
      </motion.nav>

      {/* ── MOBILE MENU (outside nav, full screen overlay) ── */}
      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        cartCount={cartCount}
        openCart={openCart}
      />

      <style>{`
        @keyframes vought-pulse {
          0%,100% { opacity:1; transform:scale(1); box-shadow:0 0 5px 2px rgba(220,38,38,0.7); }
          50%      { opacity:0.3; transform:scale(0.6); box-shadow:0 0 2px 1px rgba(220,38,38,0.3); }
        }
        .md\\:flex  { display: none; }
        .md\\:block { display: none; }
        .hidden    { display: none !important; }
        @media (min-width: 768px) {
          .md\\:flex  { display: flex !important; }
          .md\\:block { display: block !important; }
          .hidden    { display: none !important; }
        }
        .sm\\:block { display: none; }
        @media (min-width: 640px) {
          .sm\\:block { display: block !important; }
        }
      `}</style>
    </>
  );
}