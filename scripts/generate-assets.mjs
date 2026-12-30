// Generates all FRAME.SYNC animated GIFs, pixel sprite-sheet QA preview, hero banner,
// SNAKE-02 preview GIF, animated SVG dashboard/roadmap, and project cards.
// Run: node scripts/generate-assets.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import gifenc from 'gifenc';
import { PNG } from 'pngjs';
import { PixelCanvas, PALETTE as P } from './pixel-canvas.mjs';
import { CHARACTER_IDS, STATES, drawCharacter } from './characters.mjs';

const { GIFEncoder, quantize, applyPalette } = gifenc;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');
const WEB_MEDIA = path.join(ROOT, 'website', 'public', 'media');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

// Build a transparent-safe GIF89a from an array of RGBA frames ({width, height, data})
function encodeGif(frames, { delay = 110, transparent = false, maxColors = 64 } = {}) {
  const gif = GIFEncoder();
  const { width, height } = frames[0];

  // For maximum consistency across frames & zero palette flicker, quantize a combined sample
  if (transparent) {
    const stride = 4;
    const sample = [];
    for (const f of frames) {
      for (let i = 0; i < f.data.length; i += stride) {
        if (f.data[i + 3] > 128) {
          sample.push(f.data[i], f.data[i + 1], f.data[i + 2], 255);
        }
      }
    }
    const sampleBuf = new Uint8Array(sample);
    // Reserve index 0 for transparency -> maxColors - 1 opaque colors
    const colors = quantize(sampleBuf, Math.min(255, maxColors - 1));
    const palette = [[0, 0, 0], ...colors];

    for (let fi = 0; fi < frames.length; fi++) {
      const f = frames[fi];
      const idx = applyPalette(f.data, palette);
      for (let p = 0; p < idx.length; p++) {
        if (f.data[p * 4 + 3] <= 128) {
          idx[p] = 0;
        } else if (idx[p] === 0) {
          // Avoid colliding an opaque dark pixel with transparent index 0
          idx[p] = 1;
        }
      }
      gif.writeFrame(idx, width, height, {
        palette,
        delay,
        transparent: true,
        transparentIndex: 0,
        dispose: 2,
        repeat: 0,
      });
    }
  } else {
    // Opaque composite banner / arcade preview
    const totalPixels = frames.reduce((s, f) => s + f.data.length, 0);
    const merged = new Uint8Array(Math.min(totalPixels, 240000 * 4));
    let cursor = 0;
    const step = Math.max(1, Math.floor(totalPixels / merged.length));
    for (const f of frames) {
      for (let i = 0; i < f.data.length && cursor + 3 < merged.length; i += 4 * step) {
        merged[cursor++] = f.data[i];
        merged[cursor++] = f.data[i + 1];
        merged[cursor++] = f.data[i + 2];
        merged[cursor++] = 255;
      }
    }
    const palette = quantize(merged.subarray(0, cursor), maxColors);
    for (let fi = 0; fi < frames.length; fi++) {
      const idx = applyPalette(frames[fi].data, palette);
      gif.writeFrame(idx, width, height, {
        palette,
        delay,
        transparent: false,
        repeat: 0,
      });
    }
  }

  gif.finish();
  return Buffer.from(gif.bytes());
}

function savePng(rgba, width, height, outPath) {
  const png = new PNG({ width, height });
  png.data.set(rgba);
  fs.writeFileSync(outPath, PNG.sync.write(png));
}

// ---------------------------------------------------------------------------
// 1. Individual Character Animations (5 chars × 6 states = 30 GIFs)
// ---------------------------------------------------------------------------
function generateCharacterGifs() {
  const animDir = path.join(ASSETS, 'animations');
  ensureDir(animDir);

  const FRAMES = 10;
  const SCALE = 4; // 48x48 -> 192x192 crisp nearest-neighbor
  const sheetCell = 48 * 2;
  const pad = 6;
  const sheetW = pad + STATES.length * (sheetCell + pad);
  const sheetH = pad + CHARACTER_IDS.length * (sheetCell + pad);
  const sheet = new PixelCanvas(sheetW, sheetH);
  sheet.clear(P.bgVoid);

  // Subtle grid background on QA contact sheet
  for (let x = 0; x < sheetW; x += 12) sheet.line(x, 0, x, sheetH, P.bgGrid);
  for (let y = 0; y < sheetH; y += 12) sheet.line(0, y, sheetW, y, P.bgGrid);

  let count = 0;
  for (let ci = 0; ci < CHARACTER_IDS.length; ci++) {
    const id = CHARACTER_IDS[ci];
    for (let si = 0; si < STATES.length; si++) {
      const state = STATES[si];
      const frames = [];
      for (let f = 0; f < FRAMES; f++) {
        const sprite = drawCharacter(id, state, f, FRAMES);
        frames.push(sprite.upscale(SCALE));
        if (f === 2) {
          // Stamp mid-action frame into visual QA contact sheet (2x scale)
          const ox = pad + si * (sheetCell + pad);
          const oy = pad + ci * (sheetCell + pad);
          sheet.rect(ox, oy, sheetCell, sheetCell, P.bgPanel);
          sheet.rectOutline(ox, oy, sheetCell, sheetCell, P.border);
          const up2 = sprite.upscale(2);
          for (let y = 0; y < up2.height; y++) {
            for (let x = 0; x < up2.width; x++) {
              const i = (y * up2.width + x) * 4;
              if (up2.data[i + 3] > 128) {
                const ti = ((oy + y) * sheetW + (ox + x)) * 4;
                sheet.data[ti] = up2.data[i];
                sheet.data[ti + 1] = up2.data[i + 1];
                sheet.data[ti + 2] = up2.data[i + 2];
                sheet.data[ti + 3] = 255;
              }
            }
          }
          const shortState = { idle: 'IDLE', working: 'WORK', thinking: 'THINK', moving: 'MOVE', celebrating: 'WIN', interacting: 'WAVE' }[state] || state.slice(0, 5);
          sheet.drawText(shortState, ox + 3, oy + 3, P.cMid, 1);
        }
      }
      const gifBuf = encodeGif(frames, {
        delay: state === 'moving' ? 95 : state === 'celebrating' ? 90 : 120,
        transparent: true,
        maxColors: 48,
      });
      fs.writeFileSync(path.join(animDir, `${id}-${state}.gif`), gifBuf);
      count++;
    }
  }

  savePng(
    sheet.data,
    sheetW,
    sheetH,
    path.join(ASSETS, 'characters', 'pixel-sprite-sheet-preview.png'),
  );
  console.log(`Generated ${count} character animation GIFs + QA sprite sheet.`);
}

// ---------------------------------------------------------------------------
// 2. Animated Hero Banner (960x320, drawn at 480x160 x2 crisp pixel scale)
// ---------------------------------------------------------------------------
function generateHeroBanner() {
  const bannersDir = path.join(ASSETS, 'banners');
  ensureDir(bannersDir);

  const LW = 480;
  const LH = 160;
  const FRAMES = 20;
  const TERMINAL_LINES = [
    '> INIT FRAME.SYNC LAB... OK',
    '> LOAD RTL: KEYPAD_CTRL.V',
    '> DSP: PCM / DPCM / A-LAW',
    '> STATUS: ALWAYS LEARNING!',
  ];

  const frames = [];
  for (let f = 0; f < FRAMES; f++) {
    const c = new PixelCanvas(LW, LH);
    const t = f / FRAMES;
    c.clear(P.bgVoid);

    // Background PCB grid
    for (let x = 0; x < LW; x += 20) c.line(x, 0, x, LH, P.bgGrid);
    for (let y = 0; y < LH; y += 20) c.line(0, y, LW, y, P.bgGrid);

    // Subtle deep gradient band for horizon depth
    c.rect(0, 118, LW, 42, P.bgPanel);
    c.line(0, 118, LW, 118, P.cDk);
    c.line(0, 119, LW, 119, P.border);

    // Animated PCB traces with traveling cyan/violet signal pulses
    const traces = [
      { pts: [[0, 26], [70, 26], [90, 46], [150, 46]], col: P.cDk, pulse: P.cHi },
      { pts: [[480, 28], [410, 28], [390, 48], [330, 48]], col: P.vDk, pulse: P.vHi },
      { pts: [[0, 96], [52, 96], [68, 80], [110, 80]], col: P.vDk, pulse: P.vMid },
      { pts: [[480, 92], [428, 92], [412, 76], [365, 76]], col: P.cDk, pulse: P.cMid },
      { pts: [[20, 144], [120, 144], [134, 156], [346, 156], [360, 144], [460, 144]], col: P.cDk, pulse: P.cMid },
    ];
    for (let ti = 0; ti < traces.length; ti++) {
      const tr = traces[ti];
      for (let i = 0; i < tr.pts.length - 1; i++) {
        c.line(tr.pts[i][0], tr.pts[i][1], tr.pts[i + 1][0], tr.pts[i + 1][1], tr.col);
      }
      // Via pads at ends
      const last = tr.pts[tr.pts.length - 1];
      c.circle(last[0], last[1], 2.2, P.nMid);
      c.px(last[0], last[1], tr.pulse);
      // Traveling signal dot
      const segIdx = Math.floor(((f + ti * 3) / FRAMES) * tr.pts.length) % (tr.pts.length - 1);
      const localU = (((f + ti * 3) / FRAMES) * tr.pts.length) % 1;
      const px = tr.pts[segIdx][0] + (tr.pts[segIdx + 1][0] - tr.pts[segIdx][0]) * localU;
      const py = tr.pts[segIdx][1] + (tr.pts[segIdx + 1][1] - tr.pts[segIdx][1]) * localU;
      c.rect(px - 1, py - 1, 3, 3, tr.pulse);
    }

    // Corner framing brackets matching design sheet
    const drawCorner = (x, y, sx, sy, col) => {
      c.line(x, y, x + sx * 16, y, col);
      c.line(x, y, x, y + sy * 16, col);
    };
    drawCorner(8, 8, 1, 1, P.cMid);
    drawCorner(LW - 9, 8, -1, 1, P.vMid);
    drawCorner(8, LH - 9, 1, -1, P.vMid);
    drawCorner(LW - 9, LH - 9, -1, -1, P.cMid);

    // Floating microchips on left & right margins
    const chipBob = Math.round(Math.sin(t * Math.PI * 2) * 2.5);
    const drawMiniChip = (cx, cy, accent) => {
      for (let p = -3; p <= 3; p += 3) {
        c.line(cx + p, cy - 8, cx + p, cy - 6, P.cSh);
        c.line(cx + p, cy + 6, cx + p, cy + 8, P.cSh);
        c.line(cx - 8, cy + p, cx - 6, cy + p, P.cSh);
        c.line(cx + 6, cy + p, cx + 8, cy + p, P.cSh);
      }
      c.rect(cx - 6, cy - 6, 13, 13, P.nMid);
      c.rectOutline(cx - 6, cy - 6, 13, 13, accent);
      c.rect(cx - 2, cy - 2, 5, 5, P.nDk);
      c.rect(cx - 1, cy - 1, 3, 3, f % 2 === 0 ? accent : P.wHi);
    };
    drawMiniChip(32, 58 + chipBob, P.cMid);
    drawMiniChip(448, 56 - chipBob, P.vMid);

    // Blinking top status LEDs
    const leds = [P.gMid, P.cMid, P.vMid, P.mMid];
    for (let i = 0; i < 4; i++) {
      const lit = (f + i * 2) % 6 < 3;
      c.rect(28 + i * 8, 15, 4, 3, lit ? leds[i] : P.nSh);
    }
    const statusTxt = f % 10 < 5 ? 'LAB:ONLINE' : 'CLK:SYNCED';
    c.drawText(statusTxt, 412, 14, P.gMid, 1);

    // Brand Title Panel: FRAME.SYNC + PRINCE JHA
    const title = 'FRAME.SYNC';
    const tw = c.measureText(title, 3, 1);
    const tx = Math.floor((LW - tw) / 2);
    const nameStr = 'PRINCE JHA  |  ECE STUDENT  -  ASPIRING VLSI ENGINEER';
    const nw = c.measureText(nameStr, 1, 1);
    const panelW = Math.max(tw, nw) + 32;
    const panelX = Math.floor((LW - panelW) / 2);
    // Clean title backing bar sized to wrap wordmark, subtitle & terminal line
    c.rect(panelX, 15, panelW, 49, P.bgPanel, 240);
    c.rectOutline(panelX, 15, panelW, 49, P.border);
    c.line(panelX, 15, panelX + 36, 15, P.cMid);
    c.line(panelX + panelW - 36, 15, panelX + panelW, 15, P.vMid);

    // Split wordmark coloring: FRAME (white), . (cyan), SYNC (cyan/violet)
    c.drawText('FRAME', tx, 22, P.wHi, 3, 1);
    const frameW = c.measureText('FRAME', 3, 1) + 3;
    c.drawText('.', tx + frameW, 22, P.cHi, 3, 1);
    const dotW = c.measureText('.', 3, 1) + 3;
    c.drawText('SYNC', tx + frameW + dotW, 22, f % 8 < 4 ? P.cMid : P.vHi, 3, 1);

    // Name & Subtitle
    c.drawText(nameStr, Math.floor((LW - nw) / 2), 42, P.wMid, 1, 1);

    // Animated typing terminal line inside title panel
    const lineIdx = Math.floor((f / FRAMES) * TERMINAL_LINES.length);
    const lineStr = TERMINAL_LINES[lineIdx];
    const subF = f % 5;
    const shown = lineStr.slice(0, Math.min(lineStr.length, Math.ceil(((subF + 1) / 3) * lineStr.length)));
    const cursor = f % 2 === 0 ? '_' : ' ';
    const termFull = shown + cursor;
    const tmw = c.measureText(lineStr, 1, 1);
    c.drawText(termFull, Math.floor((LW - tmw) / 2), 53, P.cMid, 1, 1);

    // Floor pedestals + ALL 5 animated robotic animals!
    const crew = [
      { id: 'rabbit-01', x: 58, state: 'working', label: 'RABBIT-01' },
      { id: 'snake-02', x: 148, state: 'working', label: 'SNAKE-02' },
      { id: 'fox-03', x: 240, state: 'celebrating', label: 'FOX-03' },
      { id: 'cat-04', x: 332, state: 'working', label: 'CAT-04' },
      { id: 'bot-05', x: 422, state: 'idle', label: 'BOT-05' },
    ];
    for (let i = 0; i < crew.length; i++) {
      const m = crew[i];
      // Glowing cyan blueprint pedestal
      c.ellipse(m.x, 128, 22, 4, P.nMid);
      c.ellipse(m.x, 128, 19, 3, i % 2 === 0 ? P.cMid : P.vMid, 130);
      c.ellipse(m.x, 128, 13, 1.8, P.bgPanel);
      const sprite = drawCharacter(m.id, m.state, (f + i * 2) % 10, 10);
      c.blit(sprite, m.x - 24, 83);
      const lw = c.measureText(m.label, 1, 1);
      c.drawText(m.label, m.x - Math.floor(lw / 2), 137, i % 2 === 0 ? P.cHi : P.vHi, 1, 1);
    }

    // Bottom tagline bar
    const tag = 'CURIOUS BY NATURE . ENGINEERED BY LOGIC . CONNECTED BY CIRCUITS .';
    const tagW = c.measureText(tag, 1, 1);
    c.drawText(tag, Math.floor((LW - tagW) / 2), 149, P.wSh, 1, 1);

    frames.push(c.upscale(2)); // 960x320 crisp output
  }

  const buf = encodeGif(frames, { delay: 130, transparent: false, maxColors: 64 });
  fs.writeFileSync(path.join(bannersDir, 'frame-sync-hero.gif'), buf);
  // Save one PNG frame for visual QA review
  savePng(frames[4].data, frames[4].width, frames[4].height, path.join(ROOT, 'docs', 'hero-frame-preview.png'));
  console.log(`Generated frame-sync-hero.gif (${buf.length} bytes, 960x320, ${FRAMES} frames).`);
}

// ---------------------------------------------------------------------------
// 3. SNAKE-02: Circuit Runner Preview GIF (480x200)
// ---------------------------------------------------------------------------
function generateSnakePreviewGif() {
  const outPath = path.join(ASSETS, 'animations', 'snake-02-game-preview.gif');
  const LW = 240;
  const LH = 100;
  const CELL = 8;
  const COLS = 28;
  const ROWS = 9;
  const OX = 8;
  const OY = 16;

  // Hand-crafted loop path around the PCB maze turning cleanly at intersections
  const pathPts = [
    [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [11, 2],
    [11, 3], [11, 4], [11, 5], [11, 6], [12, 6], [13, 6], [14, 6], [15, 6], [16, 6], [17, 6],
    [17, 5], [17, 4], [17, 3], [17, 2], [18, 2], [19, 2], [20, 2], [21, 2], [22, 2], [23, 2],
    [23, 3], [23, 4], [23, 5], [23, 6], [23, 7], [22, 7], [21, 7], [20, 7], [19, 7], [18, 7],
    [17, 7], [16, 7], [15, 7], [14, 7], [13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7],
    [7, 7], [6, 7], [5, 7], [4, 7], [3, 7], [2, 7], [2, 6], [2, 5], [2, 4], [2, 3],
  ];
  const pickups = [
    { idx: 8, label: 'AND', col: P.gMid },
    { idx: 16, label: 'OR', col: P.vHi },
    { idx: 26, label: 'XOR', col: P.mMid },
    { idx: 42, label: 'FF', col: P.aMid },
  ];

  const FRAMES = 24;
  const frames = [];
  for (let f = 0; f < FRAMES; f++) {
    const c = new PixelCanvas(LW, LH);
    c.clear(P.bgVoid);

    // Header HUD
    c.rect(0, 0, LW, 13, P.bgPanel);
    c.line(0, 13, LW, 13, P.border);
    c.drawText('SNAKE-02: CIRCUIT RUNNER', 8, 4, P.cHi, 1);

    const headStep = Math.floor((f / FRAMES) * pathPts.length);
    const eaten = pickups.filter((p) => headStep >= p.idx).length;
    const score = 100 + eaten * 25;
    c.drawText(`SCORE:${score}`, 182, 4, P.gMid, 1);

    // PCB Maze board (grid lines strictly clipped inside border!)
    const bw = COLS * CELL;
    const bh = ROWS * CELL;
    c.rect(OX, OY, bw, bh, P.bgPanel);
    for (let r = 1; r < ROWS; r++) c.line(OX + 1, OY + r * CELL, OX + bw - 2, OY + r * CELL, P.bgGrid);
    for (let col = 1; col < COLS; col++) c.line(OX + col * CELL, OY + 1, OX + col * CELL, OY + bh - 2, P.bgGrid);
    c.rectOutline(OX, OY, bw, bh, P.cDk);

    // Decorative PCB barrier traces
    c.rect(OX + 5 * CELL, OY + 4 * CELL, 4 * CELL, 1 * CELL, P.nMid);
    c.rectOutline(OX + 5 * CELL, OY + 4 * CELL, 4 * CELL, 1 * CELL, P.vDk);
    c.rect(OX + 13 * CELL, OY + 2 * CELL, 2 * CELL, 3 * CELL, P.nMid);
    c.rectOutline(OX + 13 * CELL, OY + 2 * CELL, 2 * CELL, 3 * CELL, P.vDk);
    c.rect(OX + 19 * CELL, OY + 4 * CELL, 3 * CELL, 2 * CELL, P.nMid);
    c.rectOutline(OX + 19 * CELL, OY + 4 * CELL, 3 * CELL, 2 * CELL, P.vDk);

    // Draw remaining collectibles
    for (const pk of pickups) {
      if (headStep < pk.idx) {
        const [gx, gy] = pathPts[pk.idx];
        const px = OX + gx * CELL + 1;
        const py = OY + gy * CELL + 1;
        c.rect(px, py, 6, 6, P.nDk);
        c.rectOutline(px, py, 6, 6, f % 2 === 0 ? pk.col : P.cHi);
        c.rect(px + 2, py + 2, 2, 2, pk.col);
      }
    }

    // Snake grows with each collected gate!
    const len = 6 + eaten * 2;
    for (let s = len - 1; s >= 0; s--) {
      const idx = (headStep - s + pathPts.length) % pathPts.length;
      const [gx, gy] = pathPts[idx];
      const px = OX + gx * CELL;
      const py = OY + gy * CELL;
      if (s === 0) {
        c.rect(px + 1, py + 1, 6, 6, P.cMid);
        c.rectOutline(px, py, 8, 8, P.outline);
        c.rect(px + 2, py + 2, 2, 2, P.cHi);
        c.rect(px + 5, py + 2, 1, 2, P.wHi);
      } else {
        const segCol = s % 2 === 0 ? P.nHi : P.nMid;
        c.rect(px + 1, py + 1, 6, 6, segCol);
        c.rectOutline(px + 1, py + 1, 6, 6, s % 2 === 0 ? P.cSh : P.vSh);
        c.px(px + 3, py + 3, s % 3 === 0 ? P.cHi : P.vMid);
      }
    }

    // Blinking "PLAY" callout chip cleanly below maze border
    const pCol = f % 6 < 3 ? P.cHi : P.vHi;
    c.drawText('ARROW/WASD  -  PLAY ON WEBSITE', 56, LH - 7, pCol, 1);

    frames.push(c.upscale(2)); // 480x200 crisp output
  }

  const buf = encodeGif(frames, { delay: 110, transparent: false, maxColors: 48 });
  fs.writeFileSync(outPath, buf);
  savePng(frames[10].data, frames[10].width, frames[10].height, path.join(ROOT, 'docs', 'snake-frame-preview.png'));
  console.log(`Generated snake-02-game-preview.gif (${buf.length} bytes, 480x200, ${FRAMES} frames).`);
}

// ---------------------------------------------------------------------------
// 4. Animated SVG Engineering Dashboard, Roadmap, and Project Cards
// ---------------------------------------------------------------------------
function generateAnimatedSvgs() {
  const iconsDir = path.join(ASSETS, 'icons');
  const projDir = path.join(ASSETS, 'projects');
  ensureDir(iconsDir);
  ensureDir(projDir);

  // A. Animated Engineering Dashboard (NO fake percentages!)
  const areas = [
    { name: 'RTL DESIGN', tag: 'ACTIVE', color: '#00e5ff', detail: 'Verilog-2001 FSMs, ALU, RAM, Arbiter' },
    { name: 'VLSI / ASIC', tag: 'LEARNING', color: '#9b5cff', detail: 'Yosys, OpenLane, Sky130 Flow' },
    { name: 'SYSTEMVERILOG', tag: 'LEARNING', color: '#3b82f6', detail: 'Interfaces, Assertions & Verification' },
    { name: 'FPGA DESIGN', tag: 'ACTIVE', color: '#22e58b', detail: 'Xilinx Vivado, Basys 3 Targets' },
    { name: 'DSP & MATLAB', tag: 'ACTIVE', color: '#00e5ff', detail: 'PCM, DPCM, DM, Companding, FFT' },
    { name: 'PCB DESIGN', tag: 'EXPLORING', color: '#e040fb', detail: 'Altium Designer & KiCad Layouts' },
    { name: 'SOC ARCHITECTURE', tag: 'PLANNING', color: '#fbbf24', detail: 'Datapath, Buses, Memory & CPU' },
    { name: 'UVM VERIFICATION', tag: 'EXPLORING', color: '#9b5cff', detail: 'Testbenches, Scoreboards & Coverage' },
  ];

  const escXml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const dashCards = areas
    .map((a, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 24 + col * 426;
      const y = 62 + row * 62;
      const dur = (1.6 + (i % 4) * 0.45).toFixed(2);
      return `
      <g transform="translate(${x},${y})">
        <rect width="406" height="50" rx="8" fill="#0a1024" stroke="#1f3361" stroke-width="1.2"/>
        <rect x="0" y="8" width="3" height="34" rx="1.5" fill="${a.color}"/>
        <circle cx="20" cy="25" r="4.5" fill="${a.color}">
          <animate attributeName="opacity" values="1;0.35;1" dur="${dur}s" repeatCount="indefinite"/>
        </circle>
        <text x="36" y="22" font-family="'JetBrains Mono', monospace" font-size="12.5" font-weight="700" fill="#e6f1ff">${escXml(a.name)}</text>
        <text x="36" y="38" font-family="'JetBrains Mono', monospace" font-size="10.2" fill="#8ea3c7">${escXml(a.detail)}</text>
        <rect x="306" y="13" width="84" height="24" rx="5" fill="#050914" stroke="${a.color}" stroke-width="1" opacity="0.9"/>
        <text x="348" y="29" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="700" fill="${a.color}">${escXml(a.tag)}</text>
      </g>`;
    })
    .join('\n');

  const dashboardSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 324" width="880" height="324" role="img" aria-label="FRAME.SYNC Engineering Focus Dashboard">
  <rect width="880" height="324" rx="12" fill="#050914" stroke="#1f3361" stroke-width="1.5"/>
  <rect x="24" y="16" width="832" height="34" rx="6" fill="#0a1024" stroke="#1f3361" stroke-width="1"/>
  <circle cx="42" cy="33" r="4" fill="#22e58b"><animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite"/></circle>
  <text x="56" y="37" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" fill="#00e5ff">FRAME.SYNC // ENGINEERING FOCUS TELEMETRY</text>
  <text x="840" y="37" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="10.5" fill="#8ea3c7">NO FAKE % · LEARNING STATUS ONLY</text>
  ${dashCards}
</svg>`;
  fs.writeFileSync(path.join(iconsDir, 'engineering-dashboard.svg'), dashboardSvg);

  // B. Animated 10-Stage Engineering Journey Roadmap
  const steps = [
    'Digital Logic Design', 'Verilog', 'SystemVerilog', 'RTL Verification', 'ASIC Design Flow',
    'FPGA Development', 'Computer Architecture', 'SoC Design', 'UVM', 'Advanced VLSI',
  ];
  const roadNodes = steps
    .map((label, i) => {
      const row = i < 5 ? 0 : 1;
      const col = i < 5 ? i : 9 - i; // Snake S-curve layout!
      const x = 90 + col * 175;
      const y = row === 0 ? 96 : 186;
      const c = i < 2 ? '#22e58b' : i < 6 ? '#00e5ff' : '#9b5cff';
      const dur = (2 + (i % 5) * 0.4).toFixed(1);
      return `
      <g transform="translate(${x},${y})">
        <circle r="17" fill="#0a1024" stroke="${c}" stroke-width="2"/>
        <circle r="11" fill="${c}" opacity="0.16">
          <animate attributeName="r" values="8;13;8" dur="${dur}s" repeatCount="indefinite"/>
        </circle>
        <text y="4" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10.5" font-weight="700" fill="#e6f1ff">${String(i + 1).padStart(2, '0')}</text>
        <text y="${row === 0 ? -28 : 34}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="10.5" fill="#dce7f7">${label}</text>
      </g>`;
    })
    .join('\n');

  const roadmapSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 250" width="880" height="250" role="img" aria-label="FRAME.SYNC 10-Step Learning Roadmap">
  <rect width="880" height="250" rx="12" fill="#050914" stroke="#1f3361" stroke-width="1.5"/>
  <text x="28" y="34" font-family="'JetBrains Mono', monospace" font-size="12" font-weight="700" fill="#00e5ff">FRAME.SYNC // LEARNING ROADMAP (STAGES 01 → 10)</text>
  <text x="852" y="34" text-anchor="end" font-family="'JetBrains Mono', monospace" font-size="10" fill="#8ea3c7">ONGOING STUDENT JOURNEY</text>
  <!-- Continuous S-curve bus trace -->
  <path d="M90 96 L790 96 Q825 96 825 141 Q825 186 790 186 L90 186" fill="none" stroke="#1f3361" stroke-width="3" stroke-linecap="round"/>
  <path d="M90 96 L790 96 Q825 96 825 141 Q825 186 790 186 L90 186" fill="none" stroke="#00e5ff" stroke-width="1.8" stroke-dasharray="10 14" stroke-linecap="round">
    <animate attributeName="stroke-dashoffset" values="48;0" dur="2.6s" repeatCount="indefinite"/>
  </path>
  ${roadNodes}
  <g transform="translate(28, 232)" font-family="'JetBrains Mono', monospace" font-size="9.5" fill="#8ea3c7">
    <circle cx="6" cy="-3" r="4" fill="#22e58b"/><text x="16" y="0">Hands-on projects built</text>
    <circle cx="176" cy="-3" r="4" fill="#00e5ff"/><text x="186" y="0">Active learning focus</text>
    <circle cx="346" cy="-3" r="4" fill="#9b5cff"/><text x="356" y="0">Planned exploration track</text>
  </g>
</svg>`;
  fs.writeFileSync(path.join(iconsDir, 'engineering-roadmap.svg'), roadmapSvg);

  // C. 5 Real Repository SVG Project Cards (grounded strictly in audit findings!)
  const projects = [
    {
      file: 'verilog-vivado.svg',
      badge: 'RTL / FPGA',
      accent: '#00e5ff',
      title: 'project-on-verilog-vivado-',
      subtitle: 'Digital Systems & 4x4 Keypad Controller',
      bullets: [
        'One-hot Moore FSM + 2-FF sync + FWFT FIFO',
        '8-floor Elevator FSM & N-way Round-Robin Arbiter',
        '32-bit parameterized ALU & dual-port RAM',
      ],
      stack: 'Verilog-2001 · Vivado · Basys 3',
      icon: `<path d="M18 32 H30 L34 20 L40 42 L46 26 L50 32 H62" fill="none" stroke="#00e5ff" stroke-width="2.5" stroke-linejoin="round"/>`,
    },
    {
      file: 'matlab-dsp.svg',
      badge: 'DSP / COMMS',
      accent: '#9b5cff',
      title: 'project-on-matlab',
      subtitle: 'PCM, DPCM, Delta Mod & Companding Lab',
      bullets: [
        'Interactive GUI codec comparison + SQNR analysis',
        'Toolbox-free A-law (A=87.6) & mu-law (mu=255)',
        'ASK/FSK, BPSK eye diagram, DTFS & Laplace labs',
      ],
      stack: 'MATLAB · DSP · FFT · WAV Audio',
      icon: `<path d="M16 32 Q24 12 32 32 T48 32 T64 32" fill="none" stroke="#9b5cff" stroke-width="2.5"/>`,
    },
    {
      file: 'internship-vtol.svg',
      badge: 'INTERNSHIP',
      accent: '#22e58b',
      title: 'internship',
      subtitle: 'India Space Academy · VTOL Control Study',
      bullets: [
        '6-week Winter Training (Jan 6 - Feb 25, 2026)',
        '19-page Tiltwing VTOL & Pixhawk 4 / PX4 study',
        'Hover, transition blending, cruise & fail-safes',
      ],
      stack: 'PX4 · STM32F765 · Control Systems',
      icon: `<polygon points="40,18 56,42 40,36 24,42" fill="none" stroke="#22e58b" stroke-width="2.2" stroke-linejoin="round"/>`,
    },
    {
      file: 'esp32-relay.svg',
      badge: 'EMBEDDED / IOT',
      accent: '#3b82f6',
      title: 'analog-project',
      subtitle: 'ESP32 8-Channel Relay Home Automation',
      bullets: [
        'DOIT ESP32 DevKit V1 + active-LOW 8-relay board',
        'Dual HTTP web server & Bluetooth Serial control',
        'Team project presentation (14 slides, prototype)',
      ],
      stack: 'ESP32 · Arduino IDE · Wi-Fi · BT',
      icon: `<rect x="24" y="20" width="32" height="24" rx="4" fill="none" stroke="#3b82f6" stroke-width="2.2"/><circle cx="33" cy="32" r="3" fill="#3b82f6"/><circle cx="47" cy="32" r="3" fill="#00e5ff"/>`,
    },
    {
      file: 'solidworks-cad.svg',
      badge: 'MECH CAD',
      accent: '#e040fb',
      title: 'solidwork_project',
      subtitle: 'Spider Plate Parametric CAD Part',
      bullets: [
        'Symmetric hub + radial arms via circular pattern',
        'Revolved base, extruded cuts, fillets & chamfers',
        'CNC / 3D-printing ready (.SLDPRT format)',
      ],
      stack: 'SolidWorks · CAD · Parametric Design',
      icon: `<circle cx="40" cy="32" r="14" fill="none" stroke="#e040fb" stroke-width="2.2"/><circle cx="40" cy="32" r="5" fill="#050914" stroke="#e040fb" stroke-width="2"/><line x1="40" y1="18" x2="40" y2="27" stroke="#e040fb" stroke-width="2"/><line x1="40" y1="37" x2="40" y2="46" stroke="#e040fb" stroke-width="2"/><line x1="26" y1="32" x2="35" y2="32" stroke="#e040fb" stroke-width="2"/><line x1="45" y1="32" x2="54" y2="32" stroke="#e040fb" stroke-width="2"/>`,
    },
  ];

  for (const p of projects) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 176" width="420" height="176" role="img" aria-label="${escXml(p.title)}">
  <rect width="420" height="176" rx="10" fill="#0a1024" stroke="#1f3361" stroke-width="1.4"/>
  <rect x="0" y="0" width="420" height="3.5" rx="2" fill="${p.accent}"/>
  <rect x="16" y="18" width="80" height="62" rx="8" fill="#050914" stroke="${p.accent}" stroke-width="1.2" opacity="0.95"/>
  ${p.icon}
  <rect x="304" y="18" width="100" height="22" rx="4" fill="#050914" stroke="${p.accent}" stroke-width="1"/>
  <text x="354" y="33" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="700" fill="${p.accent}">${escXml(p.badge)}</text>
  <text x="110" y="34" font-family="'JetBrains Mono', monospace" font-size="12.5" font-weight="700" fill="#e6f1ff">${escXml(p.title)}</text>
  <text x="110" y="54" font-family="'Space Grotesk', sans-serif" font-size="13" fill="${p.accent}">${escXml(p.subtitle)}</text>
  <line x1="110" y1="66" x2="404" y2="66" stroke="#1f3361" stroke-width="1"/>
  <g font-family="'JetBrains Mono', monospace" font-size="10.2" fill="#b7c8e6">
    <text x="18" y="102">▸ ${escXml(p.bullets[0])}</text>
    <text x="18" y="121">▸ ${escXml(p.bullets[1])}</text>
    <text x="18" y="140">▸ ${escXml(p.bullets[2])}</text>
  </g>
  <rect x="16" y="149" width="388" height="1" fill="#1f3361"/>
  <text x="18" y="165" font-family="'JetBrains Mono', monospace" font-size="9.8" fill="#8ea3c7">${escXml(p.stack)}</text>
  <circle cx="394" cy="161" r="3" fill="${p.accent}"><animate attributeName="opacity" values="1;0.25;1" dur="2.1s" repeatCount="indefinite"/></circle>
</svg>`;
    fs.writeFileSync(path.join(projDir, p.file), svg);
  }
  console.log('Generated engineering dashboard SVG, roadmap SVG, and 5 project card SVGs.');
}

// Mirror assets into website/public/media so Vite serves & bundles them cleanly offline
function syncToWebsite() {
  ensureDir(WEB_MEDIA);
  const dirs = ['animations', 'banners', 'characters', 'icons', 'projects'];
  for (const d of dirs) {
    const src = path.join(ASSETS, d);
    const dst = path.join(WEB_MEDIA, d);
    ensureDir(dst);
    for (const file of fs.readdirSync(src)) {
      fs.copyFileSync(path.join(src, file), path.join(dst, file));
    }
  }
  console.log('Synced assets/ -> website/public/media/.');
}

function main() {
  generateCharacterGifs();
  generateHeroBanner();
  generateSnakePreviewGif();
  generateAnimatedSvgs();
  syncToWebsite();
  console.log('DONE: All FRAME.SYNC visual assets generated.');
}

main();
