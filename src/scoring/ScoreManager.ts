import { status, needReset, total, type Status } from './BowlingRules.ts';

export class Player {
  name: string; rolls: number[] = [];
  constructor(name: string) { this.name = name; }
}
export interface RollResult { before: Status; after: Status; frameEnded: boolean }

export class ScoreManager {
  players: Player[]; cur = 0;
  constructor(names: string[]) { this.players = names.map(n => new Player(n)); }
  get current(): Player { return this.players[this.cur]; }
  total(p: Player = this.current): number { return total(p.rolls); }
  record(pins: number): RollResult {
    const p = this.current, before = status(p.rolls);
    p.rolls.push(pins);
    const after = status(p.rolls);
    return { before, after, frameEnded: !!after.done || after.n !== before.n };
  }
  /** Multiplayer: hand over to the next player when a frame ends. */
  advance(frameEnded: boolean): void { if (frameEnded && this.players.length > 1) this.cur = (this.cur + 1) % this.players.length; }
  allDone(): boolean { return this.players.every(p => !!status(p.rolls).done); }
  resetNeeded(): boolean { return needReset(this.current.rolls); }
}
