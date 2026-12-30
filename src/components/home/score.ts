/** Every value the scroll timeline animates. The render loop only reads it. */
export type Score = {
  open: number; bloomY: number; bloomS: number;
  jarY: number; jarS: number; spin: number; tilt: number;
  lid: number;
  camY: number; camZ: number; lookY: number;
  x: number; petals: number; rush: number;
};
export const opening: Score = { open: 0.05, bloomY: 0, bloomS: 1, jarY: 0.12, jarS: 0.5, spin: -0.7, tilt: 0, lid: 0, camY: 0.75, camZ: 6, lookY: -0.02, x: 1, petals: 0.5, rush: 0 };
