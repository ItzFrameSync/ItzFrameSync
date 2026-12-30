// Unified 48x48 pixel-art character rigs matching assets/characters/frame-sync-design-sheet.jpg.
// Every character supports 6 seamless looping states:
//   idle | working | thinking | moving | celebrating | interacting

import { PixelCanvas, PALETTE as P } from './pixel-canvas.mjs';

export const STATES = ['idle', 'working', 'thinking', 'moving', 'celebrating', 'interacting'];
export const CHARACTER_IDS = ['rabbit-01', 'snake-02', 'fox-03', 'cat-04', 'bot-05'];

function drawGroundGlow(c, cx, y, rx, col = P.cMid, alpha = 75) {
  c.ellipse(cx, y, rx, 2.2, col, alpha);
  c.ellipse(cx, y, rx * 0.65, 1.3, P.cHi, Math.min(120, alpha + 30));
}

// Helper for crisp mini silicon wafer prop
function drawWafer(c, cx, cy, phase = 0) {
  c.circle(cx, cy, 4.2, P.vSh);
  c.circle(cx, cy, 3.3, phase % 2 === 0 ? P.cMid : P.vMid);
  for (let i = -2; i <= 2; i += 2) {
    c.line(cx - 2, cy + i, cx + 2, cy + i, P.nMid, 170);
    c.line(cx + i, cy - 2, cx + i, cy + 2, P.nMid, 170);
  }
  c.px(cx - 1, cy - 1, P.cHi);
  c.px(cx + 1, cy, P.mHi);
  c.px(cx, cy + 1, P.wHi);
}

// Helper for floating mini logic-gate icon
function drawAndGate(c, x, y, glowCol = P.cMid) {
  c.rect(x, y, 4, 5, glowCol);
  c.ellipse(x + 4, y + 2, 2.2, 2.3, glowCol);
  c.rect(x + 1, y + 1, 3, 3, P.nSh);
  c.line(x - 2, y + 1, x - 1, y + 1, P.cHi);
  c.line(x - 2, y + 3, x - 1, y + 3, P.cHi);
  c.line(x + 6, y + 2, x + 8, y + 2, P.cHi);
}

// Helper for floating isometric CPU cube hologram (BOT-05)
function drawHoloCube(c, cx, cy, t) {
  const pulse = Math.sin(t * Math.PI * 2) > 0 ? P.cHi : P.cMid;
  // Back/outer diamond
  c.line(cx, cy - 4, cx + 4, cy - 2, P.cSh);
  c.line(cx, cy - 4, cx - 4, cy - 2, P.cSh);
  c.line(cx - 4, cy - 2, cx - 4, cy + 2, P.cMid);
  c.line(cx + 4, cy - 2, cx + 4, cy + 2, P.cMid);
  c.line(cx - 4, cy + 2, cx, cy + 4, P.vMid);
  c.line(cx + 4, cy + 2, cx, cy + 4, P.vMid);
  // Top face
  c.line(cx - 4, cy - 2, cx, cy, pulse);
  c.line(cx + 4, cy - 2, cx, cy, pulse);
  c.line(cx, cy, cx, cy + 4, pulse);
  // Core die
  c.rect(cx - 1, cy - 1, 2, 2, P.cHi);
  if (Math.sin(t * Math.PI * 4) > 0.2) {
    c.px(cx, cy - 5, P.vHi);
  }
}

// Common celebration burst particles
function drawCelebrationFX(c, frame, total, cx = 24, cy = 12) {
  const t = frame / total;
  const spread = 6 + Math.round(Math.sin(t * Math.PI) * 11);
  const cols = [P.cMid, P.vMid, P.gMid, P.mHi];
  const pts = [
    [cx - spread, cy - 4],
    [cx + spread, cy - 5],
    [cx - spread + 2, cy + 4],
    [cx + spread - 2, cy + 3],
    [cx - 3, cy - 8 - (frame % 3)],
    [cx + 4, cy - 7 - ((frame + 1) % 3)],
  ];
  pts.forEach(([x, y], i) => {
    if ((frame + i) % 2 === 0) c.sparkle(x, y, cols[i % cols.length], i % 3 === 0 ? 1 : 0);
    else c.px(x, y, cols[i % cols.length]);
  });
}

// ---------------------------------------------------------------------------
// 1. RABBIT-01 — CHIP DESIGNER
// ---------------------------------------------------------------------------
export function drawRabbit01(state, frame, total) {
  const c = new PixelCanvas(48, 48);
  const t = frame / total;
  const sin = Math.sin(t * Math.PI * 2);

  const bob =
    state === 'celebrating' ? -Math.abs(Math.round(sin * 2))
    : state === 'moving' ? -Math.abs(Math.round(sin * 2))
    : Math.round(sin * 0.6);
  const blink = state !== 'celebrating' && frame === total - 2;
  const earTilt = state === 'thinking' ? 1 : state === 'moving' ? Math.round(sin * 1.2) : 0;
  const traceLit = frame % 2 === 0 ? P.cHi : P.cMid;
  const vTrace = frame % 3 === 0 ? P.vHi : P.vMid;

  drawGroundGlow(c, 24, 43, state === 'celebrating' ? 9 : 11, P.cMid, 70);

  const body = new PixelCanvas(48, 48);
  const y0 = 16 + bob;
  const legL = state === 'moving' ? Math.round(sin * 2) : 0;
  const legR = state === 'moving' ? -Math.round(sin * 2) : 0;

  // Tail puff
  body.circle(15, y0 + 20, 2.5, P.wMid);
  body.px(14, y0 + 19, P.wHi);

  // Tall ears with glowing PCB traces inside
  const drawEar = (ex, tiltDir, traceColor) => {
    const eShift = earTilt * tiltDir;
    body.roundRect(ex + eShift, y0 - 11, 5, 13, P.wMid);
    body.rect(ex + 1 + eShift, y0 - 10, 2, 11, P.wHi);
    body.rect(ex + 1 + eShift, y0 - 9, 3, 9, P.nMid);
    // Inner glowing trace
    body.line(ex + 2 + eShift, y0 - 2, ex + 2 + eShift, y0 - 7, traceColor);
    body.px(ex + 2 + eShift, y0 - 8, P.cHi);
    body.px(ex + 1 + eShift, y0 - 5, P.vMid);
    body.px(ex + 3 + eShift, y0 - 3, P.cMid);
  };
  drawEar(16, -1, traceLit);
  drawEar(27, 1, vTrace);

  // Feet / Legs
  body.roundRect(18, 38 + bob + legL, 4, 4, P.wMid);
  body.rect(18, 40 + bob + legL, 4, 2, P.wSh);
  body.roundRect(26, 38 + bob + legR, 4, 4, P.wMid);
  body.rect(26, 40 + bob + legR, 4, 2, P.wSh);
  body.px(19, 39 + bob + legL, P.cMid);
  body.px(27, 39 + bob + legR, P.cMid);

  // Engineering hoodie torso
  body.roundRect(16, y0 + 14, 16, 12, P.nMid);
  body.rect(17, y0 + 15, 14, 10, P.nHi);
  body.rect(17, y0 + 23, 14, 2, P.nSh);
  // Hood collar / cyan trim
  body.line(18, y0 + 14, 29, y0 + 14, P.cSh);
  body.line(21, y0 + 14, 21, y0 + 18, P.nSh);
  body.line(26, y0 + 14, 26, y0 + 18, P.nSh);
  // Microchip emblem on chest
  body.rect(21, y0 + 17, 6, 5, P.nSh);
  body.rectOutline(21, y0 + 17, 6, 5, P.cMid);
  body.rect(23, y0 + 19, 2, 1, frame % 2 === 0 ? P.cHi : P.vHi);
  body.px(22, y0 + 16, P.cSh); body.px(25, y0 + 16, P.cSh);
  body.px(22, y0 + 22, P.cSh); body.px(25, y0 + 22, P.cSh);

  // Arms
  if (state === 'celebrating') {
    body.roundRect(12, y0 + 9, 4, 8, P.nMid);
    body.rect(12, y0 + 7, 4, 3, P.wHi);
    body.roundRect(32, y0 + 9, 4, 8, P.nMid);
    body.rect(32, y0 + 7, 4, 3, P.wHi);
  } else if (state === 'interacting') {
    // Waving left arm + right arm holding wafer forward
    const wave = frame % 2 === 0 ? -1 : 0;
    body.roundRect(11, y0 + 10 + wave, 4, 8, P.nMid);
    body.rect(11, y0 + 8 + wave, 4, 3, P.wHi);
    body.roundRect(32, y0 + 15, 5, 4, P.nMid);
    body.rect(36, y0 + 14, 3, 3, P.wHi);
  } else if (state === 'working') {
    const tap = frame % 2;
    body.roundRect(13, y0 + 16 + tap, 4, 6, P.nMid);
    body.rect(13, y0 + 21 + tap, 3, 2, P.wHi);
    body.roundRect(31, y0 + 16 + (1 - tap), 4, 6, P.nMid);
    body.rect(32, y0 + 21 + (1 - tap), 3, 2, P.wHi);
  } else {
    body.roundRect(12, y0 + 15, 4, 7, P.nMid);
    body.rect(12, y0 + 20, 4, 3, P.wHi);
    body.roundRect(32, y0 + 15, 4, 7, P.nMid);
    body.rect(32, y0 + 20, 4, 3, P.wHi);
  }

  // Head (cute wide chibi silhouette)
  body.ellipse(24, y0 + 7, 9.5, 7.6, P.wMid);
  body.ellipse(23.5, y0 + 5.5, 7.5, 5.2, P.wHi);
  body.ellipse(24, y0 + 11.8, 7.5, 2.3, P.wSh, 150);

  // Side headphone pods
  body.roundRect(13, y0 + 5, 3, 6, P.nMid);
  body.px(14, y0 + 7, P.vMid);
  body.px(14, y0 + 8, P.cMid);
  body.roundRect(32, y0 + 5, 3, 6, P.nMid);
  body.px(33, y0 + 7, P.vMid);
  body.px(33, y0 + 8, P.cMid);

  // Translucent cyan technical visor
  body.rect(16, y0 + 4, 16, 6, P.nDk);
  body.rect(17, y0 + 5, 14, 4, P.cDk);
  body.line(17, y0 + 5, 22, y0 + 5, P.cMid, 160);
  body.px(29, y0 + 5, P.cHi, 190);
  body.px(30, y0 + 6, P.cMid, 150);

  // Eyes inside visor
  if (state === 'celebrating') {
    // Happy ^ ^
    body.px(19, y0 + 7, P.cHi); body.px(20, y0 + 6, P.cHi); body.px(21, y0 + 7, P.cHi);
    body.px(27, y0 + 7, P.cHi); body.px(28, y0 + 6, P.cHi); body.px(29, y0 + 7, P.cHi);
  } else if (blink) {
    body.line(19, y0 + 7, 21, y0 + 7, P.cMid);
    body.line(27, y0 + 7, 29, y0 + 7, P.cMid);
  } else {
    body.rect(19, y0 + 6, 2, 2, P.cMid);
    body.px(19, y0 + 6, P.cHi);
    body.rect(27, y0 + 6, 2, 2, P.cMid);
    body.px(27, y0 + 6, P.cHi);
  }

  // Cute nose, smile, blush
  body.px(24, y0 + 10, P.blush);
  body.px(22, y0 + 11, P.nSh); body.px(23, y0 + 12, P.nSh);
  body.px(25, y0 + 12, P.nSh); body.px(26, y0 + 11, P.nSh);
  body.px(18, y0 + 11, P.blush, 150);
  body.px(30, y0 + 11, P.blush, 150);

  body.outline(P.outline);
  c.blit(body, 0, 0);

  // State-specific props & FX
  if (state === 'idle' || state === 'interacting') {
    drawWafer(c, state === 'interacting' ? 40 : 39, y0 + 11 + Math.round(sin), frame);
  } else if (state === 'working') {
    // Mini glowing Verilog holographic desk
    c.rect(10, 39, 28, 3, P.nMid);
    c.rectOutline(10, 39, 28, 3, P.cMid);
    const bar = 2 + (frame % 4) * 5;
    c.line(12, 40, 12 + bar, 40, P.cHi);
    c.rect(36, 15, 9, 10, P.nSh, 220);
    c.rectOutline(36, 15, 9, 10, P.cSh);
    c.line(38, 17, 42, 17, frame % 2 === 0 ? P.cHi : P.cMid);
    c.line(38, 19, 43, 19, P.vMid);
    c.line(38, 21, 40 + (frame % 3), 21, P.gMid);
  } else if (state === 'thinking') {
    drawAndGate(c, 35, 8 + Math.round(sin), P.vMid);
    c.sparkle(38, 16, P.cMid, frame % 2);
    c.px(34, 15, P.cMid);
  } else if (state === 'celebrating') {
    drawCelebrationFX(c, frame, total, 24, 10);
    c.drawText('OK', 36, 8 + (frame % 2), P.gMid, 1);
  } else if (state === 'moving') {
    c.px(10, 41, P.cMid, 150);
    c.px(7, 40, P.vMid, 120);
  }

  return c;
}

// ---------------------------------------------------------------------------
// 2. SNAKE-02 — DIGITAL LOGIC EXPLORER
// ---------------------------------------------------------------------------
export function drawSnake02(state, frame, total) {
  const c = new PixelCanvas(48, 48);
  const t = frame / total;
  const sin = Math.sin(t * Math.PI * 2);
  const cos = Math.cos(t * Math.PI * 2);
  const bounce = state === 'celebrating' ? -Math.abs(Math.round(sin * 3)) : Math.round(sin * 0.6);

  drawGroundGlow(c, 24, 42, 15, P.cMid, 70);

  const body = new PixelCanvas(48, 48);
  // Crisp, continuous overlapping armored PCB segments
  const coilPts = state === 'moving'
    ? [
        [7, 34], [10, 32], [13, 29], [16, 28], [19, 30], [22, 33], [25, 33],
        [28, 30], [30, 26], [32, 22], [33, 19],
      ].map(([x, y], i) => [x, y + Math.sin(i * 0.8 + t * Math.PI * 2) * 2.5, 3.2 + (i / 10) * 1.3])
    : [
        // Wide bottom coil ring (left -> front -> right)
        [33, 37, 3.3], [30, 38, 3.6], [26, 39, 3.9], [21, 39, 4.1], [16, 38, 4.1],
        [12, 36, 3.9], [11, 33, 3.8], [14, 31, 3.9], [19, 30, 4.1], [24, 30, 4.2],
        // Upper rising S-neck
        [28, 28, 4.2], [29, 25, 4.1], [26, 22, 4.0], [23, 19 + bounce * 0.6, 3.9], [22, 16 + bounce, 3.9],
      ];

  for (let i = 0; i < coilPts.length; i++) {
    const [bx, by, r] = coilPts[i];
    const sway = state === 'moving' ? 0 : i > 9 ? sin * ((i - 9) * 0.32) : sin * 0.25;
    const sx = bx + sway;
    const sy = by + (state === 'moving' ? 0 : i <= 9 ? bounce * 0.25 : 0);
    const isPulse = (i + frame) % 4 === 0;
    body.ellipse(sx, sy, r, r * 0.82, P.nMid);
    body.ellipse(sx - 0.5, sy - 0.8, r * 0.82, r * 0.58, P.nHi);
    // Glowing top cyan armor rim + PCB plate seam
    body.line(sx - r * 0.55, sy - r * 0.3, sx + r * 0.35, sy - r * 0.3, isPulse ? P.cHi : i % 2 === 0 ? P.cMid : P.vMid);
    body.px(sx, sy + 1, isPulse ? P.vHi : P.cSh);
    body.px(sx + 1, sy, P.cHi, 190);
    body.px(sx - 1, sy + 1.5, P.nDk);
  }

  // Head position
  const hx = state === 'moving' ? 33 : 22 + Math.round(sin * 1.2) + (state === 'interacting' ? 2 : 0);
  const hy = state === 'moving' ? 18 + Math.round(cos * 1.8) : 13 + bounce + (state === 'thinking' ? -1 : 0);

  // Sleek robotic viper head matching design sheet
  body.ellipse(hx + 1, hy + 1, 7.8, 5.6, P.nMid);
  body.ellipse(hx, hy - 0.5, 6.4, 3.8, P.nHi);
  // Bright cyan forehead crest & cheek armor
  body.line(hx - 4, hy - 2, hx + 2, hy - 2, P.cMid);
  body.px(hx - 2, hy - 3, P.vHi);
  body.px(hx - 3, hy - 1, P.cHi);
  // Snout plate
  body.roundRect(hx + 3, hy, 6, 4, P.nHi);
  body.line(hx + 4, hy + 2, hx + 8, hy + 2, P.cSh);
  body.px(hx + 7, hy + 1, P.cHi);
  // BIG expressive LED eyes!
  const blink = state !== 'celebrating' && frame === total - 2;
  if (state === 'celebrating') {
    body.px(hx, hy, P.cHi); body.px(hx + 1, hy - 1, P.cHi); body.px(hx + 2, hy, P.cHi);
    body.px(hx + 3, hy, P.cMid);
  } else if (blink) {
    body.line(hx - 1, hy, hx + 4, hy, P.cMid);
  } else {
    body.rect(hx - 1, hy - 1, 5, 3, P.cDk);
    body.rect(hx, hy - 1, 4, 2, P.cMid);
    body.px(hx + 2, hy - 1, P.cHi);
    body.px(hx + 1, hy - 1, P.wHi);
    // Rear temple LED
    body.rect(hx - 5, hy, 2, 2, P.vMid);
  }
  // Tiny digital flick tongue / sensor probe on interacting/working
  if ((state === 'interacting' || state === 'working') && frame % 3 === 0) {
    body.line(hx + 9, hy + 2, hx + 12, hy + 2, P.mMid);
    body.px(hx + 13, hy + 1, P.mHi);
    body.px(hx + 13, hy + 3, P.mHi);
  }

  body.outline(P.outline);
  c.blit(body, 0, 0);

  // Hovering logic gate & state FX
  if (state === 'idle' || state === 'thinking') {
    drawAndGate(c, 35, 22 + Math.round(sin * 1.5), state === 'thinking' ? P.vHi : P.cMid);
    if (state === 'thinking') c.drawText('XOR', 29, 3, P.vHi, 1);
  } else if (state === 'working') {
    drawAndGate(c, 36, 9 + (frame % 2), P.gMid);
    c.rect(4, 41, 40, 2, P.nMid);
    c.line(4, 42, 4 + ((frame * 5) % 38), 42, P.cHi);
  } else if (state === 'celebrating') {
    drawCelebrationFX(c, frame, total, 24, 9);
  } else if (state === 'interacting') {
    c.rect(36, 22, 6, 5, P.nSh);
    c.rectOutline(36, 22, 6, 5, P.cHi);
    c.px(38, 24, P.vHi);
  }

  return c;
}

// ---------------------------------------------------------------------------
// 3. FOX-03 — RTL PROGRAMMER
// ---------------------------------------------------------------------------
export function drawFox03(state, frame, total) {
  const c = new PixelCanvas(48, 48);
  const t = frame / total;
  const sin = Math.sin(t * Math.PI * 2);
  const bob =
    state === 'celebrating' ? -Math.abs(Math.round(sin * 4))
    : state === 'moving' ? -Math.abs(Math.round(sin * 2.5))
    : Math.round(sin * 0.7);
  const y0 = 15 + bob;
  const blink = state !== 'celebrating' && frame === total - 2;

  drawGroundGlow(c, 24, 43, 11, P.cMid, 68);

  const body = new PixelCanvas(48, 48);
  // Bushy segmented glowing tail wagging smoothly
  const wag = Math.round(sin * (state === 'celebrating' ? 3 : 2));
  body.ellipse(34 + wag * 0.4, y0 + 18, 6.5, 4.5, P.wMid);
  body.ellipse(37 + wag * 0.6, y0 + 14, 4.2, 4.8, P.cMid);
  body.ellipse(38 + wag * 0.7, y0 + 12, 2.3, 2.6, P.cHi);
  body.line(31, y0 + 20, 35, y0 + 17, P.nMid);

  // Legs
  const legL = state === 'moving' ? Math.round(sin * 2) : 0;
  const legR = state === 'moving' ? -Math.round(sin * 2) : 0;
  body.roundRect(18, 37 + bob + legL, 4, 5, P.wMid);
  body.rect(18, 40 + bob + legL, 4, 2, P.nMid);
  body.roundRect(26, 37 + bob + legR, 4, 5, P.wMid);
  body.rect(26, 40 + bob + legR, 4, 2, P.nMid);

  // Dark hoodie with </> badge
  body.roundRect(16, y0 + 14, 16, 11, P.nMid);
  body.rect(17, y0 + 15, 14, 9, P.nHi);
  body.line(17, y0 + 14, 30, y0 + 14, P.cMid, 160);
  body.rect(20, y0 + 17, 8, 5, P.nSh);
  body.rectOutline(20, y0 + 17, 8, 5, P.cMid);
  // Mini </>
  body.px(21, y0 + 19, P.cHi); body.px(22, y0 + 18, P.cHi); body.px(22, y0 + 20, P.cHi);
  body.line(23, y0 + 20, 24, y0 + 18, P.vHi);
  body.px(26, y0 + 19, P.cHi); body.px(25, y0 + 18, P.cHi); body.px(25, y0 + 20, P.cHi);

  // Arms
  if (state === 'celebrating') {
    body.roundRect(12, y0 + 9, 4, 7, P.nMid);
    body.rect(12, y0 + 7, 4, 3, P.wHi);
    body.roundRect(32, y0 + 9, 4, 7, P.nMid);
    body.rect(32, y0 + 7, 4, 3, P.wHi);
  } else if (state === 'working') {
    const tap = frame % 2;
    body.roundRect(13, y0 + 16 + tap, 4, 6, P.nMid);
    body.rect(13, y0 + 21 + tap, 3, 2, P.wHi);
    body.roundRect(31, y0 + 16 + (1 - tap), 4, 6, P.nMid);
    body.rect(32, y0 + 21 + (1 - tap), 3, 2, P.wHi);
  } else if (state === 'interacting') {
    const wave = frame % 2;
    body.roundRect(11, y0 + 10 + wave, 4, 8, P.nMid);
    body.rect(11, y0 + 8 + wave, 4, 3, P.wHi);
    body.roundRect(32, y0 + 15, 4, 7, P.nMid);
    body.rect(32, y0 + 20, 4, 3, P.wHi);
  } else {
    body.roundRect(12, y0 + 15, 4, 7, P.nMid);
    body.rect(12, y0 + 20, 4, 3, P.wHi);
    body.roundRect(32, y0 + 15, 4, 7, P.nMid);
    body.rect(32, y0 + 20, 4, 3, P.wHi);
  }

  // Pointed triangular fox ears (wide base at head, sharp dark-tipped point at top!)
  const drawFoxEar = (centerX, lean) => {
    for (let r = 0; r < 9; r++) {
      // r=0 tip (narrow), r=8 base (wide)
      const halfW = Math.floor(r * 0.45);
      const sx = centerX + Math.round(((8 - r) / 8) * lean) - halfW;
      const w = halfW * 2 + 1;
      const earCol = r <= 1 ? P.nMid : P.wMid;
      body.rect(sx, y0 - 7 + r, w, 1, earCol);
      if (r >= 3 && r <= 7 && w >= 3) {
        body.rect(sx + 1, y0 - 7 + r, Math.max(1, w - 2), 1, r <= 5 ? P.cMid : P.cHi);
      }
    }
    // Crisp ear highlight edge
    body.px(centerX + Math.round(lean * 0.6), y0 - 5, P.cHi);
  };
  drawFoxEar(17, -1);
  drawFoxEar(31, 1);

  // Fox head + fluffy cheeks
  body.ellipse(24, y0 + 7, 9.2, 6.8, P.wMid);
  body.ellipse(24, y0 + 5.2, 7.2, 4.5, P.wHi);
  body.ellipse(15.5, y0 + 9, 2.5, 2.1, P.wHi);
  body.ellipse(32.5, y0 + 9, 2.5, 2.1, P.wHi);
  // Subtle forehead armor crest
  body.px(24, y0 + 2, P.nHi);
  body.px(23, y0 + 3, P.cMid); body.px(25, y0 + 3, P.cMid);

  // Expressive right eye (crisp dark sclera + glowing cyan iris)
  if (state === 'celebrating') {
    body.px(26, y0 + 7, P.cHi); body.px(27, y0 + 6, P.cHi); body.px(28, y0 + 7, P.cHi);
  } else if (blink) {
    body.line(26, y0 + 7, 29, y0 + 7, P.nDk);
  } else {
    body.rect(25, y0 + 5, 4, 4, P.nDk);
    body.rect(26, y0 + 6, 2, 2, P.cMid);
    body.px(26, y0 + 6, P.wHi);
  }

  // Signature translucent cyan digital monocle over left eye
  body.rect(16, y0 + 4, 7, 6, P.cDk, 220);
  body.rectOutline(16, y0 + 4, 7, 6, P.cMid);
  body.px(18, y0 + 6, P.cHi); body.px(19, y0 + 6, P.cHi);
  body.line(17, y0 + 8, 21, y0 + 8, frame % 2 === 0 ? P.cHi : P.cMid);
  // Headset strap
  body.line(14, y0 + 6, 16, y0 + 6, P.nMid);

  // Nose & smile
  body.px(24, y0 + 9, P.nDk);
  body.px(23, y0 + 11, P.nSh); body.px(24, y0 + 11, P.nSh); body.px(25, y0 + 11, P.nSh);

  body.outline(P.outline);
  c.blit(body, 0, 0);

  // State props & FX
  if (state === 'working') {
    // Mini RTL simulation waveform screen
    c.rect(4, 10, 12, 8, P.nSh);
    c.rectOutline(4, 10, 12, 8, P.cMid);
    for (let x = 0; x < 10; x++) {
      const high = ((x + frame) % 4) < 2;
      c.px(5 + x, high ? 12 : 15, P.gMid);
      if (x % 2 === 0) c.line(5 + x, 12, 5 + x, 15, P.gDk);
    }
  } else if (state === 'thinking') {
    c.drawText('!', 36, 6 + (frame % 2), P.aMid, 1);
    c.drawText('?', 40, 8, P.cHi, 1);
  } else if (state === 'celebrating') {
    drawCelebrationFX(c, frame, total, 24, 9);
    c.drawText('PASS', 16, 1, P.gMid, 1);
  } else if (state === 'interacting') {
    // Floating square wave
    for (let x = 0; x < 10; x++) {
      const high = ((x + frame) % 4) < 2;
      c.px(3 + x, high ? 14 : 17, P.cHi);
    }
  }

  return c;
}

// ---------------------------------------------------------------------------
// 4. CAT-04 — SIGNAL ENGINEER
// ---------------------------------------------------------------------------
export function drawCat04(state, frame, total) {
  const c = new PixelCanvas(48, 48);
  const t = frame / total;
  const sin = Math.sin(t * Math.PI * 2);
  const bob =
    state === 'celebrating' ? -Math.abs(Math.round(sin * 4))
    : state === 'moving' ? -Math.abs(Math.round(sin * 2.5))
    : Math.round(sin * 0.7);
  const y0 = 15 + bob;

  drawGroundGlow(c, 24, 43, 11, P.cMid, 68);

  const body = new PixelCanvas(48, 48);
  // Curled robotic cat tail
  const tailSway = Math.round(sin * 1.5);
  body.line(31, y0 + 21, 37, y0 + 19, P.wMid);
  body.line(37, y0 + 19, 39 + tailSway, y0 + 14, P.wHi);
  body.line(39 + tailSway, y0 + 14, 38 + tailSway, y0 + 10, P.cMid);
  body.px(38 + tailSway, y0 + 9, P.cHi);

  // Legs
  const legL = state === 'moving' ? Math.round(sin * 2) : 0;
  const legR = state === 'moving' ? -Math.round(sin * 2) : 0;
  body.roundRect(18, 37 + bob + legL, 4, 5, P.wMid);
  body.roundRect(26, 37 + bob + legR, 4, 5, P.wMid);
  body.px(19, 41 + bob + legL, P.nMid);
  body.px(27, 41 + bob + legR, P.nMid);

  // Sleek dark lab coat + white chest + sine-wave collar badge
  body.roundRect(16, y0 + 14, 16, 12, P.nMid);
  body.rect(20, y0 + 15, 8, 10, P.wMid);
  body.rect(17, y0 + 15, 4, 10, P.nHi);
  body.rect(27, y0 + 15, 4, 10, P.nHi);
  // Sine-wave collar charm
  body.circle(24, y0 + 17, 2.4, P.nDk);
  body.px(22, y0 + 17, P.cMid); body.px(23, y0 + 16, P.cHi);
  body.px(24, y0 + 17, P.cMid); body.px(25, y0 + 18, P.cHi); body.px(26, y0 + 17, P.cMid);

  // Arms + oscilloscope probe
  if (state === 'celebrating') {
    body.roundRect(12, y0 + 9, 4, 8, P.nMid);
    body.rect(12, y0 + 7, 4, 3, P.wHi);
    body.roundRect(32, y0 + 9, 4, 8, P.nMid);
    body.rect(32, y0 + 7, 4, 3, P.wHi);
  } else {
    const raise = state === 'interacting' || state === 'working' ? -2 : 0;
    body.roundRect(12, y0 + 14 + raise, 4, 7, P.nMid);
    body.rect(12, y0 + 14 + raise, 3, 2, P.wHi);
    // Probe wand
    body.line(11, y0 + 14 + raise, 9, y0 + 8 + raise, P.nHi);
    body.px(9, y0 + 7 + raise, frame % 2 === 0 ? P.gHi : P.cHi);
    body.roundRect(32, y0 + 15, 4, 7, P.nMid);
    body.rect(32, y0 + 20, 4, 3, P.wHi);
  }

  // Pointed cat ears with violet/cyan LED inner glow
  const drawCatEar = (centerX) => {
    for (let r = 0; r < 6; r++) {
      const halfW = Math.floor(r * 0.55);
      const sx = centerX - halfW;
      const w = halfW * 2 + 1;
      body.rect(sx, y0 - 5 + r, w, 1, r === 0 ? P.nMid : P.wMid);
      if (r >= 2 && w >= 3) {
        body.rect(sx + 1, y0 - 5 + r, Math.max(1, w - 2), 1, r < 4 ? P.vMid : P.cHi);
      }
    }
  };
  drawCatEar(18);
  drawCatEar(30);

  // Cat head
  body.ellipse(24, y0 + 7, 9, 6.8, P.wMid);
  body.ellipse(24, y0 + 5.2, 7, 4.5, P.wHi);
  // Forehead plate
  body.rect(22, y0 + 1, 4, 2, P.nHi);
  body.px(23, y0 + 2, P.cMid);

  // Side ear cups
  body.roundRect(13, y0 + 5, 3, 5, P.nMid);
  body.px(14, y0 + 7, P.cMid);
  body.roundRect(32, y0 + 5, 3, 5, P.nMid);
  body.px(33, y0 + 7, P.cMid);

  // Oscilloscope visor band with live animated sine wave!
  body.rect(16, y0 + 4, 16, 6, P.nDk);
  body.rectOutline(16, y0 + 4, 16, 6, P.cSh);
  for (let x = 0; x < 14; x++) {
    const sy = Math.round(Math.sin((x * 0.55) + t * Math.PI * 2) * 1.6);
    const col = state === 'celebrating' ? P.gHi : x === 6 || x === 7 ? P.cHi : P.cMid;
    body.px(17 + x, y0 + 7 + sy, col);
  }

  // Geometric glowing cyan whiskers
  body.line(12, y0 + 9, 15, y0 + 9, P.cMid);
  body.line(12, y0 + 11, 15, y0 + 10, P.cSh);
  body.line(33, y0 + 9, 36, y0 + 9, P.cMid);
  body.line(33, y0 + 10, 36, y0 + 11, P.cSh);

  // Nose & smile
  body.px(24, y0 + 10, P.blush);
  body.px(22, y0 + 11, P.nSh); body.px(23, y0 + 12, P.nSh);
  body.px(25, y0 + 12, P.nSh); body.px(26, y0 + 11, P.nSh);

  body.outline(P.outline);
  c.blit(body, 0, 0);

  // State FX: FFT spectrum / mini scope
  if (state === 'working' || state === 'interacting') {
    c.rect(35, 6, 11, 9, P.nSh);
    c.rectOutline(35, 6, 11, 9, P.cMid);
    for (let i = 0; i < 4; i++) {
      const h = 2 + Math.round((Math.sin(t * Math.PI * 2 + i * 1.5) * 0.5 + 0.5) * 5);
      c.rect(37 + i * 2, 14 - h, 1, h, i % 2 === 0 ? P.cHi : P.vMid);
    }
  } else if (state === 'thinking') {
    c.drawText('FFT', 34, 4 + (frame % 2), P.cHi, 1);
  } else if (state === 'celebrating') {
    drawCelebrationFX(c, frame, total, 24, 9);
  }

  return c;
}

// ---------------------------------------------------------------------------
// 5. BOT-05 — SOC ARCHITECT
// ---------------------------------------------------------------------------
export function drawBot05(state, frame, total) {
  const c = new PixelCanvas(48, 48);
  const t = frame / total;
  const sin = Math.sin(t * Math.PI * 2);
  const bob =
    state === 'celebrating' ? -Math.abs(Math.round(sin * 4))
    : state === 'moving' ? -Math.abs(Math.round(sin * 2))
    : Math.round(sin * 1.0);
  const y0 = 14 + bob;
  const blink = state !== 'celebrating' && frame === total - 2;

  drawGroundGlow(c, 24, 43, 12, P.vMid, 70);

  const body = new PixelCanvas(48, 48);
  // Legs
  const legL = state === 'moving' ? Math.round(sin * 2) : 0;
  const legR = state === 'moving' ? -Math.round(sin * 2) : 0;
  body.roundRect(18, 36 + bob + legL, 4, 6, P.wMid);
  body.rect(17, 40 + bob + legL, 5, 2, P.nMid);
  body.roundRect(26, 36 + bob + legR, 4, 6, P.wMid);
  body.rect(26, 40 + bob + legR, 5, 2, P.nMid);

  // Boxy-cute torso with glowing bus traces
  body.roundRect(16, y0 + 14, 16, 10, P.wMid);
  body.rect(17, y0 + 15, 14, 8, P.wHi);
  // Chest bus panel
  body.rect(19, y0 + 16, 10, 6, P.nDk);
  body.rectOutline(19, y0 + 16, 10, 6, P.cSh);
  const busLit = frame % 3;
  body.line(20, y0 + 18, 27, y0 + 18, busLit === 0 ? P.cHi : P.cMid);
  body.line(20, y0 + 20, 27, y0 + 20, busLit === 1 ? P.vHi : P.vMid);
  body.px(21 + (frame % 5), y0 + 18, P.wHi);

  // Violet shoulder pads
  body.roundRect(13, y0 + 14, 4, 4, P.vMid);
  body.roundRect(31, y0 + 14, 4, 4, P.vMid);

  // Articulated arms
  if (state === 'celebrating') {
    body.roundRect(11, y0 + 8, 4, 7, P.wMid);
    body.roundRect(33, y0 + 8, 4, 7, P.wMid);
    body.rect(11, y0 + 7, 4, 2, P.cMid);
    body.rect(33, y0 + 7, 4, 2, P.cMid);
  } else {
    body.roundRect(11, y0 + 16, 4, 7, P.wMid);
    body.rect(11, y0 + 21, 4, 2, P.nMid);
    body.roundRect(33, y0 + 15 + (state === 'interacting' ? -3 : 0), 4, 6, P.wMid);
    body.rect(33, y0 + 15 + (state === 'interacting' ? -3 : 0), 4, 2, P.nMid);
  }

  // Antenna on right side
  body.line(33, y0 + 2, 33, y0 - 4, P.nHi);
  body.circle(33, y0 - 5, 1.4, frame % 2 === 0 ? P.cHi : P.vHi);

  // Rounded boxy matte-white helmet head
  body.roundRect(14, y0, 20, 14, P.wMid);
  body.rect(15, y0 + 1, 18, 4, P.wHi);
  // Violet top cap accent
  body.rect(19, y0 - 1, 10, 2, P.vMid);
  body.line(20, y0 - 1, 27, y0 - 1, P.vHi);

  // Ear cups
  body.roundRect(12, y0 + 4, 3, 6, P.nMid);
  body.px(13, y0 + 6, P.cMid);
  body.roundRect(33, y0 + 4, 3, 6, P.nMid);
  body.px(34, y0 + 6, P.cMid);

  // Dark matrix LED faceplate
  body.roundRect(16, y0 + 3, 16, 9, P.nDk);
  body.rectOutline(16, y0 + 3, 16, 9, P.nHi);

  if (state === 'celebrating') {
    body.px(19, y0 + 7, P.cHi); body.px(20, y0 + 6, P.cHi); body.px(21, y0 + 7, P.cHi);
    body.px(27, y0 + 7, P.cHi); body.px(28, y0 + 6, P.cHi); body.px(29, y0 + 7, P.cHi);
    body.line(22, y0 + 9, 26, y0 + 9, P.gMid);
  } else if (state === 'thinking') {
    // Scanning loading dots
    const dot = frame % 3;
    for (let i = 0; i < 3; i++) {
      body.rect(20 + i * 3, y0 + 6, 2, 2, i === dot ? P.cHi : P.cDk);
    }
  } else if (blink) {
    body.line(19, y0 + 7, 21, y0 + 7, P.cMid);
    body.line(27, y0 + 7, 29, y0 + 7, P.cMid);
  } else {
    body.rect(19, y0 + 5, 3, 3, P.cMid);
    body.px(19, y0 + 5, P.cHi);
    body.rect(26, y0 + 5, 3, 3, P.cMid);
    body.px(26, y0 + 5, P.cHi);
    // Cute pixel smile
    body.px(22, y0 + 9, P.cMid); body.px(23, y0 + 10, P.cMid);
    body.px(24, y0 + 10, P.cMid); body.px(25, y0 + 9, P.cMid);
  }

  body.outline(P.outline);
  c.blit(body, 0, 0);

  // Signature holographic floating CPU cube
  if (state === 'idle' || state === 'interacting' || state === 'moving') {
    const cubeY = state === 'interacting' ? 14 : 18;
    drawHoloCube(c, 40, cubeY + Math.round(sin * 1.5), t);
  } else if (state === 'working') {
    // Mini ALU - REG - RAM bus dataflow packets
    c.rect(2, 11, 8, 5, P.nSh); c.rectOutline(2, 11, 8, 5, P.cMid);
    c.rect(2, 19, 8, 5, P.nSh); c.rectOutline(2, 19, 8, 5, P.vMid);
    c.line(6, 16, 6, 19, P.cSh);
    c.px(6, 16 + (frame % 3), P.cHi);
    drawHoloCube(c, 40, 17 + Math.round(sin), t);
  } else if (state === 'thinking') {
    c.drawText('SOC', 34, 4, P.vHi, 1);
    drawHoloCube(c, 40, 18, t);
  } else if (state === 'celebrating') {
    drawCelebrationFX(c, frame, total, 24, 9);
    c.drawText('SYNC', 30, 2, P.cHi, 1);
  }

  return c;
}

export function drawCharacter(id, state, frame, total) {
  switch (id) {
    case 'rabbit-01': return drawRabbit01(state, frame, total);
    case 'snake-02': return drawSnake02(state, frame, total);
    case 'fox-03': return drawFox03(state, frame, total);
    case 'cat-04': return drawCat04(state, frame, total);
    case 'bot-05': return drawBot05(state, frame, total);
    default: throw new Error(`Unknown character id: ${id}`);
  }
}
