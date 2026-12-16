import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { ChevronLeft, ChevronRight, Expand, Globe, Sparkles, X } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

export default function WorldOfMoments3D({ photos = [], reducedMotion = false }) {
  const containerRef = useRef(null);
  const visibleRef = useRef(true);
  const activeIdxRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const safeIndex = photos.length > 0 ? activeIndex % photos.length : 0;
  const activePhoto = photos[safeIndex] || null;

  useEffect(() => {
    activeIdxRef.current = safeIndex;
  }, [safeIndex]);

  useEffect(() => {
    if (reducedMotion || photos.length === 0) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = Boolean(entry?.isIntersecting);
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
    scene.fog = new THREE.FogExp2(0x07040b, 0.032);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    const radius = Math.max(4.6, photos.length * 0.72);
    camera.position.set(0, 1.3, radius + (isMobile ? 5.6 : 4.5));

    scene.add(new THREE.AmbientLight(0xfff0dc, 0.95));
    const keyLight = new THREE.DirectionalLight(0xffdfb0, 1.4);
    keyLight.position.set(5, 9, 7);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xd95384, 1.4, 24);
    rimLight.position.set(0, 4, 0);
    scene.add(rimLight);

    // Floating golden particles
    const partCount = isMobile ? 160 : 340;
    const partGeo = new THREE.BufferGeometry();
    const partPos = new Float32Array(partCount * 3);
    for (let i = 0; i < partCount; i += 1) {
      partPos[i * 3] = (Math.random() - 0.5) * 22;
      partPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      partPos[i * 3 + 2] = (Math.random() - 0.5) * 22;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
    const partMat = new THREE.PointsMaterial({
      size: 0.1,
      color: 0xe6c27a,
      transparent: true,
      opacity: 0.8,
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    // Exhibition circular floor ring
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c27a,
      metalness: 0.75,
      roughness: 0.25,
    });
    const floorRing = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.035, 12, 80), goldMat);
    floorRing.rotation.x = Math.PI / 2;
    floorRing.position.y = -1.65;
    scene.add(floorRing);

    // Circular gallery of 3D floating photo frames
    const loader = new THREE.TextureLoader();
    const frameMeshes = [];
    const hitMeshes = [];
    const loadedTextures = [];

    const frameBorderGeo = new THREE.BoxGeometry(1.78, 2.28, 0.08);
    const photoPlaneGeo = new THREE.PlaneGeometry(1.62, 2.12);

    photos.forEach((photo, idx) => {
      const angle = (idx / photos.length) * Math.PI * 2;
      const frameGroup = new THREE.Group();
      frameGroup.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
      frameGroup.lookAt(0, 0, 0);
      frameGroup.rotateY(Math.PI);

      const borderMat = new THREE.MeshStandardMaterial({
        color: 0x2c0a18,
        metalness: 0.55,
        roughness: 0.32,
        emissive: new THREE.Color(0x3a1020),
        emissiveIntensity: 0.35,
      });
      const borderMesh = new THREE.Mesh(frameBorderGeo, borderMat);
      frameGroup.add(borderMesh);

      const trimMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.84, 2.34, 0.04),
        goldMat
      );
      trimMesh.position.z = -0.03;
      frameGroup.add(trimMesh);

      const photoMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      loader.load(photo.url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        photoMat.map = tex;
        photoMat.needsUpdate = true;
        loadedTextures.push(tex);
      });

      const photoPlane = new THREE.Mesh(photoPlaneGeo, photoMat);
      photoPlane.position.z = 0.048;
      photoPlane.userData = { photoIndex: idx };
      borderMesh.userData = { photoIndex: idx };
      frameGroup.add(photoPlane);

      frameGroup.userData = {
        photoIndex: idx,
        baseAngle: angle,
        phase: idx * 0.9,
      };
      scene.add(frameGroup);
      frameMeshes.push(frameGroup);
      hitMeshes.push(photoPlane, borderMesh);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const dom = renderer.domElement;

    const onClick = (e) => {
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.photoIndex;
        if (typeof idx === 'number') {
          audioEngine.playSoftClick();
          setActiveIndex(idx);
        }
      }
    };
    dom.addEventListener('click', onClick);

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
    let currentCamAngle = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!visibleRef.current) return;

      const t = clock.getElapsedTime();
      const targetAngle = (activeIdxRef.current / photos.length) * Math.PI * 2;
      // Shortest angular interpolation
      let delta = targetAngle - currentCamAngle;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      currentCamAngle += delta * 0.06;

      const camDist = radius + (isMobile ? 4.8 : 3.9);
      camera.position.x = Math.sin(currentCamAngle) * camDist;
      camera.position.z = Math.cos(currentCamAngle) * camDist;
      camera.position.y = 0.75 + Math.sin(t * 0.5) * 0.16;

      const focusX = Math.sin(currentCamAngle) * (radius * 0.55);
      const focusZ = Math.cos(currentCamAngle) * (radius * 0.55);
      camera.lookAt(focusX, 0.05, focusZ);

      frameMeshes.forEach((fg, idx) => {
        const isSelected = idx === activeIdxRef.current;
        const targetScale = isSelected ? 1.18 : 0.94;
        fg.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.08);
        fg.position.y = Math.sin(t * 1.1 + fg.userData.phase) * 0.12 + (isSelected ? 0.18 : 0);
      });

      particles.rotation.y = t * 0.04;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      dom.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      loadedTextures.forEach((tx) => tx.dispose());
      frameBorderGeo.dispose();
      photoPlaneGeo.dispose();
      partGeo.dispose();
      partMat.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [photos, reducedMotion]);

  const handlePrev = () => {
    if (photos.length === 0) return;
    audioEngine.playSoftClick();
    setActiveIndex((p) => (p - 1 + photos.length) % photos.length);
  };

  const handleNext = () => {
    if (photos.length === 0) return;
    audioEngine.playSoftClick();
    setActiveIndex((p) => (p + 1) % photos.length);
  };

  return (
    <section
      id="world-moments"
      className="relative mx-auto max-w-6xl px-5 py-20 sm:py-28"
    >
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-champagne-300/35 bg-royal-900/60 px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-champagne-300">
          <Globe className="h-3.5 w-3.5" />
          <span>3D Digital Photography Exhibition</span>
        </span>
        <h2 className="gold-gradient-text mt-4 font-display text-3xl font-bold sm:text-5xl">
          A World of Wonderful Moments
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-champagne-100/75 sm:text-base">
          Explore all {photos.length} floating 3D frames arranged in an orbital exhibition—click any frame or use the arrows to glide smoothly around the gallery.
        </p>
      </div>

      <div className="luxury-glass-gold relative mt-10 overflow-hidden rounded-[2.2rem] p-4 sm:p-7">
        {/* 3D Exhibition Canvas */}
        {!reducedMotion && photos.length > 0 && (
          <div
            ref={containerRef}
            className="h-[330px] w-full cursor-pointer sm:h-[440px]"
          />
        )}

        {/* Active Selected 3D Spotlight Card */}
        {activePhoto && (
          <div className="mt-4 flex flex-col items-center gap-5 rounded-3xl border border-champagne-300/25 bg-obsidian/65 p-5 sm:flex-row sm:justify-between sm:p-6">
            <div className="flex items-center gap-4">
              <motion.img
                key={activePhoto.id}
                initial={{ opacity: 0, scale: 0.88, rotateY: 16 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                transition={{ duration: 0.45 }}
                src={activePhoto.url}
                alt={activePhoto.caption || activePhoto.subtitle}
                className="photo-crisp h-20 w-20 shrink-0 rounded-2xl border border-champagne-300/45 object-cover object-top shadow-gold sm:h-24 sm:w-24"
              />
              <div className="text-left">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne-300">
                  Frame {safeIndex + 1} of {photos.length}
                </p>
                <p className="mt-1 font-display text-xl italic text-champagne-100 sm:text-2xl">
                  {activePhoto.caption ? `"${activePhoto.caption}"` : activePhoto.subtitle || 'Captured Moment'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous 3D photo"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-champagne-300/35 bg-obsidian/70 text-champagne-100 hover:border-champagne-300"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next 3D photo"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-champagne-300/35 bg-obsidian/70 text-champagne-100 hover:border-champagne-300"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSoftClick();
                  setFullscreenOpen(true);
                }}
                className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-obsidian shadow-gold"
              >
                <Expand className="h-3.5 w-3.5" />
                <span>View Fullscreen</span>
              </button>
            </div>
          </div>
        )}

        {/* Quick thumbnail selector ring */}
        <div className="mt-4 flex items-center justify-center gap-2 overflow-x-auto pb-1">
          {photos.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setActiveIndex(idx);
              }}
              aria-label={`Select frame ${idx + 1}`}
              className={`h-12 w-12 shrink-0 overflow-hidden rounded-xl border transition ${
                idx === safeIndex
                  ? 'scale-110 border-champagne-300 shadow-gold'
                  : 'border-champagne-300/20 opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={p.url}
                alt={p.subtitle || `Photo ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Viewer */}
      <AnimatePresence>
        {fullscreenOpen && activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFullscreenOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/94 p-4 backdrop-blur-xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setFullscreenOpen(false)}
              aria-label="Close fullscreen"
              className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-champagne-300/40 bg-burgundy-950/90 text-champagne-100"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-300/40 bg-burgundy-950/90 text-champagne-100 sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-300/40 bg-burgundy-950/90 text-champagne-100 sm:right-6"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <motion.div
              key={activePhoto.id}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              onClick={(e) => e.stopPropagation()}
              className="luxury-glass-gold relative flex max-h-[88vh] w-full max-w-3xl flex-col items-center rounded-3xl p-4 sm:p-6"
            >
              <img
                src={activePhoto.url}
                alt={activePhoto.caption || activePhoto.subtitle}
                className="photo-crisp max-h-[68vh] w-auto max-w-full rounded-2xl object-contain"
              />
              <div className="mt-4 flex w-full items-center justify-between gap-2 text-sm text-champagne-100">
                <p className="font-display text-xl italic">
                  {activePhoto.caption ? `"${activePhoto.caption}"` : activePhoto.subtitle || ''}
                </p>
                <span className="inline-flex items-center gap-1 text-xs uppercase tracking-widest text-champagne-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  {safeIndex + 1} / {photos.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
