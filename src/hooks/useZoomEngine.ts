// src/hooks/useZoomEngine.ts
import { useRef } from 'react';
import { SceneConfig } from '../types';
import { easeInOutCubic } from '../utils/easing';
import { scenes as DEFAULT_SCENES } from '../scenes';

/**
 * Space Infinite Zoom Engine — procedural
 * Scenes: starfield -> star -> nebula -> galaxy -> planet -> atom -> loop
 *
 * Important: This is fully procedural (no assets required). If you later add images
 * under public/assets matching scene indices, the engine will overlay them.
 */

type EngineAPI = {
  tick: (dt: number, controlSpeed: number) => void;
  setImages: (imgs: HTMLImageElement[]) => void;
  resetEngine: () => void;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
};

export function useZoomEngine(): EngineAPI {
  const scenes: SceneConfig[] = DEFAULT_SCENES;
  const K = scenes.reduce((s, sc) => s + sc.transitionLogRange, 0);

  // refs for mutable state
  const tRef = useRef<number>(0);
  const logScaleRef = useRef<number>(0);
  const currentIndexRef = useRef<number>(0);
  const alphaRef = useRef<number>(0);
  const offscreenRef = useRef<Array<HTMLCanvasElement | undefined>>([]);
  const imagesRef = useRef<HTMLImageElement[]>([]);

  const mod = (x: number, m: number) => ((x % m) + m) % m;
  const frac = (v: number) => v - Math.floor(v);

  // prepare offscreen copies if images are provided (optional)
  const prepareOffscreen = (img: HTMLImageElement, idx: number) => {
    if (!img) return;
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || 1024;
    c.height = img.naturalHeight || 512;
    const ictx = c.getContext('2d')!;
    ictx.drawImage(img, 0, 0, c.width, c.height);
    offscreenRef.current[idx] = c;
  };

  function setImages(imgs: HTMLImageElement[]) {
    imagesRef.current = imgs;
    imgs.forEach((img, i) => {
      try { prepareOffscreen(img, i); } catch { /* ignore */ }
    });
  }

  function resetEngine() {
    logScaleRef.current = 0;
    currentIndexRef.current = 0;
    alphaRef.current = 0;
    tRef.current = 0;
  }

  const computeIndexFromLog = (L: number) => {
    let acc = 0;
    for (let i = 0; i < scenes.length; i++) {
      acc += scenes[i].transitionLogRange;
      if (L < acc) return i;
    }
    return 0;
  };

  // stronger zoom mapping so effect is obvious
  function tick(dt: number, controlSpeed: number) {
    // speed the animation clock proportionally
    tRef.current += dt * (1.8 + Math.min(2.0, controlSpeed * 0.8));

    // exponential zoom velocity — make it punchy
    const v = controlSpeed * 1.8;
    logScaleRef.current = mod(logScaleRef.current + v * dt, K);

    const idx = computeIndexFromLog(logScaleRef.current);

    // blending within last 20% of scene bin
    let acc = 0;
    for (let i = 0; i < idx; i++) acc += scenes[i].transitionLogRange;
    const localL = logScaleRef.current - acc;
    const bin = scenes[idx].transitionLogRange;
    const blendWindow = 0.22 * bin;
    const blendStart = bin - blendWindow;
    alphaRef.current = localL >= blendStart ? easeInOutCubic((localL - blendStart) / blendWindow) : 0;
    currentIndexRef.current = idx;
  }

  // DRAWING: choose scene procedural renderers
  function draw(ctx: CanvasRenderingContext2D, w: number, h: number) {
    const t = tRef.current;
    const idx = currentIndexRef.current;
    const nextIdx = (idx + 1) % scenes.length;
    const L = logScaleRef.current;
    // amplify visual scale for better perception
    const visibleScale = Math.exp(L * 1.08);
    const alpha = alphaRef.current;

    // background fill
    ctx.save();
    ctx.fillStyle = '#03040b';
    ctx.fillRect(0, 0, w, h);

    // parallax anchor wobble for "camera" feel
    const anchorX = w * 0.5 + Math.sin(t * 0.6) * 6;
    const anchorY = h * 0.48 + Math.cos(t * 0.8) * 6;

    // render stars always so scene is never empty
    drawStarfieldBase(ctx, w, h, t, visibleScale);

    // draw the main scene; each scene draws procedurally using visibleScale
    drawSceneProcedural(ctx, w, h, scenes[idx].id, t, visibleScale, anchorX, anchorY, 1 - alpha);

    // blend next scene in
    if (alpha > 0.003) {
      const nextScale = visibleScale * Math.exp(scenes[idx].transitionLogRange * 0.9);
      drawSceneProcedural(ctx, w, h, scenes[nextIdx].id, t + 0.1, nextScale, anchorX, anchorY, alpha);
    }

    // final vignette + subtle film grain
    drawVignette(ctx, w, h, 0.6);
    drawFilmGrain(ctx, w, h, t);

    // debug HUD (optional — shows scale)
    // drawDebugText(ctx, w, h, L, visibleScale);

    ctx.restore();
  }

  // ---------------- Procedural scene selector ----------------
  function drawSceneProcedural(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    id: string,
    t: number,
    scale: number,
    anchorX: number,
    anchorY: number,
    opacity = 1
  ) {
    ctx.save();
    ctx.globalAlpha = opacity;
    switch (id) {
      case 'starfield': drawFarStarfield(ctx, w, h, t, scale); break;
      case 'star': drawStar(ctx, w, h, t, scale, anchorX, anchorY); break;
      case 'nebula': drawNebula(ctx, w, h, t, scale); break;
      case 'galaxy': drawSpiralGalaxy(ctx, w, h, t, scale); break;
      case 'planet': drawPlanetSurface(ctx, w, h, t, scale, anchorX, anchorY); break;
      case 'atom': drawMicroAtom(ctx, w, h, t, scale); break;
      default: drawFarStarfield(ctx, w, h, t, scale);
    }
    ctx.restore();

    // overlay optional image if available (keeps same anchor logic)
    const idx = scenes.findIndex(s => s.id === id);
    const imgCanvas = offscreenRef.current[idx];
    if (imgCanvas) {
      const ax = (scenes[idx].anchor[0] || 0.5) * imgCanvas.width;
      const ay = (scenes[idx].anchor[1] || 0.5) * imgCanvas.height;
      const baseFit = Math.max(w / imgCanvas.width, h / imgCanvas.height);
      const s = baseFit * scale;
      const dx = anchorX - ax * s;
      const dy = anchorY - ay * s;
      ctx.save();
      ctx.globalAlpha = Math.min(0.9, opacity * 0.95);
      ctx.drawImage(imgCanvas, 0, 0, imgCanvas.width, imgCanvas.height, dx, dy, imgCanvas.width * s, imgCanvas.height * s);
      ctx.restore();
    }
  }

  // ---------------- Scene Renderers ----------------

  // Always-on starfield base (deep stars, parallax + twinkle)
  function drawStarfieldBase(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, scale: number) {
    ctx.save();
    // star layers: far (tiny), mid, near (bright)
    drawStarsLayer(ctx, w, h, t * 0.2, 120, 0.22, 0.6);
    drawStarsLayer(ctx, w, h, t * 0.6, 60, 0.45, 0.9);
    drawStarsLayer(ctx, w, h, t * 1.2, 28, 0.9, 1.0);
    ctx.restore();
  }

  function drawStarsLayer(ctx: CanvasRenderingContext2D, w: number, h: number, time: number, count: number, sizeBase: number, alphaBase: number) {
    ctx.save();
    for (let i = 0; i < count; i++) {
      const sx = (Math.sin(i * 12.9898 + time * 0.13) * 43758.5453) % 1;
      const sy = (Math.cos(i * 78.233 + time * 0.11) * 96563.123) % 1;
      const x = Math.abs(sx) * w;
      const y = Math.abs(sy) * h;
      const tw = 0.4 + Math.abs(Math.sin(time * 0.6 + i)) * 0.6;
      const size = Math.max(0.4, sizeBase * (tw * 0.02));
      ctx.beginPath();
      ctx.fillStyle = `rgba(180,230,255,${(alphaBase * 0.25) * (0.6 + 0.4 * Math.abs(Math.sin(i + time)))})`;
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Far starfield (a bit denser)
  function drawFarStarfield(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, scale: number) {
    ctx.save();
    // background nebula tint (very subtle)
    const grd = ctx.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, 'rgba(2,6,18,0.25)');
    grd.addColorStop(1, 'rgba(4,10,16,0.25)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);

    // a few soft glows to give depth
    softGlow(ctx, w*0.3, h*0.25, Math.max(120, 60 * scale), 'rgba(6,30,60,0.06)');
    softGlow(ctx, w*0.8, h*0.6, Math.max(220, 120 * scale), 'rgba(20,12,40,0.05)');

    // stars
    drawStarsLayer(ctx, w, h, t * 0.2, 140, 0.18, 0.55);
    ctx.restore();
  }

  // Big star (zoom INTO this star)
  function drawStar(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, scale: number, ax: number, ay: number) {
    ctx.save();
    // center glow representing the star surface; intensity responds to scale
    const coreRadius = Math.max(60, 18 * scale);
    const glow = ctx.createRadialGradient(ax, ay, coreRadius * 0.1, ax, ay, coreRadius * 2.4);
    glow.addColorStop(0, 'rgba(255,220,160,1)');
    glow.addColorStop(0.4, 'rgba(255,140,60,0.9)');
    glow.addColorStop(1, 'rgba(40,10,0,0.0)');
    ctx.fillStyle = glow;
    ctx.fillRect(ax - coreRadius*2.6, ay - coreRadius*2.6, coreRadius*5.2, coreRadius*5.2);

    // moving flame filaments — several sin waves
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      for (let a = 0; a < Math.PI * 2; a += 0.3) {
        const rr = coreRadius * (1 + 0.3 * Math.sin(a * (1 + i*0.2) + t * (0.6 + i*0.12)) );
        const x = ax + Math.cos(a + i) * rr;
        const y = ay + Math.sin(a + i) * rr;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(${200 + i*5}, ${90 + i*12}, 20, ${0.02 + 0.04*Math.abs(Math.sin(t + i))})`;
      ctx.fill();
    }

    // particle ejections (sparks) that get larger as we zoom in
    const sparks = Math.min(80, Math.floor(6 + scale * 0.12));
    for (let i = 0; i < sparks; i++) {
      const ang = (i / sparks) * Math.PI * 2 + t * 0.4;
      const rr = coreRadius * (1.4 + 1.6 * Math.abs(Math.sin(t * 0.7 + i)));
      const x = ax + Math.cos(ang) * rr;
      const y = ay + Math.sin(ang) * rr;
      ctx.beginPath();
      ctx.fillStyle = `rgba(255, ${140 + (i % 30)}, 60, ${Math.min(0.9, 0.12 + scale*0.002)})`;
      ctx.arc(x, y, Math.max(0.6, Math.min(6, scale * 0.01)), 0, Math.PI*2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Nebula painter = layered soft noise-ish blobs with color shifts
  function drawNebula(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, scale: number) {
    ctx.save();
    // several soft glows of different colors
    softGlow(ctx, w*0.3, h*0.4, 360 * Math.min(2, 0.6 + scale*0.02), 'rgba(120,40,180,0.12)');
    softGlow(ctx, w*0.7, h*0.25, 260 * Math.min(2, 0.6 + scale*0.02), 'rgba(10,200,220,0.12)');
    softGlow(ctx, w*0.6, h*0.7, 320 * Math.min(2, 0.6 + scale*0.02), 'rgba(200,90,40,0.08)');
    // swirls via sin-modulated arcs for structure
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      const cx = w*0.5 + Math.cos(t*0.12 + i)*200 * Math.sin(i*0.7);
      const cy = h*0.5 + Math.sin(t*0.09 + i)*120;
      const r = 160 + i*24 + Math.sin(t*0.2 + i)*40;
      ctx.arc(cx, cy, Math.max(30, r*(0.6 + 0.06*i)), 0, Math.PI*2);
      ctx.fillStyle = `rgba(${80 + i*10}, ${40 + i*30}, ${170 - i*10}, ${0.02 + 0.02*Math.abs(Math.sin(t*0.3 + i))})`;
      ctx.fill();
    }
    ctx.restore();
  }

  // Spiral galaxy: draw arms and bright core
  function drawSpiralGalaxy(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, scale: number) {
    ctx.save();
    const cx = w/2, cy = h/2;
    // core glow
    softGlow(ctx, cx, cy, 220 * Math.min(2, 0.6 + scale*0.018), 'rgba(255,240,200,0.18)');

    // arms: parametric spiral with many faint star dots
    ctx.globalCompositeOperation = 'lighter';
    const arms = 3 + Math.floor(Math.min(4, Math.log(1+scale)));
    for (let a = 0; a < arms; a++) {
      const offset = (a/arms) * Math.PI * 2;
      for (let i = 0; i < 600; i++) {
        const tA = i/600;
        const angle = tA * Math.PI * 6 + offset + t*0.02;
        const radius = 20 + Math.pow(tA, 1.2) * Math.max(w,h) * 0.35;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        const alpha = 0.02 + 0.18 * (1 - tA) * Math.abs(Math.sin(t*0.04 + i*0.12));
        ctx.fillStyle = `rgba(200,220,255,${Math.min(0.9, alpha)})`;
        ctx.fillRect(x, y, 1.2, 1.2);
      }
    }

    // scattered halo stars
    drawStarsLayer(ctx, w, h, t*0.6, 260, 0.25, 0.5);
    ctx.restore();
  }

  // Planet surface: craters, ridges — uses scale to show more detail when close
  function drawPlanetSurface(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, scale: number, ax: number, ay: number) {
    ctx.save();
    // paint a large circular patch representing the planet filling the view when zoomed
    const r = Math.max(Math.min(Math.max(w,h)*0.8, scale*40), Math.max(w,h)*0.35);
    const cx = ax;
    const cy = ay + Math.max(0, r*0.02);

    // base color
    const grad = ctx.createRadialGradient(cx - r*0.2, cy - r*0.2, r*0.1, cx, cy, r*1.2);
    grad.addColorStop(0, 'rgba(40,80,100,1)');
    grad.addColorStop(1, 'rgba(6,18,22,1)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI*2);
    ctx.fill();

    // craters: draw several circular darker/bright spots; detail density increases with scale
    const craterCount = Math.max(6, Math.floor(10 + Math.log(1 + scale) * 6));
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < craterCount; i++) {
      const ang = (i / craterCount) * Math.PI * 2 + Math.sin(t*0.3 + i) * 0.6;
      const rr = r * (0.15 + (i % 3) * 0.08) * (0.6 + 0.6*Math.abs(Math.sin(t*0.2 + i)));
      const x = cx + Math.cos(ang) * (r*0.45 * Math.abs(Math.sin(i*3.7)));
      const y = cy + Math.sin(ang) * (r*0.4 * Math.abs(Math.cos(i*2.3)));
      const cr = Math.max(6, 0.06*r * (1 + (i % 3)));
      const cgrad = ctx.createRadialGradient(x - cr*0.3, y - cr*0.3, cr*0.2, x, y, cr*1.2);
      cgrad.addColorStop(0, 'rgba(120,140,150,0.38)');
      cgrad.addColorStop(1, 'rgba(10,10,12,0.12)');
      ctx.fillStyle = cgrad;
      ctx.beginPath();
      ctx.arc(x, y, cr, 0, Math.PI*2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Micro/atomic zoom: dust -> molecules -> electrons orbiting nucleus
  function drawMicroAtom(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, scale: number) {
    ctx.save();
    const cx = w/2, cy = h/2;
    // nucleus glow
    softGlow(ctx, cx, cy, 40 + Math.min(220, scale * 0.02), 'rgba(255,200,120,0.9)');
    // electrons orbits
    const orbits = 3;
    ctx.globalCompositeOperation = 'lighter';
    for (let o = 1; o <= orbits; o++) {
      const rad = 40 * o * (1 + Math.sin(t*0.2+o)*0.12);
      ctx.beginPath();
      ctx.strokeStyle = `rgba(140,220,255,${0.06 + o*0.03})`;
      ctx.lineWidth = 1;
      ctx.arc(cx, cy, rad + (scale % 40), 0, Math.PI*2);
      ctx.stroke();
      // electron points
      const elCount = 4 + o;
      for (let e = 0; e < elCount; e++) {
        const ang = (e / elCount) * Math.PI*2 + t*0.9 + o;
        const ex = cx + Math.cos(ang) * rad;
        const ey = cy + Math.sin(ang) * rad;
        ctx.beginPath();
        ctx.fillStyle = `rgba(180,230,255,${0.7 - o*0.12})`;
        ctx.arc(ex, ey, 2 + o*0.5, 0, Math.PI*2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // ---------------- Small helpers ----------------

  function softGlow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, r*0.05, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();
  }

  function drawVignette(ctx: CanvasRenderingContext2D, w: number, h: number, strength = 0.5) {
    ctx.save();
    const g = ctx.createRadialGradient(w/2, h/2, Math.max(w,h)/3, w/2, h/2, Math.max(w,h)/1.05);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${strength})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // gentle film grain for analog feel
  function drawFilmGrain(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
    // lightweight: draw a few semi-random dots per frame
    ctx.save();
    ctx.globalAlpha = 0.02;
    for (let i = 0; i < 120; i++) {
      const x = (Math.sin(i * 12.9898 + t * 13.13) * 43758.5453) % 1;
      const y = (Math.cos(i * 78.233 + t * 7.71) * 96563.123) % 1;
      ctx.fillStyle = `rgba(0,0,0,0.12)`;
      ctx.fillRect(Math.abs(x) * w, Math.abs(y) * h, 1, 1);
    }
    ctx.restore();
  }

  // debug small HUD (comment out if not needed)
  function drawDebugText(ctx: CanvasRenderingContext2D, w: number, h: number, L: number, scale: number) {
    ctx.save();
    ctx.font = '12px Inter, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(`log L: ${L.toFixed(2)}`, 12, 20);
    ctx.fillText(`scale: ${scale.toFixed(2)}`, 12, 36);
    ctx.restore();
  }

  return { tick, setImages, resetEngine, draw };
}
