import { PAL } from './palette';
import { drawText, textWidth } from './font';

// The 640x48 pixel control bar under the 640x360 scene. Everything drawn at
// native res; hit areas are plain rects in native coords.
export const BAR_Y = 360;
export const BAR_H = 48;

const BTN = 20;
const BTN_Y = 14; // bar-local
export const R = {
  play: { x: 8, y: BTN_Y, w: BTN, h: BTN },
  back: { x: 34, y: BTN_Y, w: BTN, h: BTN },
  fwd: { x: 60, y: BTN_Y, w: BTN, h: BTN },
  mute: { x: 86, y: BTN_Y, w: BTN, h: BTN },
  volTrack: { x: 112, y: 22, w: 56, h: 4 },
  volKnob: { x: 112, y: 19, w: 6, h: 10 },
  seek: { x: 180, y: 22, w: 380, h: 4 },
};

export type Hit =
  | { kind: 'play' }
  | { kind: 'back' }
  | { kind: 'fwd' }
  | { kind: 'mute' }
  | { kind: 'vol'; v: number }
  | { kind: 'seek'; t: number }
  | null;

const inRect = (x: number, y: number, r: { x: number; y: number; w: number; h: number }): boolean =>
  x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

export function hitTest(x: number, y: number, duration: number): Hit {
  const by = y - BAR_Y;
  if (by < 0) return null;
  if (inRect(x, by, R.play)) return { kind: 'play' };
  if (inRect(x, by, R.back)) return { kind: 'back' };
  if (inRect(x, by, R.fwd)) return { kind: 'fwd' };
  if (inRect(x, by, R.mute)) return { kind: 'mute' };
  if (x >= R.volTrack.x - 4 && x <= R.volTrack.x + R.volTrack.w + 4 && inRect(x, by, { x: R.volTrack.x - 4, y: R.volTrack.y - 6, w: R.volTrack.w + 8, h: 16 })) {
    const v = Math.max(0, Math.min(1, (x - R.volTrack.x) / R.volTrack.w));
    return { kind: 'vol', v };
  }
  if (x >= R.seek.x - 4 && x <= R.seek.x + R.seek.w + 4 && inRect(x, by, { x: R.seek.x - 4, y: R.seek.y - 8, w: R.seek.w + 8, h: 20 })) {
    const p = Math.max(0, Math.min(1, (x - R.seek.x) / R.seek.w));
    return { kind: 'seek', t: p * duration };
  }
  return null;
}

function icon(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, draw: () => void): void {
  g.fillStyle = PAL.uiBg;
  g.fillRect(r.x - 2, r.y - 2 + BAR_Y, r.w + 4, r.h + 4);
  g.fillStyle = PAL.uiDim;
  g.fillRect(r.x - 2, r.y - 2 + BAR_Y, r.w + 4, 1);
  g.fillRect(r.x - 2, r.y + r.h + 1 + BAR_Y, r.w + 4, 1);
  draw();
}

export function drawControls(
  g: CanvasRenderingContext2D,
  t: number,
  duration: number,
  playing: boolean,
  muted: boolean,
  volume: number,
): void {
  g.fillStyle = PAL.uiBg;
  g.fillRect(0, BAR_Y, 640, BAR_H);
  g.fillStyle = PAL.ink;
  g.fillRect(0, BAR_Y, 640, 2);

  // play / pause
  icon(g, R.play, () => {
    g.fillStyle = PAL.uiText;
    const x = R.play.x, y = R.play.y + BAR_Y;
    if (playing) {
      g.fillRect(x + 5, y + 4, 4, 12);
      g.fillRect(x + 11, y + 4, 4, 12);
    } else {
      g.fillRect(x + 6, y + 4, 2, 12);
      g.fillRect(x + 8, y + 6, 2, 8);
      g.fillRect(x + 10, y + 8, 2, 4);
      g.fillRect(x + 12, y + 9, 2, 2);
    }
  });
  // back / fwd 10s: triangle + "10"
  const arrow = (r: { x: number; y: number }, dir: 1 | -1): void => {
    g.fillStyle = PAL.uiText;
    const y = r.y + BAR_Y;
    g.fillRect(r.x + (dir === 1 ? 12 : 4), y + 4, 2, 12);
    g.fillRect(r.x + (dir === 1 ? 10 : 6), y + 6, 2, 8);
    g.fillRect(r.x + (dir === 1 ? 8 : 8), y + 8, 2, 4);
  };
  icon(g, R.back, () => {
    arrow(R.back, -1);
    drawText(g, '10', R.back.x + 2, R.back.y + BAR_Y + 1, PAL.uiDim);
  });
  icon(g, R.fwd, () => {
    arrow(R.fwd, 1);
    drawText(g, '10', R.fwd.x + 8, R.fwd.y + BAR_Y + 1, PAL.uiDim);
  });
  // mute
  icon(g, R.mute, () => {
    g.fillStyle = PAL.uiText;
    const x = R.mute.x, y = R.mute.y + BAR_Y;
    g.fillRect(x + 4, y + 8, 3, 4); // speaker body
    g.fillRect(x + 7, y + 6, 2, 8);
    if (muted || volume === 0) {
      g.fillStyle = PAL.red;
      g.fillRect(x + 11, y + 7, 6, 2);
      g.fillRect(x + 12, y + 6, 2, 4);
      g.fillRect(x + 14, y + 9, 2, 4);
    } else {
      g.fillStyle = PAL.uiText;
      g.fillRect(x + 11, y + 6, 2, 8);
      g.fillRect(x + 14, y + 8, 2, 4);
    }
  });
  // volume track + knob
  g.fillStyle = PAL.uiDim;
  g.fillRect(R.volTrack.x, R.volTrack.y + BAR_Y, R.volTrack.w, R.volTrack.h);
  g.fillStyle = PAL.uiHi;
  g.fillRect(R.volTrack.x, R.volTrack.y + BAR_Y, Math.round(R.volTrack.w * (muted ? 0 : volume)), R.volTrack.h);
  const vkx = R.volTrack.x + Math.round(R.volTrack.w * (muted ? 0 : volume)) - 3;
  g.fillStyle = PAL.ink;
  g.fillRect(vkx - 1, R.volKnob.y + BAR_Y - 1, 8, 12);
  g.fillStyle = PAL.uiText;
  g.fillRect(vkx, R.volKnob.y + BAR_Y, 6, 10);

  // seek track: played in uiHi, rest uiDim, knob uiText
  const p = duration > 0 ? Math.max(0, Math.min(1, t / duration)) : 0;
  g.fillStyle = PAL.uiDim;
  g.fillRect(R.seek.x, R.seek.y + BAR_Y, R.seek.w, R.seek.h);
  g.fillStyle = PAL.uiHi;
  g.fillRect(R.seek.x, R.seek.y + BAR_Y, Math.round(p * R.seek.w), R.seek.h);
  const sx = R.seek.x + Math.round(p * R.seek.w) - 4;
  g.fillStyle = PAL.ink;
  g.fillRect(sx - 1, R.seek.y + BAR_Y - 3, 10, 10);
  g.fillStyle = PAL.uiText;
  g.fillRect(sx, R.seek.y + BAR_Y - 2, 8, 8);

  // time readout
  const fmt = (s: number): string => {
    const m = Math.floor(s / 60);
    const ss = Math.floor(s % 60);
    return m + ':' + (ss < 10 ? '0' : '') + ss;
  };
  const label = fmt(t) + ' / ' + fmt(duration);
  drawText(g, label, 632 - textWidth(label), 20 + BAR_Y - 3, PAL.uiText);
}