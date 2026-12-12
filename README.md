# Tungsten Cube Review

Day 12 of [Advent of AI Slop](https://advent-of-slop.quesma.com), whose door asks for
*philosophers fighting*. This entry re-animates a found video —
["A couple of tungsten cube reviews"](https://www.youtube.com/watch?v=C7EocA1hsCU) — as a
watch-only pixel-art cartoon: the original 3½-minute audio plays while one man, one cube and
a room that does not survive it act the review out. Nietzsche and Schopenhauer make cameo
appearances (ashamed and translucent, respectively), a bodybuilder gets one-punched, and
William smashes the room at the end.

You only watch. The custom player (play/pause, ±10 s, mute + volume, pixel seek slider) is
drawn on the same canvas as the animation, at native resolution.

## How it works

- One `<canvas>`, native 640×408 (640×360 scene + 48 px control bar), upscaled by whole
  integers only with `image-rendering: pixelated` — every art pixel stays a square block.
- The bundled audio track is the clock: one `requestAnimationFrame` loop reads
  `audio.currentTime` and draws the scene state, the caption line and the controls as pure
  functions of it, so scrubbing is exact.
- Captions are 77 lines grouped from a local whisper transcription (`faster-whisper`
  `base.en`, word timestamps), cleaned against the video's on-screen slide text
  (e.g. "Heavy Boi", "wireless tungsten cube" kept as written).
- The cast is a 56 px block rig drawn in code (poses, palettes, mirroring); props, effects
  and the room are pixel primitives from one ~40-colour master palette with hue-shifted
  ramps, one light direction, hard outer edges.
- No runtime dependencies; everything is vanilla TypeScript on the template's vite build.

## Sources

- Original video and audio: [A couple of tungsten cube reviews](https://www.youtube.com/watch?v=C7EocA1hsCU)
  (the audio track is extracted and bundled as `public/audio.m4a`).
- Transcript/timestamps: [faster-whisper](https://github.com/SYSTRAN/faster-whisper) `base.en`.
- Pixel-art craft references: [Derek Yu's pixel art tutorial](https://www.derekyu.com/makegames/pixelart.html),
  [Saint11's anti-aliasing/banding article](https://saint11.art/pixel_art_articles/article5/),
  [Adobe Firefly's pixel-art palette guide](https://www.adobe.com/uk/products/firefly/discover/pixel-art-colour-palette.html),
  and the usual sprite-animation frame-rate tables (8–12 fps cycles, held impact frames).

## How it was made

Model: Qwen 4 (via OpenCode). Agent: OpenCode, plan mode first, then four build rounds.
Tokens (session `ses_d94ff29ebffezNHjUuROpttc0O`, as of the final push):
1,292,535 in / 51,412 out / 65,713 reasoning / 7,367,626 cache-read.