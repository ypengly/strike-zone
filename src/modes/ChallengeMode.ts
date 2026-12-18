import type { GameMode, NextStep, ThrowOutcome } from './GameMode.ts';
import { LEVELS, type LevelDef } from '../data/BallCollection.ts';

/** Special pin layouts, limited throws and target pin counts, getting harder each level. */
export class ChallengeMode implements GameMode {
  kind = 'challenge'; lv = 0; got = 0; left = 0; res = 0;
  get level(): LevelDef { return LEVELS[this.lv]; }
  get cleared(): boolean { return this.lv >= LEVELS.length; }
  begin(): NextStep { return this.setup(); }
  private setup(): NextStep { const l = this.level; this.got = 0; this.left = l.t; this.res = 0; return { action: 'rack', ids: l.p }; }
  onThrow(k: number, _standBefore: number, gutter: boolean): ThrowOutcome {
    this.got += k; this.left--;
    let big = k ? `${k} DOWN` : gutter ? 'GUTTER' : 'MISS', coins = k, celebrate: ThrowOutcome['celebrate'] = null;
    if (this.got >= this.level.g) { big = 'LEVEL CLEAR!'; coins += 30 * (this.lv + 1); this.res = 1; celebrate = 'clear'; }
    else if (this.left <= 0) { big = 'FAILED'; this.res = -1; }
    return { big, coins, celebrate, strike: false, spare: false };
  }
  next(): NextStep {
    if (this.res === 1) { this.lv++; return this.cleared ? { action: 'end' } : this.setup(); }
    return this.res === -1 ? { action: 'end' } : { action: 'keep' };
  }
  hud(): string { return `<b>Level ${this.lv + 1}/${LEVELS.length}: ${this.level.n}</b><br>Throws left ${this.left} · Pins ${this.got}/${this.level.g}`; }
}
