import type { GameMode } from '../modes/GameMode.ts';
import { ClassicMode } from '../modes/ClassicMode.ts';
import { ChallengeMode } from '../modes/ChallengeMode.ts';
import { LEVELS } from '../data/BallCollection.ts';
import type { Save } from '../data/SaveData.ts';

export interface GameStats { st: number; sp: number; pins: number; th: number }

export function resultsHtml(mode: GameMode, save: Save, g: GameStats): string {
  let h = '';
  if (mode instanceof ChallengeMode) {
    h = `<h2>${mode.cleared ? 'All levels cleared!' : 'Challenge over'}</h2><div class="big">${mode.cleared ? LEVELS.length : mode.lv + 1}</div><p>${mode.cleared ? 'levels cleared' : 'level reached'}</p>`;
  } else if (mode instanceof ClassicMode) {
    const s = mode.score, t = s.players.map(p => s.total(p));
    if (s.players.length > 1) {
      h = `<h2>${t[0] === t[1] ? 'Tie game' : s.players[t[0] > t[1] ? 0 : 1].name + ' wins!'}</h2><div class="grid">${s.players.map((p, i) => `<div class="card"><b>${p.name}</b><div class="big" style="font-size:42px">${t[i]}</div></div>`).join('')}</div>`;
    } else {
      h = `<h2>Final score</h2><div class="big">${t[0]}</div>${t[0] > 0 && t[0] >= save.best ? '<p>New personal best!</p>' : ''}`;
    }
  }
  const acc = g.th ? (g.pins / g.th).toFixed(1) : '0';
  h += `<div class="grid"><div class="card">Strikes<br><b>${g.st}</b></div><div class="card">Spares<br><b>${g.sp}</b></div><div class="card">Best score<br><b>${save.best}</b></div><div class="card">Pins per throw<br><b>${acc}</b></div></div>`;
  return h + `<p>Coins: ${save.coins}</p><button data-a="again">Play again</button><button class="alt" data-a="menu">Main menu</button>`;
}
