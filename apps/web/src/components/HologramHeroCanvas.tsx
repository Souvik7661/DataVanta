import React, { useEffect, useRef } from 'react';

export const HologramHeroCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let animId: number;
    let w = (canvas.width = canvas.parentElement?.clientWidth || 600);
    let h = (canvas.height = canvas.parentElement?.clientHeight || 450);
    const onResize = () => {
      if (!canvas) return;
      w = canvas.width = canvas.parentElement?.clientWidth || 600;
      h = canvas.height = canvas.parentElement?.clientHeight || 450;
    };
    window.addEventListener('resize', onResize);
    const particles = Array.from({ length: 40 }, () => ({
      x: (Math.random() - 0.5) * 350,
      y: (Math.random() - 0.5) * 180,
      z: Math.random() * 250,
      size: Math.random() * 2 + 0.8,
      speed: Math.random() * 0.012 + 0.005,
      angle: Math.random() * Math.PI * 2,
    }));
    let t = 0;
    const render = () => {
      t += 0.02;
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.52;
      const cy = h * 0.52;
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 220);
      glow.addColorStop(0, 'rgba(229, 154, 36, 0.3)');
      glow.addColorStop(0.5, 'rgba(180, 83, 9, 0.12)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(cx, cy);
      for (let r = 0; r < 3; r++) {
        const rad = 120 + r * 45;
        ctx.beginPath();
        ctx.ellipse(0, 55, rad, rad * 0.4, -0.15, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(229, 154, 36, ${0.18 - r * 0.04})`;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([6, 10]);
        ctx.stroke();
        const na = t * (0.8 - r * 0.2) + r * 2;
        const nx = Math.cos(na) * rad;
        const ny = 55 + Math.sin(na) * (rad * 0.4);
        ctx.beginPath();
        ctx.arc(nx, ny, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.shadowColor = '#e59a24';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(229, 154, 36, 0.2)';
      ctx.lineWidth = 1;
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 32, 110 + i * 6);
        ctx.lineTo(i * 38 + 50, 25 + i * 3);
        ctx.stroke();
      }
      for (let j = 0; j <= 5; j++) {
        ctx.beginPath();
        ctx.moveTo(-140 + j * 12, 65 + j * 10);
        ctx.lineTo(140 + j * 10, 65 + j * 10);
        ctx.stroke();
      }
      // Laptop Base
      ctx.fillStyle = 'rgba(20, 21, 26, 0.9)';
      ctx.strokeStyle = 'rgba(229, 154, 36, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-100, 75);
      ctx.lineTo(65, 65);
      ctx.lineTo(120, 105);
      ctx.lineTo(-45, 115);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Trackpad
      ctx.strokeStyle = 'rgba(229, 154, 36, 0.35)';
      ctx.strokeRect(-8, 92, 40, 14);
      // Display Screen
      const sf = Math.sin(t) * 3.5;
      ctx.fillStyle = 'rgba(16, 17, 22, 0.92)';
      ctx.strokeStyle = 'rgba(229, 154, 36, 0.85)';
      ctx.beginPath();
      ctx.moveTo(-85, 65 + sf);
      ctx.lineTo(75, 55 + sf);
      ctx.lineTo(58, -55 + sf);
      ctx.lineTo(-102, -45 + sf);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Charts inside screen
      ctx.strokeStyle = 'rgba(229, 154, 36, 0.5)';
      for (let l = 0; l < 4; l++) {
        const ly = -18 + l * 16 + sf;
        ctx.beginPath();
        ctx.moveTo(-90, ly);
        ctx.lineTo(-18, ly - 4);
        ctx.stroke();
      }
      // 3D Floating Bar Chart
      const bbx = 8;
      const bby = 38 + sf;
      const bhs = [26, 44, 58, 35, 70];
      bhs.forEach((bh, idx) => {
        const bx = bbx + idx * 12;
        const ah = bh + Math.sin(t * 2 + idx) * 4;
        ctx.fillStyle = idx === 4 ? 'rgba(245, 158, 11, 0.9)' : 'rgba(217, 119, 6, 0.65)';
        ctx.fillRect(bx, bby - ah, 8, ah);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(bx, bby - ah - 2, 8, 2);
      });
      // Floating Donut Window (Top Left)
      const px = -118;
      const py = -28 + Math.sin(t + 1) * 5;
      ctx.fillStyle = 'rgba(18, 19, 24, 0.92)';
      ctx.strokeStyle = 'rgba(229, 154, 36, 0.5)';
      ctx.strokeRect(px - 38, py - 35, 68, 58);
      ctx.fillRect(px - 38, py - 35, 68, 58);
      ctx.beginPath();
      ctx.arc(px - 6, py - 5, 15, 0, Math.PI * 1.35);
      ctx.strokeStyle = '#e59a24';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px - 6, py - 5, 15, Math.PI * 1.35, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.stroke();
      ctx.lineWidth = 1.2;
      // Floating Line Window (Top Right)
      const kx = 98;
      const ky = -36 + Math.sin(t * 1.2) * 5;
      ctx.fillStyle = 'rgba(18, 19, 24, 0.92)';
      ctx.strokeStyle = 'rgba(229, 154, 36, 0.6)';
      ctx.strokeRect(kx - 35, ky - 35, 75, 65);
      ctx.fillRect(kx - 35, ky - 35, 75, 65);
      ctx.beginPath();
      ctx.moveTo(kx - 25, ky + 12);
      ctx.lineTo(kx - 12, ky - 4);
      ctx.lineTo(kx, ky + 4);
      ctx.lineTo(kx + 12, ky - 18);
      ctx.lineTo(kx + 25, ky - 12);
      ctx.strokeStyle = '#e59a24';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      // Particles
      particles.forEach((p) => {
        p.angle += p.speed;
        const px = Math.cos(p.angle) * (130 + p.z * 0.35);
        const py = Math.sin(p.angle) * 45 + (p.y + Math.sin(t + p.angle) * 12);
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.8)';
        ctx.shadowColor = '#e59a24';
        ctx.shadowBlur = 5;
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      ctx.restore();
      animId = requestAnimationFrame(render);
    };
    render();
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div className="relative w-full h-[400px] md:h-[480px] flex items-center justify-center overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#08080a] via-transparent to-transparent opacity-50" />
    </div>
  );
};
