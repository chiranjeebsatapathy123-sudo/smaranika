import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { ChevronLeft, ChevronRight, Expand, Pause, Play, X } from 'lucide-react';
import { MuseumExhibitTrigger } from './MuseumHiddenExhibit';
import { audioEngine } from '../../utils/audioEngine';

export default function MuseumRoom1Photo({
  photos = [],
  meta = {},
  hiddenExhibit = null,
  foundExhibitIds = [],
  reducedMotion = false,
  onDiscoverExhibit,
}) {
  const canvasRef = useRef(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [slideshowOn, setSlideshowOn] = useState(false);

  const safeIdx = photos.length > 0 ? selectedIdx % photos.length : 0;
  const activePhoto = photos[safeIdx] || null;

  useEffect(() => {
    if (!slideshowOn || photos.length <= 1) return undefined;
    const t = window.setInterval(() => {
      setSelectedIdx((p) => (p + 1) % photos.length);
    }, 3200);
    return () => clearInterval(t);
  }, [slideshowOn, photos.length]);

  useEffect(() => {
    const container = canvasRef.current;
    if (!container || reducedMotion || photos.length === 0) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return undefined;
    }
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 340;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0c0612, 0.032);
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 0.5, 6.2);

    scene.add(new THREE.AmbientLight(0xfff1dc, 1.0));
    const spot = new THREE.PointLight(0xe6c27a, 2.5, 22);
    spot.position.set(0, 4, 4);
    scene.add(spot);

    // 3D Museum Gallery Floor & Back Exhibition Wall
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 6),
      new THREE.MeshStandardMaterial({ color: 0x1e0d24, roughness: 0.6, metalness: 0.15 })
    );
    wall.position.set(0, 0.6, -1.2);
    scene.add(wall);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 12),
      new THREE.MeshStandardMaterial({ color: 0x120816, roughness: 0.25, metalness: 0.4 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.65;
    scene.add(floor);

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6c27a, metalness: 0.85, roughness: 0.2 });
    const loader = new THREE.TextureLoader();
    const hitMeshes = [];
    const frames = [];
    const loadedTex = [];

    photos.forEach((p, idx) => {
      const grp = new THREE.Group();
      const xPos = (idx - safeIdx) * 2.6;
      grp.position.set(xPos, 0.3, idx === safeIdx ? 0.5 : -0.4);

      const border = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.4, 0.08), goldMat);
      const planeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      loader.load(p.url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        planeMat.map = tex;
        planeMat.needsUpdate = true;
        loadedTex.push(tex);
      });
      const imgPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 2.24), planeMat);
      imgPlane.position.z = 0.05;
      imgPlane.userData = { idx };
      border.userData = { idx };
      grp.add(border, imgPlane);
      scene.add(grp);
      frames.push({ grp, idx });
      hitMeshes.push(imgPlane, border);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const dom = renderer.domElement;

    const handleClick = (e) => {
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0 && typeof hits[0].object.userData.idx === 'number') {
        audioEngine.playSoftClick();
        setSelectedIdx(hits[0].object.userData.idx);
      }
    };
    dom.addEventListener('click', handleClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      frames.forEach(({ grp, idx }) => {
        const isSel = idx === safeIdx;
        const targetX = (idx - safeIdx) * 2.5;
        const targetZ = isSel ? 0.85 : -0.35;
        grp.position.x += (targetX - grp.position.x) * 0.1;
        grp.position.z += (targetZ - grp.position.z) * 0.1;
        grp.position.y = 0.28 + Math.sin(t * 1.4 + idx) * 0.07;
      });
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('click', handleClick);
      window.removeEventListener('resize', onResize);
      loadedTex.forEach((tx) => tx.dispose());
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, [photos, safeIdx, reducedMotion]);

  return (
    <div className="luxury-glass-gold space-y-6 rounded-[2rem] border border-champagne-300/40 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-champagne-300">
            Room 1 · {photos.length} Photographs
          </span>
          <h3 className="gold-gradient-text mt-1 font-display text-3xl font-bold">
            {meta.title || 'The Photography Exhibition'}
          </h3>
        </div>
        {hiddenExhibit && (
          <MuseumExhibitTrigger
            exhibit={hiddenExhibit}
            isFound={foundExhibitIds.includes(hiddenExhibit.id)}
            onDiscover={onDiscoverExhibit}
          />
        )}
      </div>

      {/* 3D Gallery Wall Canvas */}
      {!reducedMotion && photos.length > 0 && (
        <div ref={canvasRef} className="h-[290px] w-full cursor-pointer overflow-hidden rounded-3xl border border-champagne-300/25 bg-[#0b0510] sm:h-[360px]" />
      )}

      {/* Controls & Owner-Editable Caption */}
      {activePhoto && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-champagne-300/25 bg-obsidian/65 p-4">
          <div className="flex items-center gap-3">
            <img
              src={activePhoto.url}
              alt={activePhoto.caption || 'Museum Frame'}
              className="photo-crisp h-16 w-14 rounded-xl border border-champagne-300/40 object-cover object-top"
            />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-champagne-300">
                Frame {safeIdx + 1} / {photos.length}
              </p>
              <p className="font-display text-lg italic text-champagne-100">
                {activePhoto.caption ? `"${activePhoto.caption}"` : activePhoto.subtitle || 'Museum Portrait'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setSelectedIdx((p) => (p - 1 + photos.length) % photos.length);
              }}
              aria-label="Previous museum photo"
              className="rounded-full border border-champagne-300/35 p-2.5 text-champagne-100 hover:border-champagne-300"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setSlideshowOn((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-champagne-300/35 px-4 py-2 text-xs font-semibold text-champagne-200 hover:border-champagne-300"
            >
              {slideshowOn ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{slideshowOn ? 'Pause Slideshow' : 'Slideshow'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setSelectedIdx((p) => (p + 1) % photos.length);
              }}
              aria-label="Next museum photo"
              className="rounded-full border border-champagne-300/35 p-2.5 text-champagne-100 hover:border-champagne-300"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setFullscreen(true);
              }}
              className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-obsidian"
            >
              <Expand className="h-3.5 w-3.5" />
              <span>Fullscreen</span>
            </button>
          </div>
        </div>
      )}

      {/* Museum Thumbnail Strip */}
      {photos.length > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {photos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                audioEngine.playSoftClick();
                setSelectedIdx(i);
              }}
              className={`h-14 w-12 overflow-hidden rounded-xl border transition ${
                i === safeIdx
                  ? 'scale-110 border-champagne-300 shadow-gold'
                  : 'border-champagne-300/25 opacity-65 hover:opacity-100'
              }`}
            >
              <img
                src={p.url}
                alt={p.caption || `Exhibit ${i + 1}`}
                className={`h-full w-full object-cover ${p.objectPos || 'object-top'}`}
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {fullscreen && activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFullscreen(false)}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-obsidian/94 p-4 backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              aria-label="Close fullscreen"
              className="absolute right-4 top-4 rounded-full border border-champagne-300/40 bg-obsidian/80 p-3 text-champagne-100"
            >
              <X className="h-5 w-5" />
            </button>
            <div onClick={(e) => e.stopPropagation()} className="luxury-glass-gold max-w-2xl rounded-3xl p-4 text-center">
              <img
                src={activePhoto.url}
                alt={activePhoto.caption || 'Museum Frame'}
                className="photo-crisp mx-auto max-h-[70vh] rounded-2xl object-contain"
              />
              {activePhoto.caption && (
                <p className="mt-3 font-display text-xl italic text-champagne-100">
                  &ldquo;{activePhoto.caption}&rdquo;
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
