import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import homelander   from '../assets/homelander.png';
import starlight    from '../assets/starlight.png';
import noir         from '../assets/noir.png';
import atrain       from '../assets/atrain.png';
import deep         from '../assets/deep.png';
import butcher      from '../assets/butcher.png';
import queenmaeve   from '../assets/queenmaeve.png';
import firecracker  from '../assets/firecracker.png';
import bluehawk     from '../assets/bluehawk.png';
import supersonic   from '../assets/supersonic.png';
import stormfront   from '../assets/stormfront.png';
import soldierboy   from '../assets/soldierboy.png';
import transluscent from '../assets/transluscent.png';

// ── SUIT DATA ─────────────────────────────────────────────────────────────────
// imageUrl: primary (replace with real CDN/Cloudinary link)
// image:    fallback local asset
const SUITS = [
  {
    id: 1,  name: "Homelander",  code: "V-001",
    price: "₹85,000,000",  stat: "Strength: Unmeasurable",
    imageUrl: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/5b8d2b12-21e8-4931-8a6d-fb9ecdd60383/de0osh8-53a2693a-dfc2-4a16-abed-ff590fcd0036.png/v1/fit/w_828,h_1624/the_boys_homelander_png_by_metropolis_hero1125_de0osh8-414w-2x.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7ImhlaWdodCI6Ijw9MTk4OCIsInBhdGgiOiIvZi81YjhkMmIxMi0yMWU4LTQ5MzEtOGE2ZC1mYjllY2RkNjAzODMvZGUwb3NoOC01M2EyNjkzYS1kZmMyLTRhMTYtYWJlZC1mZjU5MGZjZDAwMzYucG5nIiwid2lkdGgiOiI8PTEwMTQifV1dLCJhdWQiOlsidXJuOnNlcnZpY2U6aW1hZ2Uub3BlcmF0aW9ucyJdfQ.njHJxK_ZUweimSj0Y18prYeaLVmBFPA0mFoWfrJqqcM",
    image: homelander,
  },
  {
    id: 2,  name: "Queen Maeve", code: "V-002",
    price: "₹34,000,000",  stat: "Combat Mastery: Absolute",
    imageUrl: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/5b8d2b12-21e8-4931-8a6d-fb9ecdd60383/df76g3c-51a5b47e-a72c-48fd-86f8-2e1a5e0c0621.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiIvZi81YjhkMmIxMi0yMWU4LTQ5MzEtOGE2ZC1mYjllY2RkNjAzODMvZGY3NmczYy01MWE1YjQ3ZS1hNzJjLTQ4ZmQtODZmOC0yZTFhNWUwYzA2MjEucG5nIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmZpbGUuZG93bmxvYWQiXX0.AuSOADM6-OWGXf8maaYHQWMKHe-lnlkE82y9WMf6LT0",
    image: queenmaeve,
  },
  {
    id: 3,  name: "A-Train",     code: "V-003",
    price: "₹22,500,000",  stat: "Top Speed: Mach 3",
    imageUrl: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/5b8d2b12-21e8-4931-8a6d-fb9ecdd60383/df76big-2e108f02-88f7-4648-81c7-03dd27b460fb.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiIvZi81YjhkMmIxMi0yMWU4LTQ5MzEtOGE2ZC1mYjllY2RkNjAzODMvZGY3NmJpZy0yZTEwOGYwMi04OGY3LTQ2NDgtODFjNy0wM2RkMjdiNDYwZmIucG5nIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmZpbGUuZG93bmxvYWQiXX0.FyErQIEhO_X9yg1w57IdCenJRE6GqSfAt1xTAeM-0QA",
    image: atrain,
  },
  {
    id: 4,  name: "Black Noir",  code: "V-004",
    price: "Classified",   stat: "Stealth: Absolute",
    imageUrl: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/5b8d2b12-21e8-4931-8a6d-fb9ecdd60383/df76g8x-69c000d9-30ca-490f-bc6e-9e794836759f.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiIvZi81YjhkMmIxMi0yMWU4LTQ5MzEtOGE2ZC1mYjllY2RkNjAzODMvZGY3Nmc4eC02OWMwMDBkOS0zMGNhLTQ5MGYtYmM2ZS05ZTc5NDgzNjc1OWYucG5nIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmZpbGUuZG93bmxvYWQiXX0.BJzpX9Rf22kUTN0n9mZz7PWU0qyDF2c7L-gCalTOExk",
    image: noir,
  },
  {
    id: 5,  name: "The Deep",    code: "V-005",
    price: "₹8,000,000",   stat: "Aquatic Dominance",
    imageUrl: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/5b8d2b12-21e8-4931-8a6d-fb9ecdd60383/df76g3i-017633a1-dea2-40e8-b21b-bd2eadfcab1a.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiIvZi81YjhkMmIxMi0yMWU4LTQ5MzEtOGE2ZC1mYjllY2RkNjAzODMvZGY3NmczaS0wMTc2MzNhMS1kZWEyLTQwZTgtYjIxYi1iZDJlYWRmY2FiMWEucG5nIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmZpbGUuZG93bmxvYWQiXX0.t3f1j-2-MDoBpX4VxQEmbFeiLezlnktbLROZT8sIzmk", 
    image: deep,
  },
  {
    id: 6,  name: "Starlight",   code: "V-006",
    price: "₹12,000,000",  stat: "Luminescence: Max",
    imageUrl: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/5b8d2b12-21e8-4931-8a6d-fb9ecdd60383/de0ot1m-5510a5aa-1ad5-4b6c-943b-be91e5e1dc50.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiIvZi81YjhkMmIxMi0yMWU4LTQ5MzEtOGE2ZC1mYjllY2RkNjAzODMvZGUwb3QxbS01NTEwYTVhYS0xYWQ1LTRiNmMtOTQzYi1iZTkxZTVlMWRjNTAucG5nIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmZpbGUuZG93bmxvYWQiXX0.i8ENxmrY0Fk3W-5xUyAVmNfhkLz-Wa6h7WpUkWIeb7c",
    image: starlight,
  },
  {
    id: 7,  name: "Soldier Boy", code: "V-007",
    price: "₹55,000,000",  stat: "Combat Exp: 80+ Years",
    imageUrl: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/5b8d2b12-21e8-4931-8a6d-fb9ecdd60383/dem1i6b-19b653b3-2f8a-49d0-a272-10f8cce24cc4.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiIvZi81YjhkMmIxMi0yMWU4LTQ5MzEtOGE2ZC1mYjllY2RkNjAzODMvZGVtMWk2Yi0xOWI2NTNiMy0yZjhhLTQ5ZDAtYTI3Mi0xMGY4Y2NlMjRjYzQucG5nIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmZpbGUuZG93bmxvYWQiXX0.mURZi53FltSJZPO56F2sFWNe-e_Qc0rfoMa-2Yw1nHM",
    image: soldierboy,
  },
  {
    id: 8,  name: "Stormfront",  code: "V-008",
    price: "₹48,000,000",  stat: "Voltage: 10 Million V",
    imageUrl: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/5b8d2b12-21e8-4931-8a6d-fb9ecdd60383/dds2yl5-777d34bd-29a0-4821-a09c-ce0bc333d4c2.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiIvZi81YjhkMmIxMi0yMWU4LTQ5MzEtOGE2ZC1mYjllY2RkNjAzODMvZGRzMnlsNS03NzdkMzRiZC0yOWEwLTQ4MjEtYTA5Yy1jZTBiYzMzM2Q0YzIucG5nIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmZpbGUuZG93bmxvYWQiXX0.efjcoKPcO7G_OBi-MU2Mb0RT5-Mn6_nZcFnXr8CITV4",
    image: stormfront,
  },
  {
    id: 9,  name: "Firecracker", code: "V-009",
    price: "₹9,500,000",   stat: "Explosive Yield: Critical",
    imageUrl: "https://static.wikia.nocookie.net/villains/images/f/f8/Firecracker_Transparent.png/revision/latest?cb=20240615201011",
    image: firecracker,
  },
  {
    id: 10, name: "Supersonic",  code: "V-010",
    price: "₹14,000,000",  stat: "Sonic Output: 200dB",
    imageUrl: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/ecc902ea-1ffc-4fa2-9a5b-bb62cc09a029/dg7t84y-d15b7f41-7d8f-4fa6-9130-20f27dd5e78f.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiIvZi9lY2M5MDJlYS0xZmZjLTRmYTItOWE1Yi1iYjYyY2MwOWEwMjkvZGc3dDg0eS1kMTViN2Y0MS03ZDhmLTRmYTYtOTEzMC0yMGYyN2RkNWU3OGYucG5nIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmZpbGUuZG93bmxvYWQiXX0.dvkxaFQKLQJPytWpCxf6gh06zdf15SqEmnL2U3TKysk",
    image: supersonic,
  },
  {
    id: 11, name: "Blue Hawk",   code: "V-011",
    price: "₹11,000,000",  stat: "Aerial Speed: Mach 1.4",
    imageUrl: "https://static.wikia.nocookie.net/villains/images/5/54/The_Boys_-_Blue_Hawk.png/revision/latest?cb=20251016164357",
    image: bluehawk,
  },
  {
    id: 12, name: "Translucent", code: "V-012",
    price: "Classified",   stat: "Visibility: Zero",
    imageUrl: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/1dbc1935-6542-4ee3-822f-135cff4ba62c/dgf231v-6ce3e33e-08c1-451d-96e3-6f5c317615ce.png/v1/fill/w_1024,h_2016/the_boys__translucent__1____transparent__by_speedcam_dgf231v-fullview.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7ImhlaWdodCI6Ijw9MjAxNiIsInBhdGgiOiIvZi8xZGJjMTkzNS02NTQyLTRlZTMtODIyZi0xMzVjZmY0YmE2MmMvZGdmMjMxdi02Y2UzZTMzZS0wOGMxLTQ1MWQtOTZlMy02ZjVjMzE3NjE1Y2UucG5nIiwid2lkdGgiOiI8PTEwMjQifV1dLCJhdWQiOlsidXJuOnNlcnZpY2U6aW1hZ2Uub3BlcmF0aW9ucyJdfQ.rjIPKmqJkQ5yx7L92uKHEpVSgGk2_yPXIeeUEA2awTA",
    image: transluscent,
  },
  {
    id: 13, name: "Butcher",     code: "ROGUE",
    price: "₹4,500",       stat: "Threat Level: Extreme",
    imageUrl: "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/1dbc1935-6542-4ee3-822f-135cff4ba62c/dgf20da-263a3684-10fe-4427-ac0b-bc88411bf5ef.png/v1/fill/w_1024,h_2680/the_boys__billy_butcher___transparent__by_speedcam_dgf20da-fullview.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7ImhlaWdodCI6Ijw9MjY4MCIsInBhdGgiOiIvZi8xZGJjMTkzNS02NTQyLTRlZTMtODIyZi0xMzVjZmY0YmE2MmMvZGdmMjBkYS0yNjNhMzY4NC0xMGZlLTQ0MjctYWMwYi1iYzg4NDExYmY1ZWYucG5nIiwid2lkdGgiOiI8PTEwMjQifV1dLCJhdWQiOlsidXJuOnNlcnZpY2U6aW1hZ2Uub3BlcmF0aW9ucyJdfQ.sJ4SIX0FbxIUTgeb-TfYMFmIiK6rIkhrrgys_K2pw3Y",
    image: butcher,
  },
];

// ── IMAGE RESOLVER — url first, asset fallback ────────────────────────────────
function SuitImage({ suit, style, className }) {
  const [src, setSrc] = useState(suit.imageUrl || suit.image);

  // If the URL fails to load, fall back to the local asset
  const onError = () => {
    if (src !== suit.image) setSrc(suit.image);
  };

  return (
    <img
      src={src}
      alt={suit.name}
      onError={onError}
      style={style}
      className={className}
    />
  );
}

// ── MOBILE CARD ───────────────────────────────────────────────────────────────
function MobileCard({ suit, addToCart }) {
  const ref    = useRef(null);
  const inView = useInView(ref, { threshold: 0.55, once: false });
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (inView)  setShown(true);
    else         setShown(false);
  }, [inView]);

  return (
    <div
      ref={ref}
      style={{
        height:          '82vh',
        scrollSnapAlign: 'start',
        scrollSnapStop:  'always',
        position:        'relative',
        overflow:        'hidden',
        background:      '#0a0a0a',
        borderBottom:    '1px solid rgba(255,255,255,0.04)',
        flexShrink:       0,
      }}
    >
      {/* Scanline fires on enter */}
      {shown && (
        <motion.div
          key={`scan-${suit.id}-${shown}`}
          initial={{ y: '-4px' }}
          animate={{ y: '110vh' }}
          transition={{ duration: 1.6, ease: 'linear' }}
          style={{
            position:   'absolute', left: 0, right: 0,
            height:      2, zIndex: 30, pointerEvents: 'none',
            background: '#ef4444',
            boxShadow:  '0 0 14px 4px rgba(220,38,38,0.9)',
          }}
        />
      )}

      {/* Watermark number */}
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
          position:   'absolute', top: 14, left: 14, right: 14,
          display:    'flex', justifyContent: 'space-between',
          alignItems: 'center', zIndex: 20,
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
          borderTop:   '2px solid rgba(82,82,91,0.7)',
          borderRight: '2px solid rgba(82,82,91,0.7)',
        }}/>
      </motion.div>

      {/* Character image — url with asset fallback */}
      <motion.div
        initial={{ scale: 0.92, filter: 'grayscale(100%) brightness(0.5)', y: 24 }}
        animate={shown
          ? { scale: 1,    filter: 'grayscale(0%) brightness(1.05)',  y: 0  }
          : { scale: 0.92, filter: 'grayscale(100%) brightness(0.5)', y: 24 }
        }
        transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position:  'absolute', inset: 0,
          display:   'flex', justifyContent: 'center',
          alignItems:'flex-end', zIndex: 10,
        }}
      >
        <SuitImage
          suit={suit}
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
          padding:   '44px 18px 24px',
        }}
      >
        <h3 style={{
          fontFamily:   "'Oswald', sans-serif", fontWeight: 700,
          fontSize:     'clamp(28px, 8vw, 44px)', color: '#ffffff',
          textTransform:'uppercase', lineHeight: 1, marginBottom: 3,
        }}>
          {suit.name}
        </h3>
        <p style={{
          fontFamily:   "'Courier New', monospace",
          fontSize:      9, letterSpacing: '0.25em',
          textTransform:'uppercase', color: '#ef4444',
          fontWeight:    700, marginBottom: 14,
        }}>
          {suit.stat}
        </p>

        <div style={{
          display:        'flex', justifyContent: 'space-between',
          alignItems:     'center',
          background:     'rgba(0,0,0,0.65)', backdropFilter: 'blur(12px)',
          border:         '1px solid rgba(63,63,70,0.8)',
          padding:        '11px 14px',
        }}>
          <span style={{
            fontFamily: "'Courier New', monospace", fontSize: 12,
            color:      'rgba(212,212,216,1)',
          }}>{suit.price}</span>

          <button
            onClick={(e) => { e.stopPropagation(); addToCart?.(suit); }}
            style={{
              fontFamily:              "'Courier New', monospace",
              fontSize:                 9, letterSpacing: '0.18em',
              textTransform:           'uppercase', color: '#ef4444',
              background:              'none', border: 'none',
              cursor:                  'pointer',
              display:                 'flex', alignItems: 'center', gap: 7,
              padding:                 '10px 0', minHeight: 44,
              WebkitTapHighlightColor: 'transparent',
              transition:              'color 0.15s',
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

        {/* Scroll hint — not on last card */}
        {suit.id < SUITS.length && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={shown ? { opacity: 1 } : { opacity: 0 }}
            transition={{ delay: 0.9 }}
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

// ── DESKTOP CARD ──────────────────────────────────────────────────────────────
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
      {/* Watermark */}
      <motion.div
        variants={{
          rest:  { color: 'rgba(255,255,255,0.02)', scale: 1,    x: 0   },
          hover: { color: 'rgba(220,38,38,0.05)',   scale: 1.1,  x: -20,
                   transition: { duration: 0.7 } },
        }}
        className="absolute -right-6 top-16 font-black leading-none pointer-events-none z-0 font-oswald"
        style={{ fontSize: 'clamp(120px, 16vw, 220px)' }}
      >
        {String(suit.id).padStart(2, '0')}
      </motion.div>

      {/* Scanline */}
      <motion.div
        variants={{
          rest:  { y: '-100%', opacity: 0 },
          hover: { y: '700px', opacity: 0.6,
                   transition: { duration: 1.5, repeat: Infinity, ease: 'linear' } },
        }}
        className="absolute left-0 right-0 h-[2px] bg-red-500 shadow-[0_0_15px_rgba(220,38,38,1)] z-30 pointer-events-none"
      />

      {/* Image — url with asset fallback */}
      <motion.div
        variants={{
          rest:  { scale: 1,    filter: 'grayscale(100%) brightness(0.6)' },
          hover: { scale: 1.08, filter: 'grayscale(0%) brightness(1.1)',
                   transition: { duration: 0.7, ease: 'easeOut' } },
        }}
        className="absolute inset-0 flex justify-center items-end z-10"
      >
        <SuitImage
          suit={suit}
          className="h-[93%] object-contain drop-shadow-[0_0_30px_rgba(0,0,0,0.8)]"
        />
      </motion.div>

      {/* Top badge */}
      <motion.div
        variants={{
          rest:  { opacity: 1 },
          hover: { opacity: 0.2, transition: { duration: 0.3 } },
        }}
        className="absolute top-4 left-4 right-4 flex justify-between items-center z-20"
      >
        <span
          className="text-zinc-500 font-mono border border-zinc-800 px-2 py-1 bg-black/50 backdrop-blur-sm"
          style={{ fontSize: 'clamp(8px, 1.5vw, 11px)', letterSpacing: '0.2em' }}
        >
          SYS.ID: {suit.code}
        </span>
        <div className="w-3 h-3 border-t-2 border-r-2 border-zinc-600" />
      </motion.div>

      {/* Terminal panel */}
      <motion.div
        variants={{
          rest:  { y: 150, opacity: 0 },
          hover: { y: 0,   opacity: 1,
                   transition: { type: 'spring', stiffness: 250, damping: 25 } },
        }}
        style={{ padding: 'clamp(28px, 3vw, 40px) 24px 24px' }}
        className="absolute bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-black via-black/90 to-transparent"
      >
        <h3
          className="font-oswald text-white uppercase leading-none"
          style={{ fontSize: 'clamp(32px, 4vw, 52px)', marginBottom: 4 }}
        >
          {suit.name}
        </h3>
        <p
          className="text-red-500 uppercase font-bold"
          style={{
            fontFamily:   "'Courier New', monospace",
            fontSize:     'clamp(8px, 1.5vw, 11px)',
            letterSpacing:'0.25em', marginBottom: 18,
          }}
        >
          {suit.stat}
        </p>
        <div
          className="flex justify-between items-center bg-black/60 backdrop-blur-md border border-zinc-800 shadow-2xl"
          style={{ padding: '14px 16px' }}
        >
          <span
            className="text-zinc-300 font-mono"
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

      {/* Hover vignette */}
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

  useEffect(() => {
    const check = () => setIsMobile(
      window.matchMedia('(pointer: coarse), (max-width: 768px)').matches
    );
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // ── MOBILE ────────────────────────────────────────────────────────────────
  if (isMobile) {
    return (
      <>
        <style>{`
          @keyframes pulse-dot {
            0%,100% { box-shadow: 0 0 0 0 rgba(220,38,38,0.6); }
            50%      { box-shadow: 0 0 0 5px rgba(220,38,38,0); }
          }
          .suit-snap {
            scroll-snap-type: y mandatory;
            overflow-y: scroll;
            height: 82vh;
            -webkit-overflow-scrolling: touch;
            overscroll-behavior: contain;
          }
        `}</style>

        {/* Header */}
        <div style={{
          background:   '#09090b',
          padding:      'clamp(24px,5vw,48px) clamp(16px,5vw,32px) clamp(14px,3vw,28px)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}>
          <p style={{
            fontFamily:    "'Courier New', monospace",
            fontSize:       9, letterSpacing: '0.4em',
            color:         '#dc2626', fontWeight: 700,
            textTransform: 'uppercase', marginBottom: 8,
          }}>Asset Catalogue</p>
          <h2 style={{
            fontFamily:    "'Oswald', sans-serif", fontWeight: 700,
            fontSize:      'clamp(30px,9vw,52px)', color: '#ffffff',
            textTransform: 'uppercase', lineHeight: 0.92, marginBottom: 10,
          }}>
            The Seven<br/>
            <span style={{ color: 'rgba(82,82,91,1)' }}>Initiative.</span>
          </h2>
          <div style={{ borderLeft: '2px solid #dc2626', paddingLeft: 12 }}>
            <p style={{
              fontFamily: "'Courier New', monospace",
              fontSize: 11, color: 'rgba(161,161,170,1)', lineHeight: 1.7,
            }}>
              Scroll cards · Tap{' '}
              <strong style={{ color: '#dc2626' }}>Own The Suit</strong>{' '}
              to acquire
            </p>
          </div>
        </div>

        {/* Scroll-snap container — no gating, always active */}
        <div className="suit-snap">
          {SUITS.map(suit => (
            <MobileCard key={suit.id} suit={suit} addToCart={addToCart} />
          ))}
        </div>
      </>
    );
  }

  // ── DESKTOP ───────────────────────────────────────────────────────────────
  return (
    <div
      className="bg-zinc-950 relative overflow-hidden"
      style={{ padding: 'clamp(48px, 8vw, 128px) clamp(16px, 5vw, 48px)' }}
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-red-900/5 blur-[150px] pointer-events-none z-0" />

      <div className="max-w-[1400px] mx-auto relative z-10">
        {/* Header */}
        <div
          className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6"
          style={{ marginBottom: 'clamp(32px, 6vw, 80px)' }}
        >
          <div>
            <p className="text-red-600 font-bold tracking-[0.4em] text-xs mb-3 uppercase">
              Asset Catalogue
            </p>
            <h2
              className="font-oswald text-white uppercase leading-none"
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

        {/* Grid */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
          style={{ gap: 'clamp(12px, 2vw, 32px)' }}
        >
          {SUITS.map((suit, index) => (
            <DesktopCard
              key={suit.id}
              suit={suit}
              index={index}
              addToCart={addToCart}
            />
          ))}
        </div>
      </div>
    </div>
  );
}