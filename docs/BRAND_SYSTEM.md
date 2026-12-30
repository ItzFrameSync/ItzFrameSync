# FRAME.SYNC — Brand Identity & Character Design Specification

> **Primary Tagline:** `CURIOUS BY NATURE. ENGINEERED BY LOGIC. CONNECTED BY CIRCUITS.`
> **Footer Tagline:** `BUILDING THE FUTURE, ONE CIRCUIT AT A TIME.`
> **Owner:** Prince Jha (`ItzFrameSync`) — 3rd-Year ECE Student & Aspiring VLSI Engineer

---

## 1. Visual Anchor & Aesthetic Direction

Anchored directly to the existing `assets/banners/rabbit-01-banner-original.png` artwork:
- **Atmosphere:** Futuristic semiconductor laboratory + retro pixel-art arcade.
- **Lighting:** Clean cel-shaded studio top-left key light (`#e8f4ff`) with cool cyan rim (`#00e5ff`) and subtle violet secondary bounce (`#9b5cff`).
- **Rule of Restraint:** Crisp dark borders, sharp geometry, intentional focal glows — **never** cluttered neon fog or noisy gradients.

---

## 2. Color Tokens

| Token | Hex | Role |
|---|---|---|
| `--bg-void` | `#050914` | Deepest canvas / lab floor |
| `--bg-panel` | `#0a0f22` | Cards, panels, console frames |
| `--bg-elevated` | `#111a36` | Hover surfaces, bezels, grid highlights |
| `--border-subtle` | `#1e2d52` | Structural hairlines, schematic framing |
| `--cyan` | `#00e5ff` | Primary brand accent, LED eyes, active traces |
| `--cyan-dim` | `#008fa6` | Secondary traces, subdued fills |
| `--violet` | `#9b5cff` | Secondary brand accent, wafer highlights, trim |
| `--blue` | `#3b82f6` | Logic buses, info indicators |
| `--magenta` | `#e040fb` | Rare accent (synthesis peak, alerts, food items) |
| `--white-shell` | `#e8f1ff` | Robotic animal matte-white chassis |
| `--white-shade` | `#a9bcd9` | Chassis underside / shadow plane |
| `--navy-suit` | `#151e38` | Engineering hoodie / dark armor segments |
| `--text-primary` | `#e6f1ff` | Headings and high-contrast body text |
| `--text-muted` | `#8ea3c7` | Captions, metadata, comments |
| `--status-ok` | `#22e58b` | Verified / OK indicator |
| `--status-warn` | `#fbbf24` | Learning / caution indicator |

---

## 3. Typography

- **Display / Body:** `Space Grotesk`, system-ui, sans-serif
- **Technical / Code / Data:** `JetBrains Mono`, ui-monospace, monospace
- **Pixel Accents (sparingly for unit IDs, HUD scores, arcade labels):** `Press Start 2P`, monospace

---

## 4. Shared Pixel-Art Rig & Proportion Standard

All 5 animated GIF sprite sheets use a **unified 48×48 logical pixel grid** upscaled cleanly with nearest-neighbor rendering (no anti-aliasing blur) at **4× = 192×192 px** (with crisp dark outline `#04070f`, matte-white shell `#e8f1ff`, shadow `#9db1d1`, dark navy suit `#151e38`, cyan `#00e5ff` optics, violet `#9b5cff` trim):

| ID | Name | Role | Distinguishing Silhouette | Signature Prop |
|---|---|---|---|---|
| `RABBIT-01` | Chip Designer | VLSI, RTL & ASIC | Tall upright ears with cyan/violet PCB traces, translucent cyan visor, microchip chest emblem | Glowing silicon wafer / logic gates |
| `SNAKE-02` | Digital Logic Explorer | Digital Logic & Programming | Coiled segmented dark-navy PCB plates, cyan LED eyes, glowing forked/signal antenna | Logic gates (`AND`, `OR`, `XOR`, `NOT`) |
| `FOX-03` | RTL Programmer | Verilog & SystemVerilog | Pointed triangular ears with cyan traces, digital monocle visor, bushy segmented glowing tail | Terminal / waveform / syntax marker |
| `CAT-04` | Signal Engineer | Electronics & DSP | Short peaked ears, cyan geometric whiskers, oscilloscope visor bar, sine-wave collar charm | Probe / live sine wave & FFT spectrum |
| `BOT-05` | SoC Architect | CPU & SoC Architecture | Boxy-cute rounded chassis, matrix LED faceplate, violet shoulder pads, chest bus lines | Floating holographic CPU/ALU/RAM cube |

---

## 5. Required Animation States (Per Character)

Every character ships with **6 seamless looping animated states** (8–12 frames each, `GIF89a`, `NETSCAPE2.0` infinite loop, transparent or dark-lab crisp background):

1. `idle` — gentle breathing, blinking LED eyes, subtle trace pulse
2. `working` — signature lab action (typing Verilog, maze scanning, reading waveforms, oscilloscope sweep, wiring CPU blocks)
3. `thinking` — tilted head / hovering circuit question / pulsing schematic nodes
4. `moving` — hop / slither / stride / pounce-step / hover-march cycle
5. `celebrating` — victory bounce, sparkles, synthesis-pass / test-pass green-cyan burst
6. `interacting` — waving / pointing / presenting component toward the visitor

Plus composite animations:
- `assets/banners/frame-sync-hero.gif` — cinematic widescreen (`960×320`) animated lab banner featuring `FRAME.SYNC` logo, all 5 animated characters working in unison, moving PCB traces, blinking LEDs, floating microchips, and live terminal text.
- `assets/animations/snake-02-game-preview.gif` — miniature animated preview (`480×180`) of `SNAKE-02: Circuit Runner` navigating a PCB maze and collecting logic gates.

---

## 6. Accuracy Guardrails

- **No invented skill percentages or proficiency bars** (status labels use honest learning phases: `ACTIVE`, `EXPLORING`, `LEARNING`, `PLANNING`).
- **No fake completed projects** (all featured project cards map 1-to-1 to the 5 real project repositories on `ItzFrameSync`).
- **No invented URLs** (only verified GitHub & Instagram links + public email; LinkedIn and Resume stay explicit placeholders).
