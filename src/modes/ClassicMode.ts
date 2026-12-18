import type { GameMode, NextStep, ThrowOutcome } from './GameMode.ts';
import { ScoreManager } from '../scoring/ScoreManager.ts';
import { status } from '../scoring/BowlingRules.ts';

/** Standard 10-frame game (also used by Quick Play). */
export class ClassicMode implements GameMode {
  kind = 'classic'; score: ScoreManager; protected frameEnded = false;
  constructor(names: string[] = ['You']) { this.score = new ScoreManager(names); }
  begin(): NextStep { return { action: 'rack', ids: null }; }
  onThrow(k: number, standBefore: number, gutter: boolean): ThrowOutcome {
    const r = this.score.record(k); this.frameEnded = r.frameEnded;
    const strike = k === 10 && standBefore === 10, spare = !strike && standBefore < 10 && k === standBefore && r.before.b > 0;
    return {
      big: strike ? 'STRIKE!' : spare ? 'SPARE!' : k ? `${k} DOWN` : gutter ? 'GUTTER' : 'MISS',
      coins: k + (strike ? 10 : 0) + (spare ? 5 : 0), celebrate: strike ? 'strike' : spare ? 'spare' : null, strike, spare,
    };
  }
  next(): NextStep {
    if (this.score.allDone()) return { action: 'end' };
    this.score.advance(this.frameEnded);
    return this.score.resetNeeded() ? { action: 'rack', ids: null } : { action: 'keep' };
  }
  hud(): string {
    const p = this.score.current, s = status(p.rolls);
    return `<b>${p.name}</b> · Frame ${s.n + 1}/10 · Ball ${Math.min(s.b + 1, 3)} · Score ${this.score.total(p)}`;
  }
}
