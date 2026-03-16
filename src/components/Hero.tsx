import { useEffect, useRef, useState } from "react";

// ── EXACT GEOMETRY CONSTANTS ──────────────────────────────────────────────────
const SY_LEFT  = 46;   // vh — cut line at left edge
const SY_RIGHT = 54;   // vh — cut line at right edge
const MID_Y    = 50;   // vh — Dead center for perfect rotation

const CLIP_TOP    = `polygon(0 0, 100% 0, 100% ${SY_RIGHT}vh, 0 ${SY_LEFT}vh)`;
const CLIP_BOTTOM = `polygon(0 ${SY_LEFT}vh, 100% ${SY_RIGHT}vh, 100% 100%, 0 100%)`;

// ── 1. THE VOUGHT SCENE (Built with Tailwind) ─────────────────────────────────
// We build this outside the main component so the video doesn't restart every frame
function Scene() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-black text-white">
      
      {/* Cinematic Video Background */}
      {/* <video
        autoPlay loop muted playsInline
        src="https://cdn.pixabay.com/video/2020/02/17/32473-392383214_large.mp4"
        className="absolute inset-0 w-full h-full object-cover opacity-60 filter contrast-125 grayscale-[20%]"
      /> */}

      {/* Visibility Gradients */}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_60%_40%,_rgba(220,20,20,0.15)_0%,_transparent_70%)] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 right-0 h-[35%] bg-gradient-to-t from-black to-transparent"></div>

      {/* ── MINIMALIST VOUGHT TYPOGRAPHY ── */}
      <div className="absolute inset-0 flex flex-col justify-center px-8 md:px-24 w-full max-w-7xl mx-auto">
        
        {/* Sub-branding */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-[1px] bg-red-600"></div>
          <p className="text-red-500 tracking-[0.4em] text-xs uppercase font-bold">
            Vought Tactical Division
          </p>
        </div>

        {/* The Massive Headline */}
        <h1 className="font-oswald text-[18vw] md:text-[12vw] uppercase leading-[0.85] tracking-tighter drop-shadow-2xl mb-6">
          Absolute <br/>
          <span className="text-red-600 drop-shadow-[0_0_20px_rgba(220,38,38,0.5)]">
            Power.
          </span>
        </h1>

        {/* Tactical Copy */}
        <p className="text-zinc-300 max-w-md text-sm md:text-base font-light tracking-widest uppercase drop-shadow-md border-l border-red-600 pl-4 mb-10">
          Engineered for global stability. The collection offers unprecedented ballistic resistance without compromising executive aesthetics.
        </p>

        {/* High-End Minimalist Button */}
        <div>
          <button className="relative group overflow-hidden bg-red-600 text-white font-bold uppercase tracking-[0.2em] text-xs px-12 py-5 transition-all hover:shadow-[0_0_30px_rgba(220,38,38,0.4)]">
            <span className="relative z-10 flex items-center gap-3">
              Initiate Protocol <span className="group-hover:translate-x-2 transition-transform">&rarr;</span>
            </span>
            <div className="absolute inset-0 bg-black translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out z-0"></div>
          </button>
        </div>

      </div>
    </div>
  );
}

// ── 2. THE MASTER HERO COMPONENT ──────────────────────────────────────────────
export default function Hero({ appLoaded }) {
  const [phase, setPhase]     = useState("pre");
  const [laserPct, setLaserPct] = useState(-20);
  const [shockFrame, setShockFrame] = useState(0);
  const [angle, setAngle] = useState(0);
  
  const rafRef = useRef(null);
  const t0     = useRef(null);
  const shockRef = useRef(null);

  const LASER_MS  = 650;   // Searing, unyielding linear speed

  // Calculate the perfect mathematical angle on load and window resize
  useEffect(() => {
    const updateAngle = () => {
      const deg = Math.atan2((SY_RIGHT - SY_LEFT) * 0.01 * window.innerHeight, window.innerWidth) * 180 / Math.PI;
      setAngle(deg);
    };
    updateAngle();
    window.addEventListener('resize', updateAngle);
    return () => window.removeEventListener('resize', updateAngle);
  }, []);

  // The Laser Physics Engine
  useEffect(() => {
    if (appLoaded === false) return;

    const delay = setTimeout(() => {
      setPhase("laser");
      t0.current = performance.now();

      const tick = (now) => {
        const p = Math.min((now - t0.current) / LASER_MS, 1);
        setLaserPct(-20 + p * 140); // PURE LINEAR — no easing, no "flowing"

        if (p < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setPhase("sliced");
          
          // Comic-book shockwave flicker effect
          let frames = 0;
          const flicker = () => {
            frames++;
            setShockFrame(frames);
            if (frames < 6) shockRef.current = setTimeout(flicker, 60);
          };
          flicker();
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    }, 500);

    return () => {
      clearTimeout(delay);
      cancelAnimationFrame(rafRef.current);
      clearTimeout(shockRef.current);
    };
  }, [appLoaded]);

  const sliced = phase === "sliced";
  const flickerBright = sliced && shockFrame < 6 && shockFrame % 2 === 0;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black cursor-default">
      
      {/* ── TOP HALF ── */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 2,
        clipPath: CLIP_TOP,
        transform: sliced ? "translate(-15px, -12px) rotate(-1deg)" : "translate(0,0)",
        transformOrigin: "40% 100%",
        transition: sliced ? "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)" : "none",
        filter: flickerBright ? "brightness(1.4) contrast(1.2)" : "none",
      }}>
        <Scene />
      </div>

      {/* ── BOTTOM HALF ── */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 2,
        clipPath: CLIP_BOTTOM,
        transform: sliced ? "translate(15px, 20px) rotate(1deg)" : "translate(0,0)",
        transformOrigin: "60% 0%",
        transition: sliced ? "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), filter 0.6s ease" : "none",
        filter: sliced ? (flickerBright ? "brightness(0.8) contrast(1.1)" : "brightness(0.2) saturate(0.5)") : "none",
      }}>
        <Scene />
      </div>

      {/* ── THE BLACK VOID (Slit between halves) ── */}
      {sliced && (
        <div style={{
          position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none",
          clipPath: `polygon(0 ${SY_LEFT - 0.2}vh, 100% ${SY_RIGHT - 0.2}vh, 100% ${SY_RIGHT + 0.2}vh, 0 ${SY_LEFT + 0.2}vh)`,
          background: "#000",
        }}/>
      )}

      {/* ── THE PERFECTED LASER BEAM ── */}
      {phase === "laser" && (
        <div style={{
          position: "absolute",
          top: `${MID_Y}vh`, left: 0,
          width: "100vw", height: 0,
          zIndex: 10, pointerEvents: "none",
          transform: `translateY(-50%) rotate(${angle}deg)`,
          transformOrigin: "center center", // THIS FIXES THE GAP MATH
        }}>
          {/* Outer soft glow */}
          <div style={{
            position: "absolute", top: -30, left: `${laserPct}vw`,
            width: "35vw", height: 60,
            background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(220,38,38,0.4) 0%, transparent 100%)",
          }}/>
          {/* Core high-heat beam */}
          <div style={{
            position: "absolute", top: -3, left: `${laserPct}vw`,
            width: "30vw", height: 6,
            background: "linear-gradient(90deg, transparent 0%, rgba(220,38,38,0.6) 20%, #ffffff 80%, transparent 100%)",
            borderRadius: 3,
            boxShadow: "0 0 10px 2px #fff, 0 0 30px 10px rgba(220,38,38,1), 0 0 80px 30px rgba(220,38,38,0.5)",
          }}/>
        </div>
      )}

      {/* ── POST-LASER SCAR LINE ── */}
      {sliced && (
        <div style={{
          position: "absolute", top: `${MID_Y}vh`, left: 0,
          width: "100vw", height: 0,
          zIndex: 9, pointerEvents: "none",
          transform: `translateY(-50%) rotate(${angle}deg)`,
          transformOrigin: "center center",
        }}>
          <div className="absolute top-[-1px] left-0 w-full h-[2px] opacity-100 animate-scar-fade"
            style={{
              background: "linear-gradient(90deg, transparent 5%, rgba(220,38,38,0.8) 30%, rgba(255,150,150,1) 50%, rgba(220,38,38,0.8) 70%, transparent 95%)",
              boxShadow: "0 0 10px 4px rgba(220,38,38,0.7)",
            }}
          />
        </div>
      )}

      {/* ── COMIC IMPACT RADIUS ── */}
      {sliced && shockFrame < 4 && (
        <div style={{
          position: "absolute", inset: 0, zIndex: 8, pointerEvents: "none",
          opacity: shockFrame < 2 ? 0.2 : 0.05,
          background: `repeating-conic-gradient(from 0deg at 50% ${MID_Y}%, rgba(255,255,255,0.15) 0deg, transparent 3deg, transparent 10deg, rgba(255,255,255,0.1) 13deg)`,
          mixBlendMode: "screen",
        }}/>
      )}

      {/* Cinematic Film Grain */}
      <div className="absolute inset-0 z-20 opacity-[0.03] pointer-events-none mix-blend-overlay bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>

      {/* Tailwind arbitrary animation for the scar fade */}
      <style>{`
        @keyframes scar-fade {
          0%   { opacity: 1; box-shadow: 0 0 10px 4px rgba(220,38,38,0.7); }
          50%  { opacity: 0.8; }
          100% { opacity: 0; box-shadow: none; }
        }
        .animate-scar-fade {
          animation: scar-fade 2.5s ease-out 0.2s forwards;
        }
      `}</style>
    </div>
  );
}