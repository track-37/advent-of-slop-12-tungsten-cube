import { PAL } from './palette';

// String-art sprites: each row is a string, each char indexes the map.
// '.' or ' ' is transparent. Rendered 1:1 into cached offscreen canvases so
// the native canvas only ever does drawImage (lossless pixels, fast frames).
export type Art = string[];
export type SpriteMap = Record<string, keyof typeof PAL>;

const cache = new Map<string, HTMLCanvasElement>();

export function spriteCanvas(art: Art, map: SpriteMap): HTMLCanvasElement {
  const key = art.join('|') + '#' + Object.entries(map).map(([k, v]) => k + v).join(',');
  const hit = cache.get(key);
  if (hit) return hit;
  const first = art[0] ?? '';
  const c = document.createElement('canvas');
  c.width = first.length;
  c.height = art.length;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  for (let r = 0; r < art.length; r++) {
    const row = art[r] ?? '';
    for (let col = 0; col < row.length; col++) {
      const ch = row[col] ?? '.';
      if (ch === '.' || ch === ' ') continue;
      const name = map[ch];
      if (name === undefined) continue;
      ctx.fillStyle = PAL[name];
      ctx.fillRect(col, r, 1, 1);
    }
  }
  cache.set(key, c);
  return c;
}

export function drawSprite(
  ctx: CanvasRenderingContext2D,
  art: Art,
  map: SpriteMap,
  x: number,
  y: number,
): void {
  ctx.drawImage(spriteCanvas(art, map), Math.round(x), Math.round(y));
}