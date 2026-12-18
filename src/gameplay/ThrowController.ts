/**
 * Pointer input (mouse and touch share one path):
 *  - mouse: move to aim, hold to charge power, move sideways while holding to add spin, release to throw
 *  - touch: touch point sets the aim, hold to charge, drag sideways for spin, lift to throw
 */
export class ThrowController {
  aim = 0; spin = 0; power = 0; holding = false; enabled = false;
  private dir = 1; private x0 = 0;
  private onRelease: (aim: number, power: number, spin: number) => void;
  constructor(el: HTMLElement, onRelease: (aim: number, power: number, spin: number) => void, onFirstInput: () => void) {
    this.onRelease = onRelease;
    const nx = (e: PointerEvent) => (e.clientX / window.innerWidth - 0.5) * 2;
    el.addEventListener('pointerdown', e => {
      onFirstInput(); if (!this.enabled) return;
      el.setPointerCapture(e.pointerId); this.holding = true; this.power = 0; this.dir = 1; this.spin = 0; this.aim = nx(e) * 0.07; this.x0 = e.clientX;
    });
    el.addEventListener('pointermove', e => {
      if (!this.enabled) return;
      if (this.holding) this.spin = Math.max(-1, Math.min(1, (e.clientX - this.x0) / (window.innerWidth * 0.14)));
      else if (e.pointerType === 'mouse') this.aim = nx(e) * 0.07;
    });
    el.addEventListener('pointerup', () => {
      if (!this.holding) return; this.holding = false;
      if (this.enabled && this.power >= 0.05) this.onRelease(this.aim, this.power, this.spin);
    });
    el.addEventListener('pointercancel', () => { this.holding = false; });
  }
  /** Power charges up and down while the button is held. */
  update(dt: number): void {
    if (!this.holding) return;
    this.power += this.dir * dt * 1.15;
    if (this.power >= 1) { this.power = 1; this.dir = -1; }
    if (this.power <= 0) { this.power = 0; this.dir = 1; }
  }
  reset(): void { this.holding = false; this.power = 0; this.spin = 0; }
}
