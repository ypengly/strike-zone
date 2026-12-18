/** Official ten-pin scoring. `rolls` is the flat list of pins knocked down per throw. */
export interface Status { n: number; b: number; done?: boolean }
export interface Frame { r: number[]; c?: number }

/** Where the player is: frame index n (0-9), balls already thrown in it b, done when the game is over. */
export function status(r: number[]): Status {
  let i = 0;
  for (let n = 0; n < 9; n++) {
    if (r[i] === undefined) return { n, b: 0 };
    if (r[i] === 10) i++;
    else { if (r[i + 1] === undefined) return { n, b: 1 }; i += 2; }
  }
  const m = r.slice(i);
  if (m.length < 2) return { n: 9, b: m.length };
  if (m.length === 2 && (m[0] === 10 || m[0] + m[1] === 10)) return { n: 9, b: 2 };
  return { n: 9, b: m.length, done: true };
}

/** Frame list with running totals (c is undefined while a strike/spare bonus is still pending). */
export function frames(r: number[]): Frame[] {
  const F: Frame[] = []; let i = 0, t = 0, ok = true;
  for (let n = 0; n < 10; n++) {
    const a = r[i]; if (a === undefined) break;
    const f: Frame = { r: [a] }; let s: number | null = null;
    if (n < 9) {
      if (a === 10) { if (r[i + 2] !== undefined) s = 10 + r[i + 1] + r[i + 2]; i++; }
      else {
        const b = r[i + 1];
        if (b !== undefined) { f.r.push(b); if (a + b < 10) s = a + b; else if (r[i + 2] !== undefined) s = 10 + r[i + 2]; }
        i += 2;
      }
    } else {
      f.r = r.slice(i, i + 3);
      const [x, y] = f.r, need = x === 10 || (y !== undefined && x + y === 10) ? 3 : 2;
      if (f.r.length >= need) s = f.r.reduce((p, q) => p + q, 0);
    }
    if (s === null) ok = false;
    if (ok && s !== null) { t += s; f.c = t; }
    F.push(f);
  }
  return F;
}

/** Score of everything that is already decided. */
export function total(r: number[]): number {
  const F = frames(r).filter(f => f.c !== undefined);
  return F.length ? (F[F.length - 1].c as number) : 0;
}

/** Does the rack need to be reset before the next throw? */
export function needReset(r: number[]): boolean {
  const s = status(r);
  if (s.b === 0) return true;
  if (s.n < 9) return false;
  const m = r.slice(r.length - s.b), l = m[s.b - 1];
  return l === 10 || (s.b === 2 && m[0] !== 10 && m[0] + m[1] === 10);
}

/** Scoreboard marks such as "X", "7 /", "- 3". */
export function marks(f: Frame, n: number): string {
  const r = f.r, sp = (a: number, b: number) => a !== 10 && a + b === 10, s = (v: number) => (v === 10 ? 'X' : v || '-');
  if (n < 9) return r[0] === 10 ? 'X' : [s(r[0]), r[1] === undefined ? '' : sp(r[0], r[1]) ? '/' : s(r[1])].join(' ');
  return r.map((v, k) => (k === 1 && sp(r[0], v) ? '/' : k === 2 && r[0] === 10 && sp(r[1], v) ? '/' : s(v))).join(' ');
}
