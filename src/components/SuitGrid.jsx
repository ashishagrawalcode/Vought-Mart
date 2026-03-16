import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import homelander from '../assets/homelander.png';
import starlight from '../assets/starlight.png';
import noir from '../assets/noir.png';
import atrain from '../assets/atrain.png';
import deep from '../assets/deep.png';
import butcher from '../assets/butcher.png';
import queenmaeve from '../assets/queenmaeve.png';
import firecracker from '../assets/firecracker.png';
import bluehawk from '../assets/bluehawk.png';
import supersonic from '../assets/supersonic.png';
import stormfront from '../assets/stormfront.png';
import soldierboy from '../assets/soldierboy.png';
import transluscent from '../assets/transluscent.png';

const SUITS = [
  { id: 1,  name: "Homelander",  code: "V-001", price: "₹85,000,000",  image: homelander,   stat: "Strength: Unmeasurable"    },
  { id: 2,  name: "Queen Maeve", code: "V-002", price: "₹34,000,000",  image: queenmaeve,   stat: "Combat Mastery: Absolute"  },
  { id: 3,  name: "A-Train",     code: "V-003", price: "₹22,500,000",  image: atrain,       stat: "Top Speed: Mach 3"         },
  { id: 4,  name: "Black Noir",  code: "V-004", price: "Classified",   image: noir,         stat: "Stealth: Absolute"         },
  { id: 5,  name: "The Deep",    code: "V-005", price: "₹8,000,000",   image: deep,         stat: "Aquatic Dominance"         },
  { id: 6,  name: "Starlight",   code: "V-006", price: "₹12,000,000",  image: starlight,    stat: "Luminescence: Max"         },
  { id: 7,  name: "Soldier Boy", code: "V-007", price: "₹55,000,000",  image: soldierboy,   stat: "Combat Exp: 80+ Years"     },
  { id: 8,  name: "Stormfront",  code: "V-008", price: "₹48,000,000",  image: stormfront,   stat: "Voltage: 10 Million V"     },
  { id: 9,  name: "Firecracker", code: "V-009", price: "₹9,500,000",   image: firecracker,  stat: "Explosive Yield: Critical" },
  { id: 10, name: "Supersonic",  code: "V-010", price: "₹14,000,000",  image: supersonic,   stat: "Sonic Output: 200dB"       },
  { id: 11, name: "Blue Hawk",   code: "V-011", price: "₹11,000,000",  image: bluehawk,     stat: "Aerial Speed: Mach 1.4"    },
  { id: 12, name: "Translucent", code: "V-012", price: "Classified",   image: transluscent, stat: "Visibility: Zero"          },
  { id: 13, name: "Butcher",     code: "ROGUE", price: "₹4,500",       image: butcher,      stat: "Threat Level: Extreme"     },
];

// ── MOBILE CARD ───────────────────────────────────────────────────────────────
function MobileCard({ suit, addToCart }) {
  const ref    = useRef(null);
  // threshold 0.85 = card must be almost fully in view before animating
  const inView = useInView(ref, { threshold: 0.85, once: false });
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (inView) setShown(true);
    else setShown(false);
  }, [inView]);

  return (
    <div
      ref={ref}
      style={{
        // ── REDUCED: 78vh instead of 100vh so card doesn't fill entire screen
        height:          '78vh',
        scrollSnapAlign: 'center',
        scrollSnapStop:  'always',
        position:        'relative',
        overflow:        'hidden',
        background:      '#0a0a0a',
        // Slight margin so cards peek above/below — shows user there's more
        margin:          '0 0 2px 0',
        borderTop:       '1px solid rgba(255,255,255,0.04)',
        borderBottom:    '1px solid rgba(255,255,255,0.04)',
      }}
    >
      {/* Auto scanline */}
      {shown && (
        <motion.div
          initial={{ y: '-4px' }}
          animate={{ y: '110vh' }}
          transition={{ duration: 1.6, ease: 'linear' }}
          style={{
            position:    'absolute', left: 0, right: 0,
            height:       2, zIndex: 30, pointerEvents: 'none',
            background:  '#ef4444',
            boxShadow:   '0 0 14px 4px rgba(220,38,38,0.9)',
          }}
        />
      )}

      {/* Watermark */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={shown ? { opacity: 1, x: 0 } : { opacity: 0, x: 40 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        style={{
          position:     'absolute', right: -10, top: 40,
          fontFamily:   "'Oswald', sans-serif",
          fontWeight:    900, lineHeight: 1,
          fontSize:     'clamp(80px, 30vw, 150px)',
          color:        'rgba(220,38,38,0.06)',
          pointerEvents:'none', zIndex: 0,
          userSelect:   'none',
        }}
      >
        {String(suit.id).padStart(2, '0')}
      </motion.div>

      {/* Top badge */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        style={{
          position:    'absolute', top: 14, left: 14, right: 14,
          display:     'flex', justifyContent: 'space-between',
          alignItems:  'center', zIndex: 20,
        }}
      >
        <span style={{
          fontFamily:    "'Courier New', monospace",
          fontSize:       9, letterSpacing: '0.2em',
          color:         'rgba(161,161,170,1)',
          border:        '1px solid rgba(63,63,70,1)',
          padding:       '3px 8px',
          background:    'rgba(0,0,0,0.5)',
          backdropFilter:'blur(4px)',
        }}>
          SYS.ID: {suit.code}
        </span>
        <div style={{
          width: 11, height: 11,
          borderTop:   '2px solid rgba(82,82,91,1)',
          borderRight: '2px solid rgba(82,82,91,1)',
        }}/>
      </motion.div>

      {/* Character image */}
      <motion.div
        initial={{ scale: 0.92, filter: 'grayscale(100%) brightness(0.5)', y: 24 }}
        animate={shown
          ? { scale: 1, filter: 'grayscale(0%) brightness(1.05)', y: 0 }
          : { scale: 0.92, filter: 'grayscale(100%) brightness(0.5)', y: 24 }
        }
        transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position:  'absolute', inset: 0,
          display:   'flex', justifyContent: 'center',
          alignItems:'flex-end', zIndex: 10,
        }}
      >
        <img
          src={suit.image} alt={suit.name}
          style={{
            height:    '84%',
            objectFit: 'contain',
            filter:    'drop-shadow(0 0 24px rgba(0,0,0,0.85))',
          }}
        />
      </motion.div>

      {/* Red vignette */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={shown ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        style={{
          position:    'absolute', inset: 0, zIndex: 20,
          background:  'rgba(127,29,29,0.12)',
          mixBlendMode:'overlay',
          border:      '1px solid rgba(127,29,29,0.35)',
          pointerEvents:'none',
        }}
      />

      {/* Terminal panel */}
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={shown ? { y: 0, opacity: 1 } : { y: 100, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.25 }}
        style={{
          position:  'absolute', bottom: 0, left: 0, right: 0,
          zIndex:     40,
          background:'linear-gradient(to top, #000 0%, rgba(0,0,0,0.92) 55%, transparent 100%)',
          padding:   '44px 18px 22px',
        }}
      >
        <h3 style={{
          fontFamily:   "'Oswald', sans-serif",
          fontWeight:    700,
          fontSize:     'clamp(28px, 8vw, 44px)',
          color:        '#ffffff',
          textTransform:'uppercase',
          lineHeight:    1, marginBottom: 3,
        }}>
          {suit.name}
        </h3>

        <p style={{
          fontFamily:   "'Courier New', monospace",
          fontSize:      9, letterSpacing: '0.25em',
          textTransform:'uppercase',
          color:        '#ef4444',
          fontWeight:    700, marginBottom: 14,
        }}>
          {suit.stat}
        </p>

        <div style={{
          display:        'flex',
          justifyContent: 'space-between',
          alignItems:     'center',
          background:     'rgba(0,0,0,0.65)',
          backdropFilter: 'blur(12px)',
          border:         '1px solid rgba(63,63,70,0.8)',
          padding:        '11px 14px',
        }}>
          <span style={{
            fontFamily: "'Courier New', monospace",
            fontSize:    12,
            color:      'rgba(212,212,216,1)',
          }}>
            {suit.price}
          </span>

          <button
            onClick={(e) => { e.stopPropagation(); addToCart?.(suit); }}
            style={{
              fontFamily:              "'Courier New', monospace",
              fontSize:                 9, letterSpacing: '0.18em',
              textTransform:           'uppercase',
              color:                   '#ef4444',
              background:              'none', border: 'none',
              cursor:                  'pointer',
              display:                 'flex', alignItems: 'center', gap: 7,
              padding:                 '10px 0',
              minHeight:                44,
              transition:              'color 0.15s',
              WebkitTapHighlightColor: 'transparent',
            }}
            onTouchStart={e => e.currentTarget.style.color = '#ffffff'}
            onTouchEnd={e   => e.currentTarget.style.color = '#ef4444'}
          >
            <span style={{
              width: 6, height: 6, borderRadius: '50%',
              background: '#ef4444', flexShrink: 0,
              boxShadow:  '0 0 6px 2px rgba(220,38,38,0.6)',
              animation:  'pulse-dot 1.2s infinite',
            }}/>
            Own The Suit
          </button>
        </div>

        {/* Scroll hint */}
        {suit.id < SUITS.length && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={shown ? { opacity: 1 } : { opacity: 0 }}
            transition={{ delay: 1.0 }}
            style={{ display: 'flex', justifyContent: 'center', marginTop: 10 }}
          >
            <motion.div
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              style={{
                fontFamily:   "'Courier New', monospace",
                fontSize:      7, letterSpacing: '0.4em',
                textTransform:'uppercase',
                color:        'rgba(255,255,255,0.18)',
                display:      'flex', alignItems: 'center', gap: 5,
              }}
            >
              Next asset
              <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
                <path d="M5 1v8M2 6l3 3 3-3" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
            </motion.div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

// ── DESKTOP CARD (unchanged) ──────────────────────────────────────────────────
function DesktopCard({ suit, index, addToCart }) {
  return (
    <motion.div
      initial="rest"
      whileHover="hover"
      animate="rest"
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      style={{ opacity: 0, y: 60, height: 'clamp(500px, 45vw, 650px)' }}
      transition={{ duration: 0.8, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full bg-[#0a0a0a] border border-zinc-900 overflow-hidden cursor-pointer"
    >
      <motion.div
        variants={{
          rest:  { color: 'rgba(255,255,255,0.02)', scale: 1,   x: 0  },
          hover: { color: 'rgba(220,38,38,0.05)',   scale: 1.1, x: -20,
                   transition: { duration: 0.7 } },
        }}
        className="absolute -right-6 top-16 font-black leading-none pointer-events-none z-0 font-oswald"
        style={{ fontSize: 'clamp(120px, 16vw, 220px)' }}
      >
        {String(suit.id).padStart(2, '0')}
      </motion.div>

      <motion.div
        variants={{
          rest:  { y: '-100%', opacity: 0 },
          hover: { y: '700px', opacity: 0.6,
                   transition: { duration: 1.5, repeat: Infinity, ease: 'linear' } },
        }}
        className="absolute left-0 right-0 h-[2px] bg-red-500 shadow-[0_0_15px_rgba(220,38,38,1)] z-30 pointer-events-none"
      />

      <motion.div
        variants={{
          rest:  { scale: 1,    filter: 'grayscale(100%) brightness(0.6)' },
          hover: { scale: 1.08, filter: 'grayscale(0%) brightness(1.1)',
                   transition: { duration: 0.7, ease: 'easeOut' } },
        }}
        className="absolute inset-0 flex justify-center items-end z-10"
      >
        <img src={suit.image} alt={suit.name}
          className="h-[93%] object-contain drop-shadow-[0_0_30px_rgba(0,0,0,0.8)]"
        />
      </motion.div>

      <motion.div
        variants={{
          rest:  { opacity: 1 },
          hover: { opacity: 0.2, transition: { duration: 0.3 } },
        }}
        className="absolute top-4 left-4 right-4 flex justify-between items-center z-20"
      >
        <span className="text-zinc-500 font-mono border border-zinc-800 px-2 py-1 bg-black/50 backdrop-blur-sm"
          style={{ fontSize: 'clamp(8px, 1.5vw, 11px)', letterSpacing: '0.2em' }}
        >
          SYS.ID: {suit.code}
        </span>
        <div className="w-3 h-3 border-t-2 border-r-2 border-zinc-600" />
      </motion.div>

      {/* Single merged style prop — fixes the duplicate style bug */}
      <motion.div
        variants={{
          rest:  { y: 150, opacity: 0 },
          hover: { y: 0, opacity: 1,
                   transition: { type: 'spring', stiffness: 250, damping: 25 } },
        }}
        style={{ padding: 'clamp(28px, 3vw, 40px) 24px 24px' }}
        className="absolute bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-black via-black/90 to-transparent"
      >
        <h3 className="font-oswald text-white uppercase leading-none"
          style={{ fontSize: 'clamp(32px, 4vw, 52px)', marginBottom: 4 }}
        >
          {suit.name}
        </h3>
        <p className="text-red-500 uppercase font-bold"
          style={{
            fontFamily: "'Courier New', monospace",
            fontSize: 'clamp(8px, 1.5vw, 11px)',
            letterSpacing: '0.25em', marginBottom: 18,
          }}
        >
          {suit.stat}
        </p>
        <div className="flex justify-between items-center bg-black/60 backdrop-blur-md border border-zinc-800 shadow-2xl"
          style={{ padding: '14px 16px' }}
        >
          <span className="text-zinc-300 font-mono"
            style={{ fontSize: 'clamp(10px, 2vw, 13px)' }}
          >
            {suit.price}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); addToCart?.(suit); }}
            className="text-red-500 font-mono uppercase tracking-widest hover:text-white transition-colors flex items-center gap-2"
            style={{ fontSize: 'clamp(8px, 1.5vw, 11px)' }}
          >
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse flex-shrink-0" />
            Own The Suit
          </button>
        </div>
      </motion.div>

      <motion.div
        variants={{
          rest:  { opacity: 0 },
          hover: { opacity: 1, transition: { duration: 0.5 } },
        }}
        className="absolute inset-0 bg-red-900/20 mix-blend-overlay z-20 pointer-events-none border border-red-900/50"
      />
    </motion.div>
  );
}

// ── ROOT ──────────────────────────────────────────────────────────────────────
export default function SuitGrid({ addToCart }) {
  const [isMobile, setIsMobile] = useState(false);
  // Track if user has scrolled the page INTO the suit section
  const sectionRef  = useRef(null);
  const sectionView = useInView(sectionRef, { threshold: 0.15, once: false });
  const [sectionReady, setSectionReady] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(
      window.matchMedia('(pointer: coarse), (max-width: 768px)').matches
    );
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Only unlock scroll-snap container AFTER the section is in view
  // This prevents the inner div stealing scroll before the user reaches it
  useEffect(() => {
    if (sectionView) {
      // Small delay so the section finishes entering before snapping activates
      const t = setTimeout(() => setSectionReady(true), 300);
      return () => clearTimeout(t);
    } else {
      setSectionReady(false);
    }
  }, [sectionView]);

  if (isMobile) {
    return (
      <>
        <style>{`
          @keyframes pulse-dot {
            0%,100% { box-shadow: 0 0 0 0 rgba(220,38,38,0.6); }
            50%      { box-shadow: 0 0 0 5px rgba(220,38,38,0); }
          }
          .suit-snap {
            /* Only activate snap when user is inside the section */
            scroll-snap-type: y mandatory;
            overflow-y: scroll;
            /* 78vh = cards don't fill full screen, user can see edges */
            height: 78vh;
            -webkit-overflow-scrolling: touch;
            scroll-behavior: smooth;
          }
        `}</style>

        {/* Section sentinel — watches when THIS section enters the viewport */}
        <div ref={sectionRef}>

          {/* Header */}
          <div style={{
            background:   '#09090b',
            padding:      'clamp(28px, 5vw, 56px) clamp(16px, 5vw, 32px) clamp(16px, 3vw, 32px)',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
          }}>
            <p style={{
              fontFamily:   "'Courier New', monospace",
              fontSize:      9, letterSpacing: '0.4em',
              color:        '#dc2626', fontWeight: 700,
              textTransform:'uppercase', marginBottom: 8,
            }}>Asset Catalogue</p>
            <h2 style={{
              fontFamily:   "'Oswald', sans-serif",
              fontWeight:    700,
              fontSize:     'clamp(32px, 9vw, 56px)',
              color:        '#ffffff',
              textTransform:'uppercase',
              lineHeight:    0.92, marginBottom: 10,
            }}>
              The Seven<br/>
              <span style={{ color: 'rgba(82,82,91,1)' }}>Initiative.</span>
            </h2>
            <div style={{ borderLeft: '2px solid #dc2626', paddingLeft: 12 }}>
              <p style={{
                fontFamily: "'Courier New', monospace",
                fontSize:    10, color: 'rgba(161,161,170,1)', lineHeight: 1.7,
              }}>
                Scroll assets below. Tap Own The Suit to acquire.
              </p>
            </div>
          </div>

          {/* Snap container — pointer-events none until section ready prevents scroll hijack */}
          <div
            className="suit-snap"
            style={{
              // When not ready, overflow hidden prevents the inner container
              // from capturing scroll events prematurely
              overflowY: sectionReady ? 'scroll' : 'hidden',
            }}
          >
            {SUITS.map(suit => (
              <MobileCard key={suit.id} suit={suit} addToCart={addToCart} />
            ))}
          </div>

        </div>
      </>
    );
  }

  // Desktop
  return (
    <div className="bg-zinc-950 relative overflow-hidden"
      style={{ padding: 'clamp(48px, 8vw, 128px) clamp(16px, 5vw, 48px)' }}
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-red-900/5 blur-[150px] pointer-events-none z-0" />
      <div className="max-w-[1400px] mx-auto relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6"
          style={{ marginBottom: 'clamp(32px, 6vw, 80px)' }}
        >
          <div>
            <p className="text-red-600 font-bold tracking-[0.4em] text-xs mb-3 uppercase">
              Asset Catalogue
            </p>
            <h2 className="font-oswald text-white uppercase leading-none"
              style={{ fontSize: 'clamp(36px, 8vw, 96px)' }}
            >
              The Seven<br />
              <span className="text-zinc-600">Initiative.</span>
            </h2>
          </div>
          <div className="border-l-2 border-red-600 pl-5 max-w-xs">
            <p className="text-zinc-400 text-sm leading-relaxed">
              Access granted. Select a biological asset below to view tactical
              specifications and initiate acquisition protocol.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
          style={{ gap: 'clamp(12px, 2vw, 32px)' }}
        >
          {SUITS.map((suit, index) => (
            <DesktopCard key={suit.id} suit={suit} index={index} addToCart={addToCart} />
          ))}
        </div>
      </div>
    </div>
  );
}