import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import SuitGrid from './components/SuitGrid';
import Loader from './components/Loader';
import CustomCursor from './components/CustomCursor';
import ParallaxDivider from './components/ParallaxDivider';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';

import homelander from './assets/homelander.png';
import starlight  from './assets/starlight.png';
import noir       from './assets/noir.png';
import atrain     from './assets/atrain.png';
import deep       from './assets/deep.png';
import butcher    from './assets/butcher.png';
import queenmaeve from './assets/queenmaeve.png';
import firecracker from './assets/firecracker.png';
import bluehawk from './assets/bluehawk.png';
import supersonic from './assets/supersonic.png';
import stormfront from './assets/stormfront.png';
import soldierboy from './assets/soldierboy.png';
import transluscent from './assets/transluscent.png';

const suits = [
    { id: 1,  name: "Homelander",  code: "V-001", price: "₹85,000,000",  image: homelander,  stat: "Strength: Unmeasurable"    },
    { id: 2,  name: "Queen Maeve", code: "V-002", price: "₹34,000,000",  image: queenmaeve,  stat: "Combat Mastery: Absolute"  },
    { id: 3,  name: "A-Train",     code: "V-003", price: "₹22,500,000",  image: atrain,      stat: "Top Speed: Mach 3"         },
    { id: 4,  name: "Black Noir",  code: "V-004", price: "Classified",    image: noir,        stat: "Stealth: Absolute"         },
    { id: 5,  name: "The Deep",    code: "V-005", price: "₹8,000,000",   image: deep,        stat: "Aquatic Dominance"         },
    { id: 6,  name: "Starlight",   code: "V-006", price: "₹12,000,000",  image: starlight,   stat: "Luminescence: Max"         },
    { id: 7,  name: "Soldier Boy", code: "V-007", price: "₹55,000,000",  image: soldierboy,  stat: "Combat Exp: 80+ Years"     },
    { id: 8,  name: "Stormfront",  code: "V-008", price: "₹48,000,000",  image: stormfront,  stat: "Voltage: 10 Million V"     },
    { id: 9,  name: "Firecracker", code: "V-009", price: "₹9,500,000",   image: firecracker, stat: "Explosive Yield: Critical" },
    { id: 10, name: "Supersonic",  code: "V-010", price: "₹14,000,000",  image: supersonic,  stat: "Sonic Output: 200dB"       },
    { id: 11, name: "Blue Hawk",   code: "V-011", price: "₹11,000,000",  image: bluehawk,    stat: "Aerial Speed: Mach 1.4"    },
    { id: 12, name: "Translucent", code: "V-012", price: "Classified",    image: transluscent,stat: "Visibility: Zero"          },
    { id: 13, name: "Butcher",     code: "ROGUE", price: "₹4,500",       image: butcher,     stat: "Threat Level: Extreme"     },
  ];

export default function App() {
  const [cartItems,    setCartItems]    = useState([]);
  const [cartOpen,     setCartOpen]     = useState(false);
  const [appLoaded,    setAppLoaded]    = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice(
      window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window
    );
  }, []);

  useEffect(() => {
    document.body.style.overflow = appLoaded ? '' : 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [appLoaded]);

  // ── THE ONE handleAddToCart — inside the component, uses state ──
  const handleAddToCart = (suit) => {
    setCartItems(prev => [...prev, { ...suit}]);
    setCartOpen(true);
  };

  // ── Remove by index so duplicates work correctly ──
  const handleRemove = (id) => {
    setCartItems(prev => {
      const idx = prev.findIndex(i => i.id === id);
      if (idx === -1) return prev;
      return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
    });
  };

  return (
    <div className="min-h-screen bg-black font-sans"
      style={{ cursor: isTouchDevice ? 'auto' : 'none' }}
    >
      <AnimatePresence>
        {!appLoaded && <Loader setAppLoaded={setAppLoaded} />}
      </AnimatePresence>

      <Navbar cartCount={cartItems.length} openCart={() => setCartOpen(true)} />

      <section id="home">
        <Hero appLoaded={appLoaded} />
      </section>

      <ParallaxDivider />

      <section id="roster">
        <SuitGrid addToCart={handleAddToCart} />
      </section>

      {!isTouchDevice && <CustomCursor />}

      <section id="compound">
        <Footer />
      </section>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        onRemove={handleRemove}
      />
    </div>
  );
}