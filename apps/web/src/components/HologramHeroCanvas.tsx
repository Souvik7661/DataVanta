import React, { useEffect, useRef } from 'react';

export const HologramHeroCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 640);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 480);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || 640;
      height = canvas.height = canvas.parentElement?.clientHeight || 480;
    };
    window.addEventListener('resize', handleResize);

    // Particle nodes
    const particleCount = 45;
    const particles: { x: number; y: number; z: number; size: number; speed: number; angle: number }[] = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: (Math.random() - 0.5) * 400,
        y: (Math.random() - 0.5) * 200,
        z: Math.random() * 300,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.015 + 0.005,
        angle: Math.random() * Math.PI * 2,
      });
    }

    let time = 0;

    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      const centerX = width * 0.55;
      const centerY = height * 0.52;

      // 1. Ambient Warm Golden Glow
      const glowGrad = ctx.createRadialGradient(centerX, centerY, 20, centerX, centerY, 240);
      glowGrad.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
      glowGrad.addColorStop(0.4, 'rgba(217, 119, 6, 0.12)');
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Concentric Orbit Rings
      ctx.save();
      ctx.translate(centerX, centerY);

      for (let r = 0; r < 3; r++) {
        const radius = 130 + r * 50;
        ctx.beginPath();
        ctx.ellipse(0, 60, radius, radius * 0.42, -0.15, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(217, 119, 6, ${0.18 - r * 0.04})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([8, 12]);
        ctx.stroke();

        // Pulsing orbit node on ring
        const nodeAngle = time * (0.8 - r * 0.2) + r * 2;
        const nx = Math.cos(nodeAngle) * radius;
        const ny = 60 + Math.sin(nodeAngle) * (radius * 0.42);
        ctx.beginPath();
        ctx.arc(nx, ny, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.setLineDash([]);

      // 3. 3D Isometric Base Grid Platform
      ctx.strokeStyle = 'rgba(217, 119, 6, 0.25)';
      ctx.lineWidth = 1;
      const gridCols = 8;
      const gridRows = 6;
      for (let i = -gridCols / 2; i <= gridCols / 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 36, 120 + i * 8);
        ctx.lineTo(i * 44 + 60, 30 + i * 4);
        ctx.stroke();
      }
      for (let j = 0; j <= gridRows; j++) {
        ctx.beginPath();
        ctx.moveTo(-160 + j * 15, 70 + j * 12);
        ctx.lineTo(160 + j * 12, 70 + j * 12);
        ctx.stroke();
      }

      // 4. Floating Holographic Laptop & Screen Panels
      // Base Keyboard Slab
      ctx.fillStyle = 'rgba(24, 25, 31, 0.85)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-110, 80);
      ctx.lineTo(70, 70);
      ctx.lineTo(130, 115);
      ctx.lineTo(-50, 125);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Keyboard Trackpad
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.strokeRect(-10, 100, 45, 16);

      // Angled Display Screen (Floating Upwards)
      const screenFloatY = Math.sin(time) * 4;
      ctx.fillStyle = 'rgba(18, 19, 24, 0.9)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.85)';
      ctx.beginPath();
      ctx.moveTo(-95, 70 + screenFloatY);
      ctx.lineTo(85, 60 + screenFloatY);
      ctx.lineTo(65, -60 + screenFloatY);
      ctx.lineTo(-115, -50 + screenFloatY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Screen Header bar
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.beginPath();
      ctx.moveTo(-112, -35 + screenFloatY);
      ctx.lineTo(68, -45 + screenFloatY);
      ctx.stroke();

      // Screen Data Lines & Visual Charts
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
      ctx.lineWidth = 1.5;
      for (let line = 0; line < 4; line++) {
        const ly = -20 + line * 18 + screenFloatY;
        ctx.beginPath();
        ctx.moveTo(-100, ly);
        ctx.lineTo(-20, ly - 5);
        ctx.stroke();
      }

      // 5. Floating 3D Bar Chart Visual (Holographic Projection)
      const barBaseX = 5;
      const barBaseY = 40 + screenFloatY;
      const barHeights = [28, 48, 62, 38, 75];
      barHeights.forEach((bh, idx) => {
        const bx = barBaseX + idx * 14;
        const animatedHeight = bh + Math.sin(time * 2 + idx) * 5;
        // Bar Front
        ctx.fillStyle = idx === 4 ? 'rgba(245, 158, 11, 0.85)' : 'rgba(217, 119, 6, 0.6)';
        ctx.fillRect(bx, barBaseY - animatedHeight, 9, animatedHeight);
        // Bar Glow Top
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(bx, barBaseY - animatedHeight - 2, 9, 2);
      });

      // 6. Floating Holographic Pie/Donut Chart Window (Top Left)
      const pieX = -130;
      const pieY = -30 + Math.sin(time + 1) * 6;
      ctx.fillStyle = 'rgba(20, 21, 26, 0.9)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
      ctx.strokeRect(pieX - 45, pieY - 40, 75, 65);
      ctx.fillRect(pieX - 45, pieY - 40, 75, 65);

      // Donut slice
      ctx.beginPath();
      ctx.arc(pieX - 8, pieY - 6, 18, 0, Math.PI * 1.4);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pieX - 8, pieY - 6, 18, Math.PI * 1.4, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.lineWidth = 1.5;

      // 7. Floating Analytical Card (Top Right)
      const cardX = 110;
      const cardY = -40 + Math.sin(time * 1.2) * 6;
      ctx.fillStyle = 'rgba(20, 21, 26, 0.9)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
      ctx.strokeRect(cardX - 40, cardY - 40, 85, 75);
      ctx.fillRect(cardX - 40, cardY - 40, 85, 75);

      // Mini sparkline in card
      ctx.beginPath();
      ctx.moveTo(cardX - 30, cardY + 15);
      ctx.lineTo(cardX - 15, cardY - 5);
      ctx.lineTo(cardX, cardY + 5);
      ctx.lineTo(cardX + 15, cardY - 20);
      ctx.lineTo(cardX + 30, cardY - 15);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 8. Dynamic Floating Golden Particles
      particles.forEach((p) => {
        p.angle += p.speed;
        const px = Math.cos(p.angle) * (140 + p.z * 0.4);
        const py = Math.sin(p.angle) * 50 + (p.y + Math.sin(time + p.angle) * 15);

        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.75)';
        ctx.shadowColor = '#d97706';
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="relative w-full h-[460px] md:h-[540px] flex items-center justify-center overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full block cursor-crosshair"
      />
      {/* Visual edge fade */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#070709] via-transparent to-transparent opacity-60" />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#070709] via-transparent to-[#070709] opacity-40" />
    </div>
  );
};
