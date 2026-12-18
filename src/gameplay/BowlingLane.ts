import * as THREE from 'three';
import { LANE } from '../data/Constants.ts';
import type { Assets } from '../core/AssetLoader.ts';

const mat = (c: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, ...o });

/** Lane, gutters, floor, neon trim, side walls and the neon sign. */
export function buildLane(scene: THREE.Scene, assets: Assets): void {
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(LANE.width, LANE.length), mat(0xffffff, { map: assets.lane, roughness: 0.28 }));
  lane.rotation.x = -Math.PI / 2; lane.position.set(0, 0, -8); lane.receiveShadow = true; scene.add(lane);
  const dark = mat(0x0c0820, { roughness: 0.8 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 30), dark); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.03, -10); scene.add(floor);
  for (const s of [-1, 1]) {
    const gut = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.05, 24), mat(0x151030, { metalness: 0.5, roughness: 0.4 })); gut.position.set(s * 0.6, -0.02, -8); scene.add(gut);
    const neon = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 26), mat(0, { emissive: s > 0 ? 0xff2bd6 : 0x18f0ff, emissiveIntensity: 2 })); neon.position.set(s * 2.2, 2.3, -9); scene.add(neon);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(26, 3), dark); wall.position.set(s * 3, 1.2, -9); wall.rotation.y = -s * Math.PI / 2; scene.add(wall);
    const l = new THREE.PointLight(s > 0 ? 0xff2bd6 : 0x18f0ff, 1.1, 16); l.position.set(s * 2, 2.4, -12); scene.add(l);
  }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), dark); back.position.set(0, 1.5, -21.9); scene.add(back);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshBasicMaterial({ map: assets.sign, transparent: true, fog: false }));
  sign.position.set(0, 2.8, -21.8); scene.add(sign);
}
