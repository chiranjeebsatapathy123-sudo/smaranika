import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Sparkles, Star, X } from 'lucide-react';
import * as THREE from 'three';
import { audioEngine } from '../utils/audioEngine';

function ThreeChallengeScene() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    let frameId;
    try {
      const width = container.clientWidth || 280;
      const height = container.clientHeight || 150;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0.4, 5.2);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      container.appendChild(renderer.domElement);

      const ambient = new THREE.AmbientLight(0xffffff, 0.7);
      const key = new THREE.PointLight(0xf7e6b7, 2.5, 20);
      key.position.set(3, 3, 4);
      scene.add(ambient, key);

      const group = new THREE.Group();
      scene.add(group);

      const starGeo = new THREE.OctahedronGeometry(0.95, 0);
      const starMat = new THREE.MeshStandardMaterial({
        color: 0xe6c27a,
        metalness: 0.85,
        roughness: 0.18,
        emissive: 0xb8893a,
        emissiveIntensity: 0.4,
      });
      const starMesh = new THREE.Mesh(starGeo, starMat);
      group.add(starMesh);

      const ringGeo = new THREE.TorusGeometry(1.55, 0.045, 16, 64);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xf7e6b7,
        metalness: 0.9,
        roughness: 0.15,
      });
      const ring1 = new THREE.Mesh(ringGeo, ringMat);
      ring1.rotation.x = Math.PI / 3;
      const ring2 = new THREE.Mesh(ringGeo, ringMat);
      ring2.rotation.y = Math.PI / 3;
      group.add(ring1, ring2);

      const pCount = 80;
      const pos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i += 1) {
        pos[i * 3] = (Math.random() - 0.5) * 6.5;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 3.6;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pMat = new THREE.PointsMaterial({ color: 0xf7e6b7, size: 0.08, transparent: true, opacity: 0.85 });
      const points = new THREE.Points(pGeo, pMat);
      scene.add(points);

      const clock = new THREE.Clock();
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        starMesh.rotation.y = t * 1.1;
        starMesh.rotation.x = Math.sin(t * 0.8) * 0.25;
        ring1.rotation.z = t * 0.65;
        ring2.rotation.z = -t * 0.55;
        points.rotation.y = t * 0.15;
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        if (frameId) cancelAnimationFrame(frameId);
        starGeo.dispose();
        starMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        pGeo.dispose();
        pMat.dispose();
        renderer?.dispose();
        if (renderer?.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      return undefined;
    }
  }, []);

  return <div ref={mountRef} className="mx-auto h-40 w-full max-w-xs" />;
}

export function HiddenSecretTrigger({ secret, isFound, onDiscover, className = '' }) {
  const handleClick = (e) => {
    audioEngine.playSecretReveal();
    onDiscover(secret, e);
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      aria-label={isFound ? `Reopen ${secret.badge}` : 'Tap glowing star to reveal a birthday wish'}
      className={`group relative inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold tracking-wider transition ${
        isFound
          ? 'border-champagne-300/45 bg-burgundy-900/65 text-champagne-200'
          : 'border-champagne-300/50 bg-obsidian/75 text-champagne-200 shadow-[0_0_24px_rgba(230,194,122,0.38)] hover:border-champagne-200 hover:shadow-gold'
      } ${className}`}
    >
      {!isFound && (
        <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-champagne-300 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-champagne-300" />
        </span>
      )}
      {isFound ? (
        <Check className="h-3.5 w-3.5 text-emerald-300" />
      ) : (
        <Star className="h-3.5 w-3.5 fill-champagne-300 text-champagne-300 transition-transform group-hover:rotate-45" />
      )}
      <span>{isFound ? 'Star Discovered' : 'Hidden Star'}</span>
    </motion.button>
  );
}

export function SecretRevealModal({ secret, foundCount, totalCount, onClose }) {
  return (
    <AnimatePresence>
      {secret && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-lg"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.86, rotateY: 18 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{ perspective: '1000px' }}
            className="luxury-glass-gold relative w-full max-w-lg overflow-hidden rounded-[2rem] p-7 text-center sm:p-10"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close star wish"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-champagne-300/30 bg-obsidian/60 text-champagne-200 hover:border-champagne-300"
            >
              <X className="h-4 w-4" />
            </button>

            <motion.div
              animate={{ rotateY: [0, 360] }}
              transition={{ duration: 2.8, ease: 'easeInOut' }}
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-champagne-300/50 bg-burgundy-900/75 text-champagne-300 shadow-gold"
            >
              <Star className="h-6 w-6 fill-champagne-300" />
            </motion.div>

            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-rosepetal-300">
              {secret.badge}
            </p>
            <h3 className="gold-gradient-text mt-2 font-display text-2xl font-bold sm:text-3xl">
              {secret.title}
            </h3>

            {secret.photoUrl && (
              <div className="mx-auto mt-4 w-44 overflow-hidden rounded-2xl border border-champagne-300/45 bg-obsidian/70 shadow-gold sm:w-52">
                <img
                  src={secret.photoUrl}
                  alt={secret.title}
                  className="photo-crisp aspect-[4/5] w-full object-cover object-top"
                />
              </div>
            )}

            <p className="mt-5 font-display text-xl italic leading-relaxed text-champagne-100 sm:text-2xl">
              &ldquo;{secret.content}&rdquo;
            </p>

            <div className="mt-7 flex flex-col items-center gap-3 border-t border-champagne-300/20 pt-5">
              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalCount }, (_, i) => (
                  <Star
                    key={`prog-star-${i}`}
                    className={`h-4 w-4 ${
                      i < foundCount
                        ? 'fill-champagne-300 text-champagne-300'
                        : 'text-champagne-300/30'
                    }`}
                  />
                ))}
                <span className="ml-2 text-xs text-champagne-200/80">
                  {foundCount} / {totalCount} Stars Found
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="gold-shimmer-btn rounded-full px-7 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian"
              >
                {foundCount >= totalCount ? 'Reveal Challenge Surprise ✨' : 'Keep Exploring'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ChallengeCompletionModal({ isOpen, herName, totalCount = 5, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/88 p-4 backdrop-blur-xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.72, rotateX: 25, rotateY: -20 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, rotateY: 0 }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
            className="luxury-glass-gold relative w-full max-w-lg rounded-[2.2rem] p-8 text-center sm:p-11"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close challenge reward"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-champagne-300/30 bg-obsidian/60 text-champagne-200"
            >
              <X className="h-4 w-4" />
            </button>

            {/* 3D Starlight Celebration Scene */}
            <ThreeChallengeScene />

            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-champagne-300/40 bg-obsidian/60 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Birthday Challenge Complete · {totalCount} / {totalCount} Stars</span>
            </div>

            <h3 className="gold-gradient-text mt-3 font-display text-3xl font-bold sm:text-4xl">
              Special 3D Starlight Reward!
            </h3>

            <p className="mt-4 font-display text-xl italic leading-relaxed text-champagne-100">
              &ldquo;All {totalCount} hidden stars unlocked for {herName}! May your year shine with remarkable achievements, cheerful mornings, and endless reasons to celebrate.&rdquo;
            </p>

            <button
              type="button"
              onClick={onClose}
              className="gold-shimmer-btn mt-7 rounded-full px-8 py-3 text-xs font-extrabold uppercase tracking-wider text-obsidian shadow-gold"
            >
              Continue Celebration ✨
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
