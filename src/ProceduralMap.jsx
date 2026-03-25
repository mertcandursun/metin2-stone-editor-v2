import { useEffect, useRef } from "react";

function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)];
}

export function ProceduralMap({ mapId, color, size = 160, className, style }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const s = size;

    const seedVal = mapId.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    const rng = seededRandom(seedVal * 2654435761);
    const [br, bg, bb] = hexToRgb(color);

    // Base fill
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, s, s);

    // Terrain blobs
    for (let i = 0; i < 50; i++) {
      const x = rng() * s;
      const y = rng() * s;
      const r = rng() * (s * 0.2) + s * 0.05;
      const shade = (rng() - 0.4) * 50;
      const cr = Math.max(0, Math.min(255, br + shade));
      const cg = Math.max(0, Math.min(255, bg + shade + 5));
      const cb = Math.max(0, Math.min(255, bb + shade));
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `rgba(${cr},${cg},${cb},0.8)`);
      grad.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // Rivers
    for (let i = 0; i < 3; i++) {
      const pts = Array.from({length: 5}, () => [rng() * s, rng() * s]);
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      for (let j = 1; j < pts.length; j++) ctx.lineTo(...pts[j]);
      ctx.strokeStyle = rng() > 0.4 ? "rgba(30,90,160,0.5)" : "rgba(60,110,60,0.4)";
      ctx.lineWidth = rng() * 6 + 2;
      ctx.stroke();
    }

    // Highlight lines
    for (let i = 0; i < 20; i++) {
      const x1 = rng() * s, y1 = rng() * s;
      const x2 = x1 + (rng() - 0.5) * s * 0.4;
      const y2 = y1 + (rng() - 0.5) * s * 0.4;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = "rgba(255,255,255,0.07)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Grid
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) {
      const p = (i / 10) * s;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(s, p); ctx.stroke();
    }

    // Vignette
    const vig = ctx.createRadialGradient(s/2, s/2, s*0.2, s/2, s/2, s*0.8);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, s, s);

  }, [mapId, color, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className={className}
      style={style}
    />
  );
}
