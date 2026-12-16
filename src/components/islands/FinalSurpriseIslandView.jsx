import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import * as THREE from 'three';
import { Flame, Home, RotateCcw, Sparkles } from 'lucide-react';
import ThreeOpeningScene from '../ThreeOpeningScene';
import ThreeCakeCanvas from '../ThreeCakeCanvas';
import { audioEngine } from '../../utils/audioEngine';

function ThreeGalaxyWarp({ reducedMotion }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || reducedMotion) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return undefined;
    }
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 360;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x04020a, 0.025);
    const camera = new THREE.PerspectiveCamera(65, width / height, 0.1, 120);
    camera.position.z = 5;

    const count = 900;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0xfde68a),
      new THREE.Color(0xe6c27a),
      new THREE.Color(0xf472b6),
      new THREE.Color(0xffffff),
    ];

    for (let i = 0; i < count; i += 1) {
      const r = 1.4 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = Math.sin(theta) * r;
      positions[i * 3 + 2] = -Math.random() * 85;
      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.24,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const posArr = geo.attributes.position.array;
      for (let i = 0; i < count; i += 1) {
        posArr[i * 3 + 2] += 0.52;
        if (posArr[i * 3 + 2] > 6) {
          posArr[i * 3 + 2] = -80;
        }
      }
      geo.attributes.position.needsUpdate = true;
      points.rotation.z += 0.004;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return <div ref={mountRef} className="h-64 w-full sm:h-80" />;
}

const ALL_LIT = [true, true, true, true, true];

export default function FinalSurpriseIslandView({
  herName = 'Subham Smaranika Angel',
  finaleMessage = 'MAY YOUR LIFE ALWAYS BE FILLED WITH HAPPINESS, SUCCESS, ADVENTURE AND BEAUTIFUL MEMORIES.',
  enableConfetti = true,
  reducedMotion = false,
  onReplayAdventure,
  onReturnMap,
}) {
  const [stage, setStage] = useState(reducedMotion ? 'finale' : 'galaxy');
  const [candles, setCandles] = useState(ALL_LIT);
  const [fireworksRunning, setFireworksRunning] = useState(false);

  const candlesOut = candles.every((c) => !c);

  useEffect(() => {
    if (stage !== 'galaxy') return undefined;
    audioEngine.playAmbientShimmer();
    const t = window.setTimeout(() => {
      setStage('finale');
      setFireworksRunning(true);
      audioEngine.playCelebrationFanfare();
    }, 3000);
    return () => clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    if (stage !== 'finale' || !fireworksRunning || !enableConfetti || reducedMotion) return undefined;

    const shoot = () => {
      confetti({
        particleCount: 75,
        spread: 360,
        startVelocity: 28,
        gravity: 0.7,
        origin: { x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 0.38 },
        colors: ['#e6c27a', '#fbf3e0', '#f472b6', '#a855f7', '#ffffff'],
      });
    };
    shoot();
    const interval = window.setInterval(shoot, 1750);
    return () => clearInterval(interval);
  }, [stage, fireworksRunning, enableConfetti, reducedMotion]);

  const handleBlowAll = () => {
    audioEngine.playCandleBlow();
    setCandles([false, false, false, false, false]);
    setFireworksRunning(true);
    if (enableConfetti && !reducedMotion) {
      confetti({
        particleCount: 140,
        spread: 110,
        origin: { y: 0.55 },
        colors: ['#e6c27a', '#fbf3e0', '#f472b6'],
      });
    }
  };

  if (stage === 'galaxy') {
    return (
      <div className="luxury-glass-gold relative overflow-hidden rounded-[2.2rem] bg-[#04020a] p-8 text-center shadow-gold-lg sm:p-14">
        <ThreeGalaxyWarp reducedMotion={reducedMotion} />
        <p className="gold-gradient-text mt-4 font-display text-2xl font-bold sm:text-4xl">
          Traveling Through the Golden Galaxy...
        </p>
        <p className="mt-2 text-xs uppercase tracking-[0.26em] text-champagne-200/75">
          Preparing the Grand Finale for {herName}
        </p>
        <button
          type="button"
          onClick={() => {
            setStage('finale');
            setFireworksRunning(true);
          }}
          className="mt-5 rounded-full border border-champagne-300/40 px-5 py-2 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
        >
          Skip Warp →
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8 }}
      className="luxury-glass-gold relative overflow-hidden rounded-[2.4rem] border border-champagne-300/60 bg-gradient-to-b from-[#070312]/95 via-[#18071f]/95 to-[#06020b]/95 px-5 py-10 text-center shadow-gold-lg sm:px-12 sm:py-14"
    >
      {/* 3D Particle Formation of "Subham Smaranika Angel" */}
      <div className="relative h-56 w-full overflow-hidden rounded-3xl border border-champagne-300/35 bg-[#04020a] shadow-[0_0_55px_rgba(230,194,122,0.3)] sm:h-72">
        <ThreeOpeningScene
          enabled={!reducedMotion}
          formNameText={herName}
          showNameFormation
          embedded
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-3 text-center">
          <span className="rounded-full border border-champagne-300/40 bg-obsidian/75 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.25em] text-champagne-200">
            {herName}
          </span>
        </div>
      </div>

      {/* Main 3D Greeting */}
      <h2
        className="gold-gradient-text mt-8 font-display text-4xl font-bold uppercase leading-tight sm:text-6xl"
        style={{
          textShadow: '0 4px 0 rgba(184,137,58,0.45), 0 12px 35px rgba(230,194,122,0.45)',
        }}
      >
        HAPPY BIRTHDAY, {herName.toUpperCase()}!
      </h2>

      {/* Configurable Final Message */}
      <div className="mx-auto mt-6 max-w-2xl rounded-3xl border border-champagne-300/35 bg-obsidian/65 px-6 py-6">
        <p className="font-display text-xl italic leading-relaxed text-champagne-100 sm:text-2xl">
          &ldquo;{finaleMessage}&rdquo;
        </p>
      </div>

      {/* Giant 3D Cake in Grand Finale */}
      <div className="mt-8 flex flex-col items-center">
        <ThreeCakeCanvas
          cameraZoom={!candlesOut}
          reducedMotion={reducedMotion}
          litCandles={candles}
          onToggleCandle={(idx) =>
            setCandles((prev) => prev.map((v, i) => (i === idx ? false : v)))
          }
        />

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {!candlesOut ? (
            <button
              type="button"
              onClick={handleBlowAll}
              className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
            >
              <Flame className="h-4 w-4" />
              <span>Blow Out Finale Candles ✨</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCandles(ALL_LIT)}
              className="rounded-full border border-champagne-300/40 bg-obsidian/70 px-6 py-3 text-xs font-bold uppercase tracking-wider text-champagne-200 hover:border-champagne-300"
            >
              Relight Candles
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              audioEngine.playCelebrationFanfare();
              setFireworksRunning((v) => !v);
            }}
            className="inline-flex items-center gap-2 rounded-full border border-rosepetal-300/45 bg-burgundy-900/70 px-6 py-3 text-xs font-bold uppercase tracking-wider text-champagne-100"
          >
            <Sparkles className="h-4 w-4 text-champagne-300" />
            <span>{fireworksRunning ? 'Pause Fireworks' : 'Launch Fireworks'}</span>
          </button>
        </div>
      </div>

      {/* Replay & Return Home */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4 border-t border-champagne-300/20 pt-7">
        <button
          type="button"
          onClick={() => {
            setCandles(ALL_LIT);
            setStage(reducedMotion ? 'finale' : 'galaxy');
            onReplayAdventure?.();
          }}
          className="gold-shimmer-btn inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Replay Adventure</span>
        </button>

        <button
          type="button"
          onClick={onReturnMap}
          className="inline-flex items-center gap-2 rounded-full border border-champagne-300/40 bg-obsidian/70 px-7 py-3 text-xs font-bold uppercase tracking-wider text-champagne-100 hover:border-champagne-300"
        >
          <Home className="h-4 w-4" />
          <span>Return to 3D World Map</span>
        </button>
      </div>
    </motion.div>
  );
}
