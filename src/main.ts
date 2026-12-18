import './styles/main.css';
import { Game } from './core/Game.ts';

function fail(e: unknown): void {
  console.error(e);
  const ov = document.getElementById('ov');
  if (ov) {
    ov.className = 'on';
    ov.innerHTML = '<div class="pan"><h2>Strike Zone could not start</h2><p class="fatal">Your browser may not support WebGL, or a game asset failed to load. Enable hardware acceleration or try another browser, then reload.</p></div>';
  }
}
try {
  const canvas = document.getElementById('c') as HTMLCanvasElement | null;
  if (!canvas) throw new Error('Canvas missing');
  new Game(canvas).init().catch(fail);
} catch (e) { fail(e); }
