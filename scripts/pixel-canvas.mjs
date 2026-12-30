// Lightweight deterministic pixel-art canvas + bitmap font renderer for FRAME.SYNC.
// Uses integer logical coordinates; upscales with nearest-neighbor so every frame stays razor sharp.

export const PALETTE = {
  // Outlines & Neutrals
  outline: '#070b18',
  bgVoid: '#050914',
  bgPanel: '#0a1024',
  bgGrid: '#101a36',
  bgElev: '#162347',
  border: '#1f3361',

  // Matte-White Robotic Shell
  wHi: '#f4f8ff',
  wMid: '#dce7f7',
  wSh: '#a4b9d9',
  wDk: '#6d85ad',

  // Dark Navy Suit / PCB Armor
  nHi: '#2f416e',
  nMid: '#1b2646',
  nSh: '#10172d',
  nDk: '#090e1c',

  // Electric Cyan Optics & Traces
  cHi: '#b8fcff',
  cMid: '#00e5ff',
  cSh: '#009ec2',
  cDk: '#005570',

  // Neon Violet Trim & Accents
  vHi: '#e3c9ff',
  vMid: '#9b5cff',
  vSh: '#6b36c7',
  vDk: '#3b1b78',

  // Supporting Lab Accents
  bMid: '#3b82f6',
  gHi: '#9effd3',
  gMid: '#22e58b',
  gDk: '#0f7349',
  aHi: '#fff099',
  aMid: '#fbbf24',
  mHi: '#ffb3f0',
  mMid: '#e040fb',
  blush: '#ff9ec2',
};

export function hexToRgba(hex, alpha = 255) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, alpha];
}

// Crisp 3x5 bitmap font for pixel badges, terminal lines, and arcade HUD
const FONT_3X5 = {
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  J: ['001', '001', '001', '101', '010'],
  K: ['101', '101', '110', '101', '101'],
  L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'],
  N: ['101', '111', '111', '111', '101'],
  O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'],
  Q: ['010', '101', '101', '111', '011'],
  R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'],
  V: ['101', '101', '101', '101', '010'],
  W: ['101', '101', '111', '111', '101'],
  X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'],
  Z: ['111', '001', '010', '100', '111'],
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '001', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  '.': ['000', '000', '000', '000', '010'],
  ':': ['000', '010', '000', '010', '000'],
  '-': ['000', '000', '111', '000', '000'],
  '_': ['000', '000', '000', '000', '111'],
  '/': ['001', '001', '010', '100', '100'],
  '<': ['001', '010', '100', '010', '001'],
  '>': ['100', '010', '001', '010', '100'],
  '!': ['010', '010', '010', '000', '010'],
  '?': ['110', '001', '010', '000', '010'],
  '|': ['010', '010', '010', '010', '010'],
  '[': ['110', '100', '100', '100', '110'],
  ']': ['011', '001', '001', '001', '011'],
  '+': ['000', '010', '111', '010', '000'],
  '(': ['010', '100', '100', '100', '010'],
  ')': ['010', '001', '001', '001', '010'],
  ' ': ['000', '000', '000', '000', '000'],
};

export class PixelCanvas {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    // RGBA Uint8Array initialized to fully transparent
    this.data = new Uint8Array(width * height * 4);
  }

  clear(colorHex = null) {
    if (!colorHex) {
      this.data.fill(0);
      return;
    }
    const [r, g, b, a] = hexToRgba(colorHex);
    for (let i = 0; i < this.data.length; i += 4) {
      this.data[i] = r;
      this.data[i + 1] = g;
      this.data[i + 2] = b;
      this.data[i + 3] = a;
    }
  }

  px(x, y, colorHex, alpha = 255) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.width || iy >= this.height || !colorHex) return;
    const [r, g, b] = hexToRgba(colorHex);
    const idx = (iy * this.width + ix) * 4;
    if (alpha >= 255) {
      this.data[idx] = r;
      this.data[idx + 1] = g;
      this.data[idx + 2] = b;
      this.data[idx + 3] = 255;
      return;
    }
    const sa = alpha / 255;
    const da = this.data[idx + 3] / 255;
    const outA = sa + da * (1 - sa);
    if (outA <= 0) return;
    this.data[idx] = Math.round((r * sa + this.data[idx] * da * (1 - sa)) / outA);
    this.data[idx + 1] = Math.round((g * sa + this.data[idx + 1] * da * (1 - sa)) / outA);
    this.data[idx + 2] = Math.round((b * sa + this.data[idx + 2] * da * (1 - sa)) / outA);
    this.data[idx + 3] = Math.round(outA * 255);
  }

  isOpaque(x, y) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return false;
    return this.data[(y * this.width + x) * 4 + 3] > 128;
  }

  rect(x, y, w, h, colorHex, alpha = 255) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const x1 = Math.round(x + w);
    const y1 = Math.round(y + h);
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) {
        this.px(xx, yy, colorHex, alpha);
      }
    }
  }

  rectOutline(x, y, w, h, colorHex, alpha = 255) {
    this.rect(x, y, w, 1, colorHex, alpha);
    this.rect(x, y + h - 1, w, 1, colorHex, alpha);
    this.rect(x, y, 1, h, colorHex, alpha);
    this.rect(x + w - 1, y, 1, h, colorHex, alpha);
  }

  roundRect(x, y, w, h, colorHex, alpha = 255) {
    this.rect(x + 1, y, w - 2, h, colorHex, alpha);
    this.rect(x, y + 1, w, h - 2, colorHex, alpha);
  }

  ellipse(cx, cy, rx, ry, colorHex, alpha = 255) {
    const x0 = Math.floor(cx - rx - 1);
    const x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1);
    const y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.02) {
          this.px(x, y, colorHex, alpha);
        }
      }
    }
  }

  circle(cx, cy, r, colorHex, alpha = 255) {
    this.ellipse(cx, cy, r, r, colorHex, alpha);
  }

  line(x0, y0, x1, y1, colorHex, alpha = 255) {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = -Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      this.px(ix0, iy0, colorHex, alpha);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ix0 += sx; }
      if (e2 <= dx) { err += dx; iy0 += sy; }
    }
  }

  // Soft crisp pixel-glow diamond/sparkle
  sparkle(x, y, colorHex, size = 1) {
    this.px(x, y, PALETTE.wHi);
    if (size >= 1) {
      this.px(x - 1, y, colorHex);
      this.px(x + 1, y, colorHex);
      this.px(x, y - 1, colorHex);
      this.px(x, y + 1, colorHex);
    }
    if (size >= 2) {
      this.px(x - 2, y, colorHex, 180);
      this.px(x + 2, y, colorHex, 180);
      this.px(x, y - 2, colorHex, 180);
      this.px(x, y + 2, colorHex, 180);
    }
  }

  // Adds a crisp 1px dark outline around all currently drawn opaque pixels
  outline(colorHex = PALETTE.outline) {
    const [r, g, b] = hexToRgba(colorHex);
    const copy = new Uint8Array(this.data);
    const w = this.width;
    const h = this.height;
    const opaqueAt = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return false;
      return copy[(y * w + x) * 4 + 3] > 128;
    };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (opaqueAt(x, y)) continue;
        if (
          opaqueAt(x - 1, y) ||
          opaqueAt(x + 1, y) ||
          opaqueAt(x, y - 1) ||
          opaqueAt(x, y + 1)
        ) {
          const idx = (y * w + x) * 4;
          this.data[idx] = r;
          this.data[idx + 1] = g;
          this.data[idx + 2] = b;
          this.data[idx + 3] = 255;
        }
      }
    }
  }

  // Composite another PixelCanvas onto this one at (dx, dy)
  blit(src, dx = 0, dy = 0, flipX = false) {
    const ix = Math.round(dx);
    const iy = Math.round(dy);
    for (let sy = 0; sy < src.height; sy++) {
      const ty = iy + sy;
      if (ty < 0 || ty >= this.height) continue;
      for (let sx = 0; sx < src.width; sx++) {
        const tx = ix + (flipX ? src.width - 1 - sx : sx);
        if (tx < 0 || tx >= this.width) continue;
        const si = (sy * src.width + sx) * 4;
        const sa = src.data[si + 3];
        if (sa === 0) continue;
        const ti = (ty * this.width + tx) * 4;
        if (sa >= 250) {
          this.data[ti] = src.data[si];
          this.data[ti + 1] = src.data[si + 1];
          this.data[ti + 2] = src.data[si + 2];
          this.data[ti + 3] = 255;
        } else {
          const fa = sa / 255;
          const da = this.data[ti + 3] / 255;
          const outA = fa + da * (1 - fa);
          this.data[ti] = Math.round((src.data[si] * fa + this.data[ti] * da * (1 - fa)) / outA);
          this.data[ti + 1] = Math.round((src.data[si + 1] * fa + this.data[ti + 1] * da * (1 - fa)) / outA);
          this.data[ti + 2] = Math.round((src.data[si + 2] * fa + this.data[ti + 2] * da * (1 - fa)) / outA);
          this.data[ti + 3] = Math.round(outA * 255);
        }
      }
    }
  }

  measureText(text, scale = 1, spacing = 1) {
    if (!text.length) return 0;
    return text.length * (3 * scale + spacing * scale) - spacing * scale;
  }

  drawText(text, x, y, colorHex, scale = 1, spacing = 1) {
    const upper = text.toUpperCase();
    let cx = Math.round(x);
    const cy = Math.round(y);
    for (let i = 0; i < upper.length; i++) {
      const glyph = FONT_3X5[upper[i]] || FONT_3X5[' '];
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 3; c++) {
          if (glyph[r][c] === '1') {
            this.rect(cx + c * scale, cy + r * scale, scale, scale, colorHex);
          }
        }
      }
      cx += (3 + spacing) * scale;
    }
  }

  // Nearest-neighbor integer upscale returning a fresh RGBA Uint8Array
  upscale(scale = 4) {
    const ow = this.width * scale;
    const oh = this.height * scale;
    const out = new Uint8Array(ow * oh * 4);
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const si = (y * this.width + x) * 4;
        const r = this.data[si];
        const g = this.data[si + 1];
        const b = this.data[si + 2];
        const a = this.data[si + 3];
        if (a === 0) continue;
        for (let dy = 0; dy < scale; dy++) {
          const rowOff = ((y * scale + dy) * ow + x * scale) * 4;
          for (let dx = 0; dx < scale; dx++) {
            const ti = rowOff + dx * 4;
            out[ti] = r;
            out[ti + 1] = g;
            out[ti + 2] = b;
            out[ti + 3] = a;
          }
        }
      }
    }
    return { width: ow, height: oh, data: out };
  }
}
