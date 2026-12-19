import * as THREE from 'three';
import type { BookMotif, ChapterBook } from '../data/portfolioData';

function drawMotif(
  ctx: CanvasRenderingContext2D,
  motif: BookMotif,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;

  if (motif === 'rings') {
    [1, 0.68, 0.36].forEach((k, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r * k, 0, Math.PI * 2);
      ctx.globalAlpha = idx === 2 ? 0.95 : 0.55;
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(cx - r * 1.15, cy);
    ctx.lineTo(cx + r * 1.15, cy);
    ctx.globalAlpha = 0.35;
    ctx.stroke();
  } else if (motif === 'grid') {
    const step = r * 0.52;
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        ctx.globalAlpha = x === 0 && y === 0 ? 1 : 0.45;
        ctx.strokeRect(cx + x * step - 26, cy + y * step - 26, 52, 52);
      }
    }
  } else if (motif === 'bars') {
    const heights = [0.45, 0.72, 1.0, 1.28];
    heights.forEach((h, idx) => {
      ctx.globalAlpha = 0.35 + idx * 0.2;
      ctx.fillRect(cx - r + idx * (r * 0.56), cy + r * 0.6 - r * h, r * 0.36, r * h);
    });
  } else if (motif === 'cube') {
    ctx.globalAlpha = 0.72;
    ctx.strokeRect(cx - r * 0.6, cy - r * 0.6, r * 1.2, r * 1.2);
    ctx.globalAlpha = 0.42;
    ctx.strokeRect(cx - r * 0.32, cy - r * 0.32, r * 1.2, r * 1.2);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.6, cy - r * 0.6);
    ctx.lineTo(cx - r * 0.32, cy - r * 0.32);
    ctx.moveTo(cx + r * 0.6, cy - r * 0.6);
    ctx.lineTo(cx + r * 0.88, cy - r * 0.32);
    ctx.moveTo(cx - r * 0.6, cy + r * 0.6);
    ctx.lineTo(cx - r * 0.32, cy + r * 0.88);
    ctx.stroke();
  } else if (motif === 'star') {
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r : r * 0.32;
      const x = cx + Math.cos(ang) * rad;
      const y = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (motif === 'target') {
    ctx.globalAlpha = 0.68;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 1.15, cy);
    ctx.lineTo(cx + r * 1.15, cy);
    ctx.moveTo(cx, cy - r * 1.15);
    ctx.lineTo(cx, cy + r * 1.15);
    ctx.stroke();
  } else if (motif === 'tree') {
    const nodes: [number, number][] = [
      [0, -0.75],
      [-0.55, 0],
      [0.55, 0],
      [-0.85, 0.72],
      [-0.25, 0.72],
      [0.25, 0.72],
      [0.85, 0.72],
    ];
    const edges: [number, number][] = [
      [0, 1],
      [0, 2],
      [1, 3],
      [1, 4],
      [2, 5],
      [2, 6],
    ];
    ctx.globalAlpha = 0.52;
    edges.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(cx + nodes[a][0] * r, cy + nodes[a][1] * r);
      ctx.lineTo(cx + nodes[b][0] * r, cy + nodes[b][1] * r);
      ctx.stroke();
    });
    ctx.globalAlpha = 0.96;
    nodes.forEach(([nx, ny]) => {
      ctx.beginPath();
      ctx.arc(cx + nx * r, cy + ny * r, 15, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (motif === 'wave') {
    ctx.globalAlpha = 0.82;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      for (let t = -r; t <= r; t += 8) {
        const y = cy + k * 34 + Math.sin((t / r) * Math.PI * 1.5) * 24;
        if (t === -r) ctx.moveTo(cx + t, y);
        else ctx.lineTo(cx + t, y);
      }
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function createCoverTexture(
  ch: ChapterBook,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const W = 768;
  const H = 1152;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Rich cloth-bound base with subtle directional studio sheen
  ctx.fillStyle = ch.bg;
  ctx.fillRect(0, 0, W, H);
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, 'rgba(255,255,255,0.09)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.24)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle bookcloth weave lines
  ctx.fillStyle = 'rgba(255,255,255,0.018)';
  for (let y = 0; y < H; y += 6) {
    ctx.fillRect(0, y, W, 1);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.03)';
  for (let x = 0; x < W; x += 6) {
    ctx.fillRect(x, 0, 1, H);
  }

  // Spine French-groove crease on left edge
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(36, 0, 7, H);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(43, 0, 2, H);

  // Double gilt border frame
  ctx.strokeStyle = ch.accent;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(72, 58, W - 122, H - 116);
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 1;
  ctx.strokeRect(86, 72, W - 150, H - 144);
  ctx.globalAlpha = 1;

  // Volume number & year
  ctx.fillStyle = ch.accent;
  ctx.font = '600 25px "DM Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`VOLUME ${ch.num}`, 112, 134);

  ctx.textAlign = 'right';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText('2026', W - 88, 134);

  // Top hairline
  ctx.globalAlpha = 0.36;
  ctx.fillRect(112, 158, W - 200, 2);
  ctx.globalAlpha = 1;

  // Emblem
  drawMotif(ctx, ch.motif, W / 2 + 12, 420, 132, ch.accent);

  // Main Title (strictly bounded inside the inner gilt frame)
  ctx.fillStyle = ch.ink;
  ctx.textAlign = 'center';
  const words = ch.title.split(' ');
  const cx = W / 2 + 16;
  const maxTextW = W - 210;
  if (words.length === 1) {
    const size = ch.title.length > 10 ? 70 : ch.title.length > 7 ? 82 : 102;
    ctx.font = `400 ${size}px "Libre Caslon Display", Georgia, serif`;
    ctx.fillText(ch.title, cx, 744, maxTextW);
  } else {
    ctx.font = '400 80px "Libre Caslon Display", Georgia, serif';
    ctx.fillText(words[0], cx, 708, maxTextW);
    ctx.fillText(words.slice(1).join(' '), cx, 796, maxTextW);
  }

  // Subtitle
  ctx.fillStyle = ch.accent;
  ctx.font = '500 21px "DM Sans", sans-serif';
  ctx.fillText(ch.subtitle, cx, 876, maxTextW);

  // Footer rule & edition line
  ctx.globalAlpha = 0.35;
  ctx.fillRect(112, H - 154, W - 200, 2);
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = ch.ink;
  ctx.font = '500 19px "DM Sans", sans-serif';
  ctx.fillText('DOSSIER EDITION · OPEN CHAPTER', cx, H - 102);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createFlyleafTexture(
  ch: ChapterBook,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const W = 512;
  const H = 768;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f3ece0';
  ctx.fillRect(0, 0, W, H);

  // Fine archival paper border
  ctx.strokeStyle = 'rgba(28, 22, 16, 0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, W - 64, H - 64);

  ctx.fillStyle = '#6f5232';
  ctx.font = '600 16px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`VOLUME ${ch.num}`, W / 2, 128);

  ctx.fillStyle = '#1b1611';
  ctx.font = '400 48px "Libre Caslon Display", Georgia, serif';
  ctx.fillText(ch.title, W / 2, 196);

  ctx.fillStyle = 'rgba(27, 22, 17, 0.35)';
  ctx.fillRect(W / 2 - 48, 226, 96, 1.5);

  // Editorial simulated lines of text on the opened title page
  ctx.fillStyle = 'rgba(27, 22, 17, 0.24)';
  for (let i = 0; i < 12; i++) {
    const lineW = i === 11 ? 180 : 300 + ((i * 37) % 44) - 22;
    ctx.fillRect(W / 2 - lineW / 2, 286 + i * 28, lineW, 4);
  }

  ctx.fillStyle = '#6f5232';
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillText('2026 EDITION', W / 2, H - 72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSpineTexture(
  ch: ChapterBook,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = ch.spine;
  ctx.fillRect(0, 0, 192, 1024);

  // Raised gold binding bands
  ctx.fillStyle = ch.accent;
  [84, 104, 920, 940].forEach((y) => {
    ctx.globalAlpha = 0.72;
    ctx.fillRect(16, y, 160, 4);
  });
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(96, 512);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = ch.ink;
  ctx.font = '500 38px "Libre Caslon Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${ch.num}  ·  ${ch.title}`, 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createPagesTexture(vertical: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#efe7d6';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 256; i += 2) {
    const shade = 0.045 + ((i * 19) % 13) * 0.008;
    ctx.fillStyle = `rgba(116, 94, 62, ${shade})`;
    if (vertical) ctx.fillRect(i, 0, 1, 256);
    else ctx.fillRect(0, i, 256, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSoftDiscTexture(
  innerRgba: string,
  outerRgba: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(1, outerRgba);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
