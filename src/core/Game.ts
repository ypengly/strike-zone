import { SceneManager, type CamMode } from './SceneManager.ts';
import { PhysicsManager } from './PhysicsManager.ts';
import { loadAssets } from './AssetLoader.ts';
import { BowlingBall } from '../gameplay/BowlingBall.ts';
import { BowlingPin, PIN_HOMES } from '../gameplay/BowlingPin.ts';
import { ThrowController } from '../gameplay/ThrowController.ts';
import { AudioManager } from '../audio/AudioManager.ts';
import { BALLS } from '../data/BallCollection.ts';
import { load, persist } from '../data/SaveData.ts';
import type { GameMode, NextStep } from '../modes/GameMode.ts';
import { ClassicMode } from '../modes/ClassicMode.ts';
import { MultiplayerMode } from '../modes/MultiplayerMode.ts';
import { ChallengeMode } from '../modes/ChallengeMode.ts';
import { GameHUD } from '../ui/GameHUD.ts';
import { MainMenu, type StartKind } from '../ui/MainMenu.ts';
import { resultsHtml, type GameStats } from '../ui/ResultsScreen.ts';

type State = 'menu' | 'aim' | 'roll' | 'post' | 'over';

export class Game {
  save = load();
  private scene: SceneManager; private ball = new BowlingBall(); private pins = PIN_HOMES.map((h, i) => new BowlingPin(i, h));
  private audio = new AudioManager(); private hud: GameHUD; private menu: MainMenu; private throwc: ThrowController; private physics: PhysicsManager;
  private mode!: GameMode; private state: State = 'menu'; private paused = false; private stats: GameStats = { st: 0, sp: 0, pins: 0, th: 0 };
  private t = 0; private settleT = 0; private postT = 0; private ts = 1; private tsT = 0; private standBefore = 10; private last = 0;
  private lastKind: StartKind = 'classic'; private lastNames: string[] | undefined;

  constructor(canvas: HTMLCanvasElement) {
    this.scene = new SceneManager(canvas);
    this.physics = new PhysicsManager(this.ball, this.pins, {
      ballHit: i => { this.scene.shake = Math.min(0.14, i * 0.02); this.ts = 0.4; this.tsT = 1.3; this.audio.hit(i); },
      pinHit: v => this.audio.hit(v * 0.5),
    });
    this.hud = new GameHUD(() => this.pause(), () => { this.audio.click(); this.restart(); });
    this.throwc = new ThrowController(canvas, (a, p, s) => this.release(a, p, s), () => this.audio.init());
    this.menu = new MainMenu(this.save, {
      start: (k, n) => this.start(k, n), again: () => this.start(this.lastKind, this.lastNames), resume: () => this.resume(), restart: () => this.restart(),
      ballChanged: () => this.scene.setBall(BALLS[this.save.sel]), volumes: () => this.audio.setVolumes(this.save.sfx, this.save.mus), sound: () => { this.audio.init(); this.audio.click(); },
    });
    window.addEventListener('keydown', e => { if ((e.key === 'p' || e.key === 'Escape') && (this.state === 'aim' || this.state === 'roll' || this.state === 'post')) this.paused ? this.resume() : this.pause(); });
  }
  async init(): Promise<void> {
    const assets = await loadAssets();
    this.scene.build(assets, this.pins, this.ball);
    this.scene.setBall(BALLS[this.save.sel]); this.audio.setVolumes(this.save.sfx, this.save.mus);
    this.pins.forEach(p => p.reset(true)); this.ball.reset(0); this.menu.home();
    requestAnimationFrame(this.loop);
  }
  private start(kind: StartKind, names?: string[]): void {
    this.audio.init(); this.lastKind = kind; this.lastNames = names; this.paused = false; this.audio.paused = false;
    this.stats = { st: 0, sp: 0, pins: 0, th: 0 };
    this.mode = kind === 'challenge' ? new ChallengeMode() : kind === 'multi' ? new MultiplayerMode(names?.[0] ?? 'Player 1', names?.[1] ?? 'Player 2') : new ClassicMode();
    this.menu.hide(); this.hud.show(true);
    this.apply(this.mode.begin()); this.ready();
  }
  private restart(): void { this.start(this.lastKind, this.lastNames); }
  private pause(): void { if (this.state === 'menu' || this.state === 'over') return; this.paused = true; this.audio.paused = true; this.menu.pause(); }
  private resume(): void { this.paused = false; this.audio.paused = false; this.menu.hide(); }
  private apply(step: NextStep): void {
    if (step.action === 'rack') this.pins.forEach(p => p.reset(!step.ids || step.ids.includes(p.id)));
    else if (step.action === 'keep') this.pins.forEach(p => { if (p.on && p.dn) p.on = false; p.vx = p.vz = 0; });
  }
  private ready(): void {
    this.state = 'aim'; this.ball.reset(this.hud.position); this.throwc.reset(); this.throwc.enabled = true; this.ts = 1; this.refresh();
  }
  private refresh(): void {
    this.hud.setInfo(`${this.mode.hud()}<br><small>${BALLS[this.save.sel].n} · ${this.save.coins} coins</small>`);
    this.hud.setBoard(this.mode instanceof ClassicMode ? this.mode.score : null);
    this.hud.setHint(this.save.tut && this.save.throws < 6 && this.state === 'aim' ? 'Move to aim, hold to charge power, drag sideways while holding for spin, release to throw. The slider sets ball position.' : '');
  }
  private release(aim: number, power: number, spin: number): void {
    if (this.state !== 'aim') return;
    this.ball.launch(BALLS[this.save.sel], aim, power, spin);
    this.standBefore = this.physics.standing(); this.physics.beginThrow();
    this.state = 'roll'; this.throwc.enabled = false; this.t = 0; this.settleT = 0; this.hud.setHint('');
  }
  private finish(): void {
    this.state = 'post'; this.postT = 2.1;
    const k = this.standBefore - this.physics.standing(), o = this.mode.onThrow(k, this.standBefore, this.ball.gut), s = this.save;
    s.pins += k; s.throws++; s.coins += o.coins; this.stats.pins += k; this.stats.th++;
    if (o.strike) { s.strikes++; this.stats.st++; } if (o.spare) { s.spares++; this.stats.sp++; }
    if (o.celebrate) { this.scene.confetti(); o.celebrate === 'spare' ? this.audio.spare() : this.audio.strike(); if (o.celebrate === 'strike') this.scene.shake = 0.16; }
    persist(s); this.hud.flash(o.big); this.refresh();
  }
  private next(): void {
    const step = this.mode.next();
    if (step.action === 'end') return this.end();
    this.apply(step); this.ready();
  }
  private end(): void {
    this.state = 'over'; this.throwc.enabled = false; this.save.games++;
    if (this.mode instanceof ClassicMode && this.mode.score.players.length === 1) this.save.best = Math.max(this.save.best, this.mode.score.total());
    persist(this.save); this.hud.show(false); this.menu.show(resultsHtml(this.mode, this.save, this.stats));
  }
  private camMode(): CamMode { return this.state === 'menu' || this.state === 'over' ? 'menu' : this.state === 'aim' ? 'aim' : 'roll'; }
  private loop = (now: number): void => {
    requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0); this.last = now;
    if (!this.paused) this.update(dt);
    this.scene.updateCamera(dt, now, this.camMode(), this.ball, this.throwc.aim);
    this.scene.render();
  };
  private update(dt: number): void {
    if (this.tsT > 0) { this.tsT -= dt; if (this.tsT <= 0) this.ts = 1; }
    const sd = dt * this.ts;
    if (this.state === 'aim') { this.throwc.update(dt); this.ball.x = this.hud.position; }
    this.scene.setAim(this.state === 'aim', this.ball, this.throwc.aim);
    if (this.state === 'roll') {
      this.physics.advance(sd); this.t += sd;
      if (!this.ball.act || this.t > 9) {
        this.settleT = this.physics.settled() ? this.settleT + sd : 0;
        if (this.settleT > 0.8 || this.t > 11) this.finish();
      }
    } else if (this.state === 'post') { this.postT -= dt; if (this.postT <= 0) this.next(); }
    this.audio.setRoll(this.state === 'roll' && this.ball.act && !this.ball.gut ? Math.min(0.5, this.ball.speed * 0.05) : 0);
    this.scene.syncPins(this.pins, sd); this.scene.syncBall(this.ball, sd, this.ball.act); this.scene.updateConfetti(dt);
    this.hud.setMeters(this.throwc.power, this.throwc.spin);
  }
}
