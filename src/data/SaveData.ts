export interface Save {
  coins: number; own: number[]; sel: number; best: number; games: number;
  strikes: number; spares: number; pins: number; throws: number;
  sfx: number; mus: number; tut: boolean;
}
const KEY = 'strikezone1';
export const defaults = (): Save => ({ coins: 0, own: [0], sel: 0, best: 0, games: 0, strikes: 0, spares: 0, pins: 0, throws: 0, sfx: 0.7, mus: 0.3, tut: true });
export function load(): Save {
  try { return { ...defaults(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return defaults(); }
}
export function persist(s: Save): void { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable */ } }
export function wipe(): void { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }
