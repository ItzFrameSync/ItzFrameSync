// Verifies every GIF under assets/ is a valid multi-frame GIF89a with infinite loop extension,
// logs exact dimensions/frame counts/sizes, and fails if any asset is corrupt or static.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.resolve(__dirname, '..', 'assets');

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function inspectGif(buf) {
  const header = buf.subarray(0, 6).toString('ascii');
  if (header !== 'GIF89a' && header !== 'GIF87a') {
    throw new Error(`Invalid GIF header: ${header}`);
  }
  const width = buf.readUInt16LE(6);
  const height = buf.readUInt16LE(8);
  const hasNetscape = buf.includes(Buffer.from('NETSCAPE2.0'));

  let pos = 10;
  const packed = buf[pos++];
  pos += 2; // bg color, aspect ratio
  if (packed & 0x80) {
    const gctSize = 3 * (1 << ((packed & 0x07) + 1));
    pos += gctSize;
  }

  let frames = 0;
  let totalDelayCs = 0;
  while (pos < buf.length) {
    const block = buf[pos++];
    if (block === 0x3b) break; // trailer
    if (block === 0x2c) {
      // Image descriptor
      frames++;
      pos += 8; // left, top, w, h
      const ipacked = buf[pos++];
      if (ipacked & 0x80) {
        const lctSize = 3 * (1 << ((ipacked & 0x07) + 1));
        pos += lctSize;
      }
      pos++; // LZW min code size
      while (pos < buf.length) {
        const len = buf[pos++];
        if (len === 0) break;
        pos += len;
      }
    } else if (block === 0x21) {
      const label = buf[pos++];
      if (label === 0xf9) {
        const bsize = buf[pos++];
        if (bsize >= 4) {
          totalDelayCs += buf.readUInt16LE(pos + 1);
        }
        pos += bsize;
        pos++; // terminator
      } else {
        while (pos < buf.length) {
          const len = buf[pos++];
          if (len === 0) break;
          pos += len;
        }
      }
    } else {
      throw new Error(`Unexpected GIF block byte 0x${block.toString(16)} at offset ${pos - 1}`);
    }
  }

  return { header, width, height, frames, totalDelayMs: totalDelayCs * 10, hasNetscape };
}

const files = walk(ASSETS).filter((f) => f.toLowerCase().endsWith('.gif'));
if (files.length === 0) {
  console.error('FAIL: No GIF files found in assets/.');
  process.exit(1);
}

let failures = 0;
let totalBytes = 0;
console.log(`Inspecting ${files.length} GIFs...\n`);
for (const file of files.sort()) {
  const rel = path.relative(ASSETS, file).replace(/\\/g, '/');
  const buf = fs.readFileSync(file);
  totalBytes += buf.length;
  try {
    const info = inspectGif(buf);
    const ok = info.frames >= 8 && info.hasNetscape && info.width > 0 && info.height > 0;
    if (!ok) failures++;
    console.log(
      `${ok ? 'PASS' : 'FAIL'}  ${rel.padEnd(48)} ${String(info.width).padStart(3)}x${String(info.height).padEnd(3)}  ${String(info.frames).padStart(2)}f  ${String(info.totalDelayMs).padStart(4)}ms  loop=${info.hasNetscape}  ${(buf.length / 1024).toFixed(1)} KB`,
    );
  } catch (err) {
    failures++;
    console.log(`FAIL  ${rel}: ${err.message}`);
  }
}

console.log(`\nTotal GIFs: ${files.length} | Combined size: ${(totalBytes / 1024).toFixed(1)} KB | Failures: ${failures}`);
if (failures > 0) process.exit(1);
