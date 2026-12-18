import { $ } from './dom.ts';
import { BALLS } from '../data/BallCollection.ts';
import { persist, wipe, type Save } from '../data/SaveData.ts';

export type StartKind = 'classic' | 'quick' | 'challenge' | 'multi';
export interface MenuCallbacks {
  start(kind: StartKind, names?: string[]): void; again(): void; resume(): void; restart(): void;
  ballChanged(): void; volumes(): void; sound(): void;
}
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');

/** Overlay screens: main menu, ball collection, settings, statistics, name entry, pause and results. */
export class MainMenu {
  private el = $('#ov'); private save: Save; private cb: MenuCallbacks; private confirmReset = false;
  constructor(save: Save, cb: MenuCallbacks) {
    this.save = save; this.cb = cb;
    this.el.addEventListener('click', e => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]'); if (!a) return;
      this.cb.sound(); this.act(a.dataset.a || '', a.dataset.v || '');
    });
    this.el.addEventListener('input', e => {
      const t = e.target as HTMLInputElement, r = t.dataset.r;
      if (r === 'sfx' || r === 'mus') { this.save[r] = Number(t.value) / 100; persist(this.save); this.cb.volumes(); }
    });
  }
  show(html: string): void { this.el.innerHTML = `<div class="pan">${html}</div>`; this.el.classList.add('on'); }
  hide(): void { this.el.classList.remove('on'); }
  private act(a: string, v: string): void {
    const s = this.save;
    switch (a) {
      case 'menu': this.home(); break;
      case 'balls': this.balls(); break;
      case 'set': this.settings(); break;
      case 'stats': this.stats(); break;
      case 'go': this.cb.start(v as StartKind); break;
      case 'names': this.names(); break;
      case 'mp': this.cb.start('multi', [$<HTMLInputElement>('#n1').value.trim() || 'Player 1', $<HTMLInputElement>('#n2').value.trim() || 'Player 2']); break;
      case 'again': this.cb.again(); break;
      case 'res': this.cb.resume(); break;
      case 'rs': this.cb.restart(); break;
      case 'sel': s.sel = Number(v); persist(s); this.cb.ballChanged(); this.balls(); break;
      case 'buy': { const i = Number(v), b = BALLS[i]; if (s.coins >= b.p && !s.own.includes(i)) { s.coins -= b.p; s.own.push(i); s.sel = i; persist(s); this.cb.ballChanged(); } this.balls(); break; }
      case 'tut': s.tut = !s.tut; persist(s); this.settings(); break;
      case 'reset': if (this.confirmReset) { wipe(); location.reload(); } else { this.confirmReset = true; this.settings(); } break;
    }
  }
  home(): void {
    this.confirmReset = false;
    this.show(`<h1>STRIKE ZONE</h1><p>Coins: ${this.save.coins}</p><button data-a="go" data-v="classic">Play</button><button data-a="go" data-v="quick">Quick Play</button><button data-a="go" data-v="challenge">Challenge</button><button data-a="names">Local Multiplayer</button><button class="alt" data-a="balls">Bowling Ball Collection</button><div class="grid"><button class="alt" data-a="set">Settings</button><button class="alt" data-a="stats">Statistics</button></div>`);
  }
  balls(): void {
    const s = this.save;
    this.show(`<h2>Ball collection</h2><p>Coins: ${s.coins}</p><div class="grid">${BALLS.map((b, i) => `<div class="card${s.sel === i ? ' sel' : ''}"><div class="sw" style="color:${hex(b.glow ?? b.e)};background:${hex(b.c)}"></div><b>${b.n}</b><br>${b.w} lb · Hook ${b.h}<br>${s.own.includes(i) ? `<button data-a="sel" data-v="${i}" style="margin-top:6px;padding:6px 12px">${s.sel === i ? 'Selected' : 'Use'}</button>` : `<button class="alt" data-a="buy" data-v="${i}" style="margin-top:6px;padding:6px 12px">Unlock ${b.p}</button>`}</div>`).join('')}</div><button data-a="menu">Back</button>`);
  }
  settings(): void {
    const s = this.save;
    this.show(`<h2>Settings</h2><div class="row"><span>Sound effects</span><input type="range" min="0" max="100" value="${s.sfx * 100}" data-r="sfx" aria-label="Sound effects volume"></div><div class="row"><span>Music</span><input type="range" min="0" max="100" value="${s.mus * 100}" data-r="mus" aria-label="Music volume"></div><div class="row"><span>Control hints</span><button class="alt" data-a="tut">${s.tut ? 'On' : 'Off'}</button></div><button class="alt" data-a="reset">${this.confirmReset ? 'Tap again to erase all progress' : 'Reset progress'}</button><button data-a="menu">Back</button>`);
  }
  stats(): void {
    const s = this.save;
    this.show(`<h2>Statistics</h2><div class="grid"><div class="card">Games<br><b>${s.games}</b></div><div class="card">Best score<br><b>${s.best}</b></div><div class="card">Strikes<br><b>${s.strikes}</b></div><div class="card">Spares<br><b>${s.spares}</b></div><div class="card">Pins knocked<br><b>${s.pins}</b></div><div class="card">Pins per throw<br><b>${s.throws ? (s.pins / s.throws).toFixed(1) : 0}</b></div></div><button data-a="menu">Back</button>`);
  }
  names(): void {
    this.show(`<h2>Two players</h2><input id="n1" type="text" maxlength="12" value="Player 1" aria-label="Player 1 name"><input id="n2" type="text" maxlength="12" value="Player 2" aria-label="Player 2 name"><button data-a="mp">Start game</button><button class="alt" data-a="menu">Back</button>`);
  }
  pause(): void { this.show(`<h2>Paused</h2><button data-a="res">Resume</button><button class="alt" data-a="rs">Restart</button><button class="alt" data-a="menu">Main menu</button>`); }
}
