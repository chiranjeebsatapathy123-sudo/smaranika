import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import confetti from 'canvas-confetti';
import { Sparkles, Star } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

function createNamePlaqueTexture(nameText) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const grad = ctx.createLinearGradient(0, 40, 0, 216);
  grad.addColorStop(0, '#fbf3e0');
  grad.addColorStop(0.5, '#e6c27a');
  grad.addColorStop(1, '#b8893a');

  ctx.fillStyle = 'rgba(22, 4, 11, 0.72)';
  ctx.strokeStyle = 'rgba(230, 194, 122, 0.85)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(24, 34, canvas.width - 48, canvas.height - 68, 36);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = grad;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(230, 194, 122, 0.75)';
  ctx.shadowBlur = 18;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(nameText, canvas.width / 2, canvas.height / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const UNIVERSE_MESSAGES = [
  'Golden Star Blessing: May bright opportunities greet every step of Subham Smaranika Angel’s year!',
  '3D Balloon Wish: Wishing Subham Smaranika Angel vibrant health, calm mornings, and joyful evenings!',
  'Island Sparkle: May every goal Subham Smaranika Angel pursues turn into a proud celebration!',
  'Butterfly Blessing: Keep soaring higher, shining brighter, and enjoying every wonderful adventure!',
];

export default function ThreeBirthdayUniverse({
  herName = 'Subham Smaranika Angel',
  wishes = [],
  reducedMotion = false,
  onDiscovery,
}) {
  const containerRef = useRef(null);
  const isVisibleRef = useRef(true);
  const [discoveredNote, setDiscoveredNote] = useState(null);
  const [interactionCount, setInteractionCount] = useState(0);

  const revealFromUniverse = (kind, customText) => {
    audioEngine.playSecretReveal();
    setInteractionCount((c) => c + 1);
    setDiscoveredNote({
      id: Date.now(),
      kind,
      text:
        customText ||
        UNIVERSE_MESSAGES[Math.floor(Math.random() * UNIVERSE_MESSAGES.length)],
    });
    confetti({
      particleCount: 45,
      spread: 65,
      origin: { y: 0.65 },
      colors: ['#e6c27a', '#fbf3e0', '#d95384'],
    });
    onDiscovery?.(kind);
  };

  useEffect(() => {
    if (reducedMotion) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = Boolean(entry?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      observer.disconnect();
      return undefined;
    }

    const isMobile = window.innerWidth < 768;
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 440;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 2.9, isMobile ? 11.4 : 9.4);
    camera.lookAt(0, 0.45, 0);

    // Magical Sky Lighting
    scene.add(new THREE.AmbientLight(0xffebd4, 0.88));
    const keyLight = new THREE.DirectionalLight(0xffe7b8, 1.5);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const skyGlow = new THREE.PointLight(0xd95384, 1.8, 18);
    skyGlow.position.set(-4, 3.5, 2);
    scene.add(skyGlow);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c27a,
      metalness: 0.78,
      roughness: 0.22,
    });
    const islandTopMat = new THREE.MeshStandardMaterial({
      color: 0x2d103c,
      roughness: 0.55,
      metalness: 0.15,
    });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x4a0e24,
      roughness: 0.35,
      metalness: 0.35,
    });
    const pearlMat = new THREE.MeshStandardMaterial({
      color: 0xfbf3e0,
      roughness: 0.35,
    });

    // Floating 3D Island (top stage disc + faceted floating rock underside)
    const islandTop = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.3, 0.35, 48), islandTopMat);
    islandTop.position.y = -1.25;
    stageGroup.add(islandTop);

    const islandUnder = new THREE.Mesh(new THREE.ConeGeometry(3.25, 2.2, 12), crystalMat);
    islandUnder.rotation.x = Math.PI;
    islandUnder.position.y = -2.5;
    stageGroup.add(islandUnder);

    const stageRing = new THREE.Mesh(new THREE.TorusGeometry(3.48, 0.06, 16, 64), goldMat);
    stageRing.rotation.x = Math.PI / 2;
    stageRing.position.y = -1.07;
    stageGroup.add(stageRing);

    // Central 3D Birthday Stage Pedestal + Glowing Name Monument
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.75, 0.45, 36), crystalMat);
    pedestal.position.y = -0.85;
    stageGroup.add(pedestal);

    const nameTexture = createNamePlaqueTexture(herName);
    const namePlaqueGeo = new THREE.PlaneGeometry(3.5, 0.88);
    const namePlaqueMat = new THREE.MeshBasicMaterial({
      map: nameTexture,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const namePlaque = new THREE.Mesh(namePlaqueGeo, namePlaqueMat);
    namePlaque.position.set(0, 0.35, 0);
    stageGroup.add(namePlaque);

    const interactiveObjects = [];

    // Golden Glowing 3D Stars
    const starGeo = new THREE.OctahedronGeometry(0.28, 0);
    const starPositions = [
      [-2.9, 1.5, -0.6],
      [2.9, 1.55, -0.4],
      [-1.8, 2.35, 1.1],
      [1.9, 2.25, 1.0],
    ];
    const stars = starPositions.map((pos, idx) => {
      const m = new THREE.Mesh(starGeo, goldMat.clone());
      m.position.set(...pos);
      m.userData = {
        kind: 'Glowing Star',
        baseY: pos[1],
        phase: idx * 1.4,
        text: UNIVERSE_MESSAGES[idx % UNIVERSE_MESSAGES.length],
      };
      stageGroup.add(m);
      interactiveObjects.push(m);
      return m;
    });

    // Interactive 3D Floating Balloons
    const balloonColors = [0xd95384, 0xe6c27a, 0x7a2fa0, 0xf08db0];
    const balloonGeo = new THREE.SphereGeometry(0.4, 24, 24);
    const balloonPositions = [
      [-3.3, 0.55, 0.9],
      [3.3, 0.65, 0.8],
      [-2.3, 1.9, -1.6],
      [2.4, 1.85, -1.5],
    ];
    const balloons = balloonPositions.map((pos, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: balloonColors[idx],
        roughness: 0.25,
        metalness: 0.15,
      });
      const b = new THREE.Mesh(balloonGeo, mat);
      b.scale.set(0.95, 1.18, 0.95);
      b.position.set(...pos);
      b.userData = {
        kind: 'Floating 3D Balloon',
        baseY: pos[1],
        phase: idx * 1.7 + 0.5,
        text: wishes.length > 0 ? wishes[(idx * 7) % wishes.length] : UNIVERSE_MESSAGES[1],
      };
      stageGroup.add(b);
      interactiveObjects.push(b);
      return b;
    });

    // Animated 3D Butterflies orbiting the floating island
    const wingGeo = new THREE.PlaneGeometry(0.28, 0.2);
    const butterflyMatA = new THREE.MeshBasicMaterial({ color: 0xf8c3d4, side: THREE.DoubleSide });
    const butterflyMatB = new THREE.MeshBasicMaterial({ color: 0xe6c27a, side: THREE.DoubleSide });
    const butterflies = [];
    for (let i = 0; i < 5; i += 1) {
      const bf = new THREE.Group();
      const leftWing = new THREE.Mesh(wingGeo, i % 2 === 0 ? butterflyMatA : butterflyMatB);
      leftWing.position.x = -0.14;
      const rightWing = new THREE.Mesh(wingGeo, i % 2 === 0 ? butterflyMatA : butterflyMatB);
      rightWing.position.x = 0.14;
      bf.add(leftWing, rightWing);
      bf.userData = {
        radius: 2.2 + (i % 3) * 0.65,
        speed: 0.55 + i * 0.12,
        phase: (i / 5) * Math.PI * 2,
        baseY: 0.4 + (i % 3) * 0.7,
        leftWing,
        rightWing,
      };
      stageGroup.add(bf);
      butterflies.push(bf);
    }

    // Magical Sky Golden Particles
    const confCount = isMobile ? 140 : 280;
    const confGeo = new THREE.BufferGeometry();
    const confPos = new Float32Array(confCount * 3);
    for (let i = 0; i < confCount; i += 1) {
      confPos[i * 3] = (Math.random() - 0.5) * 12;
      confPos[i * 3 + 1] = Math.random() * 7 - 2;
      confPos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    confGeo.setAttribute('position', new THREE.BufferAttribute(confPos, 3));
    const confMat = new THREE.PointsMaterial({
      size: 0.09,
      color: 0xe6c27a,
      transparent: true,
      opacity: 0.85,
    });
    const confPoints = new THREE.Points(confGeo, confMat);
    scene.add(confPoints);

    // Drag orbit & Raycast clicks
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let prevX = 0;
    let dragDist = 0;
    let rotY = 0;

    const dom = renderer.domElement;
    const onDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      dragDist = 0;
    };
    const onMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      dragDist += Math.abs(dx);
      rotY += dx * 0.008;
    };
    const onUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragDist < 6) {
        const rect = dom.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactiveObjects, false);
        if (hits.length > 0) {
          const obj = hits[0].object;
          revealFromUniverse(obj.userData.kind, obj.userData.text);
        }
      }
    };

    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisibleRef.current) return;

      const t = clock.getElapsedTime();
      if (!isDragging) rotY += 0.0028;
      stageGroup.rotation.y = rotY;
      stageGroup.position.y = Math.sin(t * 0.7) * 0.14;

      stars.forEach((s) => {
        s.rotation.y = t * 1.1 + s.userData.phase;
        s.position.y = s.userData.baseY + Math.sin(t * 1.4 + s.userData.phase) * 0.22;
      });

      balloons.forEach((b) => {
        b.position.y = b.userData.baseY + Math.sin(t * 1.1 + b.userData.phase) * 0.25;
      });

      butterflies.forEach((bf) => {
        const ang = t * bf.userData.speed + bf.userData.phase;
        bf.position.x = Math.cos(ang) * bf.userData.radius;
        bf.position.z = Math.sin(ang) * bf.userData.radius;
        bf.position.y = bf.userData.baseY + Math.sin(t * 2.3 + bf.userData.phase) * 0.3;
        bf.rotation.y = -ang;
        const flap = Math.sin(t * 14 + bf.userData.phase) * 0.75;
        bf.userData.leftWing.rotation.y = flap;
        bf.userData.rightWing.rotation.y = -flap;
      });

      const arr = confGeo.attributes.position.array;
      for (let i = 0; i < confCount; i += 1) {
        arr[i * 3 + 1] -= 0.01;
        if (arr[i * 3 + 1] < -2.2) arr[i * 3 + 1] = 4.8;
      }
      confGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      if (nameTexture) nameTexture.dispose();
      namePlaqueGeo.dispose();
      namePlaqueMat.dispose();
      pearlMat.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [herName, reducedMotion, wishes]);

  return (
    <section
      id="universe"
      className="relative mx-auto max-w-5xl px-5 py-20 sm:py-28"
    >
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/30 bg-royal-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Star className="h-3.5 w-3.5" />
          <span>Angel&apos;s Birthday Universe</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          The Floating 3D Birthday Island
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-champagne-100/75 sm:text-base">
          Explore {herName}&apos;s 3D floating island with glowing stars, animated butterflies, floating balloons, and interactive stage surprises.
        </p>
      </div>

      <div className="luxury-glass-gold relative mt-10 overflow-hidden rounded-[2rem] p-4 sm:p-6">
        {reducedMotion ? (
          <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <Sparkles className="h-10 w-10 text-champagne-300" />
            <p className="font-display text-2xl text-champagne-100">
              {herName}&apos;s Celebration Stage
            </p>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="h-[360px] w-full cursor-grab active:cursor-grabbing sm:h-[440px]"
          />
        )}

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() =>
              revealFromUniverse(
                'Glowing Star',
                UNIVERSE_MESSAGES[interactionCount % UNIVERSE_MESSAGES.length]
              )
            }
            className="rounded-full border border-champagne-300/35 bg-obsidian/65 px-4 py-1.5 text-xs font-semibold text-champagne-200 transition hover:border-champagne-300"
          >
            ✨ Tap a Glowing Star
          </button>
          <button
            type="button"
            onClick={() =>
              revealFromUniverse(
                'Floating Balloon',
                wishes.length > 0 ? wishes[interactionCount % wishes.length] : UNIVERSE_MESSAGES[1]
              )
            }
            className="rounded-full border border-rosepetal-400/35 bg-obsidian/65 px-4 py-1.5 text-xs font-semibold text-rosepetal-200 transition hover:border-rosepetal-300"
          >
            🎈 Pop a 3D Balloon
          </button>
        </div>

        <AnimatePresence mode="wait">
          {discoveredNote && (
            <motion.div
              key={discoveredNote.id}
              initial={{ opacity: 0, y: 14, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto mt-5 max-w-2xl rounded-2xl border border-champagne-300/40 bg-obsidian/70 px-6 py-4 text-center"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-300">
                {discoveredNote.kind}
              </p>
              <p className="mt-1.5 font-display text-xl italic text-champagne-100">
                &ldquo;{discoveredNote.text}&rdquo;
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
