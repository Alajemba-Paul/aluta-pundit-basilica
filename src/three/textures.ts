import * as THREE from 'three';
import { TECH_STACK } from '../data/museumData';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(w = 512, h = w): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureRepeat(tex: THREE.CanvasTexture, rx: number, ry: number, isColor = true) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Stoned Byzantine mosaic floor PBR: veined travertine, porphyry red & antique-gold inlays */
export function createFloorPBR(mode: 'dark' | 'light'): PBRTextureSet {
  const size = 512;
  const [cMap, ctx] = makeCanvas(size);
  const [cBump, bCtx] = makeCanvas(size);
  const [cRough, rCtx] = makeCanvas(size);
  const rand = seededRandom(mode === 'dark' ? 108 : 212);

  // Base travertine / obsidian marble
  ctx.fillStyle = mode === 'dark' ? '#171310' : '#E2D7C5';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#B8B8B8';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = mode === 'dark' ? '#484848' : '#5E5E5E';
  rCtx.fillRect(0, 0, size, size);

  // Soft tonal mineral clouds
  for (let i = 0; i < 42; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 45 + rand() * 140;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    if (mode === 'dark') {
      g.addColorStop(0, rand() > 0.5 ? 'rgba(42, 34, 26, 0.34)' : 'rgba(12, 10, 8, 0.45)');
      g.addColorStop(1, 'rgba(23, 19, 16, 0)');
    } else {
      g.addColorStop(0, rand() > 0.5 ? 'rgba(244, 238, 227, 0.35)' : 'rgba(190, 174, 148, 0.25)');
      g.addColorStop(1, 'rgba(226, 215, 197, 0)');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // Organic veining
  for (let i = 0; i < 20; i++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 14; s++) {
      x += (rand() - 0.35) * 56;
      y += (rand() - 0.5) * 32;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      mode === 'dark'
        ? `rgba(176, 142, 68, ${0.06 + rand() * 0.1})`
        : `rgba(110, 88, 62, ${0.09 + rand() * 0.12})`;
    ctx.lineWidth = 0.8 + rand() * 2;
    ctx.stroke();
  }

  // Subtle porphyry-red diamond corner inlays
  const drawDiamond = (cx: number, cy: number, rad: number) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - rad);
    ctx.lineTo(cx + rad, cy);
    ctx.lineTo(cx, cy + rad);
    ctx.lineTo(cx - rad, cy);
    ctx.closePath();
    ctx.fillStyle = mode === 'dark' ? '#3B1B18' : '#7A382E';
    ctx.fill();
    ctx.strokeStyle = '#C9A234';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Slightly recessed inlay in bump map
    bCtx.save();
    bCtx.beginPath();
    bCtx.moveTo(cx, cy - rad);
    bCtx.lineTo(cx + rad, cy);
    bCtx.lineTo(cx, cy + rad);
    bCtx.lineTo(cx - rad, cy);
    bCtx.closePath();
    bCtx.strokeStyle = '#555555';
    bCtx.lineWidth = 5;
    bCtx.stroke();
    bCtx.restore();

    // Gold border gleams smoother
    rCtx.save();
    rCtx.beginPath();
    rCtx.moveTo(cx, cy - rad);
    rCtx.lineTo(cx + rad, cy);
    rCtx.lineTo(cx, cy + rad);
    rCtx.lineTo(cx - rad, cy);
    rCtx.closePath();
    rCtx.strokeStyle = '#202020';
    rCtx.lineWidth = 4;
    rCtx.stroke();
    rCtx.restore();
  };

  drawDiamond(size / 2, size / 2, 42);
  drawDiamond(0, 0, 34);
  drawDiamond(size, 0, 34);
  drawDiamond(0, size, 34);
  drawDiamond(size, size, 34);

  // Slab grout seams (color + bump + matte roughness)
  const strokeGrid = (c: CanvasRenderingContext2D, color: string, width: number) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.strokeRect(1, 1, size - 2, size - 2);
    c.beginPath();
    c.moveTo(size / 2, 0);
    c.lineTo(size / 2, size);
    c.moveTo(0, size / 2);
    c.lineTo(size, size / 2);
    c.stroke();
  };

  strokeGrid(ctx, mode === 'dark' ? 'rgba(212, 175, 55, 0.22)' : 'rgba(130, 102, 52, 0.26)', 2.5);
  strokeGrid(bCtx, '#383838', 5);
  strokeGrid(rCtx, '#E0E0E0', 4);

  return {
    map: configureRepeat(new THREE.CanvasTexture(cMap), 8, 8, true),
    bumpMap: configureRepeat(new THREE.CanvasTexture(cBump), 8, 8, false),
    roughnessMap: configureRepeat(new THREE.CanvasTexture(cRough), 8, 8, false),
  };
}

/** Large irregular limestone ashlar — reads as stone, not timber siding. */
export function createStoneWallPBR(): PBRTextureSet {
  const size = 512;
  const [cMap, ctx] = makeCanvas(size);
  const [cBump, bCtx] = makeCanvas(size);
  const [cRough, rCtx] = makeCanvas(size);
  const rand = seededRandom(505);

  ctx.fillStyle = '#6E6254';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#303030';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#C8C8C8';
  rCtx.fillRect(0, 0, size, size);

  let y = 0;
  while (y < size) {
    const rowH = 46 + Math.floor(rand() * 38);
    let x = -(rand() * 40);
    while (x < size) {
      const colW = 70 + Math.floor(rand() * 110);
      const tone = rand();
      const r = Math.floor(148 + tone * 38);
      const g = Math.floor(136 + tone * 32);
      const b = Math.floor(118 + tone * 28);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
      for (let s = 0; s < 18; s++) {
        ctx.fillStyle = `rgba(70, 58, 42, ${rand() * 0.12})`;
        ctx.fillRect(x + rand() * colW, y + rand() * rowH, 2, 2);
      }
      const bump = Math.floor(150 + tone * 70);
      bCtx.fillStyle = `rgb(${bump},${bump},${bump})`;
      bCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
      const rough = Math.floor(140 + rand() * 70);
      rCtx.fillStyle = `rgb(${rough},${rough},${rough})`;
      rCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
      x += colW;
    }
    y += rowH;
  }

  return {
    map: configureRepeat(new THREE.CanvasTexture(cMap), 2.2, 1.4, true),
    bumpMap: configureRepeat(new THREE.CanvasTexture(cBump), 2.2, 1.4, false),
    roughnessMap: configureRepeat(new THREE.CanvasTexture(cRough), 2.2, 1.4, false),
  };
}

/** Veined museum marble for plinths and columns. */
export function createMarblePBR(seed = 91): PBRTextureSet {
  const size = 512;
  const [cMap, ctx] = makeCanvas(size);
  const [cBump, bCtx] = makeCanvas(size);
  const [cRough, rCtx] = makeCanvas(size);
  const rand = seededRandom(seed);

  const base = ctx.createLinearGradient(0, 0, size, size);
  base.addColorStop(0, '#E7DCCB');
  base.addColorStop(0.5, '#D7C8B0');
  base.addColorStop(1, '#C9B79A');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#A0A0A0';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#6A6A6A';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 18; s++) {
      x += (rand() - 0.5) * 70;
      y += (rand() - 0.42) * 28;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(92, 72, 52, ${0.18 + rand() * 0.28})`;
    ctx.lineWidth = 0.6 + rand() * 2.4;
    ctx.stroke();
    bCtx.strokeStyle = `rgba(40,40,40,${0.35 + rand() * 0.4})`;
    bCtx.lineWidth = ctx.lineWidth + 1;
    bCtx.stroke();
  }

  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = `rgba(255,255,255,${rand() * 0.08})`;
    ctx.fillRect(x, y, 1, 1);
  }

  return {
    map: configureRepeat(new THREE.CanvasTexture(cMap), 1, 1, true),
    bumpMap: configureRepeat(new THREE.CanvasTexture(cBump), 1, 1, false),
    roughnessMap: configureRepeat(new THREE.CanvasTexture(cRough), 1, 1, false),
  };
}

/** Shimmering Byzantine gold tesserae dome mosaic PBR */
export function createGoldMosaicPBR(): PBRTextureSet {
  const size = 256;
  const [cMap, ctx] = makeCanvas(size);
  const [cBump, bCtx] = makeCanvas(size);
  const [cRough, rCtx] = makeCanvas(size);
  const rand = seededRandom(777);

  ctx.fillStyle = '#4A340E';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#2A2A2A';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#D0D0D0';
  rCtx.fillRect(0, 0, size, size);

  const tiles = 16;
  const step = size / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const shade = rand();
      const r = Math.floor(192 + shade * 55);
      const g = Math.floor(150 + shade * 56);
      const b = Math.floor(42 + shade * 42);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      const pad = 1.2 + rand() * 0.5;
      ctx.fillRect(x * step + pad, y * step + pad, step - pad * 2, step - pad * 2);

      const bv = Math.floor(185 + shade * 60);
      bCtx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
      bCtx.fillRect(x * step + pad, y * step + pad, step - pad * 2, step - pad * 2);

      const rv = Math.floor(42 + rand() * 78);
      rCtx.fillStyle = `rgb(${rv}, ${rv}, ${rv})`;
      rCtx.fillRect(x * step + pad, y * step + pad, step - pad * 2, step - pad * 2);
    }
  }

  return {
    map: configureRepeat(new THREE.CanvasTexture(cMap), 6, 3, true),
    bumpMap: configureRepeat(new THREE.CanvasTexture(cBump), 6, 3, false),
    roughnessMap: configureRepeat(new THREE.CanvasTexture(cRough), 6, 3, false),
  };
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

  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.44, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#F0D060';
  ctx.font = '700 180px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(monogram, size / 2, size / 2 + 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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

  ctx.fillStyle = '#15120F';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 12;
  ctx.strokeRect(18, 18, size - 36, size - 36);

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

  ctx.fillStyle = secondary;
  ctx.font = '700 62px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(monogram, size / 2, 206);

  ctx.fillStyle = '#F0D060';
  ctx.font = '600 28px Cinzel, Georgia, serif';
  ctx.fillText(name.toUpperCase(), size / 2, 398);

  ctx.fillStyle = 'rgba(244, 238, 227, 0.72)';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(motto, size / 2, 438);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTechWallTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 512);

  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#14100D');
  grad.addColorStop(0.5, '#1F1914');
  grad.addColorStop(1, '#14100D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 988, 476);
  ctx.strokeStyle = 'rgba(240, 208, 96, 0.42)';
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, 956, 444);

  ctx.fillStyle = '#F0D060';
  ctx.font = '700 36px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TECH STACK MOSAIC', 512, 92);

  ctx.fillStyle = 'rgba(240, 208, 96, 0.4)';
  ctx.fillRect(312, 114, 400, 2);

  TECH_STACK.forEach((cat, idx) => {
    const startY = idx === 0 ? 172 : 338;
    ctx.fillStyle = '#F5EFE6';
    ctx.font = '600 21px Cinzel, Georgia, serif';
    ctx.fillText(cat.title.toUpperCase(), 512, startY);

    ctx.font = '500 24px Inter, sans-serif';
    const row1 = cat.items.slice(0, 5).join('   ·   ');
    const row2 = cat.items.slice(5).join('   ·   ');
    ctx.fillStyle = '#D4AF37';
    ctx.fillText(row1, 512, startY + 46);
    if (row2) ctx.fillText(row2, 512, startY + 86);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createArchPlaqueTexture(label: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 128);
  ctx.fillStyle = '#15120F';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = '#F5EFE6';
  ctx.font = '600 38px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label.toUpperCase(), 256, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createVisitorPlaqueTexture(name: string, message: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 224);
  ctx.fillStyle = '#18130E';
  ctx.fillRect(0, 0, 512, 224);
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 204);
  ctx.strokeStyle = 'rgba(240, 208, 96, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 468, 180);

  ctx.fillStyle = '#F0D060';
  ctx.font = '600 28px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(name.slice(0, 28), 256, 76);

  ctx.fillStyle = 'rgba(245, 239, 230, 0.85)';
  ctx.font = 'italic 22px Georgia, serif';
  const line = (message || 'Visited the Basilica.').slice(0, 42);
  ctx.fillText(`“${line}${message.length > 42 ? '…' : ''}”`, 256, 136);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
