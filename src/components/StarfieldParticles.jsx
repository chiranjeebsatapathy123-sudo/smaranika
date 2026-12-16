import React, { useEffect, useRef } from 'react';

export default function StarfieldParticles({ intensity = 'normal' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animationId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = intensity === 'high' ? 105 : 75;
    const particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.9 + 0.5,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -Math.random() * 0.22 - 0.05,
      alpha: Math.random() * 0.65 + 0.22,
      twinkleSpeed: Math.random() * 0.024 + 0.008,
      phase: Math.random() * Math.PI * 2,
      isGold: Math.random() > 0.22,
      isConstellationNode: idx < 18,
    }));

    // Floating night clouds
    const clouds = Array.from({ length: 5 }, (_, idx) => ({
      x: (idx / 5) * width,
      y: height * (0.16 + (idx % 3) * 0.26),
      rx: Math.max(220, width * 0.24),
      ry: Math.max(70, height * 0.11),
      vx: 0.12 + (idx % 2) * 0.08,
      hue: idx % 2 === 0 ? '85, 28, 120' : '184, 137, 58',
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Soft floating night clouds for 3D atmospheric depth
      for (const c of clouds) {
        c.x += c.vx;
        if (c.x - c.rx > width) {
          c.x = -c.rx;
        }
        const grad = ctx.createRadialGradient(c.x, c.y, 12, c.x, c.y, c.rx);
        grad.addColorStop(0, `rgba(${c.hue}, 0.09)`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(1, c.ry / c.rx);
        ctx.beginPath();
        ctx.arc(0, 0, c.rx, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.restore();
        ctx.fillStyle = grad;
        ctx.fillRect(c.x - c.rx, c.y - c.ry, c.rx * 2, c.ry * 2);
      }

      // Constellation connections among bright anchor stars
      const anchors = particles.filter((p) => p.isConstellationNode);
      ctx.lineWidth = 0.65;
      for (let i = 0; i < anchors.length; i += 1) {
        for (let j = i + 1; j < anchors.length; j += 1) {
          const dx = anchors[i].x - anchors[j].x;
          const dy = anchors[i].y - anchors[j].y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 34000) {
            const lineAlpha = (1 - distSq / 34000) * 0.18;
            ctx.beginPath();
            ctx.moveTo(anchors[i].x, anchors[i].y);
            ctx.lineTo(anchors[j].x, anchors[j].y);
            ctx.strokeStyle = `rgba(230, 194, 122, ${lineAlpha})`;
            ctx.stroke();
          }
        }
      }

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.twinkleSpeed;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const opacity = Math.max(0.1, p.alpha * (0.6 + 0.4 * Math.sin(p.phase)));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.isGold
          ? `rgba(230, 194, 122, ${opacity})`
          : `rgba(248, 195, 212, ${opacity * 0.85})`;
        ctx.fill();

        if (p.r > 1.7) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.8, 0, Math.PI * 2);
          ctx.fillStyle = p.isGold
            ? `rgba(230, 194, 122, ${opacity * 0.14})`
            : `rgba(217, 83, 132, ${opacity * 0.12})`;
          ctx.fill();
        }
      }
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [intensity]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} className="h-full w-full" />
      <div
        className="absolute -top-32 left-1/2 h-[540px] w-[960px] -translate-x-1/2 opacity-50 blur-3xl"
        style={{
          background:
            'conic-gradient(from 165deg at 50% 8%, transparent 0deg, rgba(230,194,122,0.14) 16deg, transparent 34deg, rgba(168,85,247,0.1) 52deg, transparent 76deg)',
        }}
      />
    </div>
  );
}
