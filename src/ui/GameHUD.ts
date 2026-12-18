import { $ } from './dom.ts';
import { scoreboardHtml } from './Scoreboard.ts';
import type { ScoreManager } from '../scoring/ScoreManager.ts';

export class GameHUD {
  private root = $('#hud'); private info = $('#info'); private hint = $('#hint'); private msg = $('#msg');
  private pw = $('#pw'); private sn = $('#sn'); private pos = $<HTMLInputElement>('#pos'); private sb = $('#sb');
  private timer = 0;
  constructor(onPause: () => void, onRestart: () => void) { $('#bp').onclick = onPause; $('#br').onclick = onRestart; }
  show(v: boolean): void { this.root.hidden = !v; }
  /** Ball position slider, -0.4..0.4 m from the lane centre. */
  get position(): number { return Number(this.pos.value) / 100; }
  setInfo(html: string): void { this.info.innerHTML = html; }
  setHint(t: string): void { this.hint.textContent = t; }
  setBoard(score: ScoreManager | null): void { this.sb.innerHTML = scoreboardHtml(score); }
  setMeters(power: number, spin: number): void { this.pw.style.width = `${power * 100}%`; this.sn.style.left = `calc(${50 + spin * 50}% - 3px)`; }
  flash(text: string): void {
    this.msg.textContent = text; this.msg.classList.add('on');
    window.clearTimeout(this.timer); this.timer = window.setTimeout(() => this.msg.classList.remove('on'), 1700);
  }
}
