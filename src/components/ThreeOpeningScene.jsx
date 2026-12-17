import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createSoftRadialTexture() {
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.22, 'rgba(255, 248, 230, 0.85)');
  grad.addColorStop(0.5, 'rgba(255, 224, 170, 0.28)');
  grad.addColorStop(0.8, 'rgba(255, 196, 150, 0.05)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function sampleTextParticleTargets(text, count, scaleX = 11.5, scaleY = 2.6, yOffset = 3.25) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 170;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const coords = [];
  const step = 3;
  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      const alpha = imgData[(y * canvas.width + x) * 4 + 3];
      if (alpha > 110) {
        const nx = (x / canvas.width - 0.5) * scaleX;
        const ny = (0.5 - y / canvas.height) * scaleY + yOffset;
        coords.push([nx, ny, (Math.random() - 0.5) * 0.35]);
      }
    }
  }

  if (coords.length === 0) return null;
  const targets = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const pick = coords[Math.floor((i / count) * coords.length) % coords.length];
    targets[i * 3] = pick[0];
    targets[i * 3 + 1] = pick[1];
    targets[i * 3 + 2] = pick[2];
  }
  return targets;
}

/**
 * Lightweight 2D Canvas Particle Text + Golden Starfield used when embedded inside
 * scrolled containers (avoids browser 8-WebGL-context caps and fits container dimensions).
 */
function EmbeddedParticleBanner({ canvasRef, enabled, formNameText }) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId = 0;
    const parent = canvas.parentElement;
    let width = (canvas.width = parent?.clientWidth || 720);
    let height = (canvas.height = parent?.clientHeight || 240);

    // Build particle targets directly in pixel space
    const off = document.createElement('canvas');
    off.width = Math.max(540, width);
    off.height = Math.max(160, height);
    const octx = off.getContext('2d');
    const fontSize = Math.max(24, Math.min(54, Math.floor(off.width / 16)));
    octx.fillStyle = '#ffffff';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.font = `700 ${fontSize}px Georgia, serif`;
    octx.fillText(String(formNameText || 'Subham Smaranika Angel').toUpperCase(), off.width / 2, off.height * 0.44);

    const img = octx.getImageData(0, 0, off.width, off.height).data;
    const targets = [];
    const step = width < 520 ? 3 : 4;
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        if (img[(y * off.width + x) * 4 + 3] > 105) {
          targets.push({
            tx: (x / off.width) * width,
            ty: (y / off.height) * height,
          });
        }
      }
    }

    const nameParticles = targets.slice(0, 1400).map((t, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      tx: t.tx,
      ty: t.ty,
      r: 1.15 + (i % 3) * 0.45,
      phase: Math.random() * Math.PI * 2,
    }));

    const bgStars = Array.from({ length: 90 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.6 + Math.random() * 1.8,
      vy: -0.15 - Math.random() * 0.25,
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.25,
    }));

    const handleResize = () => {
      if (!parent) return;
      width = canvas.width = parent.clientWidth || 720;
      height = canvas.height = parent.clientHeight || 240;
    };
    window.addEventListener('resize', handleResize);

    let t = 0;
    const render = () => {
      t += 0.03;
      ctx.clearRect(0, 0, width, height);

      // Subtle warm golden aura glow behind text
      const glow = ctx.createRadialGradient(width / 2, height * 0.45, 10, width / 2, height * 0.45, width * 0.42);
      glow.addColorStop(0, 'rgba(230, 194, 122, 0.2)');
      glow.addColorStop(0.55, 'rgba(130, 32, 82, 0.12)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      for (const s of bgStars) {
        s.y += s.vy;
        s.phase += 0.04;
        if (s.y < -5) {
          s.y = height + 5;
          s.x = Math.random() * width;
        }
        const a = 0.25 + 0.5 * Math.sin(s.phase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.gold ? `rgba(230,194,122,${a})` : `rgba(248,195,212,${a})`;
        ctx.fill();
      }

      for (const p of nameParticles) {
        p.x += (p.tx - p.x) * 0.075;
        p.y += (p.ty + Math.sin(t + p.phase) * 1.1 - p.y) * 0.075;
        const sparkle = 0.72 + 0.28 * Math.sin(t * 1.8 + p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(249, 224, 162, ${sparkle})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [enabled, formNameText, canvasRef]);

  return null;
}

export default function ThreeOpeningScene({
  enabled = true,
  isUnlocking = false,
  formNameText = 'Subham Smaranika Angel',
  showNameFormation = true,
  embedded = false,
}) {
  const containerRef = useRef(null);
  const embeddedCanvasRef = useRef(null);
  const unlockingRef = useRef(isUnlocking);

  useEffect(() => {
    unlockingRef.current = isUnlocking;
  }, [isUnlocking]);

  useEffect(() => {
    if (!enabled || embedded) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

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

    const isMobile = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06020a, 0.028);

    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 130);
    camera.position.set(0, 0.3, isMobile ? 21 : 17.5);

    const starCount = isMobile ? 340 : 680;
    const starGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const goldColor = new THREE.Color(0xe6c27a);
    const roseColor = new THREE.Color(0xf8c3d4);
    const pearlColor = new THREE.Color(0xfbf3e0);

    for (let i = 0; i < starCount; i += 1) {
      const radius = 3.2 + Math.random() * 24;
      const angle = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.72 + (Math.random() - 0.5) * 4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 55;

      const c = i % 5 === 0 ? roseColor : i % 3 === 0 ? pearlColor : goldColor;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const glowTexture = createSoftRadialTexture();

    const starMat = new THREE.PointsMaterial({
      size: isMobile ? 0.34 : 0.28,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    let namePoints = null;
    let nameGeo = null;
    let nameMat = null;
    let nameTargets = null;
    const nameParticleCount = isMobile ? 520 : 980;

    if (showNameFormation && formNameText) {
      nameTargets = sampleTextParticleTargets(
        formNameText,
        nameParticleCount,
        isMobile ? 10.2 : 12.6,
        isMobile ? 2.2 : 2.8,
        isMobile ? 4.3 : 3.9
      );
      if (nameTargets) {
        nameGeo = new THREE.BufferGeometry();
        const startPos = new Float32Array(nameParticleCount * 3);
        for (let i = 0; i < nameParticleCount; i += 1) {
          startPos[i * 3] = (Math.random() - 0.5) * 26;
          startPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
          startPos[i * 3 + 2] = (Math.random() - 0.5) * 22 + 4;
        }
        nameGeo.setAttribute('position', new THREE.BufferAttribute(startPos, 3));
        nameMat = new THREE.PointsMaterial({
          size: isMobile ? 0.2 : 0.17,
          map: glowTexture,
          color: 0xf5dfb0,
          transparent: true,
          opacity: 0.94,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        namePoints = new THREE.Points(nameGeo, nameMat);
        scene.add(namePoints);
      }
    }

    // Soft peripheral lens-bokeh sprites (feathered radial glow, kept clear of center reading zone)
    const bokehGroup = new THREE.Group();
    const orbCount = isMobile ? 12 : 20;
    const orbs = [];

    for (let i = 0; i < orbCount; i += 1) {
      const mat = new THREE.SpriteMaterial({
        map: glowTexture,
        color: i % 3 === 0 ? 0xf08db0 : 0xe6c27a,
        transparent: true,
        opacity: 0.14 + Math.random() * 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const orb = new THREE.Sprite(mat);
      const radius = 6.5 + Math.random() * 9.5;
      const angle = Math.random() * Math.PI * 2;
      const s = 1.6 + Math.random() * 2.8;
      orb.scale.set(s, s, 1);
      orb.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius * 0.62,
        -6 - Math.random() * 22
      );
      orb.userData = { speed: 0.25 + Math.random() * 0.4, phase: Math.random() * Math.PI * 2 };
      bokehGroup.add(orb);
      orbs.push(orb);
    }
    scene.add(bokehGroup);

    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2.0;
      targetY = -(e.clientY / window.innerHeight - 0.5) * 1.2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();
      const speed = unlockingRef.current ? 0.28 : 0.03;

      const posArr = starGeo.attributes.position.array;
      for (let i = 0; i < starCount; i += 1) {
        posArr[i * 3 + 2] += speed;
        if (posArr[i * 3 + 2] > 24) posArr[i * 3 + 2] = -30;
      }
      starGeo.attributes.position.needsUpdate = true;
      starPoints.rotation.z = elapsed * 0.022;

      if (namePoints && nameGeo && nameTargets) {
        const nPos = nameGeo.attributes.position.array;
        const lerpRate = unlockingRef.current ? 0.02 : 0.045;
        for (let i = 0; i < nameParticleCount; i += 1) {
          const ix = i * 3;
          if (unlockingRef.current) {
            nPos[ix + 2] += 0.32;
          } else {
            const shimmerY = Math.sin(elapsed * 2.0 + i * 0.15) * 0.035;
            nPos[ix] += (nameTargets[ix] - nPos[ix]) * lerpRate;
            nPos[ix + 1] += (nameTargets[ix + 1] + shimmerY - nPos[ix + 1]) * lerpRate;
            nPos[ix + 2] += (nameTargets[ix + 2] - nPos[ix + 2]) * lerpRate;
          }
        }
        nameGeo.attributes.position.needsUpdate = true;
      }

      for (const orb of orbs) {
        orb.position.y += Math.sin(elapsed * orb.userData.speed + orb.userData.phase) * 0.006;
        orb.position.z += speed * 0.55;
        if (orb.position.z > 6) orb.position.z = -24;
      }

      if (unlockingRef.current) {
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, 3.5, 0.07);
      } else {
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.04);
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY + 0.3, 0.04);
        camera.position.z = (isMobile ? 21 : 17.5) + Math.sin(elapsed * 0.45) * 0.9;
      }
      camera.lookAt(0, 0.4, -4);

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      starGeo.dispose();
      starMat.dispose();
      if (glowTexture) glowTexture.dispose();
      if (nameGeo) nameGeo.dispose();
      if (nameMat) nameMat.dispose();
      orbs.forEach((o) => o.material.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enabled, embedded, formNameText, showNameFormation]);

  if (embedded) {
    return (
      <div aria-hidden="true" className="pointer-events-none relative h-full w-full overflow-hidden">
        <canvas ref={embeddedCanvasRef} className="block h-full w-full" />
        <EmbeddedParticleBanner
          canvasRef={embeddedCanvasRef}
          enabled={enabled}
          formNameText={formNameText}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
