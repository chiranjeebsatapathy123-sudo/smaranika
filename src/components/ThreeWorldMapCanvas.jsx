import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const ISLAND_COORDS = {
  star: { pos: [-6.0, 0.25, 2.0], color: 0xf7c96e, camOffset: [0, 2.4, 6.2] },
  memory: { pos: [-3.0, -0.2, -2.6], color: 0xf4a5c8, camOffset: [0, 2.5, 6.4] },
  quote: { pos: [3.0, -0.15, -2.6], color: 0x6ee7b7, camOffset: [0, 2.5, 6.4] },
  celebration: { pos: [6.0, 0.3, 2.0], color: 0xf472b6, camOffset: [0, 2.4, 6.2] },
  final: { pos: [0, 1.45, -6.4], color: 0xfde68a, camOffset: [0, 3.0, 7.0] },
};

const THEME_PALETTES = {
  'cosmic-gold': { fog: 0x07040d, ambient: 0xffecd2, starColor: 0xf5d694 },
  'royal-amethyst': { fog: 0x090414, ambient: 0xf3d5ff, starColor: 0xe6c27a },
  'starlit-emerald': { fog: 0x040d0c, ambient: 0xd9fff0, starColor: 0xa7f3d0 },
};

export default function ThreeWorldMapCanvas({
  hoveredIsland,
  completedIslands = [],
  finalUnlocked = false,
  islandDesign = {},
  reducedMotion = false,
  onSelectIsland,
  onHoverIsland,
}) {
  const containerRef = useRef(null);
  const hoveredRef = useRef(hoveredIsland);
  const completedRef = useRef(completedIslands);
  const unlockedRef = useRef(finalUnlocked);
  const onSelectRef = useRef(onSelectIsland);
  const onHoverRef = useRef(onHoverIsland);

  useEffect(() => {
    hoveredRef.current = hoveredIsland;
  }, [hoveredIsland]);

  useEffect(() => {
    completedRef.current = completedIslands;
  }, [completedIslands]);

  useEffect(() => {
    unlockedRef.current = finalUnlocked;
  }, [finalUnlocked]);

  useEffect(() => {
    onSelectRef.current = onSelectIsland;
    onHoverRef.current = onHoverIsland;
  }, [onSelectIsland, onHoverIsland]);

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

    const theme = THEME_PALETTES[islandDesign.atmosphereTheme] || THEME_PALETTES['cosmic-gold'];
    const glowMult = islandDesign.glowLevel === 'balanced' ? 0.8 : 1.25;
    const isMobile = window.innerWidth < 768;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isMobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(theme.fog, 0.024);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 120);
    const defaultCamPos = new THREE.Vector3(0, 5.2, isMobile ? 15.2 : 12.2);
    const defaultLookAt = new THREE.Vector3(0, 0.1, -1.6);
    camera.position.copy(defaultCamPos);
    camera.lookAt(defaultLookAt);

    // Lighting & shadows
    const ambient = new THREE.AmbientLight(theme.ambient, 0.85);
    const dirLight = new THREE.DirectionalLight(0xfff0d4, 1.45 * glowMult);
    dirLight.position.set(6, 14, 9);
    dirLight.castShadow = !isMobile;
    scene.add(ambient, dirLight);

    // Starfield galaxy particles
    const starCount = isMobile ? 350 : 680;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      starPos[i * 3] = (Math.random() - 0.5) * 42;
      starPos[i * 3 + 1] = (Math.random() - 0.3) * 20;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 34 - 2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: theme.starColor,
      size: 0.12,
      transparent: true,
      opacity: 0.85,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c27a,
      metalness: 0.82,
      roughness: 0.22,
      emissive: 0x6b4b12,
      emissiveIntensity: 0.35,
    });

    const hitMeshes = [];
    const islandGroups = {};
    const animators = [];
    const haloRings = {};
    const statusBeacons = {};

    function buildFloatingIslandBase(id, topColor, rimColor, lightColor) {
      const cfg = ISLAND_COORDS[id];
      const group = new THREE.Group();
      group.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      group.userData = { islandId: id, baseY: cfg.pos[1], phase: Math.random() * Math.PI * 2 };

      // Island rock underside + smooth top deck
      const deckGeo = new THREE.CylinderGeometry(1.75, 1.5, 0.42, 8);
      const deckMat = new THREE.MeshStandardMaterial({
        color: topColor,
        roughness: 0.45,
        metalness: 0.2,
      });
      const deck = new THREE.Mesh(deckGeo, deckMat);
      deck.receiveShadow = true;
      deck.castShadow = true;
      deck.userData = { islandId: id };
      group.add(deck);

      const coneGeo = new THREE.ConeGeometry(1.48, 1.65, 8);
      const coneMat = new THREE.MeshStandardMaterial({
        color: 0x1e0e29,
        roughness: 0.72,
        metalness: 0.15,
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.y = -1.02;
      cone.userData = { islandId: id };
      group.add(cone);

      // Luminous trim ring
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(1.78, 0.045, 10, 32),
        new THREE.MeshStandardMaterial({
          color: rimColor,
          emissive: rimColor,
          emissiveIntensity: 0.55 * glowMult,
          metalness: 0.75,
          roughness: 0.2,
        })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.2;
      group.add(rim);
      haloRings[id] = rim;

      // Invisible hit cylinder for forgiving clicks/taps
      const hitCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(2.05, 1.75, 2.8, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitCyl.position.y = 0.75;
      hitCyl.userData = { islandId: id };
      group.add(hitCyl);
      hitMeshes.push(hitCyl, deck, cone);

      // Unique atmospheric island light
      const pLight = new THREE.PointLight(lightColor, 2.2 * glowMult, 8);
      pLight.position.set(0, 1.8, 0);
      group.add(pLight);

      // Status completion crystal orb hovering top-right
      const beacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18, 0),
        new THREE.MeshStandardMaterial({
          color: 0xfbf3e0,
          emissive: 0x10b981,
          emissiveIntensity: 0.2,
          metalness: 0.8,
          roughness: 0.2,
        })
      );
      beacon.position.set(1.25, 1.8, 0.3);
      group.add(beacon);
      statusBeacons[id] = beacon;

      scene.add(group);
      islandGroups[id] = group;
      return group;
    }

    // 1. Star Island Architecture: Crystal Spire + Orbiting Stars
    {
      const g = buildFloatingIslandBase('star', 0x3b1a30, 0xf7c96e, 0xffd166);
      const spire = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.68, 0),
        new THREE.MeshStandardMaterial({
          color: 0xfde68a,
          emissive: 0xd97706,
          emissiveIntensity: 0.65,
          metalness: 0.85,
          roughness: 0.15,
        })
      );
      spire.position.y = 1.05;
      g.add(spire);

      const orbitGroup = new THREE.Group();
      orbitGroup.position.y = 1.1;
      for (let i = 0; i < 4; i += 1) {
        const a = (i / 4) * Math.PI * 2;
        const mini = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), goldMat);
        mini.position.set(Math.cos(a) * 1.15, Math.sin(i) * 0.2, Math.sin(a) * 1.15);
        orbitGroup.add(mini);
      }
      g.add(orbitGroup);
      animators.push((t) => {
        spire.rotation.y = t * 0.9;
        spire.position.y = 1.05 + Math.sin(t * 1.8) * 0.1;
        orbitGroup.rotation.y = -t * 0.7;
      });
    }

    // 2. Memory Island Architecture: Gallery Pavilion Arch + Floating Photo Frames
    {
      const g = buildFloatingIslandBase('memory', 0x2c1125, 0xf8b4d0, 0xf4a5c8);
      const colGeo = new THREE.CylinderGeometry(0.09, 0.11, 1.35, 10);
      const c1 = new THREE.Mesh(colGeo, goldMat);
      c1.position.set(-0.78, 0.88, 0);
      const c2 = new THREE.Mesh(colGeo, goldMat);
      c2.position.set(0.78, 0.88, 0);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.08, 10, 24, Math.PI), goldMat);
      arch.position.set(0, 1.52, 0);
      g.add(c1, c2, arch);

      const framesOrbit = new THREE.Group();
      const frameColors = [0xfde68a, 0xfbcfe8, 0xe9d5ff];
      for (let i = 0; i < 3; i += 1) {
        const a = (i / 3) * Math.PI * 2;
        const fr = new THREE.Mesh(
          new THREE.BoxGeometry(0.36, 0.48, 0.05),
          new THREE.MeshStandardMaterial({ color: frameColors[i], emissive: frameColors[i], emissiveIntensity: 0.3 })
        );
        fr.position.set(Math.cos(a) * 1.05, 0.85 + (i % 2) * 0.2, Math.sin(a) * 1.05);
        fr.lookAt(0, 0.9, 0);
        framesOrbit.add(fr);
      }
      g.add(framesOrbit);
      animators.push((t) => {
        framesOrbit.rotation.y = t * 0.45;
      });
    }

    // 3. Quote Island Architecture: Sanctuary Pillars + Levitating Iridescent Prism
    {
      const g = buildFloatingIslandBase('quote', 0x10282b, 0x6ee7b7, 0x34d399);
      const prism = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.46, 0),
        new THREE.MeshStandardMaterial({
          color: 0xa7f3d0,
          emissive: 0x059669,
          emissiveIntensity: 0.55,
          metalness: 0.75,
          roughness: 0.15,
        })
      );
      prism.position.y = 1.1;
      g.add(prism);

      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.03, 8, 36), goldMat);
      halo.position.y = 1.1;
      halo.rotation.x = Math.PI / 3;
      g.add(halo);

      for (let i = 0; i < 3; i += 1) {
        const a = (i / 3) * Math.PI * 2;
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.9, 8), goldMat);
        pillar.position.set(Math.cos(a) * 1.05, 0.65, Math.sin(a) * 1.05);
        g.add(pillar);
      }

      animators.push((t) => {
        prism.rotation.y = t * 0.75;
        prism.rotation.x = Math.sin(t * 0.6) * 0.35;
        halo.rotation.z = t * 0.9;
      });
    }

    // 4. Celebration Island Architecture: Miniature 3D Cake + Balloons + Gift Box
    {
      const g = buildFloatingIslandBase('celebration', 0x3f122d, 0xf472b6, 0xf472b6);
      const tier1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.66, 0.38, 20),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35 })
      );
      tier1.position.y = 0.4;
      const tier2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.45, 0.32, 20),
        new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.35 })
      );
      tier2.position.y = 0.74;
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.25, 8), goldMat);
      candle.position.y = 1.02;
      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffd166 })
      );
      flame.position.y = 1.2;
      g.add(tier1, tier2, candle, flame);

      const balloonGroup = new THREE.Group();
      const bColors = [0xe6c27a, 0xf472b6, 0xc084fc];
      for (let i = 0; i < 3; i += 1) {
        const b = new THREE.Mesh(
          new THREE.SphereGeometry(0.2, 14, 14),
          new THREE.MeshStandardMaterial({ color: bColors[i], roughness: 0.2, metalness: 0.25 })
        );
        b.scale.set(1, 1.2, 1);
        b.position.set(-0.9 + i * 0.9, 1.35 + (i % 2) * 0.25, -0.55);
        balloonGroup.add(b);
      }
      g.add(balloonGroup);

      animators.push((t) => {
        flame.scale.setScalar(0.9 + Math.sin(t * 9) * 0.16);
        balloonGroup.position.y = Math.sin(t * 1.6) * 0.15;
      });
    }

    // 5. Final Surprise Island Architecture: Royal Astrolabe Crown & Galaxy Portal
    {
      const g = buildFloatingIslandBase('final', 0x26103b, 0xfde68a, 0xfbbf24);
      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65, 1),
        new THREE.MeshStandardMaterial({
          color: 0xfde68a,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.55,
          metalness: 0.9,
          roughness: 0.15,
        })
      );
      core.position.y = 1.35;
      const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.045, 12, 48), goldMat);
      ringA.position.y = 1.35;
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.035, 12, 48), goldMat);
      ringB.position.y = 1.35;
      ringB.rotation.x = Math.PI / 2.4;
      g.add(core, ringA, ringB);

      animators.push((t) => {
        const unl = unlockedRef.current;
        core.rotation.y = t * (unl ? 1.15 : 0.3);
        core.material.emissiveIntensity = unl ? 0.95 + Math.sin(t * 3) * 0.25 : 0.2;
        ringA.rotation.x = t * (unl ? 0.7 : 0.2);
        ringA.rotation.y = t * 0.4;
        ringB.rotation.z = -t * (unl ? 0.6 : 0.18);
      });
    }

    // Dotted Golden Constellation Bridges connecting the islands
    const bridgePairs = [
      ['star', 'memory'],
      ['memory', 'quote'],
      ['quote', 'celebration'],
      ['memory', 'final'],
      ['quote', 'final'],
    ];
    const bridgePoints = [];
    bridgePairs.forEach(([a, b]) => {
      const pA = new THREE.Vector3(...ISLAND_COORDS[a].pos);
      const pB = new THREE.Vector3(...ISLAND_COORDS[b].pos);
      for (let step = 1; step <= 10; step += 1) {
        const lerpPt = new THREE.Vector3().lerpVectors(pA, pB, step / 11);
        lerpPt.y += Math.sin((step / 11) * Math.PI) * 0.45;
        bridgePoints.push(lerpPt.x, lerpPt.y, lerpPt.z);
      }
    });
    const bridgeGeo = new THREE.BufferGeometry();
    bridgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(bridgePoints, 3));
    const bridgeMat = new THREE.PointsMaterial({
      color: 0xe6c27a,
      size: 0.14,
      transparent: true,
      opacity: 0.65,
    });
    scene.add(new THREE.Points(bridgeGeo, bridgeMat));

    // Pointer raycasting + parallax
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerNormX = 0;
    let pointerNormY = 0;
    const dom = renderer.domElement;

    const getIslandAt = (clientX, clientY) => {
      const rect = dom.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      return hits[0]?.object?.userData?.islandId || null;
    };

    const handleMove = (e) => {
      const rect = dom.getBoundingClientRect();
      pointerNormX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerNormY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      const found = getIslandAt(e.clientX, e.clientY);
      dom.style.cursor = found ? 'pointer' : 'default';
      if (found !== hoveredRef.current) {
        onHoverRef.current?.(found);
      }
    };

    const handleLeave = () => {
      pointerNormX = 0;
      pointerNormY = 0;
      dom.style.cursor = 'default';
      onHoverRef.current?.(null);
    };

    const handleClick = (e) => {
      const found = getIslandAt(e.clientX, e.clientY);
      if (found) {
        onSelectRef.current?.(found);
      }
    };

    dom.addEventListener('mousemove', handleMove);
    dom.addEventListener('mouseleave', handleLeave);
    dom.addEventListener('click', handleClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();
    const currentLookTarget = defaultLookAt.clone();
    const targetCam = new THREE.Vector3();
    const targetLook = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Update island bobbing, scaling, and completion status beacons
      Object.entries(islandGroups).forEach(([id, group]) => {
        const isHov = hoveredRef.current === id;
        const isComp = completedRef.current.includes(id);
        const bob = Math.sin(t * 1.15 + group.userData.phase) * 0.14;
        group.position.y = group.userData.baseY + bob + (isHov ? 0.25 : 0);

        const targetScale = isHov ? 1.12 : 1.0;
        group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.08);

        if (haloRings[id]) {
          haloRings[id].material.emissiveIntensity = isHov ? 1.1 : isComp ? 0.85 : 0.42;
        }
        if (statusBeacons[id]) {
          statusBeacons[id].rotation.y = t * 1.5;
          statusBeacons[id].visible = isComp;
        }
      });

      animators.forEach((fn) => fn(t));
      stars.rotation.y = t * 0.015;

      // Smooth cinematic camera glide + mouse parallax
      const activeKey = hoveredRef.current;
      if (activeKey && ISLAND_COORDS[activeKey]) {
        const cfg = ISLAND_COORDS[activeKey];
        targetCam.set(
          cfg.pos[0] * 0.45 + pointerNormX * 0.6,
          cfg.pos[1] + cfg.camOffset[1] + 1.4 - pointerNormY * 0.35,
          cfg.pos[2] + cfg.camOffset[2] + (isMobile ? 3.2 : 1.8)
        );
        targetLook.set(cfg.pos[0] * 0.72, cfg.pos[1] + 0.55, cfg.pos[2] * 0.72);
      } else {
        targetCam.set(
          defaultCamPos.x + pointerNormX * 0.85,
          defaultCamPos.y - pointerNormY * 0.45,
          defaultCamPos.z
        );
        targetLook.copy(defaultLookAt);
      }

      camera.position.lerp(targetCam, 0.045);
      currentLookTarget.lerp(targetLook, 0.055);
      camera.lookAt(currentLookTarget);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('mousemove', handleMove);
      dom.removeEventListener('mouseleave', handleLeave);
      dom.removeEventListener('click', handleClick);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (dom && container.contains(dom)) {
        container.removeChild(dom);
      }
    };
  }, [reducedMotion, islandDesign?.atmosphereTheme, islandDesign?.glowLevel]);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D Floating Island World Map"
      className="h-[340px] w-full sm:h-[440px] md:h-[500px]"
    />
  );
}
