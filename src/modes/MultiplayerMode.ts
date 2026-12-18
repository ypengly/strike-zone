import { ClassicMode } from './ClassicMode.ts';
/** Local two-player game: same rules, players alternate frames with separate scores. */
export class MultiplayerMode extends ClassicMode {
  constructor(a: string, b: string) { super([a, b]); this.kind = 'multi'; }
}
