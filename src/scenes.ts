import { PAL } from './palette';
import { drawText } from './font';

// ---------------------------------------------------------------- room ----
let room: HTMLCanvasElement | null = null;

function buildRoom(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 360;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  g.fillStyle = PAL.wallHi;
  g.fillRect(0, 0, 640, 80);
  g.fillStyle = PAL.wall;
  g.fillRect(0, 80, 640, 180);
  g.fillStyle = PAL.wainscot;
  g.fillRect(0, 256, 640, 4);
  g.fillStyle = PAL.floor;
  g.fillRect(0, 260, 640, 100);
  g.fillStyle = PAL.floorHi;
  g.fillRect(0, 260, 640, 3);
  g.fillStyle = PAL.floorLo;
  for (let x = 20; x < 640; x += 80) g.fillRect(x, 263, 1, 97);
  g.fillRect(0, 300, 640, 1);
  g.fillRect(0, 336, 640, 1);
  g.fillStyle = PAL.base;
  g.fillRect(0, 252, 640, 4);
  // two framed pictures to give the wall something to say
  const frame = (x: number, y: number, w: number, h: number): void => {
    g.fillStyle = PAL.ink;
    g.fillRect(x - 2, y - 2, w + 4, h + 4);
    g.fillStyle = PAL.base;
    g.fillRect(x, y, w, h);
    g.fillStyle = PAL.wallLo;
    g.fillRect(x + 3, y + 3, w - 6, h - 6);
    g.fillStyle = PAL.grayLo;
    g.fillRect(x + 6, y + h - 12, 6, 9);
    g.fillRect(x + w - 14, y + h - 16, 8, 13);
  };
  frame(140, 92, 46, 34);
  frame(500, 100, 32, 26);
  // rug
  g.fillStyle = PAL.ink;
  g.fillRect(238, 262, 194, 22);
  g.fillStyle = PAL.redLo;
  g.fillRect(240, 264, 190, 18);
  g.fillStyle = PAL.red;
  g.fillRect(248, 268, 174, 10);
  return c;
}

// ------------------------------------------------------------- helpers ----
type P = keyof typeof PAL;

function box(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: P): void {
  g.fillStyle = PAL.ink;
  g.fillRect(x - 1, y - 1, w + 2, h + 2);
  g.fillStyle = PAL[col];
  g.fillRect(x, y, w, h);
}

function blob(g: CanvasRenderingContext2D, x: number, y: number, col: P): void {
  g.fillStyle = PAL[col];
  g.fillRect(x + 2, y, 6, 2);
  g.fillRect(x, y + 2, 10, 4);
  g.fillRect(x + 2, y + 6, 6, 2);
}

function circle(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, col: string): void {
  g.fillStyle = col;
  for (let a = 0; a < 6.283; a += 0.11) {
    g.fillRect(Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a)), 1, 1);
    g.fillRect(Math.round(cx + (r - 1) * Math.cos(a)), Math.round(cy + (r - 1) * Math.sin(a)), 1, 1);
  }
}

const STAR = [
  '....#....',
  '....#....',
  '...###...',
  '#########',
  '.#######.',
  '..#####..',
  '.##...##.',
  '##.....##',
];

function star(g: CanvasRenderingContext2D, x: number, y: number): void {
  g.fillStyle = PAL.gold;
  for (let r = 0; r < STAR.length; r++) {
    const row = STAR[r] ?? '';
    for (let c = 0; c < row.length; c++) {
      if (row[c] === '#') g.fillRect(x + c, y + r, 1, 1);
    }
  }
}

// ---------------------------------------------------------- character ----
export interface Cfg {
  top: P;
  topLo: P;
  bottom: P;
  hair: 'brown' | 'gray' | 'dark' | 'none';
  beard?: P;
  hat?: boolean;
  bulk?: boolean;
}

export type Pose =
  | 'idle'
  | 'walk'
  | 'hold'
  | 'strain'
  | 'up'
  | 'punch'
  | 'chin'
  | 'carry'
  | 'ko'
  | 'peace'
  | 'ashamed';

const REVIEWER: Cfg = { top: 'sweater', topLo: 'sweaterLo', bottom: 'pants', hair: 'brown' };
const BUILDER: Cfg = { top: 'skin', topLo: 'skinLo', bottom: 'red', hair: 'none', bulk: true };
const BOOKGUY: Cfg = { top: 'green', topLo: 'greenLo', bottom: 'pants', hair: 'dark' };
const NIETZSCHE: Cfg = { top: 'jacket', topLo: 'jacket', bottom: 'jacket', hair: 'gray', beard: 'gray' };
const SCHOP: Cfg = { top: 'coat', topLo: 'coat', bottom: 'coat', hair: 'gray', beard: 'grayHi', hat: true };
const WILLIAM: Cfg = { top: 'orange', topLo: 'orangeLo', bottom: 'pants', hair: 'dark' };

// head top at (x, y); feet at y+52. Faces right unless drawn mirrored.
function person(g: CanvasRenderingContext2D, x: number, y: number, cfg: Cfg, pose: Pose, f: number): void {
  if (pose === 'ko') {
    box(g, x, y + 26, 14, 14, 'skin');
    g.fillStyle = PAL.hair;
    g.fillRect(x - 1, y + 25, 16, 5);
    box(g, x + 14, y + 28, 22, 11, cfg.top);
    box(g, x + 36, y + 31, 13, 5, cfg.bottom);
    g.fillStyle = PAL.ink;
    g.fillRect(x + 49, y + 30, 5, 6);
    g.fillStyle = PAL.shoe;
    g.fillRect(x + 49, y + 31, 4, 5);
    box(g, x + 16, y + 24, 9, 4, cfg.top);
    g.fillStyle = PAL.skin;
    g.fillRect(x + 25, y + 24, 4, 4);
    return;
  }
  const bulk = cfg.bulk === true;
  const tx = bulk ? x - 3 : x;
  const tw = bulk ? 22 : 16;
  const aw = bulk ? 5 : 4;

  // legs + shoes
  const stride = pose === 'walk' ? (f === 0 ? 2 : 0) : 0;
  const lw = bulk ? 7 : 6;
  const lx = bulk ? x + 1 : x + 3;
  const rx = bulk ? x + 12 : x + 11;
  box(g, lx - stride, y + 34, lw, 14, cfg.bottom);
  box(g, rx + stride, y + 34, lw, 14, cfg.bottom);
  g.fillStyle = PAL.ink;
  g.fillRect(lx - stride - 1, y + 47, lw + 2, 5);
  g.fillRect(rx + stride - 1, y + 47, lw + 2, 5);
  g.fillStyle = PAL.shoe;
  g.fillRect(lx - stride, y + 48, lw + 1, 4);
  g.fillRect(rx + stride, y + 48, lw + 1, 4);

  // torso
  box(g, tx, y + 14, tw, 20, cfg.top);
  g.fillStyle = PAL[cfg.topLo];
  g.fillRect(tx, y + 29, tw, 5);

  // head
  const hy = pose === 'ashamed' ? y + 3 : y;
  box(g, x + 3, hy, 14, 14, 'skin');
  if (cfg.hair !== 'none') {
    const hc: P = cfg.hair === 'brown' ? 'hair' : cfg.hair === 'dark' ? 'jacket' : 'grayLo';
    g.fillStyle = PAL[hc];
    g.fillRect(x + 2, hy - 1, 16, 5);
    g.fillRect(x + 2, hy - 1, 3, 10);
  }
  if (cfg.hat === true) {
    g.fillStyle = PAL.ink;
    g.fillRect(x - 1, hy - 4, 20, 3);
    g.fillRect(x + 4, hy - 11, 11, 7);
  }
  if (cfg.beard !== undefined) {
    g.fillStyle = PAL[cfg.beard];
    g.fillRect(x + 3, hy + 9, 13, 6);
    g.fillRect(x + 3, hy + 7, 2, 2);
    g.fillRect(x + 14, hy + 7, 2, 2);
  }
  g.fillStyle = PAL.ink;
  if (pose === 'peace') g.fillRect(x + 12, hy + 7, 2, 1);
  else g.fillRect(x + 13, hy + 6, 1, 2);

  // arms
  const la = tx - aw;
  const ra = tx + tw;
  const armDown = (ax: number, sway: number): void => {
    box(g, ax + sway, y + 15, aw, 11, cfg.top);
    g.fillStyle = PAL.skin;
    g.fillRect(ax + sway, y + 26, aw, 4);
  };
  switch (pose) {
    case 'walk':
      armDown(la, f === 0 ? -1 : 1);
      armDown(ra, f === 0 ? 1 : -1);
      break;
    case 'idle':
    case 'peace':
    case 'ashamed':
      armDown(la, 0);
      armDown(ra, 0);
      break;
    case 'hold':
      box(g, la, y + 15, aw, 6, cfg.top);
      box(g, ra, y + 15, aw, 6, cfg.top);
      g.fillStyle = PAL.skin;
      g.fillRect(tx + 3, y + 20, 4, 4);
      g.fillRect(tx + tw - 7, y + 20, 4, 4);
      break;
    case 'carry':
      box(g, la, y + 14, aw, 6, cfg.top);
      box(g, ra, y + 14, aw, 6, cfg.top);
      g.fillStyle = PAL.skin;
      g.fillRect(tx + 2, y + 18, 4, 4);
      g.fillRect(tx + tw - 6, y + 18, 4, 4);
      break;
    case 'strain':
      box(g, la, y + 15, aw, 8, cfg.top);
      box(g, ra, y + 15, aw, 8, cfg.top);
      g.fillStyle = PAL.skin;
      g.fillRect(x + 5, y + 30, 4, 4);
      g.fillRect(x + 11, y + 30, 4, 4);
      break;
    case 'up':
      box(g, la, y + 3, aw, 11, cfg.top);
      box(g, ra, y + 3, aw, 11, cfg.top);
      g.fillStyle = PAL.skin;
      g.fillRect(la, y, aw, 4);
      g.fillRect(ra, y, aw, 4);
      break;
    case 'punch':
      armDown(la, 0);
      box(g, ra, y + 17, 7, 4, cfg.top);
      g.fillStyle = PAL.skin;
      g.fillRect(ra + 7, y + 16, 5, 5);
      break;
    case 'chin':
      armDown(la, 0);
      box(g, ra, y + 15, aw, 6, cfg.top);
      g.fillStyle = PAL.skin;
      g.fillRect(tx + tw - 4, y + 10, 4, 5);
      break;
  }
}

function personM(g: CanvasRenderingContext2D, x: number, y: number, cfg: Cfg, pose: Pose, f: number): void {
  g.save();
  g.translate(x + (cfg.bulk === true ? 30 : 24), y);
  g.scale(-1, 1);
  person(g, 0, 0, cfg, pose, f);
  g.restore();
}

// the cube, at any size
function cube(g: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  g.fillStyle = PAL.ink;
  g.fillRect(x - 1, y - 1, s + 2, s + 2);
  g.fillStyle = PAL.metalHi;
  g.fillRect(x, y, s, 2);
  g.fillStyle = PAL.metal;
  g.fillRect(x, y + 2, s, s - 4);
  g.fillStyle = PAL.metalLo;
  g.fillRect(x, y + s - 2, s, 2);
  g.fillStyle = PAL.metalDk;
  g.fillRect(x + s - 2, y + 2, 2, s - 4);
  g.fillStyle = PAL.metalHi;
  g.fillRect(x + 2, y + 2, 2, 2);
}

// ------------------------------------------------------------- props ----
type PropKind = 'apple' | 'book' | 'cup' | 'lamp' | 'ball';
const PROPS: { kind: PropKind; x: number; y: number; ph: number }[] = [
  { kind: 'lamp', x: 52, y: 200, ph: 0.7 },
  { kind: 'apple', x: 152, y: 246, ph: 2.1 },
  { kind: 'ball', x: 216, y: 246, ph: 4.0 },
  { kind: 'book', x: 508, y: 248, ph: 1.3 },
  { kind: 'cup', x: 570, y: 248, ph: 3.1 },
];

function prop(g: CanvasRenderingContext2D, kind: PropKind, x: number, y: number): void {
  switch (kind) {
    case 'apple':
      g.fillStyle = PAL.ink;
      g.fillRect(x - 1, y - 1, 10, 9);
      g.fillStyle = PAL.red;
      g.fillRect(x, y, 8, 7);
      g.fillStyle = PAL.redLo;
      g.fillRect(x, y + 4, 8, 3);
      g.fillStyle = PAL.green;
      g.fillRect(x + 4, y - 3, 2, 3);
      break;
    case 'book':
      g.fillStyle = PAL.ink;
      g.fillRect(x - 1, y - 1, 14, 8);
      g.fillStyle = PAL.blue;
      g.fillRect(x, y, 12, 6);
      g.fillStyle = PAL.white;
      g.fillRect(x + 1, y + 1, 10, 1);
      break;
    case 'cup':
      g.fillStyle = PAL.ink;
      g.fillRect(x - 1, y - 1, 8, 9);
      g.fillStyle = PAL.white;
      g.fillRect(x, y, 6, 7);
      g.fillStyle = PAL.grayHi;
      g.fillRect(x, y + 5, 6, 2);
      break;
    case 'ball':
      g.fillStyle = PAL.ink;
      g.fillRect(x - 1, y - 1, 10, 10);
      g.fillStyle = PAL.gold;
      g.fillRect(x, y, 8, 8);
      g.fillStyle = PAL.goldLo;
      g.fillRect(x, y + 5, 8, 3);
      break;
    case 'lamp':
      g.fillStyle = PAL.ink;
      g.fillRect(x - 1, y - 1, 4, 52);
      g.fillStyle = PAL.metalDk;
      g.fillRect(x, y, 2, 50);
      g.fillStyle = PAL.ink;
      g.fillRect(x - 7, y - 1, 16, 10);
      g.fillStyle = PAL.gold;
      g.fillRect(x - 6, y, 14, 8);
      g.fillStyle = PAL.ink;
      g.fillRect(x - 6, y + 50, 14, 3);
      break;
  }
}

function cotton(g: CanvasRenderingContext2D, x: number, y: number): void {
  blob(g, x - 4, y - 6, 'pink');
  blob(g, x + 4, y - 2, 'pink');
  g.fillStyle = PAL.white;
  g.fillRect(x, y - 4, 2, 2);
  g.fillRect(x + 6, y, 2, 2);
}

function styro(g: CanvasRenderingContext2D, x: number, y: number): void {
  blob(g, x - 2, y - 4, 'white');
  g.fillStyle = PAL.ink;
  g.fillRect(x + 8, y - 1, 18, 9);
  g.fillStyle = PAL.white;
  g.fillRect(x + 9, y, 16, 7);
  g.fillStyle = PAL.grayHi;
  g.fillRect(x + 12, y + 2, 2, 2);
  g.fillRect(x + 20, y + 4, 2, 2);
}

// ---------------------------------------------------------- effects ----
function sweat(g: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  g.fillStyle = PAL.blue;
  for (let i = 0; i < 2; i++) {
    const dy = ((t * 30 + i * 6) % 10) | 0;
    g.fillRect(x + i * 4, y + dy, 1, 2);
  }
}

function impact(g: CanvasRenderingContext2D, x: number, y: number, age: number): void {
  if (age < 0 || age > 0.4) return;
  const r = 5 + age * 40;
  g.fillStyle = PAL.white;
  g.fillRect(x - r, y - 1, r * 2, 3);
  g.fillRect(x - 1, y - r, 3, r * 2);
  g.fillStyle = PAL.gold;
  const d = r * 0.7;
  g.fillRect(x - d, y - d, 4, 4);
  g.fillRect(x + d - 3, y - d, 4, 4);
  g.fillRect(x - d, y + d - 3, 4, 4);
  g.fillRect(x + d - 3, y + d - 3, 4, 4);
}

function glow(g: CanvasRenderingContext2D, cx: number, cy: number, t: number): void {
  const p = Math.sin(t * 3) * 2;
  g.globalAlpha = 0.5;
  circle(g, cx, cy, 22 + p, PAL.gold);
  g.globalAlpha = 0.3;
  circle(g, cx, cy, 32 + p, PAL.gold);
  g.globalAlpha = 0.15;
  circle(g, cx, cy, 42 + p, PAL.white);
  g.globalAlpha = 1;
}

function thought(g: CanvasRenderingContext2D, x: number, y: number): void {
  g.fillStyle = PAL.ink;
  g.fillRect(x - 1, y - 1, 30, 18);
  g.fillStyle = PAL.white;
  g.fillRect(x, y, 28, 16);
  g.fillStyle = PAL.ink;
  g.fillRect(x + 6, y + 7, 3, 3);
  g.fillRect(x + 13, y + 7, 3, 3);
  g.fillRect(x + 20, y + 7, 3, 3);
  g.fillRect(x - 4, y + 17, 4, 4);
  g.fillRect(x - 8, y + 23, 3, 3);
}

function crate(g: CanvasRenderingContext2D, x: number, y: number, open: boolean): void {
  g.fillStyle = PAL.ink;
  g.fillRect(x - 1, y - 1, 42, 36);
  g.fillStyle = PAL.floor;
  g.fillRect(x, y, 40, 34);
  g.fillStyle = PAL.floorLo;
  g.fillRect(x, y + 10, 40, 2);
  g.fillRect(x, y + 22, 40, 2);
  g.fillStyle = PAL.floorHi;
  g.fillRect(x + 2, y + 2, 36, 2);
  if (open) {
    g.fillStyle = PAL.ink;
    g.fillRect(x + 4, y - 6, 32, 8);
    g.fillStyle = PAL.white;
    g.fillRect(x + 6, y - 4, 28, 4);
  }
}

// ------------------------------------------------------------ beats ----
const Y0 = 208; // head top so shoes land on the floor line
const MAN = 292;

export function drawScene(g: CanvasRenderingContext2D, t: number): void {
  const rm = (room ??= buildRoom());
  g.drawImage(rm, 0, 0);
  const f = Math.floor(t * 4) % 2;

  // impact shake (whole-pixel offsets only)
  const hits = [60.9, 214.0, 214.6, 215.2];
  let shx = 0;
  for (const h of hits) {
    if (t >= h && t < h + 0.25) shx = Math.floor((t - h) * 40) % 2 === 0 ? 2 : -2;
  }
  g.save();
  g.translate(shx, 0);

  // ---- props: float / rest / cotton / styro
  const propAlpha = t >= 122.4 && t < 136.0 ? 0.35 : 1;
  g.globalAlpha = propAlpha;
  for (const p of PROPS) {
    if (t >= 206.4 && p.kind !== 'lamp') continue;
    const floatY = t >= 21.7 && t < 36.8 ? -6 * Math.sin(t * 1.8 + p.ph) : 0;
    const y = p.y + floatY;
    if (t >= 48.7 && t < 56.2) cotton(g, p.x, y);
    else if (t >= 129.7 && t < 136.0) styro(g, p.x, y);
    else prop(g, p.kind, p.x, y);
  }
  g.globalAlpha = 1;

  // ---- stars on the wall
  if (t >= 169.7 && t < 191.1) {
    const pts: [number, number][] = [
      [180, 84],
      [240, 62],
      [300, 52],
      [360, 62],
      [420, 84],
    ];
    for (let i = 0; i < pts.length; i++) {
      const pt = pts[i];
      if (pt !== undefined && t >= 169.7 + i * 0.5) star(g, pt[0], pt[1]);
    }
  }

  // ---- darkening and cave beam
  let dark = 0;
  if (t >= 136.7 && t < 156.2) dark = Math.min(1, (t - 136.7) / 12) * 0.9;
  else if (t >= 156.2 && t < 162.9) dark = 0.94;
  else if (t >= 162.9 && t < 169.7) dark = Math.max(0, 0.94 * (1 - (t - 162.9) / 3));
  if (dark > 0) {
    g.globalAlpha = dark;
    g.fillStyle = PAL.night;
    g.fillRect(-4, 0, 648, 360);
    g.globalAlpha = 1;
  }
  if (t >= 156.2 && t < 162.9) {
    g.globalAlpha = 0.9;
    g.fillStyle = PAL.slit;
    g.fillRect(420, 0, 26, 260);
    g.fillStyle = PAL.white;
    g.fillRect(428, 0, 10, 260);
    g.globalAlpha = 0.8;
    g.fillStyle = PAL.slit;
    g.fillRect(120, 96, 30, 30);
    g.globalAlpha = 1;
  }
  if (t >= 122.4 && t < 136.0) {
    g.globalAlpha = 0.22;
    g.fillStyle = PAL.white;
    g.fillRect(-4, 0, 648, 360);
    g.globalAlpha = 1;
  }

  // ---- guests
  const walkF = Math.floor(t * 6) % 2;
  if (t >= 56.2 && t < 70.0) {
    if (t < 60.6) {
      const bx = 660 - Math.min(1, (t - 56.2) / 3.4) * 344;
      personM(g, bx, Y0, BUILDER, 'walk', walkF);
    } else if (t < 61.2) {
      personM(g, 316, Y0, BUILDER, 'idle', 0);
    } else {
      person(g, 330, Y0, BUILDER, 'ko', 0);
    }
  }
  if (t >= 70.0 && t < 89.4) {
    const bx = 660 - Math.min(1, (t - 70.5) / 16.5) * 740;
    if (bx > -40) {
      personM(g, bx, Y0 + 2, BOOKGUY, 'walk', walkF);
      const sy = Y0 + 16;
      const sx = bx - 6;
      g.fillStyle = PAL.ink;
      g.fillRect(sx - 1, sy - 1, 18, 13);
      g.fillStyle = PAL.red;
      g.fillRect(sx, sy, 16, 4);
      g.fillStyle = PAL.blue;
      g.fillRect(sx, sy + 4, 16, 4);
      g.fillStyle = PAL.gold;
      g.fillRect(sx, sy + 8, 16, 4);
      sweat(g, bx + 14, Y0 + 4, t);
    }
  }
  if (t >= 90.1 && t < 106.0) {
    let nx = 440;
    if (t < 93.0) nx = 660 - Math.min(1, (t - 90.5) / 2.5) * 220;
    else if (t >= 103.4) nx = 440 + (t - 103.4) * 90;
    const pose: Pose = t >= 99.0 ? 'ashamed' : 'idle';
    if (nx < 640) personM(g, nx, Y0, NIETZSCHE, pose, 0);
  }
  if (t >= 104.0 && t < 136.0) {
    let sx = 452;
    if (t < 107.0) sx = 660 - Math.min(1, (t - 104.5) / 2.5) * 208;
    personM(g, sx, Y0, SCHOP, 'idle', 0);
  }
  if (t >= 206.4) {
    const wx = t < 209.0 ? 660 - Math.min(1, (t - 206.4) / 2.6) * 190 : 470;
    personM(g, wx, Y0, WILLIAM, t < 209.0 ? 'carry' : t < 213.8 ? 'idle' : 'up', 0);
  }

  // ---- the reviewer
  let manPose: Pose = 'hold';
  let manX = MAN;
  if (t >= 60.6 && t < 61.6) manPose = 'punch';
  else if (t >= 63.3 && t < 70.0) manPose = 'chin';
  else if (t >= 97.0 && t < 103.4) manPose = 'up';
  else if (t >= 150.0 && t < 162.9) manPose = 'up';
  else if (t >= 176.2 && t < 191.1) manPose = 'up';
  else if (t >= 191.1 && t < 201.2) manPose = 'peace';
  else if (t >= 206.4) {
    manPose = 'idle';
    manX = 120;
  }
  const bob = manPose === 'up' && t >= 176.2 ? Math.floor(t * 6) % 2 : Math.floor(t * 2) % 2;
  person(g, manX, Y0 + bob, REVIEWER, manPose, f);

  // the cube, wherever the moment puts it
  if (t >= 36.8 && t < 48.7) cube(g, MAN + 4, 240, 14);
  else if (t >= 97.0 && t < 103.4) cube(g, MAN + 4, Y0 - 12 + bob, 14);
  else if (t >= 107.0 && t < 129.7) cube(g, MAN + 9, Y0 + 3, 10);
  else if (t >= 176.2 && t < 191.1) cube(g, MAN + 3, Y0 - 13 + bob, 14);
  else if (t >= 206.4) {
    const wx = 470;
    if (t < 213.8) cube(g, wx + 4, Y0 - 12, 14);
    else {
      const ph = (t - 213.8) % 0.6;
      cube(g, wx + 4, ph < 0.3 ? Y0 - 14 : 238, 14);
    }
  } else cube(g, MAN + 4, Y0 + 19 + bob, 14);

  // ---- per-beat effects
  if (t >= 36.8 && t < 48.7) sweat(g, MAN + 15, Y0 + 4, t);
  if (t >= 63.3 && t < 70.0) thought(g, MAN + 20, Y0 - 28);
  if (t >= 191.1 && t < 201.2) glow(g, MAN + 9, Y0 + 22, t);
  impact(g, 326, 234, t - 60.9);
  for (const h of [214.0, 214.6, 215.2]) impact(g, 560, 250, t - h);

  if (t >= 210.0 && t < 213.8) {
    g.fillStyle = PAL.white;
    for (let i = 0; i < 6; i++) {
      const a = i * 1.1;
      const r = 10 + ((t - 210) * 60 + i * 7) % 40;
      g.fillRect(Math.round(560 + r * Math.cos(a)), Math.round(228 + r * Math.sin(a) * 0.5), 3, 3);
    }
  }
  if (t >= 209.0) crate(g, 560, 226, t >= 210.2);

  g.restore();

  if (t < 0.96) {
    const title = 'TUNGSTEN CUBE REVIEW';
    drawText(g, title, (640 - title.length * 6) / 2, 60, PAL.uiText, PAL.ink);
  }
}