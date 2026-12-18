export interface Body { x: number; z: number; vx: number; vz: number; m: number; r: number }

/**
 * Circle-circle collision in the lane plane: positional correction plus a mass-weighted
 * impulse with restitution e. Returns the closing speed (0 when nothing happened).
 */
export function collide(a: Body, b: Body, e: number): number {
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), s = a.r + b.r;
  if (d >= s || d === 0) return 0;
  const nx = dx / d, nz = dz / d, p = s - d, im = 1 / a.m + 1 / b.m;
  a.x -= nx * p / a.m / im; a.z -= nz * p / a.m / im;
  b.x += nx * p / b.m / im; b.z += nz * p / b.m / im;
  const rv = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
  if (rv >= 0) return 0;
  const j = -(1 + e) * rv / im;
  a.vx -= j * nx / a.m; a.vz -= j * nz / a.m;
  b.vx += j * nx / b.m; b.vz += j * nz / b.m;
  return -rv;
}
