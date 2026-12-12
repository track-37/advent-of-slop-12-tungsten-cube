// Master palette for the whole piece: per-material ramps, hue-shifted
// (shadows lean cool, highlights lean warm), saturation peaks mid-ramp.
// Every pixel in the page comes from this list.
export const PAL = {
  ink: '#191322', // universal outline / darkest
  night: '#241d2e', // cave-dark wall
  wall: '#c9bda0',
  wallHi: '#ddd2b8',
  wallLo: '#a89a7d',
  wainscot: '#8a7a5e',
  floor: '#a06b42',
  floorHi: '#b78155',
  floorLo: '#7c4f30',
  base: '#5d4632',
  skin: '#e8b48c',
  skinLo: '#c68b62',
  skinHi: '#f6d2b2',
  hair: '#4a3226',
  sweater: '#d9a13b',
  sweaterLo: '#a8782a',
  pants: '#3a4a6b',
  pantsLo: '#2a3550',
  shoe: '#2a2430',
  metalHi: '#eef2f5',
  metal: '#cfd6dd',
  metalLo: '#9aa5ad',
  metalDk: '#6b7680',
  metalXD: '#454e57',
  red: '#b8232f',
  redLo: '#8c1a24',
  green: '#4a7f4a',
  greenLo: '#35603a',
  blue: '#3f6bb8',
  gray: '#8c8c94',
  grayLo: '#62626b',
  grayHi: '#b8b8c0',
  orange: '#d96b2f',
  orangeLo: '#a84f22',
  jacket: '#26212e', // Nietzsche
  coat: '#4a3a2a', // Schopenhauer
  white: '#f6f2e8',
  gold: '#e8c11c',
  goldLo: '#b09012',
  pink: '#f2a7c3',
  slit: '#f2e7b0',
  uiBg: '#17131f',
  uiHi: '#e2ab2f',
  uiText: '#f6ecd6',
  uiDim: '#6b6478',
} as const;

export type PalName = keyof typeof PAL;
export const color = (n: PalName): string => PAL[n];