import type { Group } from 'three';
import { LANE, PIN_R } from '../data/Constants.ts';

/** Standard triangle: head pin first, then rows of 2, 3 and 4. */
export const PIN_HOMES: [number, number][] = (() => {
  const h: [number, number][] = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) h.push([(i - r / 2) * LANE.pinSpacing, LANE.headPinZ - r * 0.264]);
  return h;
})();

export class BowlingPin {
  id: number; home: [number, number]; m = 1.5; r = PIN_R;
  x = 0; z = 0; vx = 0; vz = 0;
  /** on the deck */ on = true;
  /** knocked over */ dn = false;
  /** hide immediately instead of sinking */ vanish = false;
  /** fall animation 0..1 */ ft = 0;
  d: [number, number] = [0, -1];
  view?: Group;
  constructor(id: number, home: [number, number]) { this.id = id; this.home = home; this.reset(true); }
  reset(active: boolean): void {
    this.on = active; this.vanish = !active; this.dn = false; this.ft = 0;
    this.x = this.home[0]; this.z = this.home[1]; this.vx = 0; this.vz = 0; this.d = [0, -1];
  }
  get standing(): boolean { return this.on && !this.dn; }
  get speed(): number { return Math.hypot(this.vx, this.vz); }
  /** Knock the pin over, falling in the direction it is moving. */
  mark(): void {
    if (this.dn) return;
    this.dn = true;
    const v = this.speed;
    this.d = v > 0.01 ? [this.vx / v, this.vz / v] : [0, -1];
  }
}
