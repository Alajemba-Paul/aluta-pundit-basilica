import * as THREE from 'three';
import { TECH_STACK } from '../data/museumData';

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createMarbleTexture(mode: 'light' | 'dark'): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size);
  const rand = seededRandom(mode === 'light' ? 42 : 99);

  // Base stone color
  ctx.fillStyle = mode === 'light' ? '#EAE1CE' : '#111622';
  ctx.fillRect(0, 0, size, size);

  // Soft tonal clouds
  for (let i = 0; i < 36; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 40 + rand() * 140;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    if (mode === 'light') {
      g.addColorStop(0, rand() > 0.5 ? 'rgba(247, 241, 227, 0.28)' : 'rgba(205, 185, 150, 0.22)');
      g.addColorStop(1, 'rgba(234, 225, 206, 0)');
    } else {
      g.addColorStop(0, rand() > 0.5 ? 'rgba(30, 40, 62, 0.35)' : 'rgba(8, 10, 15, 0.45)');
      g.addColorStop(1, 'rgba(17, 22, 34, 0)');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // Organic marble veining
  const veinCount = 18;
  for (let i = 0; i < veinCount; i++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    const steps = 12 + Math.floor(rand() * 16);
    for (let s = 0; s < steps; s++) {
      x += (rand() - 0.35) * 60;
      y += (rand() - 0.5) * 34;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      mode === 'light'
        ? `rgba(${155 + Math.floor(rand() * 40)}, ${130 + Math.floor(rand() * 35)}, ${95 + Math.floor(rand() * 25)}, ${0.12 + rand() * 0.16})`
        : `rgba(${180 + Math.floor(rand() * 45)}, ${150 + Math.floor(rand() * 35)}, ${75 + Math.floor(rand() * 35)}, ${0.08 + rand() * 0.14})`;
    ctx.lineWidth = 0.8 + rand() * 2.4;
    ctx.stroke();
  }

  // Tile grout lines (2x2 slab pattern with delicate gold inlay)
  ctx.strokeStyle =
    mode === 'light' ? 'rgba(166, 134, 58, 0.28)' : 'rgba(212, 175, 55, 0.2)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);
  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createGoldMosaicTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  const rand = seededRandom(777);

  ctx.fillStyle = '#5A4111';
  ctx.fillRect(0, 0, size, size);

  const tiles = 16;
  const step = size / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const shade = rand();
      const r = Math.floor(195 + shade * 55);
      const g = Math.floor(155 + shade * 55);
      const b = Math.floor(42 + shade * 45);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      const pad = 1.2 + rand() * 0.6;
      ctx.fillRect(x * step + pad, y * step + pad, step - pad * 2, step - pad * 2);

      // Subtle glint on selected tesserae
      if (rand() > 0.72) {
        ctx.fillStyle = 'rgba(255, 245, 200, 0.35)';
        ctx.fillRect(x * step + pad, y * step + pad, (step - pad * 2) * 0.45, (step - pad * 2) * 0.45);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5, 3);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createTerracottaTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size);
  const rand = seededRandom(313);

  ctx.fillStyle = '#E1D2BC';
  ctx.fillRect(0, 0, size, size);

  // Byzantine alternating stone & terracotta brick bands
  const rows = 16;
  const rowH = size / rows;
  for (let y = 0; y < rows; y++) {
    const isBrick = y % 4 === 0 || y % 4 === 2;
    ctx.fillStyle = isBrick
      ? `rgba(${142 + Math.floor(rand() * 20)}, ${64 + Math.floor(rand() * 14)}, ${46 + Math.floor(rand() * 12)}, 0.88)`
      : `rgba(${226 + Math.floor(rand() * 16)}, ${212 + Math.floor(rand() * 14)}, ${186 + Math.floor(rand() * 12)}, 0.94)`;
    ctx.fillRect(0, y * rowH + 1, size, rowH - 2);

    // Vertical masonry joints
    const cols = isBrick ? 8 : 4;
    const colW = size / cols;
    const offset = (y % 2) * (colW * 0.5);
    ctx.strokeStyle = 'rgba(92, 68, 48, 0.25)';
    ctx.lineWidth = 1.5;
    for (let x = -1; x <= cols; x++) {
      const px = x * colW + offset;
      ctx.beginPath();
      ctx.moveTo(px, y * rowH);
      ctx.lineTo(px, (y + 1) * rowH);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createMonogramTexture(monogram = 'PA'): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size);

  const bg = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size / 2);
  bg.addColorStop(0, '#3D2B0D');
  bg.addColorStop(0.7, '#22180A');
  bg.addColorStop(1, '#120C04');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Ornamental Byzantine ring
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.44, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(240, 208, 96, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.39, 0, Math.PI * 2);
  ctx.stroke();

  // Monogram
  ctx.fillStyle = '#F0D060';
  ctx.font = '700 180px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(monogram, size / 2, size / 2 + 8);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createClubCrestTexture(
  monogram: string,
  name: string,
  motto: string,
  primary: string,
  secondary: string,
): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = makeCanvas(size);

  // Dark obsidian slate backing
  ctx.fillStyle = '#141720';
  ctx.fillRect(0, 0, size, size);

  // Gold border
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, size - 36, size - 36);

  // Shield shape
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(size / 2, 74);
  ctx.lineTo(size / 2 + 125, 118);
  ctx.lineTo(size / 2 + 108, 260);
  ctx.quadraticCurveTo(size / 2, 345, size / 2, 345);
  ctx.quadraticCurveTo(size / 2, 345, size / 2 - 108, 260);
  ctx.lineTo(size / 2 - 125, 118);
  ctx.closePath();
  ctx.fillStyle = primary;
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = secondary;
  ctx.stroke();
  ctx.restore();

  // Shield monogram
  ctx.fillStyle = secondary;
  ctx.font = '700 64px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(monogram, size / 2, 206);

  // Label below shield
  ctx.fillStyle = '#F0D060';
  ctx.font = '600 28px Cinzel, Georgia, serif';
  ctx.fillText(name.toUpperCase(), size / 2, 398);

  ctx.fillStyle = 'rgba(244, 239, 230, 0.72)';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(motto, size / 2, 438);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createTechWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rich lapis/obsidian Byzantine mosaic backing
  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#121826');
  grad.addColorStop(0.5, '#1B2234');
  grad.addColorStop(1, '#121826');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Gold double frame
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 988, 476);
  ctx.strokeStyle = 'rgba(240, 208, 96, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, 956, 444);

  // Title
  ctx.fillStyle = '#F0D060';
  ctx.font = '700 36px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TECH STACK MOSAIC', 512, 92);

  ctx.fillStyle = 'rgba(240, 208, 96, 0.45)';
  ctx.fillRect(312, 114, 400, 2);

  // Render categories
  TECH_STACK.forEach((cat, idx) => {
    const startY = idx === 0 ? 172 : 338;
    ctx.fillStyle = '#E8DEC8';
    ctx.font = '600 22px Cinzel, Georgia, serif';
    ctx.fillText(cat.title.toUpperCase(), 512, startY);

    ctx.font = '500 24px Inter, sans-serif';
    const row1 = cat.items.slice(0, 5).join('   ·   ');
    const row2 = cat.items.slice(5).join('   ·   ');
    ctx.fillStyle = '#F0D060';
    ctx.fillText(row1, 512, startY + 46);
    if (row2) {
      ctx.fillText(row2, 512, startY + 86);
    }
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createInscriptionTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#18140E';
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 1000, 232);

  ctx.fillStyle = '#F0D060';
  ctx.font = '700 54px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.toUpperCase(), 512, 106);

  ctx.fillStyle = '#E8DEC8';
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText(subtitle, 512, 168);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
