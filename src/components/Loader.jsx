import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

// ── COMPOUND V VIAL ───────────────────────────────────────────────────────────
function Vial({ fill }) {
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);
  const fillRef   = useRef(fill);
  const t0        = useRef(performance.now());

  useEffect(() => { fillRef.current = fill; }, [fill]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');

    const draw = (now) => {
      const t   = (now - t0.current) / 1000;
      const dpr = window.devicePixelRatio || 1;
      canvas.width  = canvas.offsetWidth  * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const cx    = W / 2;
      const vialH = H * 0.60;
      const vialW = W * 0.38;
      const vialX = cx - vialW / 2;
      const vialY = H * 0.12;
      const rx    = vialW / 2;
      const ry    = rx * 0.22;
      const f     = fillRef.current;
      const fillY = vialY + vialH * (1 - f);

      // ── outer glow ──
      const og = ctx.createRadialGradient(cx, vialY + vialH * 0.5, 0, cx, vialY + vialH * 0.5, vialW * 2.2);
      og.addColorStop(0, `rgba(59,130,246,${f * 0.22})`);
      og.addColorStop(0.5, `rgba(220,38,38,${0.04 + f * 0.06})`);
      og.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = og;
      ctx.fillRect(0, 0, W, H);

      // ── glass body clip ──
      const glasPath = () => {
        ctx.beginPath();
        ctx.moveTo(vialX, vialY + ry);
        ctx.lineTo(vialX, vialY + vialH - ry);
        ctx.ellipse(cx, vialY + vialH, rx, ry, 0, Math.PI, 0);
        ctx.lineTo(vialX + vialW, vialY + ry);
        ctx.ellipse(cx, vialY, rx, ry, 0, 0, Math.PI);
        ctx.closePath();
      };

      // glass bg
      glasPath();
      ctx.fillStyle = 'rgba(6,6,10,0.75)';
      ctx.fill();

      // ── liquid ──
      if (f > 0.004) {
        ctx.save();
        glasPath();
        ctx.clip();

        // liquid body
        const liq = ctx.createLinearGradient(vialX, fillY, vialX + vialW, fillY + (vialH * f));
        liq.addColorStop(0,   'rgba(29,78,216,0.88)');
        liq.addColorStop(0.45,'rgba(59,130,246,0.95)');
        liq.addColorStop(1,   'rgba(147,197,253,0.85)');
        ctx.fillStyle = liq;
        ctx.fillRect(vialX, fillY, vialW, vialH);

        // surface wave
        ctx.beginPath();
        ctx.moveTo(vialX, fillY + Math.sin(t * 3.5) * 3);
        for (let x = vialX; x <= vialX + vialW; x += 2) {
          const wx = ((x - vialX) / vialW) * Math.PI * 2;
          ctx.lineTo(x, fillY + Math.sin(wx * 1.5 + t * 4.5) * 3.5 + Math.sin(t * 2.8) * 1.8);
        }
        ctx.lineTo(vialX + vialW, fillY + vialH);
        ctx.lineTo(vialX, fillY + vialH);
        ctx.closePath();
        ctx.fillStyle = 'rgba(147,197,253,0.14)';
        ctx.fill();

        // inner light
        const il = ctx.createLinearGradient(vialX, 0, vialX + vialW * 0.5, 0);
        il.addColorStop(0, 'rgba(147,197,253,0.18)');
        il.addColorStop(1, 'rgba(147,197,253,0)');
        ctx.fillStyle = il;
        ctx.fillRect(vialX, fillY, vialW * 0.5, vialH * f);

        // bubbles
        for (let b = 0; b < 6; b++) {
          const bx = vialX + vialW * (0.18 + ((b * 0.29 + t * (0.08 + b * 0.03)) % 0.64));
          const by = fillY + (vialH * f) * 0.88 - ((t * (22 + b * 8) + b * 14) % (vialH * f * 0.8 + 1));
          if (by > fillY + 3 && by < vialY + vialH - 4) {
            ctx.beginPath();
            ctx.arc(bx, by, (1.8 + b * 0.4) * (W / 600), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(147,197,253,${0.22 + Math.sin(t * 1.5 + b) * 0.1})`;
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // ── glass rim outline ──
      glasPath();
      ctx.strokeStyle = 'rgba(180,180,200,0.18)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // left edge highlight
      ctx.beginPath();
      ctx.moveTo(vialX + 1, vialY + ry);
      ctx.lineTo(vialX + 1, vialY + vialH - ry);
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // ── measurement ticks ──
      for (let m = 1; m <= 5; m++) {
        const my     = vialY + vialH - vialH * m * 0.18;
        const tickW  = m % 2 === 0 ? vialW * 0.42 : vialW * 0.26;
        const passed = (vialY + vialH - my) / vialH <= f;
        ctx.beginPath();
        ctx.moveTo(vialX + vialW + 2, my);
        ctx.lineTo(vialX + vialW + 2 + tickW, my);
        ctx.strokeStyle = passed ? `rgba(220,38,38,0.8)` : `rgba(150,150,150,0.18)`;
        ctx.lineWidth = passed ? 1.5 : 1;
        if (passed) { ctx.shadowBlur = 6; ctx.shadowColor = '#dc2626'; }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // ── needle cap ──
      const capH = vialH * 0.085;
      const capW = vialW * 0.48;
      const capX = cx - capW / 2;
      const capY = vialY - capH;
      ctx.beginPath();
      ctx.rect(capX, capY, capW, capH);
      const cg = ctx.createLinearGradient(capX, 0, capX + capW, 0);
      cg.addColorStop(0,   'rgba(15,15,18,0.97)');
      cg.addColorStop(0.5, 'rgba(45,45,50,0.92)');
      cg.addColorStop(1,   'rgba(15,15,18,0.97)');
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.strokeStyle = `rgba(220,38,38,${0.3 + f * 0.4})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // needle shaft
      const nW = capW * 0.16;
      const nH = vialH * 0.13;
      ctx.beginPath();
      ctx.rect(cx - nW / 2, capY - nH, nW, nH);
      const ng = ctx.createLinearGradient(cx - nW, 0, cx + nW, 0);
      ng.addColorStop(0,   'rgba(60,60,70,0.5)');
      ng.addColorStop(0.5, 'rgba(200,200,210,0.92)');
      ng.addColorStop(1,   'rgba(60,60,70,0.4)');
      ctx.fillStyle = ng;
      ctx.fill();

      // tip point
      ctx.beginPath();
      ctx.moveTo(cx - nW / 2, capY - nH);
      ctx.lineTo(cx, capY - nH - 6);
      ctx.lineTo(cx + nW / 2, capY - nH);
      ctx.fillStyle = 'rgba(200,200,210,0.85)';
      ctx.fill();

      // drip at 100%
      if (f > 0.94) {
        const dT   = (f - 0.94) / 0.06;
        const dSz  = dT * 5;
        const tipY = capY - nH - 6 - dSz;
        ctx.beginPath();
        ctx.arc(cx, tipY, dSz, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(96,165,250,${dT * 0.9})`;
        ctx.fill();
        const dg = ctx.createRadialGradient(cx, tipY, 0, cx, tipY, 20);
        dg.addColorStop(0, `rgba(59,130,246,${dT * 0.55})`);
        dg.addColorStop(1, 'rgba(59,130,246,0)');
        ctx.fillStyle = dg;
        ctx.fillRect(cx - 20, tipY - 20, 40, 40);
      }

      // ── bottom label ──
      ctx.font = `${Math.round(vialW * 0.16)}px 'Courier New', monospace`;
      ctx.fillStyle = 'rgba(59,130,246,0.45)';
      ctx.textAlign = 'center';
      ctx.fillText('COMPOUND V', cx, vialY + vialH + ry + vialH * 0.065);

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <canvas ref={canvasRef} style={{
      width: '100%', height: '100%', display: 'block',
      filter: `drop-shadow(0 0 ${10 + fill * 22}px rgba(59,130,246,${0.3 + fill * 0.35})) drop-shadow(0 0 ${6 + fill * 12}px rgba(220,38,38,${0.15 + fill * 0.25}))`,
      transition: 'filter 0.4s',
    }}/>
  );
}

// ── PARTICLE FIELD ────────────────────────────────────────────────────────────
function Particles() {
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');
    const pts    = Array.from({ length: 65 }, () => ({
      x:     Math.random(),
      y:     Math.random(),
      sz:    Math.random() * 1.4 + 0.3,
      spd:   Math.random() * 0.0003 + 0.00007,
      op:    Math.random() * 0.22 + 0.05,
      drift: (Math.random() - 0.5) * 0.00012,
      red:   Math.random() > 0.55,
    }));
    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width  = canvas.offsetWidth  * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      pts.forEach(p => {
        p.y -= p.spd; p.x += p.drift;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0;
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, p.sz * (W / 500), 0, Math.PI * 2);
        ctx.fillStyle = p.red
          ? `rgba(220,38,38,${p.op})`
          : `rgba(255,255,255,${p.op * 0.45})`;
        ctx.fill();
      });
      rafRef.current = requestAnimationFrame(draw);
    };
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return <canvas ref={canvasRef} style={{
    position:'absolute', inset:0, width:'100%', height:'100%', pointerEvents:'none',
  }}/>;
}

// ── GLITCH LOGO ───────────────────────────────────────────────────────────────
function GlitchLogo({ active, fill }) {
  const [g, setG]   = useState(false);
  const timer       = useRef(null);

  useEffect(() => {
    if (!active) return;
    const pulse = () => {
      setG(true);
      timer.current = setTimeout(() => {
        setG(false);
        timer.current = setTimeout(pulse, 400 + Math.random() * 600);
      }, 60 + Math.random() * 90);
    };
    timer.current = setTimeout(pulse, 200);
    return () => clearTimeout(timer.current);
  }, [active]);

  const logoStyle = {
    fontFamily:    'CharlieDontSurf, sans-serif',
    fontSize:      'clamp(28px, 7vw, 48px)',
    letterSpacing: '0.08em',
    lineHeight:     1,
    display:       'block',
    color:         '#fff',
    position:      'relative',
    userSelect:    'none',
  };

  return (
    <div style={{ position:'relative', display:'inline-block' }}>
      <span style={logoStyle}>
        VOUGHT<span style={{ color:'#dc2626' }}>MART</span>
      </span>
      {g && <>
        <span aria-hidden style={{
          ...logoStyle,
          position:'absolute', inset:0,
          color:'#dc2626',
          clipPath:'polygon(0 15%, 100% 15%, 100% 44%, 0 44%)',
          transform:'translate(3px,0)',
          opacity: 0.85,
        }}>VOUGHT<span style={{ color:'#dc2626' }}>MART</span></span>
        <span aria-hidden style={{
          ...logoStyle,
          position:'absolute', inset:0,
          color:'rgba(147,197,253,0.7)',
          clipPath:'polygon(0 58%, 100% 58%, 100% 78%, 0 78%)',
          transform:'translate(-3px,0)',
        }}>VOUGHT<span style={{ color:'#dc2626' }}>MART</span></span>
      </>}
    </div>
  );
}

// ── HEX GRID BACKGROUND ───────────────────────────────────────────────────────
function HexGrid({ fill }) {
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);
  const fillRef   = useRef(fill);

  useEffect(() => { fillRef.current = fill; }, [fill]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext('2d');
    let t0       = null;

    const draw = (now) => {
      if (!t0) t0 = now;
      const t   = (now - t0) / 1000;
      const dpr = window.devicePixelRatio || 1;
      canvas.width  = canvas.offsetWidth  * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const f   = fillRef.current;
      const sz  = W * 0.055;
      const cols= Math.ceil(W / (sz * 1.73)) + 2;
      const rows= Math.ceil(H / (sz * 1.5))  + 2;

      for (let row = -1; row < rows; row++) {
        for (let col = -1; col < cols; col++) {
          const hx  = col * sz * 1.73 + (row % 2) * sz * 0.865;
          const hy  = row * sz * 1.5;
          const d   = Math.sqrt((hx - W*0.5)**2 + (hy - H*0.5)**2);
          const max = Math.sqrt(W*W + H*H) * 0.5;
          const pulse = Math.sin(t * 0.8 - d * 0.004) * 0.5 + 0.5;
          const lit   = (d / max) < f * 1.3;
          const op    = lit
            ? 0.04 + pulse * 0.06 * f
            : 0.015 + pulse * 0.01;

          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a  = (i * Math.PI) / 3 - Math.PI / 6;
            const hR = sz * 0.48;
            const px = hx + Math.cos(a) * hR;
            const py = hy + Math.sin(a) * hR;
            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.strokeStyle = lit
            ? `rgba(220,38,38,${op})`
            : `rgba(255,255,255,${op * 0.4})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
      rafRef.current = requestAnimationFrame(draw);
    };
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return <canvas ref={canvasRef} style={{
    position:'absolute', inset:0, width:'100%', height:'100%', pointerEvents:'none', zIndex:1,
  }}/>;
}

// ── MAIN LOADER ───────────────────────────────────────────────────────────────
export default function Loader({ setAppLoaded }) {
  const [fill,        setFill]        = useState(0);
  const [status,      setStatus]      = useState('INITIALISING...');
  const [warning,     setWarning]     = useState(false);
  const [glitch,      setGlitch]      = useState(false);
  const [scanLine,    setScanLine]    = useState(0);  // 0–100 sweeping scanline
  const [tapCount,    setTapCount]    = useState(0);  // interactive tap to speed up
  const rafRef   = useRef(null);
  const t0       = useRef(null);
  const speedMul = useRef(1);
  const FILL_MS  = 3200;

  const STEPS = [
    [0,    'INITIALISING COMPOUND V...'],
    [0.12, 'SYNTHESISING BASE FORMULA...'],
    [0.30, 'SPLICING GENETIC MARKERS...'],
    [0.52, 'BONDING CELLULAR STRUCTURE...'],
    [0.70, 'VOUGHT AI: ANOMALY DETECTED'],
    [0.85, 'OVERRIDING SAFETY LIMITS...'],
    [0.95, 'INJECTION READY — STAND BY'],
  ];

  // Sweeping scanline
  useEffect(() => {
    let v = 0;
    const id = setInterval(() => {
      v = (v + 1.2) % 100;
      setScanLine(v);
    }, 16);
    return () => clearInterval(id);
  }, []);

  // Fill loop
  useEffect(() => {
    t0.current = performance.now();
    const tick = (now) => {
      const raw = Math.min((now - t0.current) / (FILL_MS / speedMul.current), 1);
      const e   = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      setFill(e);
      for (let i = STEPS.length - 1; i >= 0; i--) {
        if (e >= STEPS[i][0]) { setStatus(STEPS[i][1]); break; }
      }
      if (e > 0.68) setWarning(true);
      if (e > 0.82) setGlitch(true);
      if (raw < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setAppLoaded(true), 700);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Tap to accelerate
  const handleTap = () => {
    speedMul.current = Math.min(speedMul.current + 0.5, 4);
    setTapCount(c => c + 1);
  };

  const pct = Math.round(fill * 100);

  return (
    <motion.div
      key="loader"
      exit={{ opacity: 0, filter: 'brightness(400%) blur(32px)', scale: 1.05 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
      onClick={handleTap}
      style={{
        position:'fixed', inset:0, zIndex:99999,
        background:'#020202',
        display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center',
        overflow:'hidden',
        cursor:'pointer',
        userSelect:'none',
      }}
    >
      <link href="https://fonts.googleapis.com/css2?family=Oswald:wght@300;400;600;700&display=swap" rel="stylesheet"/>

      {/* Layers */}
      <HexGrid fill={fill} />
      <Particles />

      {/* Radial pulse */}
      <motion.div
        animate={{ opacity:[0.05,0.12,0.05], scale:[1,1.15,1] }}
        transition={{ duration:3, repeat:Infinity, ease:'easeInOut' }}
        style={{
          position:'absolute',
          width:'clamp(300px,60vw,700px)',
          height:'clamp(300px,60vw,700px)',
          borderRadius:'50%',
          background:'radial-gradient(circle, rgba(220,38,38,0.9) 0%, transparent 70%)',
          pointerEvents:'none', zIndex:2,
        }}
      />

      {/* Moving scanline */}
      <div style={{
        position:'absolute', inset:0, zIndex:3, pointerEvents:'none',
        overflow:'hidden',
      }}>
        <div style={{
          position:'absolute', left:0, right:0,
          top: `${scanLine}%`,
          height: 1,
          background:'linear-gradient(90deg, transparent 0%, rgba(220,38,38,0.15) 20%, rgba(220,38,38,0.3) 50%, rgba(220,38,38,0.15) 80%, transparent 100%)',
          boxShadow:'0 0 8px 2px rgba(220,38,38,0.15)',
        }}/>
      </div>

      {/* CRT scanlines */}
      <div style={{
        position:'absolute', inset:0, zIndex:4, pointerEvents:'none',
        backgroundImage:'repeating-linear-gradient(0deg,rgba(0,0,0,0.07) 0,rgba(0,0,0,0.07) 1px,transparent 1px,transparent 4px)',
      }}/>

      {/* ── CONTENT ── */}
      <div style={{
        position:'relative', zIndex:5,
        width:'100%', maxWidth:380,
        padding:'0 clamp(20px,6vw,40px)',
        display:'flex', flexDirection:'column',
        alignItems:'center',
        gap:'clamp(10px, 2.2vh, 18px)',
      }}>

        {/* Logo */}
        <motion.div
          initial={{ opacity:0, y:-20 }}
          animate={{ opacity:1, y:0 }}
          transition={{ duration:0.6, ease:[0.16,1,0.3,1] }}
          style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}
        >
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
              <polygon points="16,2 19,12 30,12 21,19 24,30 16,23 8,30 11,19 2,12 13,12"
                fill="#dc2626" stroke="rgba(255,100,100,0.5)" strokeWidth="0.5"/>
              <polygon points="16,7 18,13 24,13 19,17 21,23 16,19 11,23 13,17 8,13 14,13"
                fill="#020202"/>
            </svg>
            <GlitchLogo active={glitch} fill={fill} />
            <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
              <polygon points="16,2 19,12 30,12 21,19 24,30 16,23 8,30 11,19 2,12 13,12"
                fill="#dc2626" stroke="rgba(255,100,100,0.5)" strokeWidth="0.5"/>
              <polygon points="16,7 18,13 24,13 19,17 21,23 16,19 11,23 13,17 8,13 14,13"
                fill="#020202"/>
            </svg>
          </div>
          <span style={{
            fontFamily:"'Courier New', monospace",
            fontSize:'clamp(6px,1.3vw,8px)',
            letterSpacing:'0.55em',
            color:'rgba(220,38,38,0.4)',
            textTransform:'uppercase',
          }}>Compound V Administration System</span>
        </motion.div>

        {/* Top rule */}
        <motion.div
          initial={{ scaleX:0 }} animate={{ scaleX:1 }}
          transition={{ duration:0.6, delay:0.2, ease:'linear' }}
          style={{
            width:'100%', height:1,
            background:'linear-gradient(90deg,transparent,rgba(220,38,38,0.5),rgba(220,38,38,0.5),transparent)',
            transformOrigin:'left',
          }}
        />

        {/* Vial + percentage side by side on mobile */}
        <motion.div
          initial={{ opacity:0, scale:0.88 }}
          animate={{ opacity:1, scale:1 }}
          transition={{ duration:0.65, delay:0.15, ease:[0.16,1,0.3,1] }}
          style={{
            display:'flex',
            flexDirection:'row',
            alignItems:'center',
            justifyContent:'center',
            gap:'clamp(16px,4vw,32px)',
            width:'100%',
          }}
        >
          {/* Vial */}
          <div style={{
            width: 'clamp(56px,12vw,90px)',
            height:'clamp(130px,26vh,210px)',
            flexShrink:0,
          }}>
            <Vial fill={fill} />
          </div>

          {/* Right panel */}
          <div style={{
            display:'flex', flexDirection:'column',
            alignItems:'flex-start',
            gap:'clamp(8px,1.8vh,14px)',
            flex:1,
          }}>
            {/* Big percentage */}
            <div style={{ lineHeight:1 }}>
              <motion.span
                animate={{ textShadow:`0 0 30px rgba(220,38,38,${fill * 0.7})` }}
                style={{
                  fontFamily:"'Oswald', sans-serif",
                  fontWeight:700,
                  fontSize:'clamp(52px,13vw,86px)',
                  color:'#fff',
                  letterSpacing:'-0.03em',
                  lineHeight:1,
                  display:'inline-block',
                }}
              >
                {pct}
              </motion.span>
              <span style={{
                fontFamily:"'Oswald', sans-serif",
                fontWeight:300,
                fontSize:'clamp(16px,3.5vw,24px)',
                color:'rgba(255,255,255,0.22)',
                marginLeft:3,
              }}>%</span>
            </div>

            {/* Mini stats */}
            <div style={{
              display:'flex', flexDirection:'column', gap:5,
            }}>
              {[
                { label:'Potency',  val: `${Math.round(fill * 340)}%`         },
                { label:'Temp',     val: `${(36.6 + fill * 4.4).toFixed(1)}°C` },
                { label:'Purity',   val: `${(99.1 - fill * 2.4).toFixed(1)}%` },
              ].map(({ label, val }) => (
                <div key={label} style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <span style={{
                    fontFamily:"'Courier New', monospace",
                    fontSize:'clamp(6px,1.2vw,8px)',
                    letterSpacing:'0.35em',
                    color:'rgba(220,38,38,0.5)',
                    textTransform:'uppercase',
                    width:'clamp(40px,8vw,54px)',
                    flexShrink:0,
                  }}>{label}</span>
                  <div style={{
                    flex:1, height:2,
                    background:'rgba(255,255,255,0.06)',
                    position:'relative', overflow:'hidden',
                    minWidth:40,
                  }}>
                    <motion.div
                      animate={{ width: val }}
                      style={{
                        position:'absolute', top:0, left:0, height:'100%',
                        width:`${fill * 100}%`,
                        background:'linear-gradient(90deg,rgba(220,38,38,0.4),rgba(220,38,38,0.8))',
                        transition:'width 0.1s linear',
                      }}
                    />
                  </div>
                  <span style={{
                    fontFamily:"'Courier New', monospace",
                    fontSize:'clamp(6px,1.2vw,8px)',
                    letterSpacing:'0.2em',
                    color:'rgba(255,255,255,0.4)',
                    minWidth:36, textAlign:'right', flexShrink:0,
                  }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Progress bar */}
        <motion.div
          initial={{ opacity:0 }} animate={{ opacity:1 }}
          transition={{ delay:0.35 }}
          style={{
            width:'100%', height:3,
            background:'rgba(255,255,255,0.04)',
            position:'relative', overflow:'hidden',
          }}
        >
          <div style={{
            position:'absolute', top:0, left:0,
            height:'100%', width:`${pct}%`,
            background:'linear-gradient(90deg,#7f1d1d,#dc2626,#fca5a5)',
            boxShadow:'0 0 10px 2px rgba(220,38,38,0.55)',
            transition:'width 0.08s linear',
          }}/>
          <motion.div
            animate={{ x:['-100%','220%'] }}
            transition={{ duration:1.2, repeat:Infinity, ease:'linear', repeatDelay:0.4 }}
            style={{
              position:'absolute', top:0, left:0,
              width:'24%', height:'100%',
              background:'linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)',
            }}
          />
        </motion.div>

        {/* Status */}
        <div style={{ width:'100%', minHeight:16 }}>
          <AnimatePresence mode="wait">
            <motion.p
              key={status}
              initial={{ opacity:0, y:4 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-4 }}
              transition={{ duration:0.2 }}
              style={{
                fontFamily:"'Courier New', monospace",
                fontSize:'clamp(7px,1.5vw,9px)',
                letterSpacing:'0.38em',
                color: fill > 0.68 ? 'rgba(220,38,38,0.9)' : 'rgba(255,255,255,0.4)',
                textTransform:'uppercase',
                margin:0, textAlign:'center',
                transition:'color 0.4s',
              }}
            >{status}</motion.p>
          </AnimatePresence>
        </div>

        {/* Warning */}
        <AnimatePresence>
          {warning && (
            <motion.div
              initial={{ opacity:0, y:8, scale:0.96 }}
              animate={{ opacity:1, y:0, scale:1 }}
              exit={{ opacity:0 }}
              transition={{ duration:0.3 }}
              style={{
                width:'100%',
                display:'flex', alignItems:'center', gap:10,
                border:'1px solid rgba(220,38,38,0.3)',
                padding:'clamp(6px,1.5vw,9px) clamp(10px,2.5vw,14px)',
                background:'rgba(220,38,38,0.05)',
                clipPath:'polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))',
              }}
            >
              <motion.span
                animate={{ opacity:[1,0.1,1] }}
                transition={{ duration:0.7, repeat:Infinity }}
                style={{
                  width:5, height:5, borderRadius:'50%',
                  background:'#dc2626', flexShrink:0,
                  boxShadow:'0 0 6px 2px rgba(220,38,38,0.8)',
                  display:'inline-block',
                }}
              />
              <span style={{
                fontFamily:"'Courier New', monospace",
                fontSize:'clamp(6px,1.4vw,8px)',
                letterSpacing:'0.28em',
                color:'rgba(220,38,38,0.8)',
                textTransform:'uppercase',
              }}>Warning: Lethal dose threshold exceeded</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom rule */}
        <motion.div
          initial={{ scaleX:0 }} animate={{ scaleX:1 }}
          transition={{ duration:0.6, delay:0.55, ease:'linear' }}
          style={{
            width:'100%', height:1,
            background:'linear-gradient(90deg,transparent,rgba(220,38,38,0.3),transparent)',
            transformOrigin:'right',
          }}
        />

        {/* Tap hint */}
        <motion.div
          initial={{ opacity:0 }} animate={{ opacity:1 }}
          transition={{ delay:1.2 }}
          style={{ textAlign:'center' }}
        >
          <AnimatePresence mode="wait">
            {tapCount === 0 ? (
              <motion.p
                key="hint"
                initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
                style={{
                  fontFamily:"'Courier New', monospace",
                  fontSize:'clamp(6px,1.1vw,7px)',
                  letterSpacing:'0.45em',
                  color:'rgba(255,255,255,0.12)',
                  textTransform:'uppercase', margin:0,
                }}
              >Tap to accelerate injection</motion.p>
            ) : (
              <motion.p
                key="speed"
                initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0 }}
                style={{
                  fontFamily:"'Courier New', monospace",
                  fontSize:'clamp(6px,1.1vw,7px)',
                  letterSpacing:'0.45em',
                  color:'rgba(220,38,38,0.5)',
                  textTransform:'uppercase', margin:0,
                }}
              >Speed ×{Math.min(1 + tapCount * 0.5, 4).toFixed(1)}</motion.p>
            )}
          </AnimatePresence>
        </motion.div>

      </div>
    </motion.div>
  );
}