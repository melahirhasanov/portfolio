import * as THREE from 'three'

/** Səhnə ilə HTML arasında paylaşılan, render tələb etməyən vəziyyət. */
export const scroll = {
  /** Səhifənin dayanacaqlar üzrə mövqeyi: 0 = giriş, 1 = Əlüstü ... */
  p: 0,
  /** Hazırda ekranın ortasında olan dayanacaq. */
  active: 0,
  /** Kamera noutbuk ekranına yaxınlaşır. */
  focus: false,
  reduced: false,
}

/** Əşyaların dəzgahdakı yerləri (metr). Dəzgahın üstü y = 0-dadır. */
export const LAYOUT = {
  laptop: { pos: new THREE.Vector3(-3.0, 0, -0.1), rotY: 0.32 },
  map: { pos: new THREE.Vector3(-1.75, 0.004, 0.22), rotY: -0.1 },
  building: new THREE.Vector3(-0.45, 0, -0.25),
  sims: new THREE.Vector3(0.55, 0, 0.28),
  calc: { pos: new THREE.Vector3(1.45, 0, 0.18), rotY: -0.18 },
  photo: new THREE.Vector3(0.75, 1.42, -0.84),
  tag: new THREE.Vector3(2.45, 1.2, -0.84),
  clock: new THREE.Vector3(3.35, 1.72, -0.86),
  lock: { pos: new THREE.Vector3(3.3, 0, 0.3), rotY: -0.4 },
}

/** m: telefonda (dar ekranda) fərqli kadr lazım olanda. */
export type Stop = { pos: THREE.Vector3; target: THREE.Vector3; off: number; m?: { pos: THREE.Vector3; target: THREE.Vector3 } }
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

/** Hər bölmə üçün kamera kadrı. off: obyekti sağa çəkən linza sürüşməsi. */
export const STOPS: Stop[] = [
  { pos: v(0.5, 1.85, 7.4), target: v(0.5, 0.95, 0), off: 0.17, m: { pos: v(0.6, 1.5, 1.75), target: v(0.75, 1.28, -0.84) } }, // giriş
  { pos: v(-2.05, 1.65, 3.2), target: v(-2.35, 0.22, 0.05), off: 0.2, m: { pos: v(-2.6, 0.8, 1.2), target: v(-3.0, 0.3, -0.35) } }, // Əlüstü
  { pos: v(-0.2, 1.25, 2.35), target: v(-0.45, 0.42, -0.25), off: 0.2 }, // CES
  { pos: v(0.6, 1.45, 1.75), target: v(0.55, 0.02, 0.24), off: 0.2 }, // 4 SIM
  { pos: v(1.5, 1.4, 1.75), target: v(1.45, 0.04, 0.16), off: 0.2 }, // Nummix
  { pos: v(2.3, 1.2, 1.75), target: v(2.45, 0.95, -0.8), off: 0.2 }, // PetHaven
  { pos: v(3.05, 1.65, 1.85), target: v(3.35, 1.66, -0.86), off: 0.2 }, // İlahiyyat
  { pos: v(3.05, 1.05, 1.95), target: v(3.3, 0.2, 0.3), off: 0.2 }, // Təhlükəsizlik
  { pos: v(0, 2.2, 9.8), target: v(0, 0.75, 0), off: 0.08, m: { pos: v(0.4, 1.7, 2.3), target: v(0.75, 1.15, -0.84) } }, // Əlaqə
]

/** Noutbuk ekranının qarşısındakı kadr (Əlüstünü açarkən). */
export function laptopFocus() {
  const { pos, rotY } = LAYOUT.laptop
  const screen = new THREE.Vector3(0, 0.33, -0.2).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY).add(pos)
  const normal = new THREE.Vector3(0, 0.12, 1).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY)
  return { target: screen, pos: screen.clone().add(normal.multiplyScalar(1.05)) }
}
