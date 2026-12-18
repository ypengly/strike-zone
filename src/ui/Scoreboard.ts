import type { ScoreManager } from '../scoring/ScoreManager.ts';
import { frames, marks, status } from '../scoring/BowlingRules.ts';

/** Frame-by-frame scoreboard, one row per player. */
export function scoreboardHtml(score: ScoreManager | null): string {
  if (!score) return '';
  return score.players.map((p, pi) => {
    const F = frames(p.rolls), cn = status(p.rolls).n;
    let h = `<div class="pl${pi === score.cur ? ' cu' : ''}"><b>${p.name}</b><div class="fr">`;
    for (let n = 0; n < 10; n++) {
      const f = F[n];
      h += `<div class="c${n === cn && pi === score.cur ? ' on' : ''}"><s>${f ? marks(f, n) : ''}</s><i>${f && f.c !== undefined ? f.c : ''}</i></div>`;
    }
    return h + '</div></div>';
  }).join('');
}
