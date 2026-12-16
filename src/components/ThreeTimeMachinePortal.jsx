import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const PORTAL_THEMES = {
  'gold-cyber': { ringA: 0xe6c27a, ringB: 0x38bdf8, core: 0x0ea5e9, beam: 0x7dd3fc },
  'nebula-violet': { ringA: 0xe6c27a, ringB: 0xc084fc, core: 0xa855f7, beam: 0xd8b4fe },
  'solar-amber': { ringA: 0xfde68a, ringB: 0xf59e0b, core: 0xd97706, beam: 0xfcd34d },
};

export default function ThreeTimeMachinePortal({
  portalTheme = 'gold-cyber',
  warping = false,
  reducedMotion = false,
}) {
  const containerRef = useRef(null);
  const warpingRef = useRef(warping);

  useEffect(() => {
    warpingRef.current = warping;
  }, [warping]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    const palette = PORTAL_THEMES[portalTheme] || PORTAL_THEMES['gold-cyber'];
    const isMobile = window.innerWidth < 768;
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x04030b, 0.032);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 8.2);

    scene.add(new THREE.AmbientLight(0xfff5e4, 0.9));
    const goldLight = new THREE.PointLight(palette.ringA, 3.2, 22);
    goldLight.position.set(3.5, 3.5, 4);
    const blueLight = new THREE.PointLight(palette.ringB, 3.2, 22);
    blueLight.position.set(-3.5, -2.5, 4);
    scene.add(goldLight, blueLight);

    const portalGroup = new THREE.Group();
    scene.add(portalGroup);

    // Outer metallic rotating chrono-rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.4, 0.09, 16, 80),
      new THREE.MeshStandardMaterial({
        color: palette.ringA,
        emissive: palette.ringA,
        emissiveIntensity: 0.45,
        metalness: 0.88,
        roughness: 0.16,
      })
    );
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.05, 0.06, 14, 72),
      new THREE.MeshStandardMaterial({
        color: palette.ringB,
        emissive: palette.ringB,
        emissiveIntensity: 0.65,
        metalness: 0.8,
        roughness: 0.18,
      })
    );
    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(1.68, 0.045, 12, 64),
      new THREE.MeshStandardMaterial({
        color: 0xfbf3e0,
        emissive: palette.ringA,
        emissiveIntensity: 0.5,
        metalness: 0.92,
        roughness: 0.12,
      })
    );

    // Glowing portal inner energy disc
    const coreRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.12, 16, 64),
      new THREE.MeshBasicMaterial({
        color: palette.ringB,
        transparent: true,
        opacity: 0.72,
      })
    );
    portalGroup.add(ring1, ring2, ring3, coreRing);

    // Animated light beams projecting out of the portal
    const beamsGroup = new THREE.Group();
    const beamMat = new THREE.MeshBasicMaterial({
      color: palette.beam,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    for (let i = 0; i < 6; i += 1) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.65, 5.2, 12, 1, true), beamMat);
      const a = (i / 6) * Math.PI * 2;
      cone.position.set(Math.cos(a) * 1.4, Math.sin(a) * 1.4, 2.2);
      cone.rotation.x = Math.PI / 2;
      cone.rotation.z = a;
      beamsGroup.add(cone);
    }
    portalGroup.add(beamsGroup);

    // Golden and blue swirling energy particles
    const pCount = isMobile ? 320 : 620;
    const pos = new Float32Array(pCount * 3);
    const cols = new Float32Array(pCount * 3);
    const cGold = new THREE.Color(palette.ringA);
    const cBlue = new THREE.Color(palette.ringB);

    for (let i = 0; i < pCount; i += 1) {
      const r = 1.2 + Math.random() * 5.8;
      const theta = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(theta) * r;
      pos[i * 3 + 1] = Math.sin(theta) * r;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 14;
      const chosen = i % 2 === 0 ? cGold : cBlue;
      cols[i * 3] = chosen.r;
      cols[i * 3 + 1] = chosen.g;
      cols[i * 3 + 2] = chosen.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.13,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    let px = 0;
    let py = 0;
    const onMove = (e) => {
      const rect = container.getBoundingClientRect();
      px = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      py = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 420;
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
      const isWarp = warpingRef.current;
      const speedMult = isWarp ? 4.2 : 1.0;

      ring1.rotation.z = t * 0.45 * speedMult;
      ring1.rotation.x = Math.sin(t * 0.5) * 0.28;
      ring2.rotation.y = t * 0.65 * speedMult;
      ring2.rotation.x = Math.PI / 5 + Math.cos(t * 0.4) * 0.2;
      ring3.rotation.x = -t * 0.85 * speedMult;
      ring3.rotation.y = t * 0.35;
      coreRing.scale.setScalar(1 + Math.sin(t * 3.2) * 0.04);
      beamsGroup.rotation.z = -t * 0.35 * speedMult;

      // Stream energy particles through the portal
      const pArr = pGeo.attributes.position.array;
      const streamVel = isWarp ? 0.34 : 0.045;
      for (let i = 0; i < pCount; i += 1) {
        pArr[i * 3 + 2] += streamVel;
        if (pArr[i * 3 + 2] > 7.5) {
          pArr[i * 3 + 2] = -7.0;
        }
      }
      pGeo.attributes.position.needsUpdate = true;
      particles.rotation.z = t * 0.09 * speedMult;

      // Cinematic camera movement + warp surge
      const targetZ = isWarp ? 4.2 : 8.2 + Math.sin(t * 0.45) * 0.35;
      camera.position.z += (targetZ - camera.position.z) * 0.06;
      camera.position.x += (px * 0.85 - camera.position.x) * 0.04;
      camera.position.y += (0.25 - py * 0.55 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [portalTheme, reducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-label="Futuristic 3D Birthday Time Machine Portal"
      className="h-[300px] w-full sm:h-[380px]"
    />
  );
}
