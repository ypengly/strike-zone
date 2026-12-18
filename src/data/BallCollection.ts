export interface BallDef {
  n: string; c: number; e: number;
  /** weight in lb: heavier = more pin action */
  w: number;
  /** hook: how strongly spin curves the ball on the dry part of the lane */
  h: number;
  /** coin price */
  p: number;
  metal?: boolean; galaxy?: boolean; glow?: number;
}
export const BALLS: BallDef[] = [
  { n: 'Classic Red', c: 0xd01818, e: 0x200000, w: 10, h: 1, p: 0 },
  { n: 'Electric Blue', c: 0x1e6bff, e: 0x0a2a80, w: 12, h: 1.2, p: 150 },
  { n: 'Golden Strike', c: 0xffc928, e: 0x5a4000, w: 13, h: 0.9, p: 300, metal: true },
  { n: 'Galaxy Ball', c: 0x6a3ad0, e: 0x3a1a90, w: 11, h: 1.5, p: 500, galaxy: true },
  { n: 'Fireball', c: 0xff5a10, e: 0xff3300, w: 14, h: 1.1, p: 800, glow: 0xff6a00 },
  { n: 'Neon Cyber Ball', c: 0x10ffd0, e: 0x00d0a0, w: 12, h: 1.8, p: 1200, glow: 0x00ffd0 },
  { n: 'Diamond Ball', c: 0xdff6ff, e: 0x5aa0ff, w: 15, h: 1.4, p: 2000, glow: 0xaaddff, metal: true },
];
/** Challenge levels. p = pin ids on the deck (null = full rack), t = throws, g = pins needed. */
export interface LevelDef { n: string; p: number[] | null; t: number; g: number }
export const LEVELS: LevelDef[] = [
  { n: 'Warm-up', p: null, t: 2, g: 8 },
  { n: 'Corners', p: [1, 2, 6, 9], t: 2, g: 4 },
  { n: '7-10 Split', p: [6, 9], t: 2, g: 2 },
  { n: 'The Wall', p: [3, 4, 5, 6, 7, 8, 9], t: 2, g: 7 },
  { n: 'Strike or bust', p: null, t: 1, g: 10 },
];
