import * as THREE from 'three';
import type { Assets } from './AssetLoader.ts';
import { galaxyTexture } from './AssetLoader.ts';
import { buildLane } from '../gameplay/BowlingLane.ts';
import type { BowlingPin } from '../gameplay/BowlingPin.ts';
import type { BowlingBall } from '../gameplay/BowlingBall.ts';
import type { BallDef } from '../data/BallCollection.ts';
import { BALL_R } from '../data/Constants.ts';

export type CamMode = 'menu' | 'aim' | 'roll';
const NP = 160;

export class SceneManager {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(55, 1, 0.05, 60);
  shake = 0;
  private tgt = new THREE.Vector3(); private look = new THREE.Vector3(0, 0.3, -18); private lookNow = new THREE.Vector3(0, 0.3, -18);
  private ax = new THREE.Vector3();
  private ballGroup = new THREE.Group(); private ballLight = new THREE.PointLight(0, 0, 2.5);
  private aimLine!: THREE.Line;
  private pp = new Float32Array(NP * 3); private pv = new Float32Array(NP * 3); private pc = new Float32Array(NP * 3);
  private pgeo = new THREE.BufferGeometry(); private plife = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    const r = this.renderer;
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputEncoding = THREE.sRGBEncoding;
    this.scene.background = new THREE.Color(0x07051a); this.scene.fog = new THREE.Fog(0x07051a, 12, 34);
    this.scene.add(new THREE.HemisphereLight(0x8899ff, 0x221133, 0.8));
    const sun = new THREE.DirectionalLight(0xffffff, 0.9);
    sun.position.set(2, 6, -4); sun.target.position.set(0, 0, -10); this.scene.add(sun, sun.target);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 13, bottom: -13, near: 0.5, far: 20 });
    window.addEventListener('resize', () => this.resize()); this.resize();
  }
  resize(): void {
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.camera.aspect = window.innerWidth / window.innerHeight; this.camera.fov = this.camera.aspect < 1 ? 78 : 55; this.camera.updateProjectionMatrix();
  }
  build(assets: Assets, pins: BowlingPin[], ball: BowlingBall): void {
    buildLane(this.scene, assets);
    const geo = new THREE.LatheGeometry([[0.001, 0], [0.028, 0], [0.03, 0.02], [0.05, 0.1], [0.06, 0.16], [0.05, 0.24], [0.03, 0.3], [0.025, 0.33], [0.03, 0.36], [0.02, 0.38], [0.001, 0.38]].map(p => new THREE.Vector2(p[0], p[1])), 16);
    const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }), red = new THREE.MeshStandardMaterial({ color: 0xdd1111, roughness: 0.5 }), ring = new THREE.TorusGeometry(1, 0.12, 6, 18);
    for (const p of pins) {
      const g = new THREE.Group(), body = new THREE.Mesh(geo, white); body.position.y = -0.19; body.castShadow = true; g.add(body);
      for (const [y, r] of [[0.28, 0.0375], [0.31, 0.0285]]) { const t = new THREE.Mesh(ring, red); t.scale.set(r, r, r); t.rotation.x = Math.PI / 2; t.position.y = y - 0.19; g.add(t); }
      p.view = g; this.scene.add(g);
    }
    ball.view = this.ballGroup; this.scene.add(this.ballGroup, this.ballLight);
    this.aimLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1)]), new THREE.LineBasicMaterial({ color: 0x18f0ff, transparent: true, opacity: 0.7 }));
    this.aimLine.frustumCulled = false; this.scene.add(this.aimLine);
    this.pgeo.setAttribute('position', new THREE.BufferAttribute(this.pp, 3)); this.pgeo.setAttribute('color', new THREE.BufferAttribute(this.pc, 3));
    const pts = new THREE.Points(this.pgeo, new THREE.PointsMaterial({ size: 0.06, vertexColors: true })); pts.frustumCulled = false; this.scene.add(pts);
    for (let i = 0; i < NP; i++) this.pp[i * 3 + 1] = -9;
  }
  /** Each ball has its own look: metal, glow, stars, faceted diamond. */
  setBall(def: BallDef): void {
    while (this.ballGroup.children.length) this.ballGroup.remove(this.ballGroup.children[0]);
    const geo = def.metal && def.glow ? new THREE.IcosahedronGeometry(BALL_R, 2) : new THREE.SphereGeometry(BALL_R, 24, 16);
    const map = def.galaxy ? galaxyTexture() : null;
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: map ? 0xffffff : def.c, map, roughness: def.metal ? 0.2 : 0.12, metalness: def.metal ? 0.35 : 0.1, emissive: def.e, emissiveIntensity: def.glow ? 0.8 : 0.3 }));
    m.castShadow = true; this.ballGroup.add(m);
    for (const v of [[0, 0.5, 0.86], [0.18, 0.46, 0.84], [-0.18, 0.46, 0.84]]) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshStandardMaterial({ color: 0x050505 }));
      h.position.set(v[0], v[1], v[2]).normalize().multiplyScalar(BALL_R - 0.001); this.ballGroup.add(h);
    }
    this.ballLight.color.set(def.glow || 0); this.ballLight.intensity = def.glow ? 1.2 : 0;
  }
  syncBall(ball: BowlingBall, dt: number, visible: boolean): void {
    const g = this.ballGroup;
    if (ball.act && ball.speed > 0.01) { this.ax.set(ball.vz, 0, -ball.vx).normalize(); g.rotateOnWorldAxis(this.ax, ball.speed * dt / ball.r); }
    g.position.set(ball.x, ball.gut ? 0.06 : BALL_R, ball.z); g.visible = visible;
    this.ballLight.position.set(ball.x, 0.35, ball.z);
  }
  syncPins(pins: BowlingPin[], dt: number): void {
    for (const p of pins) {
      const g = p.view; if (!g) continue;
      if (p.on) {
        g.visible = true;
        if (p.dn) { p.ft = Math.min(1, p.ft + dt * 3.5); this.ax.set(p.d[1], 0, -p.d[0]); g.quaternion.setFromAxisAngle(this.ax, p.ft * 1.5); } else g.quaternion.identity();
        g.position.set(p.x, 0.19 - 0.13 * p.ft, p.z);
      } else if (p.vanish) g.visible = false;
      else if (g.visible) { g.position.y -= dt * 2; if (g.position.y < -0.4) g.visible = false; }
    }
  }
  setAim(show: boolean, ball: BowlingBall, angle: number): void {
    this.aimLine.visible = show; if (!show) return;
    const a = this.aimLine.geometry.attributes.position as THREE.BufferAttribute;
    a.setXYZ(0, ball.x, 0.03, ball.z); a.setXYZ(1, ball.x + Math.sin(angle) * 14, 0.03, ball.z - Math.cos(angle) * 14); a.needsUpdate = true;
  }
  confetti(): void {
    this.plife = 3; const c = new THREE.Color();
    for (let i = 0; i < NP; i++) {
      this.pp.set([(Math.random() - 0.5) * 1.4, 0.5 + Math.random(), -18 + Math.random() * 1.5], i * 3);
      this.pv.set([(Math.random() - 0.5) * 3, 2 + Math.random() * 3, (Math.random() - 0.5) * 3], i * 3);
      c.setHSL(Math.random(), 1, 0.6); this.pc.set([c.r, c.g, c.b], i * 3);
    }
    (this.pgeo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
  }
  updateConfetti(dt: number): void {
    if (this.plife <= 0) return; this.plife -= dt;
    for (let i = 0; i < NP; i++) { this.pv[i * 3 + 1] -= 6 * dt; for (let k = 0; k < 3; k++) this.pp[i * 3 + k] += this.pv[i * 3 + k] * dt; if (this.pp[i * 3 + 1] < 0) this.pp[i * 3 + 1] = -9; }
    (this.pgeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }
  updateCamera(dt: number, now: number, mode: CamMode, ball: BowlingBall, aim: number): void {
    if (mode === 'menu') { this.tgt.set(Math.sin(now * 0.0003) * 1.4, 1.1, -9); this.look.set(0, 0.3, -18); }
    else if (mode === 'aim') { this.tgt.set(ball.x * 0.6, 0.75, ball.z + 2.2); this.look.set(ball.x * 0.3 + Math.sin(aim) * 3, 0.2, -14); }
    else { this.tgt.set(ball.x * 0.6, 0.85, Math.max(ball.z + 2.4, -14.5)); this.look.set(0, 0.25, -19); }
    const k = 1 - Math.pow(0.002, dt);
    this.camera.position.lerp(this.tgt, k); this.lookNow.lerp(this.look, k);
    this.camera.position.x += (Math.random() - 0.5) * this.shake; this.camera.position.y += (Math.random() - 0.5) * this.shake;
    this.shake *= Math.pow(0.02, dt);
    this.camera.lookAt(this.lookNow);
  }
  render(): void { this.renderer.render(this.scene, this.camera); }
}
