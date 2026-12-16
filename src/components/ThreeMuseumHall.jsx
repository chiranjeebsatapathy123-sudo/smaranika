import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createMarbleFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#140b18';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle marble veins
  for (let i = 0; i < 18; i += 1) {
    ctx.beginPath();
    ctx.moveTo(Math.random() * 512, 0);
    ctx.bezierCurveTo(
      Math.random() * 512,
      170,
      Math.random() * 512,
      340,
      Math.random() * 512,
      512
    );
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(230, 194, 122, 0.14)' : 'rgba(255, 238, 245, 0.06)';
    ctx.lineWidth = 1.2 + Math.random() * 2.2;
    ctx.stroke();
  }

  // Luxury inlaid golden tile borders
  ctx.strokeStyle = 'rgba(230, 194, 122, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 504, 504);
  ctx.strokeRect(256, 0, 256, 512);
  ctx.strokeRect(0, 256, 512, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGoldNameSculptureTexture(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 1024, 256);

  const grad = ctx.createLinearGradient(0, 40, 0, 210);
  grad.addColorStop(0, '#fff8e1');
  grad.addColorStop(0.45, '#e6c27a');
  grad.addColorStop(0.85, '#b8893a');
  grad.addColorStop(1, '#fde68a');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.shadowColor = 'rgba(230, 194, 122, 0.75)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = grad;
  ctx.fillText(text.toUpperCase(), 512, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function ThreeMuseumHall({
  herName = 'Subham Smaranika Angel',
  doorsOpen = false,
  allLightsBright = false,
  reducedMotion = false,
  onClickDoors,
}) {
  const containerRef = useRef(null);
  const doorsOpenRef = useRef(doorsOpen);
  const lightsBrightRef = useRef(allLightsBright);
  const onClickDoorsRef = useRef(onClickDoors);

  useEffect(() => {
    doorsOpenRef.current = doorsOpen;
  }, [doorsOpen]);

  useEffect(() => {
    lightsBrightRef.current = allLightsBright;
  }, [allLightsBright]);

  useEffect(() => {
    onClickDoorsRef.current = onClickDoors;
  }, [onClickDoors]);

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

    const isMobile = window.innerWidth < 768;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isMobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x09040e, 0.025);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 2.3, 9.6);

    // Museum Lighting + Spotlights
    const ambient = new THREE.AmbientLight(0xffeed9, 0.75);
    const mainSpot = new THREE.SpotLight(0xffe6b3, 4.2, 32, Math.PI / 4, 0.35);
    mainSpot.position.set(0, 9.5, 4);
    mainSpot.castShadow = !isMobile;
    const hallSpotL = new THREE.PointLight(0xe6c27a, 2.0, 16);
    hallSpotL.position.set(-4.2, 5.2, -1);
    const hallSpotR = new THREE.PointLight(0xe6c27a, 2.0, 16);
    hallSpotR.position.set(4.2, 5.2, -1);
    scene.add(ambient, mainSpot, hallSpotL, hallSpotR);

    // Marble Floor
    const floorTex = createMarbleFloorTexture();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 34),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.22,
        metalness: 0.35,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.2;
    floor.receiveShadow = true;
    scene.add(floor);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c27a,
      metalness: 0.9,
      roughness: 0.16,
      emissive: 0x5c3d0c,
      emissiveIntensity: 0.35,
    });

    // Architectural Museum Columns & Ceiling Chandelier Globes
    const colGeo = new THREE.CylinderGeometry(0.22, 0.26, 6.2, 16);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    const ceilingOrbs = [];
    for (let z = -6; z <= 4; z += 3.2) {
      [-4.6, 4.6].forEach((x) => {
        const col = new THREE.Mesh(
          colGeo,
          new THREE.MeshStandardMaterial({ color: 0x26122c, roughness: 0.35, metalness: 0.25 })
        );
        col.position.set(x, 1.9, z);
        col.castShadow = true;
        scene.add(col);

        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.25, 16), goldMat);
        cap.position.set(x, 4.9, z);
        scene.add(cap);
      });

      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), bulbMat);
      orb.position.set(0, 5.2, z);
      scene.add(orb);
      ceilingOrbs.push(orb);
    }

    // Huge Golden Entrance Doors (Hinged at Left & Right Pillars)
    const doorLeftPivot = new THREE.Group();
    doorLeftPivot.position.set(-2.35, 1.05, 4.2);
    const doorRightPivot = new THREE.Group();
    doorRightPivot.position.set(2.35, 1.05, 4.2);

    const doorGeo = new THREE.BoxGeometry(2.32, 4.5, 0.2);
    const doorLeftMesh = new THREE.Mesh(doorGeo, goldMat);
    doorLeftMesh.position.set(1.16, 0, 0);
    doorLeftMesh.castShadow = true;
    doorLeftMesh.userData = { isDoor: true };

    const doorRightMesh = new THREE.Mesh(doorGeo, goldMat);
    doorRightMesh.position.set(-1.16, 0, 0);
    doorRightMesh.castShadow = true;
    doorRightMesh.userData = { isDoor: true };

    // Inset dark ruby door accents
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x3b0f24, metalness: 0.5, roughness: 0.3 });
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(1.75, 3.6, 0.24), trimMat);
    trimL.position.set(1.16, 0, 0);
    trimL.userData = { isDoor: true };
    const trimR = new THREE.Mesh(new THREE.BoxGeometry(1.75, 3.6, 0.24), trimMat);
    trimR.position.set(-1.16, 0, 0);
    trimR.userData = { isDoor: true };

    doorLeftPivot.add(doorLeftMesh, trimL);
    doorRightPivot.add(doorRightMesh, trimR);
    scene.add(doorLeftPivot, doorRightPivot);

    // Archway Crown Frame above Entrance Doors
    const archCrown = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.45, 0.35), goldMat);
    archCrown.position.set(0, 3.55, 4.2);
    scene.add(archCrown);

    // Central 3D Name Sculpture ("SUBHAM SMARANIKA ANGEL") inside Central Hall
    const sculptureGroup = new THREE.Group();
    sculptureGroup.position.set(0, 0.55, -2.5);
    scene.add(sculptureGroup);

    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.5, 0.65, 24),
      new THREE.MeshStandardMaterial({ color: 0x220c28, roughness: 0.3, metalness: 0.4 })
    );
    plinth.position.y = -1.42;
    plinth.receiveShadow = true;
    sculptureGroup.add(plinth);

    const plinthRim = new THREE.Mesh(new THREE.TorusGeometry(2.22, 0.055, 12, 48), goldMat);
    plinthRim.rotation.x = Math.PI / 2;
    plinthRim.position.y = -1.1;
    sculptureGroup.add(plinthRim);

    // Layered 3D Extrusion Stack for crisp Metallic Gold Lettering
    const nameTex = createGoldNameSculptureTexture(herName);
    const extrudedPlanes = [];
    const namePlaneGeo = new THREE.PlaneGeometry(5.6, 1.4);
    for (let layer = 0; layer < 8; layer += 1) {
      const mat = new THREE.MeshStandardMaterial({
        map: nameTex,
        transparent: true,
        alphaTest: 0.12,
        color: layer === 7 ? 0xfff3d1 : 0xb8893a,
        emissive: layer === 7 ? 0xd9a74a : 0x5c3c09,
        emissiveIntensity: layer === 7 ? 0.45 : 0.2,
        metalness: 0.9,
        roughness: 0.18,
      });
      const mesh = new THREE.Mesh(namePlaneGeo, mat);
      mesh.position.set(0, 0.15, (layer - 3.5) * 0.032);
      mesh.castShadow = layer === 7;
      sculptureGroup.add(mesh);
      extrudedPlanes.push(mesh);
    }

    // Rotating Golden Decorative Rings around Name Sculpture
    const decoRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.045, 14, 64), goldMat);
    const decoRing2 = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.035, 14, 64), goldMat);
    decoRing2.rotation.x = Math.PI / 3;
    sculptureGroup.add(decoRing1, decoRing2);

    // Floating Golden Particles
    const pCount = isMobile ? 180 : 380;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i += 1) {
      pPos[i * 3] = (Math.random() - 0.5) * 16;
      pPos[i * 3 + 1] = Math.random() * 6.5 - 0.8;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xfde68a, size: 0.08, transparent: true, opacity: 0.85 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const dom = renderer.domElement;

    const handleClick = (e) => {
      const rect = dom.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects([doorLeftMesh, doorRightMesh, trimL, trimR], false);
      if (hits.length > 0) {
        onClickDoorsRef.current?.();
      }
    };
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

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const open = doorsOpenRef.current;
      const bright = lightsBrightRef.current;

      // Animate Huge Golden Doors swinging open
      const targetAngleL = open ? -Math.PI * 0.52 : 0;
      const targetAngleR = open ? Math.PI * 0.52 : 0;
      doorLeftPivot.rotation.y += (targetAngleL - doorLeftPivot.rotation.y) * 0.06;
      doorRightPivot.rotation.y += (targetAngleR - doorRightPivot.rotation.y) * 0.06;

      // Rotate sculpture rings & gentle hover
      decoRing1.rotation.y = t * 0.45;
      decoRing1.rotation.x = Math.sin(t * 0.35) * 0.25;
      decoRing2.rotation.y = -t * 0.35;
      decoRing2.rotation.z = t * 0.28;
      sculptureGroup.rotation.y = Math.sin(t * 0.4) * 0.14;

      // Lights intensity ramp for Finale
      ambient.intensity += ((bright ? 1.65 : 0.75) - ambient.intensity) * 0.06;
      mainSpot.intensity += ((bright ? 7.5 : 4.2) - mainSpot.intensity) * 0.06;
      ceilingOrbs.forEach((o, idx) => {
        const sc = (bright ? 1.35 : 0.95) + Math.sin(t * 3 + idx) * 0.08;
        o.scale.setScalar(sc);
      });

      particles.rotation.y = t * 0.03;

      // Cinematic Camera Travel into Central Hall once doors open
      const targetCamZ = bright ? 2.4 : open ? 3.8 : 9.4;
      const targetCamY = bright ? 1.45 : open ? 1.55 : 2.25;
      camera.position.z += (targetCamZ - camera.position.z) * 0.04;
      camera.position.y += (targetCamY - camera.position.y) * 0.04;
      camera.position.x = Math.sin(t * 0.3) * 0.35;
      camera.lookAt(0, 0.7, -2.2);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('click', handleClick);
      window.removeEventListener('resize', onResize);
      floorTex.dispose();
      nameTex.dispose();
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
  }, [herName, reducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-label="3D Museum Grand Hall and Central Name Sculpture"
      className="h-[320px] w-full cursor-pointer sm:h-[430px] md:h-[480px]"
    />
  );
}
