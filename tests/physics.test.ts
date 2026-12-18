import { describe, it, expect } from 'vitest';
import { PhysicsManager } from '../src/core/PhysicsManager.ts';
import { BowlingBall } from '../src/gameplay/BowlingBall.ts';
import { BowlingPin, PIN_HOMES } from '../src/gameplay/BowlingPin.ts';
import { collide } from '../src/gameplay/CollisionSystem.ts';
import { BALLS } from '../src/data/BallCollection.ts';

function setup() {
  const ball = new BowlingBall(), pins = PIN_HOMES.map((h, i) => new BowlingPin(i, h));
  const ph = new PhysicsManager(ball, pins, { ballHit() {}, pinHit() {} });
  return { ball, pins, ph };
}
function roll(x: number, angle: number, power: number, spin: number, ballIdx = 0) {
  const { ball, pins, ph } = setup();
  ball.reset(x); ball.launch(BALLS[ballIdx], angle, power, spin); ph.beginThrow();
  let t = 0;
  while (t < 12 && !(!ball.act && ph.settled())) { ph.advance(1 / 60); t += 1 / 60; }
  return { ball, pins, ph, t, down: 10 - ph.standing() };
}

describe('physics', () => {
  it('two-body collision conserves momentum', () => {
    const a = { x: 0, z: 0, vx: 0, vz: -5, m: 4.5, r: 0.109 }, b = { x: 0, z: -0.15, vx: 0, vz: 0, m: 1.5, r: 0.06 };
    const p0 = a.m * a.vz + b.m * b.vz;
    expect(collide(a, b, 0.5)).toBeGreaterThan(0);
    expect(Math.abs(a.m * a.vz + b.m * b.vz - p0)).toBeLessThan(1e-9);
  });
  it('a full-speed pocket hit knocks down pins', () => {
    const r = roll(0.04, 0, 1, 0);
    expect(r.pins[0].dn || !r.pins[0].on).toBe(true);
    expect(r.down).toBeGreaterThan(3);
  });
  it('a gutter ball knocks down nothing and settles', () => {
    const r = roll(0.56, 0, 0.8, 0);
    expect(r.ball.gut).toBe(true);
    expect(r.down).toBe(0);
    expect(r.t).toBeLessThan(12);
  });
  it('spin curves the ball on the dry part of the lane', () => {
    const run = (spin: number) => {
      const { ball, ph } = setup(); ball.reset(-0.2); ball.launch(BALLS[3], 0, 0.7, spin);
      while (ball.z > -16) ph.advance(1 / 120);
      return ball.x;
    };
    expect(run(1) - run(0)).toBeGreaterThan(0.1);
    expect(run(0) - run(-1)).toBeGreaterThan(0.1);
  });
  it('heavier balls carry more momentum than light ones', () => {
    const l = new BowlingBall(), h = new BowlingBall();
    l.launch(BALLS[0], 0, 1, 0); h.launch(BALLS[6], 0, 1, 0);
    expect(h.m * h.speed).toBeGreaterThan(l.m * l.speed);
  });
});
