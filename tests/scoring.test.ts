import { describe, it, expect } from 'vitest';
import { frames, total, status, needReset, marks } from '../src/scoring/BowlingRules.ts';
import { ScoreManager } from '../src/scoring/ScoreManager.ts';

const rep = (n: number, v: number) => Array(n).fill(v) as number[];

describe('official scoring', () => {
  it('perfect game is 300', () => expect(total(rep(12, 10))).toBe(300));
  it('all gutter balls is 0', () => expect(total(rep(20, 0))).toBe(0));
  it('all 5s (spares) with a final 5 is 150', () => expect(total(rep(21, 5))).toBe(150));
  it('all 9-0 open frames is 90', () => expect(total([9, 0, 9, 0, 9, 0, 9, 0, 9, 0, 9, 0, 9, 0, 9, 0, 9, 0, 9, 0])).toBe(90));
  it('mixed game scores 167', () => expect(total([10, 7, 3, 9, 0, 10, 0, 8, 8, 2, 0, 6, 10, 10, 10, 8, 1])).toBe(167));
  it('strike scores 10 + next two rolls', () => expect(frames([10, 3, 4])[0].c).toBe(17));
  it('spare scores 10 + next roll', () => expect(frames([6, 4, 5, 0])[0].c).toBe(15));
  it('pending strike bonus has no total yet', () => expect(frames([10, 10])[0].c).toBeUndefined());
  it('double strike resolves after the third roll', () => expect(frames([10, 10, 10])[0].c).toBe(30));
  it('10th frame spare earns one bonus roll', () => expect(total([...rep(18, 0), 5, 5, 10])).toBe(20));
  it('10th frame strike earns two bonus rolls', () => expect(total([...rep(18, 0), 10, 10, 10])).toBe(30));
  it('10th frame open frame has no bonus', () => expect(status([...rep(18, 0), 3, 4]).done).toBe(true));
});

describe('game flow', () => {
  it('tracks frame and ball', () => {
    expect(status([]).n).toBe(0);
    expect(status([7]).b).toBe(1);
    expect(status([10]).n).toBe(1);
  });
  it('10th frame allows a third ball after a spare', () => {
    const r = [...rep(18, 0), 4, 6];
    expect(status(r).done).toBeUndefined();
    expect(status(r).b).toBe(2);
  });
  it('rack resets after strike and spare, not after a first open ball', () => {
    expect(needReset([10])).toBe(true);
    expect(needReset([7])).toBe(false);
    expect(needReset([7, 3])).toBe(true);
    expect(needReset([...rep(18, 0), 10, 6])).toBe(false);
    expect(needReset([...rep(18, 0), 10, 10])).toBe(true);
  });
  it('formats marks', () => {
    expect(marks(frames([10])[0], 0)).toBe('X');
    expect(marks(frames([7, 3])[0], 0)).toBe('7 /');
    expect(marks(frames([0, 5])[0], 0)).toBe('- 5');
  });
  it('multiplayer hands over after each frame', () => {
    const s = new ScoreManager(['A', 'B']);
    s.advance(s.record(10).frameEnded);
    expect(s.cur).toBe(1);
    s.advance(s.record(3).frameEnded);
    expect(s.cur).toBe(1);
    s.advance(s.record(4).frameEnded);
    expect(s.cur).toBe(0);
    expect(s.allDone()).toBe(false);
  });
});
