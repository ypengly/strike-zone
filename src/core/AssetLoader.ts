import * as THREE from 'three';

export interface Assets { lane: THREE.Texture; sign: THREE.Texture }

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('2D canvas is not available');
  return [c, g];
}

/** Wooden lane: planks, approach, arrows, dots and foul line. Canvas top = far end (z = -20). */
function laneTexture(): THREE.Texture {
  const [c, g] = canvas(256, 2048), Z = (z: number) => (z + 20) / 24 * 2048;
  for (let i = 0; i < 39; i++) { g.fillStyle = `hsl(32,${55 + i % 3 * 8}%,${50 + (i * 7 % 5) * 3}%)`; g.fillRect(i * 256 / 39, 0, 256 / 39 + 1, 2048); }
  g.fillStyle = 'rgba(255,235,200,.25)'; g.fillRect(0, Z(0), 256, 2048 - Z(0));
  g.fillStyle = '#3a1f0a';
  for (let k = -3; k <= 3; k++) {
    const x = 128 + k * 30, y = Z(-4.5 - (3 - Math.abs(k)) * 0.45);
    g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x - 7, y + 10); g.lineTo(x + 7, y + 10); g.fill();
    g.beginPath(); g.arc(x, Z(-2.6), 3, 0, 7); g.fill();
  }
  g.fillStyle = '#b01010'; g.fillRect(0, Z(0) - 2, 256, 5);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function signTexture(): THREE.Texture {
  const [c, g] = canvas(1024, 256);
  g.font = '900 150px "Trebuchet MS",sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff';
  g.shadowColor = '#ff2bd6'; g.shadowBlur = 40; g.fillText('STRIKE ZONE', 512, 170);
  g.shadowColor = '#18f0ff'; g.fillText('STRIKE ZONE', 512, 170);
  return new THREE.CanvasTexture(c);
}
export function galaxyTexture(): THREE.Texture {
  const [c, g] = canvas(128, 64), gr = g.createLinearGradient(0, 0, 128, 64);
  gr.addColorStop(0, '#2a0a70'); gr.addColorStop(1, '#a030c0'); g.fillStyle = gr; g.fillRect(0, 0, 128, 64);
  g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) g.fillRect(Math.random() * 128, Math.random() * 64, 1.5, 1.5);
  return new THREE.CanvasTexture(c);
}

/**
 * Builds every texture procedurally so the game has no binary dependencies. Swap in files from
 * public/textures here (TextureLoader) if you want custom art; failures reject so main.ts can show an error.
 */
export async function loadAssets(onProgress?: (p: number) => void): Promise<Assets> {
  onProgress?.(0.3); const lane = laneTexture();
  onProgress?.(0.7); const sign = signTexture();
  onProgress?.(1); return { lane, sign };
}
