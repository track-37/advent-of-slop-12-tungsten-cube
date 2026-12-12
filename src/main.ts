import './style.css';
import { CAPTIONS } from './timeline';
import { drawScene } from './scenes';
import { drawControls, hitTest, BAR_Y, type Hit } from './controls';
import { drawText, textWidth } from './font';
import { PAL } from './palette';

const canvasEl = document.getElementById('screen');
if (!(canvasEl instanceof HTMLCanvasElement)) throw new Error('no canvas');
const canvas: HTMLCanvasElement = canvasEl;
const ctx2d = canvas.getContext('2d');
if (ctx2d === null) throw new Error('no 2d context');
const g: CanvasRenderingContext2D = ctx2d;

const audio = new Audio('./audio.m4a');
audio.preload = 'auto';
audio.volume = 0.8;
// debug handle for headless tests
(window as unknown as { tc?: unknown }).tc = { audio };

let playing = false;
let muted = false;
let volume = 0.8;
let drag: 'seek' | 'vol' | null = null;

const wrapEl = document.getElementById('wrap');
const overlayEl = document.getElementById('overlay');
if (wrapEl === null || overlayEl === null) throw new Error('no layout');
const wrap: HTMLElement = wrapEl;
const overlay: HTMLElement = overlayEl;

overlay.addEventListener('click', () => {
  overlay.style.display = 'none';
  void audio.play();
});
audio.addEventListener('play', () => {
  playing = true;
});
audio.addEventListener('pause', () => {
  playing = false;
});
audio.addEventListener('ended', () => {
  playing = false;
});

function resize(): void {
  const aw = wrap.clientWidth || window.innerWidth;
  const ah = Math.max(240, window.innerHeight - 110);
  const k = Math.floor(Math.min(aw / 640, ah / 408));
  if (k >= 1) {
    canvas.style.width = 640 * k + 'px';
    canvas.style.height = 408 * k + 'px';
  } else {
    // tiny screens: fill the width and accept fractional (pixelated) scaling
    const w = Math.min(aw, 640);
    canvas.style.width = w + 'px';
    canvas.style.height = (w * 408) / 640 + 'px';
  }
}
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(wrap);
resize();

function toNative(e: PointerEvent): { x: number; y: number } {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) * 640) / r.width, y: ((e.clientY - r.top) * 408) / r.height };
}

function toggle(): void {
  if (audio.paused) void audio.play();
  else audio.pause();
}

function seekBy(d: number): void {
  const dur = Number.isFinite(audio.duration) ? audio.duration : 216.015;
  audio.currentTime = Math.max(0, Math.min(dur, audio.currentTime + d));
}

function apply(h: Hit): void {
  if (h === null) return;
  switch (h.kind) {
    case 'play':
      toggle();
      break;
    case 'back':
      seekBy(-10);
      break;
    case 'fwd':
      seekBy(10);
      break;
    case 'mute':
      muted = !muted;
      audio.muted = muted;
      break;
    case 'vol':
      volume = h.v;
      muted = false;
      audio.volume = volume;
      audio.muted = false;
      break;
    case 'seek':
      audio.currentTime = h.t;
      break;
  }
}

canvas.addEventListener('pointerdown', (e) => {
  const { x, y } = toNative(e);
  if (y >= BAR_Y) {
    const h = hitTest(x, y, Number.isFinite(audio.duration) ? audio.duration : 216.015);
    if (h !== null) {
      apply(h);
      if (h.kind === 'seek' || h.kind === 'vol') {
        drag = h.kind;
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          // inactive pointer: drag just won't track
        }
      }
    }
  } else {
    toggle();
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (drag === null) return;
  const { x, y } = toNative(e);
  apply(hitTest(x, y, Number.isFinite(audio.duration) ? audio.duration : 216.015));
});
window.addEventListener('pointerup', () => {
  drag = null;
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    toggle();
  } else if (e.code === 'ArrowLeft') {
    seekBy(-10);
  } else if (e.code === 'ArrowRight') {
    seekBy(10);
  } else if (e.code === 'KeyM') {
    muted = !muted;
    audio.muted = muted;
  }
});

function frame(): void {
  const t = audio.currentTime;
  const dur = Number.isFinite(audio.duration) ? audio.duration : 216.015;
  g.imageSmoothingEnabled = false;
  drawScene(g, t);
  if (t >= 215.9) {
    g.fillStyle = PAL.ink;
    g.fillRect(0, 0, 640, BAR_Y);
  }
  let cap = CAPTIONS.find((c) => t >= c.t0 && t < c.t1);
  if (cap === undefined) {
    // hold the previous line briefly through short speech gaps
    for (let i = CAPTIONS.length - 1; i >= 0; i--) {
      const c = CAPTIONS[i];
      if (c !== undefined && c.t1 <= t) {
        if (t - c.t1 < 0.8) cap = c;
        break;
      }
    }
  }
  if (cap !== undefined && t < 215.9) {
    drawText(g, cap.text, Math.round((640 - textWidth(cap.text)) / 2), 326, PAL.white, PAL.ink);
  }
  drawControls(g, t, dur, playing, muted, volume);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);