export type Celebration = 'strike' | 'spare' | 'clear' | null;
export interface ThrowOutcome { big: string; coins: number; celebrate: Celebration; strike: boolean; spare: boolean }
/** What the game should do before the next throw. ids = pins on the deck for a rack (null = all ten). */
export type NextStep = { action: 'end' } | { action: 'rack'; ids: number[] | null } | { action: 'keep' };
export interface GameMode {
  kind: string;
  begin(): NextStep;
  onThrow(knocked: number, standBefore: number, gutter: boolean): ThrowOutcome;
  next(): NextStep;
  hud(): string;
}
