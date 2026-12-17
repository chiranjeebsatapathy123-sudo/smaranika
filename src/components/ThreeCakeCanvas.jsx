import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeCakeCanvas({
  litCandles,
  onToggleCandle,
  reducedMotion = false,
  compact = false,
  cameraZoom = false,
}) {
  const mountRef = useRef(null);
  const litRef = useRef(litCandles);
  const onToggleRef = useRef(onToggleCandle);
  const visibleRef = useRef(true);
  const reducedRef = useRef(reducedMotion);
  const zoomRef = useRef(cameraZoom);

  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    zoomRef.current = cameraZoom;
  }, [cameraZoom]);

  useEffect(() => {
    litRef.current = litCandles;
  }, [litCandles]);

  useEffect(() => {
    onToggleRef.current = onToggleCandle;
  }, [onToggleCandle]);

  useEffect(() => {
    const container = mountRef.current;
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
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return undefined;
    }

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const width = container.clientWidth || 360;
    const height = container.clientHeight || 340;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 3.2, 7.6);
    camera.lookAt(0, 0.65, 0);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffe9cf, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.4);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd95384, 0.7);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    const candleGlow = new THREE.PointLight(0xffcf70, 2.2, 10);
    candleGlow.position.set(0, 2.8, 0.4);
    scene.add(candleGlow);

    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c27a,
      metalness: 0.72,
      roughness: 0.25,
    });
    const creamMat = new THREE.MeshStandardMaterial({
      color: 0xfbf3e0,
      roughness: 0.45,
      metalness: 0.05,
    });
    const berryMat = new THREE.MeshStandardMaterial({
      color: 0x6b1434,
      roughness: 0.42,
      metalness: 0.1,
    });
    const roseMat = new THREE.MeshStandardMaterial({
      color: 0xd95384,
      roughness: 0.38,
      metalness: 0.08,
    });
    const purpleMat = new THREE.MeshStandardMaterial({
      color: 0x3b1254,
      roughness: 0.44,
      metalness: 0.12,
    });

    // Gold pedestal stand
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.2, 0.14, 48), goldMat);
    plate.position.y = -0.82;
    cakeGroup.add(plate);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.55, 32), goldMat);
    stem.position.y = -1.16;
    cakeGroup.add(stem);

    const baseFoot = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.14, 36), goldMat);
    baseFoot.position.y = -1.48;
    cakeGroup.add(baseFoot);

    // Subtle soft ground shadow halo beneath pedestal
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(2.45, 36),
      new THREE.MeshBasicMaterial({ color: 0x050108, transparent: true, opacity: 0.42 })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -1.56;
    cakeGroup.add(shadowDisc);

    // Bottom Tier
    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.95, 0.92, 48), purpleMat);
    tier1.position.y = -0.3;
    cakeGroup.add(tier1);

    const trim1 = new THREE.Mesh(new THREE.TorusGeometry(1.94, 0.055, 16, 48), goldMat);
    trim1.rotation.x = Math.PI / 2;
    trim1.position.y = -0.74;
    cakeGroup.add(trim1);

    // Frosting pearls on Tier 1
    const pearlGeo = new THREE.SphereGeometry(0.085, 14, 14);
    for (let i = 0; i < 20; i += 1) {
      const ang = (i / 20) * Math.PI * 2;
      const p = new THREE.Mesh(pearlGeo, creamMat);
      p.position.set(Math.cos(ang) * 1.92, 0.15, Math.sin(ang) * 1.92);
      cakeGroup.add(p);
    }

    // Middle Tier
    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.45, 0.84, 48), berryMat);
    tier2.position.y = 0.58;
    cakeGroup.add(tier2);

    const trim2 = new THREE.Mesh(new THREE.TorusGeometry(1.44, 0.05, 16, 48), goldMat);
    trim2.rotation.x = Math.PI / 2;
    trim2.position.y = 0.18;
    cakeGroup.add(trim2);

    for (let i = 0; i < 16; i += 1) {
      const ang = (i / 16) * Math.PI * 2;
      const p = new THREE.Mesh(pearlGeo, creamMat);
      p.scale.setScalar(0.85);
      p.position.set(Math.cos(ang) * 1.42, 0.99, Math.sin(ang) * 1.42);
      cakeGroup.add(p);
    }

    // Top Tier
    const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.98, 0.72, 48), roseMat);
    tier3.position.y = 1.36;
    cakeGroup.add(tier3);

    const topFrosting = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.97, 0.09, 48), creamMat);
    topFrosting.position.y = 1.72;
    cakeGroup.add(topFrosting);

    // 5 Interactive 3D Candles
    const candleHitTargets = [];
    const flames = [];
    const smokePuffs = [];
    const candleGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.56, 16);
    const flameGeo = new THREE.ConeGeometry(0.068, 0.22, 16);
    const smokeGeo = new THREE.SphereGeometry(0.06, 10, 10);

    const candleAngles = [0, 1, 2, 3, 4].map((i) => (i / 5) * Math.PI * 2 - Math.PI / 2);
    candleAngles.forEach((ang, idx) => {
      const radius = 0.52;
      const cx = Math.cos(ang) * radius;
      const cz = Math.sin(ang) * radius;

      const candleMat = new THREE.MeshStandardMaterial({
        color: idx % 2 === 0 ? 0xfbf3e0 : 0xf5dfb0,
        roughness: 0.35,
      });
      const candleMesh = new THREE.Mesh(candleGeo, candleMat);
      candleMesh.position.set(cx, 2.02, cz);
      candleMesh.userData = { candleIndex: idx };
      cakeGroup.add(candleMesh);
      candleHitTargets.push(candleMesh);

      const flameMat = new THREE.MeshBasicMaterial({
        color: 0xffd56b,
        transparent: true,
        opacity: 0.96,
      });
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(cx, 2.43, cz);
      flame.userData = { candleIndex: idx, phase: idx * 1.3 };
      cakeGroup.add(flame);
      flames.push(flame);
      candleHitTargets.push(flame);

      const smokeMat = new THREE.MeshBasicMaterial({
        color: 0xeadfce,
        transparent: true,
        opacity: 0,
      });
      const smoke = new THREE.Mesh(smokeGeo, smokeMat);
      smoke.position.set(cx, 2.45, cz);
      smoke.userData = { baseY: 2.45, activeTimer: 0 };
      cakeGroup.add(smoke);
      smokePuffs.push(smoke);
    });

    // Pointer drag rotation + candle raycast clicking
    let isDragging = false;
    let prevX = 0;
    let dragDistance = 0;
    let manualRotY = 0;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      dragDistance = 0;
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      dragDistance += Math.abs(dx);
      manualRotY += dx * 0.01;
    };

    const onPointerUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragDistance < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(candleHitTargets, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.candleIndex;
          if (typeof idx === 'number') {
            onToggleRef.current?.(idx);
          }
        }
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const prevLitState = [...litRef.current];
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!visibleRef.current) return;

      const t = clock.getElapsedTime();
      if (!isDragging && !reducedRef.current) {
        manualRotY += 0.0045;
      }
      cakeGroup.rotation.y = manualRotY;

      const targetY = zoomRef.current ? 2.3 : 3.2;
      const targetZ = zoomRef.current ? 5.15 : 7.6;
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.045);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.045);
      camera.lookAt(0, zoomRef.current ? 0.85 : 0.65, 0);

      let litCount = 0;
      flames.forEach((flame, idx) => {
        const isLit = Boolean(litRef.current[idx]);
        if (prevLitState[idx] && !isLit) {
          smokePuffs[idx].userData.activeTimer = 1.0;
          smokePuffs[idx].position.y = smokePuffs[idx].userData.baseY;
        }
        prevLitState[idx] = isLit;

        flame.visible = isLit;
        if (isLit) {
          litCount += 1;
          const f = 1 + Math.sin(t * 14 + flame.userData.phase) * 0.14;
          flame.scale.set(1, f, 1);
          flame.rotation.z = Math.sin(t * 9 + flame.userData.phase) * 0.12;
        }

        const smoke = smokePuffs[idx];
        if (smoke.userData.activeTimer > 0) {
          smoke.userData.activeTimer = Math.max(0, smoke.userData.activeTimer - 0.016);
          smoke.position.y += 0.018;
          smoke.scale.setScalar(1 + (1 - smoke.userData.activeTimer) * 1.8);
          smoke.material.opacity = smoke.userData.activeTimer * 0.55;
        } else {
          smoke.material.opacity = 0;
        }
      });

      candleGlow.intensity = litCount > 0 ? 1.0 + (litCount / 5) * 1.4 + Math.sin(t * 10) * 0.15 : 0.1;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D birthday cake — drag to rotate, tap candles to blow them out"
      className={`${
        compact ? 'h-[240px] max-w-[340px] sm:h-[270px]' : 'h-[300px] max-w-[440px] sm:h-[360px]'
      } w-full cursor-grab active:cursor-grabbing`}
    />
  );
}
