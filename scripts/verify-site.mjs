// Static QA checker for README.md, assets, website media paths, and stale username references.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (['node_modules', 'dist', '.git'].includes(e.name)) continue;
      out.push(...walk(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

let errors = 0;

// 1. Check all local asset references in README.md exist
const readmePath = path.join(ROOT, 'README.md');
const readme = fs.readFileSync(readmePath, 'utf8');
const assetRefs = [...readme.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)].map((m) => m[1]);
const mdRefs = [...readme.matchAll(/\]\((assets\/[^)]+)\)/g)].map((m) => m[1]);
const allReadmeRefs = [...new Set([...assetRefs, ...mdRefs])];
for (const ref of allReadmeRefs) {
  const target = path.join(ROOT, ref);
  if (!fs.existsSync(target)) {
    console.error(`FAIL [README missing asset]: ${ref}`);
    errors++;
  }
}
console.log(`PASS/CHECK README local asset refs: ${allReadmeRefs.length} checked`);

// 2. Check no stale princejha2206 username in README.md or website/src
const scanFiles = [readmePath, ...walk(path.join(ROOT, 'website', 'src'))];
let staleHits = 0;
for (const f of scanFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  if (/princejha2206/i.test(txt)) {
    console.error(`FAIL [stale username princejha2206]: ${path.relative(ROOT, f)}`);
    staleHits++;
    errors++;
  }
}
if (staleHits === 0) console.log('PASS zero stale princejha2206 references in README.md or website/src.');

// 3. Check website/public/media references in website/src and index.html
const webFiles = [path.join(ROOT, 'website', 'index.html'), ...walk(path.join(ROOT, 'website', 'src'))];
const webMediaRefs = new Set();
for (const f of webFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  for (const m of txt.matchAll(/\.\/(media\/[a-zA-Z0-9_./-]+)/g)) {
    if (!m[1].includes('$') && !m[1].endsWith('-')) webMediaRefs.add(m[1]);
  }
}
for (const ref of webMediaRefs) {
  const full = path.join(ROOT, 'website', 'public', ref);
  if (!fs.existsSync(full)) {
    console.error(`FAIL [website missing public asset]: ${ref}`);
    errors++;
  }
}
console.log(`PASS/CHECK Website static media refs: ${webMediaRefs.size} checked`);

// 4. Verify all 30 character state GIFs exist in both assets/animations & website/public/media/animations
const chars = ['rabbit-01', 'snake-02', 'fox-03', 'cat-04', 'bot-05'];
const states = ['idle', 'working', 'thinking', 'moving', 'celebrating', 'interacting'];
for (const ch of chars) {
  for (const st of states) {
    for (const base of [path.join(ROOT, 'assets'), path.join(ROOT, 'website', 'public', 'media')]) {
      const p = path.join(base, 'animations', `${ch}-${st}.gif`);
      if (!fs.existsSync(p)) {
        console.error(`FAIL [missing character GIF]: ${p}`);
        errors++;
      }
    }
  }
}
console.log('PASS/CHECK All 30 character GIFs mirrored to website/public/media/animations/.');

// 5. Verify built dist/ exists & contains favicon + index.html + media
const distDir = path.join(ROOT, 'website', 'dist');
if (fs.existsSync(distDir)) {
  for (const must of ['index.html', 'favicon.svg', 'media/banners/frame-sync-hero.gif', 'media/animations/snake-02-game-preview.gif']) {
    if (!fs.existsSync(path.join(distDir, must))) {
      console.error(`FAIL [dist missing]: ${must}`);
      errors++;
    }
  }
  console.log('PASS/CHECK Production dist/ bundle verified.');
} else {
  console.log('INFO dist/ not yet built.');
}

// 6. Verify no hardcoded Wi-Fi password assignments leaked into generated files
const allDocCheck = [readmePath, ...walk(path.join(ROOT, 'website', 'src')), ...walk(path.join(ROOT, 'docs', 'repo-readmes'))];
for (const f of allDocCheck) {
  const txt = fs.readFileSync(f, 'utf8');
  if (/WIFI_PASS\s*=\s*["'][^"']{4,}["']/i.test(txt)) {
    console.error(`FAIL [hardcoded WIFI_PASS detected]: ${path.relative(ROOT, f)}`);
    errors++;
  }
}
console.log('PASS zero hardcoded Wi-Fi passwords across README, website, and draft docs.');

// 7. Verify all SVGs under assets/ and website/public/ contain no unescaped bare '&'
const svgFiles = [...walk(path.join(ROOT, 'assets')), ...walk(path.join(ROOT, 'website', 'public'))].filter((f) =>
  f.toLowerCase().endsWith('.svg'),
);
let badSvg = 0;
for (const sf of svgFiles) {
  const txt = fs.readFileSync(sf, 'utf8');
  if (/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.test(txt)) {
    console.error(`FAIL [unescaped '&' in SVG]: ${path.relative(ROOT, sf)}`);
    badSvg++;
    errors++;
  }
}
console.log(`PASS/CHECK SVG XML entity safety: ${svgFiles.length} SVGs checked, ${badSvg} errors.`);

console.log(`\nTotal QA errors: ${errors}`);
if (errors > 0) process.exit(1);
