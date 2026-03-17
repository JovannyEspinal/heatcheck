"use client";

import { useEffect, useRef } from "react";

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  heat: number;
  targetHeat: number;
  size: number;
  connections: number[];
}

const NODE_COUNT = 90;
const CONNECTION_DISTANCE = 160;

// Light mode: warm gray → orange/red
function heatColorLight(heat: number): string {
  const r = Math.round(180 + heat * 75);
  const g = Math.round(180 - heat * 120);
  const b = Math.round(180 - heat * 160);
  return `rgb(${r},${g},${b})`;
}

function heatEdgeColorLight(heat: number): string {
  const alpha = 0.05 + heat * 0.25;
  const r = Math.round(180 + heat * 75);
  const g = Math.round(180 - heat * 120);
  const b = Math.round(180 - heat * 160);
  return `rgba(${r},${g},${b},${alpha})`;
}

// Dark mode: cool slate-blue → amber → orange → red
function heatColorDark(heat: number): string {
  if (heat < 0.4) {
    // Cool: slate blue-gray
    const t = heat / 0.4;
    const r = Math.round(60 + t * 80);
    const g = Math.round(70 + t * 50);
    const b = Math.round(100 + t * 20);
    return `rgb(${r},${g},${b})`;
  } else {
    // Hot: amber → orange → red
    const t = (heat - 0.4) / 0.6;
    const r = Math.round(200 + t * 55);
    const g = Math.round(120 - t * 90);
    const b = Math.round(20 - t * 20);
    return `rgb(${r},${Math.max(0, g)},${Math.max(0, b)})`;
  }
}

function heatEdgeColorDark(heat: number): string {
  if (heat < 0.3) {
    return `rgba(100, 120, 180, ${0.04 + heat * 0.1})`;
  }
  const t = (heat - 0.3) / 0.7;
  const r = Math.round(200 + t * 55);
  const g = Math.round(120 - t * 100);
  return `rgba(${r},${Math.max(0, g)},20,${0.1 + heat * 0.35})`;
}

export default function NetworkBackground({ dark = false }: { dark?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef<Node[]>([]);
  const animFrameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Init nodes
    nodesRef.current = Array.from({ length: NODE_COUNT }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      heat: Math.random() * 0.2,
      targetHeat: Math.random() * 0.2,
      size: 2 + Math.random() * 3,
      connections: [],
    }));

    // Randomly propagate heat waves
    const propagateHeat = () => {
      const nodes = nodesRef.current;

      // Fire 2 seeds simultaneously for more coverage
      const seedCount = 2;
      for (let s = 0; s < seedCount; s++) {
        const seed = Math.floor(Math.random() * nodes.length);
        nodes[seed].targetHeat = 0.8 + Math.random() * 0.2;

        // First degree neighbors
        nodes[seed].connections.forEach((ni, i) => {
          setTimeout(() => {
            if (nodes[ni]) {
              nodes[ni].targetHeat = 0.5 + Math.random() * 0.3;
              // Second degree
              nodes[ni].connections.forEach((nj, j) => {
                setTimeout(() => {
                  if (nodes[nj]) {
                    nodes[nj].targetHeat = 0.25 + Math.random() * 0.25;
                  }
                }, j * 60 + 200);
              });
            }
          }, i * 50 + s * 100);
        });
      }

      // Cool down to a calm baseline
      setTimeout(() => {
        nodes.forEach((n) => {
          n.targetHeat = 0.05 + Math.random() * 0.15;
        });
      }, 3200);
    };

    const heatInterval = setInterval(propagateHeat, 3500);
    setTimeout(propagateHeat, 500);

    const draw = () => {
      const nodes = nodesRef.current;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Update positions
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < 0 || node.x > w) node.vx *= -1;
        if (node.y < 0 || node.y > h) node.vy *= -1;
        node.heat += (node.targetHeat - node.heat) * 0.04;
      });

      // Build connections
      nodes.forEach((node) => (node.connections = []));
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECTION_DISTANCE) {
            nodes[i].connections.push(j);
            nodes[j].connections.push(i);
          }
        }
      }

      const heatCol = dark ? heatColorDark : heatColorLight;
      const edgeCol = dark ? heatEdgeColorDark : heatEdgeColorLight;

      // Draw edges
      for (let i = 0; i < nodes.length; i++) {
        nodes[i].connections.forEach((j) => {
          if (j > i) {
            const combinedHeat = (nodes[i].heat + nodes[j].heat) / 2;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = edgeCol(combinedHeat);
            ctx.lineWidth = 0.8 + combinedHeat * 1.5;
            ctx.stroke();
          }
        });
      }

      // Draw nodes
      nodes.forEach((node) => {
        const glowThreshold = dark ? 0.3 : 0.35;
        const glowIntensity = dark ? 0.6 : 0.35;
        const glowRadius = dark ? node.size * 10 : node.size * 7;
        const glowColor = dark ? "255, 120, 20" : "255, 100, 30";

        if (node.heat > glowThreshold) {
          const gradient = ctx.createRadialGradient(
            node.x, node.y, 0,
            node.x, node.y, glowRadius
          );
          gradient.addColorStop(0, `rgba(${glowColor}, ${node.heat * glowIntensity})`);
          gradient.addColorStop(1, `rgba(${glowColor}, 0)`);
          ctx.beginPath();
          ctx.arc(node.x, node.y, glowRadius, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.size + node.heat * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = heatCol(node.heat);
        ctx.fill();
      });

      animFrameRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      clearInterval(heatInterval);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ opacity: dark ? 0.85 : 0.6 }}
    />
  );
}
