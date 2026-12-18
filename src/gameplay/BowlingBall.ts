import type { Group } from 'three';
import { BALL_R, LANE } from '../data/Constants.ts';
import type { BallDef } from '../data/BallCollection.ts';

export class BowlingBall {
  x = 0; z: number = LANE.startZ; vx = 0; vz = 0; m = 4.5; r = BALL_R;
  /** signed hook strength (spin * ball hook) */ spin = 0;
  act = false; gut = false;
  view?: Group;
  get speed(): number { return Math.hypot(this.vx, this.vz); }
  reset(x: number): void { this.x = x; this.z = LANE.startZ; this.vx = 0; this.vz = 0; this.spin = 0; this.act = true; this.gut = false; }
  /** angle in radians (0 = straight), power 0..1, spin -1..1 */
  launch(def: BallDef, angle: number, power: number, spin: number): void {
    const sp = (4.5 + 6.5 * power) * (1.08 - def.w * 0.006);
    this.vx = Math.sin(angle) * sp; this.vz = -Math.cos(angle) * sp;
    this.spin = spin * def.h; this.m = def.w * 0.4536;
  }
}
