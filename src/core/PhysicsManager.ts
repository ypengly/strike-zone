import { collide } from '../gameplay/CollisionSystem.ts';
import type { BowlingBall } from '../gameplay/BowlingBall.ts';
import type { BowlingPin } from '../gameplay/BowlingPin.ts';
import { LANE } from '../data/Constants.ts';

export interface PhysicsEvents { ballHit(impact: number): void; pinHit(impact: number): void }

/**
 * Custom 2D rigid-circle solver (lane plane). Handles oil/dry hook, gutters, ball-pin and
 * pin-pin collisions, sliding friction and pins leaving the deck.
 */
export class PhysicsManager {
  ball: BowlingBall; pins: BowlingPin[]; ev: PhysicsEvents; firstHit = false;
  constructor(ball: BowlingBall, pins: BowlingPin[], ev: PhysicsEvents) { this.ball = ball; this.pins = pins; this.ev = ev; }
  beginThrow(): void { this.firstHit = false; }
  step(h: number): void {
    const b = this.ball;
    if (b.act) {
      if (!b.gut) {
        const dry = b.z < LANE.oilEnd;
        b.vx += b.spin * 1.5 * (dry ? 1 : 0.12) * h;
        const k = 1 - (dry ? 0.06 : 0.02) * h; b.vx *= k; b.vz *= k;
        if (Math.abs(b.x) > LANE.halfW) { b.gut = true; b.vx = 0; b.x = Math.sign(b.x) * LANE.gutterX; }
      }
      b.x += b.vx * h; b.z += b.vz * h;
      if (b.z < LANE.pitZ) b.act = false;
    }
    for (const p of this.pins) {
      if (!p.on) continue;
      p.x += p.vx * h; p.z += p.vz * h;
      const v = p.speed;
      if (v > 0) { const d = Math.min(v, 2.2 * h); p.vx -= p.vx / v * d; p.vz -= p.vz / v * d; }
      if (Math.abs(p.x) > LANE.gutterX || p.z < LANE.pinPitZ) p.on = false;
    }
    if (b.act && !b.gut) {
      for (const p of this.pins) {
        if (!p.on) continue;
        const i = collide(b, p, 0.55);
        if (i) { p.mark(); if (!this.firstHit) { this.firstHit = true; this.ev.ballHit(i); } }
      }
    }
    const P = this.pins;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      if (!P[i].on || !P[j].on) continue;
      const v = collide(P[i], P[j], 0.75);
      if (v > 0.3) { P[i].mark(); P[j].mark(); if (v > 1) this.ev.pinHit(v); }
    }
  }
  /** Advance by dt seconds using fixed ~240 Hz sub-steps. */
  advance(dt: number): void { const n = Math.max(1, Math.ceil(dt / (1 / 240))); for (let i = 0; i < n; i++) this.step(dt / n); }
  settled(): boolean { return !this.pins.some(p => p.on && p.speed > 0.05); }
  standing(): number { return this.pins.filter(p => p.standing).length; }
}
