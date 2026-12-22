import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

const canvasDimensionLimits = new WeakMap<
  WebGLRenderingContext | WebGL2RenderingContext,
  number
>();

function getCanvasPixelRatio(
  element: HTMLElement,
  context?: WebGLRenderingContext | WebGL2RenderingContext,
): number {
  const scale = window.visualViewport?.scale || 1;
  const requested = Math.min(window.devicePixelRatio || 1, 1.75) * scale;
  const width = Math.max(element.clientWidth, 1);
  const height = Math.max(element.clientHeight, 1);
  let maxDimension = 8192;
  if (context) {
    let limit = canvasDimensionLimits.get(context);
    if (limit === undefined) {
      limit = Math.min(
        maxDimension,
        context.getParameter(context.MAX_TEXTURE_SIZE),
        context.getParameter(context.MAX_RENDERBUFFER_SIZE),
      );
      canvasDimensionLimits.set(context, limit);
    }
    maxDimension = limit;
  }
  return Math.min(
    requested,
    maxDimension / Math.max(width, height),
    Math.sqrt(16_777_216 / (width * height)),
  );
}

function createCanvasResizeObserver(onResize: () => void) {
  const viewport = window.visualViewport;
  let frame = 0;
  let disconnected = false;
  const schedule = () => {
    if (frame || disconnected) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      onResize();
    });
  };
  const observer = new ResizeObserver(schedule);
  window.addEventListener('resize', schedule, { passive: true });
  viewport?.addEventListener('resize', schedule, { passive: true });
  return {
    observe(element: Element, options?: ResizeObserverOptions) {
      observer.observe(element, options);
    },
    unobserve(element: Element) {
      observer.unobserve(element);
    },
    disconnect() {
      disconnected = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
      viewport?.removeEventListener('resize', schedule);
    },
  };
}

function resolveOptions<T extends object>(defaults: T, options: Partial<T>): Partial<T> {
  const resolved: Partial<T> = {};
  for (const key of Object.keys(options) as (keyof T)[]) {
    const value = options[key];
    resolved[key] = value === undefined ? defaults[key] : value;
  }
  return resolved;
}

export interface WireframeObjectOptions {
  src?: string;
  lineColor?: string;
  lineWidth?: number;
  opacity?: number;
  creaseAngle?: number;
  hiddenLines?: number;
  topology?: number;
  nodes?: boolean;
  nodeSize?: number;
  nodeColor?: string;
  glow?: number;
  depthFade?: number;
  scan?: number;
  scanSpeed?: number;
  depth?: number;
  bevel?: number;
  background?: string;
  scale?: number;
  xOffset?: number;
  yOffset?: number;
  floatIntensity?: number;
  rotationIntensity?: number;
  floatSpeed?: number;
  orbit?: boolean;
  zoom?: boolean;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  fov?: number;
  cameraDistance?: number;
  dracoDecoderPath?: string;
  onLoad?: (() => void) | null;
  onError?: ((error: unknown) => void) | null;
}

export interface WireframeObjectElements {
  canvas: HTMLCanvasElement;
}

export interface WireframeObjectInstance {
  setOptions: (options: WireframeObjectOptions) => void;
  resize: () => void;
  destroy: () => void;
}

const DEFAULTS: Required<WireframeObjectOptions> = {
  src: '',
  lineColor: '',
  lineWidth: 1.15,
  opacity: 1,
  creaseAngle: 30,
  hiddenLines: 0.24,
  topology: 0.14,
  nodes: true,
  nodeSize: 2.35,
  nodeColor: '#D4AF37',
  glow: 0.65,
  depthFade: 0.5,
  scan: 0.85,
  scanSpeed: 1.15,
  depth: 0.16,
  bevel: 0.15,
  background: '',
  scale: 3,
  xOffset: 0,
  yOffset: 0,
  floatIntensity: 0.9,
  rotationIntensity: 1,
  floatSpeed: 1.8,
  orbit: true,
  zoom: false,
  autoRotate: true,
  autoRotateSpeed: 1.4,
  fov: 55,
  cameraDistance: 4,
  dracoDecoderPath: 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/',
  onLoad: null,
  onError: null,
};

const CAMERA_DIR = new THREE.Vector3(0, -0.8, 4).normalize();
const RASTER_SIZE = 224;
const ALPHA_THRESHOLD = 96;
const MAX_NODES = 480;
const SCAN_WIDTH = 0.09;
const EDGE_STRIDE = 13;
const NODE_STRIDE = 4;

function fitFov(fov: number, aspect: number): number {
  if (aspect >= 1) return fov;
  const half = THREE.MathUtils.degToRad(fov) / 2;
  const margin = 1 + 0.25 * (1 - aspect);
  return THREE.MathUtils.radToDeg(2 * Math.atan((Math.tan(half) * margin) / aspect));
}

const PREPASS_VERT = `precision highp float; uniform mat4 uModel; uniform mat4 uView; uniform mat4 uProj; in vec3 position; void main() { gl_Position = uProj * uView * uModel * vec4(position, 1.0); }`;
const PREPASS_FRAG = `precision highp float; out vec4 outColor; void main() { outColor = vec4(0.0); }`;

const LINE_VERT = `
precision highp float;
uniform mat4 uModel; uniform mat4 uView; uniform mat4 uProj; uniform mat3 uNormalMatrix;
uniform vec3 uCameraPos; uniform vec2 uResolution; uniform vec2 uBoundsY;
uniform float uLineWidth; uniform float uGlowRadius; uniform float uCreaseCos;
uniform float uTopology; uniform float uScan; uniform float uScanPos;
uniform float uCenterDist; uniform float uRadius; uniform float uDepthFade; uniform float uHidden;
in vec2 aCorner; in vec3 iStart; in vec3 iEnd; in vec3 iN1; in vec3 iN2; in float iCrease;
out vec2 vLocalW; out float vW; out float vLen; out float vWeight; out float vWidth; out float vScan; out float vFade;
void collapse() { gl_Position = vec4(2.0); vLocalW = vec2(0.0); vW = 1.0; vLen = 0.0; vWeight = 0.0; vWidth = 0.0; vScan = 0.0; vFade = 0.0; }
void main() {
  vec4 wa = uModel * vec4(iStart, 1.0);
  vec4 wb = uModel * vec4(iEnd, 1.0);
  vec3 n1 = normalize(uNormalMatrix * iN1);
  vec3 n2 = normalize(uNormalMatrix * iN2);
  vec3 toCam = uCameraPos - 0.5 * (wa.xyz + wb.xyz);
  float facing = dot(n1, toCam) * dot(n2, toCam);
  float boundary = 1.0 - step(-1.5, iCrease);
  float crease = max(boundary, 1.0 - step(uCreaseCos, iCrease));
  float silhouette = (1.0 - boundary) * (1.0 - step(0.0, facing));
  float feature = max(crease, silhouette);
  vec3 objPos = mix(iStart, iEnd, aCorner.x);
  float yNorm = (objPos.y - uBoundsY.x) / max(uBoundsY.y - uBoundsY.x, 1e-5);
  float scanD = (yNorm - uScanPos) / ${SCAN_WIDTH.toFixed(3)};
  float scan = uScan * exp(-scanD * scanD);
  float structural = 1.0 - step(0.99995, iCrease);
  float weight = uHidden > 0.5 ? feature : max(feature, structural * max(uTopology, scan * 0.4));
  if (weight <= 0.001) { collapse(); return; }
  float contour = max(boundary, silhouette);
  float width = uLineWidth * (feature > 0.5 ? mix(0.7, 1.0, contour) : 0.55);
  weight *= feature > 0.5 ? mix(0.85, 1.0, contour) : 1.0;
  vec4 va = uView * wa; vec4 vb = uView * wb;
  va.xyz *= 0.9985; vb.xyz *= 0.9985;
  vec4 ca = uProj * va; vec4 cb = uProj * vb;
  if (ca.w < 1e-3 || cb.w < 1e-3) { collapse(); return; }
  vec2 sa = (ca.xy / ca.w * 0.5 + 0.5) * uResolution;
  vec2 sb = (cb.xy / cb.w * 0.5 + 0.5) * uResolution;
  vec2 dir = sb - sa; float len = length(dir);
  vec2 d = len > 1e-4 ? dir / len : vec2(1.0, 0.0);
  vec2 nrm = vec2(-d.y, d.x);
  float halfW = max(width * 0.5, 0.5) + 1.0 + uGlowRadius;
  float along = aCorner.x * len + (aCorner.x * 2.0 - 1.0) * halfW;
  float across = aCorner.y * halfW;
  vec2 screen = sa + d * along + nrm * across;
  vec4 clip = aCorner.x < 0.5 ? ca : cb;
  gl_Position = vec4((screen / uResolution * 2.0 - 1.0) * clip.w, clip.z, clip.w);
  vLocalW = vec2(along, across) * clip.w; vW = clip.w; vLen = len; vWeight = weight; vWidth = width; vScan = scan;
  float viewDist = aCorner.x < 0.5 ? -va.z : -vb.z;
  float near01 = clamp((uCenterDist - viewDist) / max(uRadius, 1e-4) * 0.5 + 0.5, 0.0, 1.0);
  vFade = 1.0 - uDepthFade * (1.0 - near01);
}`;

const LINE_FRAG = `
precision highp float;
uniform vec4 uLineColor; uniform vec4 uAccent; uniform float uGlow; uniform float uGlowRadius;
uniform float uOpacity; uniform float uHidden; uniform float uDash;
in vec2 vLocalW; in float vW; in float vLen; in float vWeight; in float vWidth; in float vScan; in float vFade;
out vec4 outColor;
void main() {
  vec2 local = vLocalW / vW;
  float along = local.x;
  vec2 q = vec2(along - clamp(along, 0.0, vLen), local.y);
  float dist = length(q);
  float core = max(vWidth * 0.5, 0.5);
  float coverage = clamp(vWidth, 0.0, 1.0);
  float line = (1.0 - smoothstep(core - 0.5, core + 0.5, dist)) * coverage;
  float alpha;
  if (uHidden > 0.0) {
    float phase = fract(along / uDash);
    float soft = 1.0 / uDash;
    float dash = smoothstep(0.0, soft, phase) * (1.0 - smoothstep(0.5, 0.5 + soft, phase));
    alpha = line * dash * uHidden;
  } else {
    float halo = uGlowRadius > 0.0 ? exp(-dist * dist / (uGlowRadius * uGlowRadius * 0.3)) * uGlow * 0.2 : 0.0;
    alpha = max(line, halo) * (1.0 + vScan * 0.5);
  }
  alpha = clamp(alpha * vWeight * vFade * uOpacity * uLineColor.a, 0.0, 1.0);
  if (alpha < 0.002) discard;
  vec3 color = mix(uLineColor.rgb, uAccent.rgb, clamp(vScan * 0.9, 0.0, 1.0));
  outColor = vec4(color * alpha, alpha);
}`;

const NODE_VERT = `
precision highp float;
uniform mat4 uModel; uniform mat4 uView; uniform mat4 uProj; uniform vec2 uResolution;
uniform vec2 uBoundsY; uniform float uNodeSize; uniform float uGlow; uniform float uScan;
uniform float uScanPos; uniform float uCenterDist; uniform float uRadius; uniform float uDepthFade;
in vec2 aCorner; in vec3 iCenter; in float iWeight;
out vec2 vOffsetW; out float vW; out float vRadius; out float vScan; out float vFade;
void main() {
  vec4 v = uView * uModel * vec4(iCenter, 1.0); v.xyz *= 0.997;
  vec4 c = uProj * v;
  if (c.w < 1e-3) { gl_Position = vec4(2.0); vOffsetW = vec2(0.0); vW = 1.0; vRadius = 0.0; vScan = 0.0; vFade = 0.0; return; }
  float yNorm = (iCenter.y - uBoundsY.x) / max(uBoundsY.y - uBoundsY.x, 1e-5);
  float scanD = (yNorm - uScanPos) / ${SCAN_WIDTH.toFixed(3)};
  float scan = uScan * exp(-scanD * scanD);
  float radius = uNodeSize * mix(0.8, 1.2, clamp(iWeight, 0.0, 1.0)) * (1.0 + scan * 0.6);
  float extent = radius * (1.0 + 2.0 * uGlow) + 1.5;
  vec2 offset = aCorner * extent;
  gl_Position = vec4(c.xy + offset / uResolution * 2.0 * c.w, c.z, c.w);
  vOffsetW = offset * c.w; vW = c.w; vRadius = radius; vScan = scan;
  float near01 = clamp((uCenterDist + v.z) / max(uRadius, 1e-4) * 0.5 + 0.5, 0.0, 1.0);
  vFade = 1.0 - uDepthFade * (1.0 - near01);
}`;

const NODE_FRAG = `
precision highp float;
uniform vec4 uAccent; uniform float uGlow; uniform float uOpacity;
in vec2 vOffsetW; in float vW; in float vRadius; in float vScan; in float vFade;
out vec4 outColor;
void main() {
  float d = length(vOffsetW / vW);
  float core = 1.0 - smoothstep(vRadius - 0.75, vRadius + 0.75, d);
  float haloR = vRadius * (1.0 + 2.0 * uGlow) + 0.5;
  float fall = 1.0 - smoothstep(vRadius * 0.6, haloR, d);
  float halo = fall * fall * uGlow * (0.5 + vScan * 0.35);
  float hot = (1.0 - smoothstep(0.0, vRadius, d)) * 0.35 * core;
  vec3 color = mix(uAccent.rgb, vec3(1.0), hot);
  float alpha = clamp(max(core, halo) * vFade * uOpacity * uAccent.a, 0.0, 1.0);
  if (alpha < 0.002) discard;
  outColor = vec4(color * alpha, alpha);
}`;

function parseCssColor(value: string, fallback: string): [number, number, number, number] {
  const c = new THREE.Color();
  try {
    c.set(value || fallback);
  } catch {
    c.set(fallback);
  }
  return [c.r, c.g, c.b, 1];
}

function sniffKind(src: string): 'glb' | 'svg' | 'raster' | 'none' {
  if (!src) return 'none';
  const clean = src.split('?')[0].split('#')[0].toLowerCase();
  if (clean.endsWith('.glb') || clean.endsWith('.gltf')) return 'glb';
  if (clean.endsWith('.svg')) return 'svg';
  return 'raster';
}

interface ExtractedWire {
  edgeData: Float32Array;
  edgeCount: number;
  nodeData: Float32Array;
  nodeCount: number;
  prepassGeo: THREE.BufferGeometry;
  boundsY: [number, number];
  radius: number;
}

function extractWireFromObject(root: THREE.Object3D): ExtractedWire {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 1e-4);
  const normScale = 2.0 / maxDim;

  const positions: number[] = [];
  const edgeMap = new Map<
    string,
    { a: THREE.Vector3; b: THREE.Vector3; n1: THREE.Vector3; n2?: THREE.Vector3 }
  >();
  const vertCounts = new Map<string, { pos: THREE.Vector3; count: number }>();

  const keyVec = (v: THREE.Vector3) =>
    `${Math.round(v.x * 500)},${Math.round(v.y * 500)},${Math.round(v.z * 500)}`;

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
    const geom = obj.geometry;
    const posAttr = geom.getAttribute('position');
    if (!posAttr) return;
    const index = geom.getIndex();
    const triCount = index ? Math.floor(index.count / 3) : Math.floor(posAttr.count / 3);
    const mat = obj.matrixWorld;

    const getV = (idx: number) => {
      const v = new THREE.Vector3(posAttr.getX(idx), posAttr.getY(idx), posAttr.getZ(idx));
      v.applyMatrix4(mat).sub(center).multiplyScalar(normScale);
      return v;
    };

    for (let t = 0; t < triCount; t++) {
      const i0 = index ? index.getX(t * 3) : t * 3;
      const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;
      const v0 = getV(i0);
      const v1 = getV(i1);
      const v2 = getV(i2);
      const n = new THREE.Vector3().subVectors(v1, v0).cross(new THREE.Vector3().subVectors(v2, v0));
      if (n.lengthSq() < 1e-10) continue;
      n.normalize();

      positions.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);

      const verts = [v0, v1, v2];
      const keys = verts.map(keyVec);
      for (let e = 0; e < 3; e++) {
        const va = verts[e];
        const vb = verts[(e + 1) % 3];
        const ka = keys[e];
        const kb = keys[(e + 1) % 3];
        const ek = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
        const existing = edgeMap.get(ek);
        if (!existing) {
          edgeMap.set(ek, { a: va, b: vb, n1: n });
        } else if (!existing.n2) {
          existing.n2 = n;
        }
        const vc = vertCounts.get(ka);
        if (vc) vc.count++;
        else vertCounts.set(ka, { pos: va, count: 1 });
      }
    }
  });

  const edgeCount = edgeMap.size;
  const edgeData = new Float32Array(edgeCount * EDGE_STRIDE);
  let ei = 0;
  edgeMap.forEach((edge) => {
    const base = ei * EDGE_STRIDE;
    const crease = edge.n2 ? edge.n1.dot(edge.n2) : -2.0;
    const n2 = edge.n2 ?? edge.n1;
    edgeData[base + 0] = edge.a.x;
    edgeData[base + 1] = edge.a.y;
    edgeData[base + 2] = edge.a.z;
    edgeData[base + 3] = edge.b.x;
    edgeData[base + 4] = edge.b.y;
    edgeData[base + 5] = edge.b.z;
    edgeData[base + 6] = edge.n1.x;
    edgeData[base + 7] = edge.n1.y;
    edgeData[base + 8] = edge.n1.z;
    edgeData[base + 9] = n2.x;
    edgeData[base + 10] = n2.y;
    edgeData[base + 11] = n2.z;
    edgeData[base + 12] = crease;
    ei++;
  });

  const sortedNodes = Array.from(vertCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, MAX_NODES);
  const nodeData = new Float32Array(sortedNodes.length * NODE_STRIDE);
  const maxC = Math.max(sortedNodes[0]?.count ?? 1, 1);
  sortedNodes.forEach((n, idx) => {
    const base = idx * NODE_STRIDE;
    nodeData[base + 0] = n.pos.x;
    nodeData[base + 1] = n.pos.y;
    nodeData[base + 2] = n.pos.z;
    nodeData[base + 3] = n.count / maxC;
  });

  const prepassGeo = new THREE.BufferGeometry();
  prepassGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  prepassGeo.computeBoundingBox();
  const bb = prepassGeo.boundingBox!;
  const radius = Math.max(bb.getSize(new THREE.Vector3()).length() * 0.5, 0.5);

  return {
    edgeData,
    edgeCount,
    nodeData,
    nodeCount: sortedNodes.length,
    prepassGeo,
    boundsY: [bb.min.y, bb.max.y],
    radius,
  };
}

/** Trace a dark-on-light or transparent-background logo image into extruded 3D shapes */
async function loadRasterAsObject(src: string, depth: number, bevel: number): Promise<THREE.Object3D> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = (e) => reject(e);
    img.src = src;
  });

  const canvas = document.createElement('canvas');
  canvas.width = RASTER_SIZE;
  canvas.height = RASTER_SIZE;
  const ctx = canvas.getContext('2d')!;
  const scale = Math.min((RASTER_SIZE - 24) / img.width, (RASTER_SIZE - 24) / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, (RASTER_SIZE - dw) / 2, (RASTER_SIZE - dh) / 2, dw, dh);
  const data = ctx.getImageData(0, 0, RASTER_SIZE, RASTER_SIZE).data;

  // Detect whether image has transparent background or light background (e.g. Graben Labs JPG)
  let cornerAlphaSum = 0;
  let cornerLumaSum = 0;
  const corners = [0, RASTER_SIZE - 1, RASTER_SIZE * (RASTER_SIZE - 1), RASTER_SIZE * RASTER_SIZE - 1];
  for (const idx of corners) {
    const p = idx * 4;
    cornerAlphaSum += data[p + 3];
    cornerLumaSum += (data[p] + data[p + 1] + data[p + 2]) / 3;
  }
  const hasTransparency = cornerAlphaSum / 4 < 180;
  const isLightBg = !hasTransparency && cornerLumaSum / 4 > 170;

  // Downsample into crisp voxel blocks to produce authentic architectural wireframe edges
  const grid = 28;
  const cell = RASTER_SIZE / grid;
  const group = new THREE.Group();
  const boxGeo = new THREE.BoxGeometry(1 / grid, 1 / grid, depth * (1 + bevel * 0.4));

  for (let gy = 0; gy < grid; gy++) {
    for (let gx = 0; gx < grid; gx++) {
      let solidCount = 0;
      const sx = Math.floor(gx * cell);
      const sy = Math.floor(gy * cell);
      for (let y = sy; y < sy + cell; y += 2) {
        for (let x = sx; x < sx + cell; x += 2) {
          const p = (y * RASTER_SIZE + x) * 4;
          const a = data[p + 3];
          const luma = (data[p] + data[p + 1] + data[p + 2]) / 3;
          const filled = hasTransparency
            ? a > ALPHA_THRESHOLD
            : isLightBg
              ? luma < 145
              : luma > 110;
          if (filled) solidCount++;
        }
      }
      if (solidCount > (cell * cell) / 14) {
        const mesh = new THREE.Mesh(boxGeo);
        mesh.position.set(gx / grid - 0.5, 0.5 - gy / grid, 0);
        group.add(mesh);
      }
    }
  }

  if (group.children.length === 0) {
    // Fallback Byzantine architectural crystal
    group.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 1)));
  }
  return group;
}

async function loadSvgAsObject(src: string, depth: number, bevel: number): Promise<THREE.Object3D> {
  const loader = new SVGLoader();
  const data = await loader.loadAsync(src);
  const group = new THREE.Group();

  data.paths.forEach((path) => {
    const shapes = SVGLoader.createShapes(path);
    shapes.forEach((shape) => {
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: depth * 80,
        bevelEnabled: bevel > 0,
        bevelThickness: bevel * 10,
        bevelSize: bevel * 6,
        bevelSegments: 1,
        curveSegments: 6,
      });
      geo.scale(1, -1, 1);
      group.add(new THREE.Mesh(geo));
    });
  });

  if (group.children.length === 0) {
    group.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 1)));
  }
  return group;
}

function createWireframeObject(
  elements: WireframeObjectElements,
  initial: WireframeObjectOptions,
): WireframeObjectInstance {
  let opts: Required<WireframeObjectOptions> = {
    ...DEFAULTS,
    ...resolveOptions(DEFAULTS, initial),
  };

  const canvas = elements.canvas;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.autoClear = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(opts.fov, 1, 0.1, 100);
  camera.position.copy(CAMERA_DIR).multiplyScalar(opts.cameraDistance);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.enableZoom = opts.zoom;
  controls.enableRotate = opts.orbit;
  controls.autoRotate = opts.autoRotate;
  controls.autoRotateSpeed = opts.autoRotateSpeed;

  const pivot = new THREE.Group();
  scene.add(pivot);

  let currentWire: ExtractedWire | null = null;
  let prepassMesh: THREE.Mesh | null = null;
  let lineSolidMesh: THREE.Mesh | null = null;
  let lineHiddenMesh: THREE.Mesh | null = null;
  let nodeMesh: THREE.Mesh | null = null;

  const prepassMat = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: PREPASS_VERT,
    fragmentShader: PREPASS_FRAG,
    colorWrite: false,
    depthWrite: true,
    uniforms: {
      uModel: { value: new THREE.Matrix4() },
      uView: { value: new THREE.Matrix4() },
      uProj: { value: new THREE.Matrix4() },
    },
  });

  const makeLineMat = (hidden: number) =>
    new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: LINE_VERT,
      fragmentShader: LINE_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: hidden > 0 ? false : true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: {
        uModel: { value: new THREE.Matrix4() },
        uView: { value: new THREE.Matrix4() },
        uProj: { value: new THREE.Matrix4() },
        uNormalMatrix: { value: new THREE.Matrix3() },
        uCameraPos: { value: new THREE.Vector3() },
        uResolution: { value: new THREE.Vector2(300, 300) },
        uBoundsY: { value: new THREE.Vector2(-1, 1) },
        uLineColor: { value: new THREE.Vector4(...parseCssColor(opts.lineColor, '#F5EFE6')) },
        uAccent: { value: new THREE.Vector4(...parseCssColor(opts.nodeColor, '#D4AF37')) },
        uLineWidth: { value: opts.lineWidth },
        uGlow: { value: opts.glow },
        uGlowRadius: { value: 2.5 + opts.glow * 3 },
        uCreaseCos: { value: Math.cos(THREE.MathUtils.degToRad(opts.creaseAngle)) },
        uTopology: { value: opts.topology },
        uScan: { value: opts.scan },
        uScanPos: { value: 0 },
        uCenterDist: { value: opts.cameraDistance },
        uRadius: { value: 1 },
        uDepthFade: { value: opts.depthFade },
        uHidden: { value: hidden },
        uDash: { value: 8 },
        uOpacity: { value: opts.opacity },
      },
    });

  const lineSolidMat = makeLineMat(0);
  const lineHiddenMat = makeLineMat(opts.hiddenLines);

  const nodeMat = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: NODE_VERT,
    fragmentShader: NODE_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: {
      uModel: { value: new THREE.Matrix4() },
      uView: { value: new THREE.Matrix4() },
      uProj: { value: new THREE.Matrix4() },
      uResolution: { value: new THREE.Vector2(300, 300) },
      uBoundsY: { value: new THREE.Vector2(-1, 1) },
      uAccent: { value: new THREE.Vector4(...parseCssColor(opts.nodeColor, '#D4AF37')) },
      uNodeSize: { value: opts.nodeSize },
      uGlow: { value: opts.glow },
      uScan: { value: opts.scan },
      uScanPos: { value: 0 },
      uCenterDist: { value: opts.cameraDistance },
      uRadius: { value: 1 },
      uDepthFade: { value: opts.depthFade },
      uOpacity: { value: opts.opacity },
    },
  });

  const clearMeshes = () => {
    [prepassMesh, lineSolidMesh, lineHiddenMesh, nodeMesh].forEach((m) => {
      if (m) {
        pivot.remove(m);
        m.geometry.dispose();
      }
    });
    prepassMesh = null;
    lineSolidMesh = null;
    lineHiddenMesh = null;
    nodeMesh = null;
    currentWire = null;
  };

  const buildMeshes = (wire: ExtractedWire) => {
    clearMeshes();
    currentWire = wire;

    prepassMesh = new THREE.Mesh(wire.prepassGeo, prepassMat);
    pivot.add(prepassMesh);

    const makeEdgeGeo = () => {
      const g = new THREE.InstancedBufferGeometry();
      const base = new Float32Array([0, -1, 1, -1, 1, 1, 0, -1, 1, 1, 0, 1]);
      g.setAttribute('aCorner', new THREE.BufferAttribute(base, 2));
      const ib = new THREE.InstancedInterleavedBuffer(wire.edgeData, EDGE_STRIDE);
      g.setAttribute('iStart', new THREE.InterleavedBufferAttribute(ib, 3, 0));
      g.setAttribute('iEnd', new THREE.InterleavedBufferAttribute(ib, 3, 3));
      g.setAttribute('iN1', new THREE.InterleavedBufferAttribute(ib, 3, 6));
      g.setAttribute('iN2', new THREE.InterleavedBufferAttribute(ib, 3, 9));
      g.setAttribute('iCrease', new THREE.InterleavedBufferAttribute(ib, 1, 12));
      g.instanceCount = wire.edgeCount;
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10);
      return g;
    };

    lineHiddenMesh = new THREE.Mesh(makeEdgeGeo(), lineHiddenMat);
    lineHiddenMesh.frustumCulled = false;
    lineHiddenMesh.renderOrder = 1;
    pivot.add(lineHiddenMesh);

    lineSolidMesh = new THREE.Mesh(makeEdgeGeo(), lineSolidMat);
    lineSolidMesh.frustumCulled = false;
    lineSolidMesh.renderOrder = 2;
    pivot.add(lineSolidMesh);

    const nodeGeo = new THREE.InstancedBufferGeometry();
    const quad = new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]);
    nodeGeo.setAttribute('aCorner', new THREE.BufferAttribute(quad, 2));
    const nb = new THREE.InstancedInterleavedBuffer(wire.nodeData, NODE_STRIDE);
    nodeGeo.setAttribute('iCenter', new THREE.InterleavedBufferAttribute(nb, 3, 0));
    nodeGeo.setAttribute('iWeight', new THREE.InterleavedBufferAttribute(nb, 1, 3));
    nodeGeo.instanceCount = wire.nodeCount;
    nodeGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10);
    nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
    nodeMesh.frustumCulled = false;
    nodeMesh.renderOrder = 3;
    pivot.add(nodeMesh);
  };

  let loadedSrc = '';
  let loadGen = 0;

  const loadSource = async (src: string) => {
    const gen = ++loadGen;
    loadedSrc = src;
    try {
      const kind = sniffKind(src);
      let obj: THREE.Object3D;
      if (kind === 'glb') {
        const gltfLoader = new GLTFLoader();
        const draco = new DRACOLoader();
        draco.setDecoderPath(opts.dracoDecoderPath);
        gltfLoader.setDRACOLoader(draco);
        const gltf = await gltfLoader.loadAsync(src);
        obj = gltf.scene;
        draco.dispose();
      } else if (kind === 'svg') {
        obj = await loadSvgAsObject(src, opts.depth, opts.bevel);
      } else if (kind === 'raster') {
        obj = await loadRasterAsObject(src, opts.depth, opts.bevel);
      } else {
        obj = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 1));
      }
      if (gen !== loadGen || destroyed) return;
      buildMeshes(extractWireFromObject(obj));
      opts.onLoad?.();
    } catch (err) {
      if (gen !== loadGen || destroyed) return;
      // Graceful fallback wireframe crystal
      buildMeshes(extractWireFromObject(new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 1))));
      opts.onError?.(err);
    }
  };

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = Math.max(parent.clientWidth, 1);
    const h = Math.max(parent.clientHeight, 1);
    const dpr = getCanvasPixelRatio(parent, renderer.getContext());
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.fov = fitFov(opts.fov, aspect);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const res = new THREE.Vector2(w * dpr, h * dpr);
    lineSolidMat.uniforms.uResolution.value.copy(res);
    lineHiddenMat.uniforms.uResolution.value.copy(res);
    nodeMat.uniforms.uResolution.value.copy(res);
  };

  const ro = createCanvasResizeObserver(resize);
  if (canvas.parentElement) ro.observe(canvas.parentElement);
  resize();

  const applyOptions = (next: WireframeObjectOptions) => {
    opts = { ...opts, ...resolveOptions(DEFAULTS, next) };
    controls.enableRotate = opts.orbit;
    controls.enableZoom = opts.zoom;
    controls.autoRotate = opts.autoRotate;
    controls.autoRotateSpeed = opts.autoRotateSpeed;
    const resolvedLineColor =
      opts.lineColor ||
      (typeof window !== 'undefined'
        ? getComputedStyle(canvas.parentElement ?? canvas).color
        : '') ||
      '#F4F1EC';
    lineSolidMat.uniforms.uLineColor.value.set(...parseCssColor(resolvedLineColor, '#F4F1EC'));
    lineHiddenMat.uniforms.uLineColor.value.set(...parseCssColor(resolvedLineColor, '#F4F1EC'));
    lineSolidMat.uniforms.uAccent.value.set(...parseCssColor(opts.nodeColor, '#D4AF37'));
    lineHiddenMat.uniforms.uAccent.value.set(...parseCssColor(opts.nodeColor, '#D4AF37'));
    nodeMat.uniforms.uAccent.value.set(...parseCssColor(opts.nodeColor, '#D4AF37'));
    lineSolidMat.uniforms.uLineWidth.value = opts.lineWidth;
    lineHiddenMat.uniforms.uLineWidth.value = opts.lineWidth;
    lineSolidMat.uniforms.uGlow.value = opts.glow;
    lineSolidMat.uniforms.uGlowRadius.value = 2.5 + opts.glow * 3;
    lineSolidMat.uniforms.uTopology.value = opts.topology;
    lineHiddenMat.uniforms.uHidden.value = opts.hiddenLines;
    lineSolidMat.uniforms.uScan.value = opts.scan;
    nodeMat.uniforms.uScan.value = opts.scan;
    nodeMat.uniforms.uNodeSize.value = opts.nodeSize;
    nodeMat.uniforms.uGlow.value = opts.glow;
    if (nodeMesh) nodeMesh.visible = opts.nodes;
    if (opts.src !== loadedSrc) {
      void loadSource(opts.src);
    }
  };

  void loadSource(opts.src);

  let raf = 0;
  let destroyed = false;
  let isVisible = true;
  const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedMq.matches;
  const onReducedChange = (e: MediaQueryListEvent) => {
    reducedMotion = e.matches;
    controls.autoRotate = !reducedMotion && opts.autoRotate;
    if (!raf && isVisible && !destroyed) render();
  };
  reducedMq.addEventListener('change', onReducedChange);
  controls.autoRotate = !reducedMotion && opts.autoRotate;

  const io =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            isVisible = entries.some((entry) => entry.isIntersecting);
            if (isVisible && !raf && !destroyed) {
              raf = requestAnimationFrame(render);
            }
          },
          { threshold: 0.05 },
        )
      : null;
  io?.observe(canvas);

  const start = performance.now();
  const normalMatrix = new THREE.Matrix3();

  const drawFrame = (t: number) => {
    controls.update();

    const motionScale = reducedMotion ? 0 : 1;
    pivot.position.set(
      opts.xOffset,
      opts.yOffset + Math.sin(t * opts.floatSpeed) * 0.06 * opts.floatIntensity * motionScale,
      0,
    );
    pivot.rotation.x = Math.sin(t * 0.7) * 0.06 * opts.rotationIntensity * motionScale;
    pivot.updateMatrixWorld(true);
    normalMatrix.getNormalMatrix(pivot.matrixWorld);

    const scanPos = reducedMotion ? 0.5 : ((t * opts.scanSpeed * 0.35) % 1.4) - 0.2;
    const centerDist = camera.position.length();

    const syncUniforms = (m: THREE.RawShaderMaterial) => {
      m.uniforms.uModel.value.copy(pivot.matrixWorld);
      m.uniforms.uView.value.copy(camera.matrixWorldInverse);
      m.uniforms.uProj.value.copy(camera.projectionMatrix);
      if (m.uniforms.uNormalMatrix) m.uniforms.uNormalMatrix.value.copy(normalMatrix);
      if (m.uniforms.uCameraPos) m.uniforms.uCameraPos.value.copy(camera.position);
      if (m.uniforms.uScanPos) m.uniforms.uScanPos.value = scanPos;
      if (m.uniforms.uCenterDist) m.uniforms.uCenterDist.value = centerDist;
      if (currentWire && m.uniforms.uBoundsY) {
        m.uniforms.uBoundsY.value.set(currentWire.boundsY[0], currentWire.boundsY[1]);
        m.uniforms.uRadius.value = currentWire.radius;
      }
    };

    syncUniforms(prepassMat);
    syncUniforms(lineHiddenMat);
    syncUniforms(lineSolidMat);
    syncUniforms(nodeMat);

    renderer.clear(true, true, true);
    renderer.render(scene, camera);
  };

  const render = () => {
    if (destroyed) return;
    if (!isVisible) {
      raf = 0;
      return;
    }
    const t = (performance.now() - start) * 0.001;
    drawFrame(t);
    raf = requestAnimationFrame(render);
  };

  render();

  return {
    setOptions: applyOptions,
    resize,
    destroy: () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      io?.disconnect();
      reducedMq.removeEventListener('change', onReducedChange);
      ro.disconnect();
      controls.dispose();
      clearMeshes();
      prepassMat.dispose();
      lineSolidMat.dispose();
      lineHiddenMat.dispose();
      nodeMat.dispose();
      renderer.dispose();
    },
  };
}

export interface WireframeObjectProps extends WireframeObjectOptions {
  className?: string;
  style?: React.CSSProperties;
}

export function WireframeObject({ className, style, ...options }: WireframeObjectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const instanceRef = useRef<WireframeObjectInstance | null>(null);
  const [initialOptions] = useState(options);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    instanceRef.current = createWireframeObject({ canvas }, initialOptions);
    return () => {
      instanceRef.current?.destroy();
      instanceRef.current = null;
    };
  }, [initialOptions]);

  useEffect(() => {
    instanceRef.current?.setOptions(options);
  });

  return (
    <div className={className} style={{ position: 'relative', ...style }}>
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          touchAction: 'none',
        }}
      />
    </div>
  );
}

export default WireframeObject;
