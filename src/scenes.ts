import { PAL } from './palette';
import { drawText } from './font';

// The one room everything happens in: plaster wall, wainscot line, wood floor.
// Built once into an offscreen canvas; frames only drawImage it.
let room: HTMLCanvasElement | null = null;

function buildRoom(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 360;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  // wall: two flat bands (lighter up top, hue-shifted cooler shadow below)
  g.fillStyle = PAL.wallHi;
  g.fillRect(0, 0, 640, 120);
  g.fillStyle = PAL.wall;
  g.fillRect(0, 120, 640, 140);
  // wainscot line
  g.fillStyle = PAL.wainscot;
  g.fillRect(0, 256, 640, 4);
  // floor
  g.fillStyle = PAL.floor;
  g.fillRect(0, 260, 640, 100);
  g.fillStyle = PAL.floorHi;
  g.fillRect(0, 260, 640, 3);
  // floorboards: vertical seams + one horizontal plank line
  g.fillStyle = PAL.floorLo;
  for (let x = 20; x < 640; x += 80) g.fillRect(x, 263, 1, 97);
  g.fillRect(0, 300, 640, 1);
  g.fillRect(0, 336, 640, 1);
  // baseboard
  g.fillStyle = PAL.base;
  g.fillRect(0, 252, 640, 4);
  return c;
}

// ---- tiny character rig: chunky outlined blocks, poses as parameters ----

function box(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  col: keyof typeof PAL,
): void {
  g.fillStyle = PAL.ink;
  g.fillRect(x - 1, y - 1, w + 2, h + 2);
  g.fillStyle = PAL[col];
  g.fillRect(x, y, w, h);
}

export interface ManPose {
  // 'down' arms at sides, 'hold' both forearms forward at chest, 'strain' arms
  // down gripping low, 'up' both arms raised overhead
  arms: 'down' | 'hold' | 'strain' | 'up';
  // 0..1, shifts the whole body down a pixel or two for idle bob
  bob?: number;
}

// The slim reviewer, ~44px tall, facing right.
function drawMan(g: CanvasRenderingContext2D, x: number, y: number, pose: ManPose): void {
  const bob = pose.bob ?? 0;
  y += bob;
  // legs + shoes
  box(g, x + 2, y + 30, 4, 10, 'pants');
  box(g, x + 8, y + 30, 4, 10, 'pants');
  g.fillStyle = PAL.ink;
  g.fillRect(x + 1, y + 39, 6, 4);
  g.fillRect(x + 7, y + 39, 6, 4);
  g.fillStyle = PAL.shoe;
  g.fillRect(x + 1, y + 40, 5, 3);
  g.fillRect(x + 7, y + 40, 5, 3);
  // torso (sweater)
  box(g, x + 1, y + 14, 12, 16, 'sweater');
  g.fillStyle = PAL.sweaterLo;
  g.fillRect(x + 1, y + 26, 12, 4);
  // head: hair, face, eye
  box(g, x + 2, y, 10, 10, 'skin');
  g.fillStyle = PAL.hair;
  g.fillRect(x + 1, y - 1, 12, 4);
  g.fillRect(x + 1, y - 1, 2, 7);
  g.fillStyle = PAL.ink;
  g.fillRect(x + 9, y + 4, 1, 2); // eye
  // arms per pose
  if (pose.arms === 'down') {
    box(g, x - 1, y + 15, 3, 10, 'sweater');
    box(g, x + 12, y + 15, 3, 10, 'sweater');
    g.fillStyle = PAL.skin;
    g.fillRect(x - 1, y + 25, 3, 3);
    g.fillRect(x + 12, y + 25, 3, 3);
  } else if (pose.arms === 'hold' || pose.arms === 'strain') {
    box(g, x - 1, y + 15, 3, 6, 'sweater');
    box(g, x + 12, y + 15, 3, 6, 'sweater');
    g.fillStyle = PAL.skin;
    g.fillRect(x + 1, y + 21, 3, 3); // hands meeting at chest
    g.fillRect(x + 10, y + 21, 3, 3);
  } else {
    // up
    box(g, x - 1, y + 4, 3, 11, 'sweater');
    box(g, x + 12, y + 4, 3, 11, 'sweater');
    g.fillStyle = PAL.skin;
    g.fillRect(x - 1, y + 1, 3, 3);
    g.fillRect(x + 12, y + 1, 3, 3);
  }
}

// The tungsten cube: angular, metal ramps, one hard glint.
export function drawCube(g: CanvasRenderingContext2D, x: number, y: number, s = 12): void {
  g.fillStyle = PAL.ink;
  g.fillRect(x - 1, y - 1, s + 2, s + 2);
  g.fillStyle = PAL.metalHi;
  g.fillRect(x, y, s, 2); // lit top edge
  g.fillStyle = PAL.metal;
  g.fillRect(x, y + 2, s, s - 4);
  g.fillStyle = PAL.metalLo;
  g.fillRect(x, y + s - 2, s, 2);
  g.fillStyle = PAL.metalDk;
  g.fillRect(x + s - 2, y + 2, 2, s - 4);
  g.fillStyle = PAL.metalHi;
  g.fillRect(x + 2, y + 2, 2, 2); // glint
}

// Beat map hook: later rounds replace this with the full choreography.
export function drawScene(g: CanvasRenderingContext2D, t: number): void {
  const rm = (room ??= buildRoom());
  g.drawImage(rm, 0, 0);

  const bob = Math.floor(t * 2) % 2; // 0.5Hz idle bob
  const mx = 300;
  const my = 210;
  drawMan(g, mx, my, { arms: 'hold', bob });
  drawCube(g, mx + 4, my + 18, 12);

  if (t < 0.96) {
    const title = 'TUNGSTEN CUBE REVIEW';
    drawText(g, title, (640 - title.length * 6) / 2, 60, PAL.uiText, PAL.ink);
  }
}