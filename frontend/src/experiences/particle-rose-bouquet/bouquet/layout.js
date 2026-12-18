// Composition of the bouquet: 50 sunflowers on a rounded dome, broad leaves between and around them,
// stems converging into a hand-tied bundle. All numbers are world units (y up, camera on +z).
import * as THREE from 'three'

export const DURATION = 30
export const DOME_C = new THREE.Vector3(0, 1.5, -2.6) // centre of the bouquet's dome
export const DOME_R = 3.95
export const BUNDLE = new THREE.Vector3(0.05, -2.85, -1.3) // where the stems gather
export const STEM_END_Y = -7.3

export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const D = Math.PI / 180
const dir = (polar, az) => new THREE.Vector3(Math.sin(polar * D) * Math.cos(az * D), Math.sin(polar * D) * Math.sin(az * D), Math.cos(polar * D))

/**
 * Each sunflower: direction on the dome (polar from the viewer, azimuth: 90 = up), size, timing.
 * appear: particles start gathering; bloom/dur: opening; final: how open it ends (1 = full bloom).
 */
const R = rng(2026)
const j = (a) => (R() - 0.5) * 2 * a
// rings on the dome: [polar angle from the viewer, count, size]; 45 full/half blooms + 5 opening buds = 50 sunflowers
const RINGS = [
  [0, 1, 0.64],
  [19, 6, 0.6],
  [37, 11, 0.57],
  [54, 14, 0.55],
  [71, 13, 0.52],
]
const spec = []
{
  let n = 0
  const TOTAL = 45
  RINGS.forEach(([p, count, size], ri) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * 360 + ri * 19 + 90
      // story order: centre first, then outward
      const order = n / (TOTAL - 1)
      const appear = n === 0 ? 0.4 : 1.3 + order * 14.3 + j(0.35)
      const bloom = 16.8 + ri * 1.05 + R() * 1.5
      const half = (ri === 3 && i % 5 === 1) || (ri === 4 && i % 4 === 2)
      spec.push({ p, a, size, appear, bloom, dur: 5.5 - ri * 0.3 + j(0.45), final: half ? 0.72 : 1 })
      n++
    }
  })
  // 5 young opening sunflower buds tucked into the gaps between rings (45 + 5 = 50)
  ;[[28, 30], [28, 210], [46, 120], [46, 300], [63, 75]].forEach(([p, a], i) =>
    spec.push({ p, a, size: 0.37, appear: [3.4, 5.2, 10.6, 12.8, 14.5][i], bloom: 20.5 + i * 0.5, dur: 3.2, final: [0.35, 0.45, 0.4, 0.5, 0.38][i] }))
}

export const ROSES = spec.map((s, id) => {
  const d = dir(s.p + j(2.5), s.a + j(3.5)).normalize()
  const head = DOME_C.clone().addScaledVector(d, DOME_R * (s.size < 0.42 ? 0.94 : 1))
  // every sunflower turns gently outward/upward toward the light
  const axis = d.clone().add(new THREE.Vector3(j(0.15), j(0.1) + 0.08, j(0.08))).normalize()
  return { id, ...s, size: s.size * (1 + j(0.06)), head, axis, spin: R() * Math.PI * 2, tone: 0.88 + R() * 0.24 }
})

/** Broad sunflower leaves: peeking out between blooms on the dome, plus a lush collar around the bundle. */
export const LEAVES = []
{
  const L = rng(77)
  const gaps = [
    ...Array.from({ length: 6 }, (_, i) => [11, i * 60 + 30]),
    ...Array.from({ length: 10 }, (_, i) => [29, i * 36 + 12]),
    ...Array.from({ length: 12 }, (_, i) => [47, i * 30 + 18]),
    ...Array.from({ length: 14 }, (_, i) => [64, i * (360 / 14) + 10]),
    ...Array.from({ length: 14 }, (_, i) => [80, i * (360 / 14) + 5]),
  ]
  gaps.forEach(([p, a], i) => {
    const d = dir(p + (L() - 0.5) * 5, a + (L() - 0.5) * 9).normalize()
    const base = DOME_C.clone().addScaledVector(d, DOME_R * (p > 74 ? 0.93 : 0.84))
    // the leaf lies roughly along the dome surface, pointing away from the centre of the picture
    const out = new THREE.Vector3(d.x, d.y, 0).normalize()
    if (!isFinite(out.x)) out.set(Math.cos(a * D), Math.sin(a * D), 0)
    const tip = out.clone().multiplyScalar(0.82).addScaledVector(d, 0.52).normalize()
    LEAVES.push({ id: i, base, dirv: tip, normal: d, size: p > 74 ? 0.95 + L() * 0.28 : p < 20 ? 0.42 + L() * 0.1 : 0.56 + L() * 0.18, appear: 5.2 + L() * 9.5 + (p > 64 ? 1.8 : 0), seed: L(), rose: nearestRose(base) })
  })
  // collar of larger broad leaves around the bundle, under the dome
  for (let i = 0; i < 8; i++) {
    const a = (198 + i * 20.5) * D
    const base = new THREE.Vector3(BUNDLE.x + Math.cos(a) * 0.42, BUNDLE.y + 1.35 + Math.sin(a) * 0.22, BUNDLE.z - 0.2 + L() * 0.3)
    const dv = new THREE.Vector3(Math.cos(a) * 0.86, Math.sin(a) * 0.52 - 0.14, 0.26).normalize()
    LEAVES.push({ id: LEAVES.length, base, dirv: dv, normal: new THREE.Vector3(0, 0.35, 1).normalize(), size: 0.82 + L() * 0.22, appear: 6.8 + L() * 6, seed: L(), rose: -1 })
  }
}
function nearestRose(p) {
  let best = 0, bd = 1e9
  ROSES.forEach((r) => {
    const d = r.head.distanceTo(p)
    if (d < bd) { bd = d; best = r.id }
  })
  return best
}

/** Stem guide for a rose: from under its head, back into the bouquet, through the bundle, down. */
export function stemCurve(r) {
  const p0 = r.head.clone().addScaledVector(r.axis, -0.12 * r.size)
  const p1 = p0.clone().addScaledVector(r.axis, -1.6)
  const p2 = BUNDLE.clone().add(new THREE.Vector3((r.head.x - BUNDLE.x) * 0.18, 1.2, 0))
  const p3 = BUNDLE.clone().add(new THREE.Vector3((r.head.x - BUNDLE.x) * 0.04, 0, (r.head.z - BUNDLE.z) * 0.04))
  const end = new THREE.Vector3(-(r.head.x - BUNDLE.x) * 0.12, STEM_END_Y, BUNDLE.z + (r.id % 3) * 0.1)
  const a = new THREE.CubicBezierCurve3(p0, p1, p2, p3)
  const b = new THREE.CubicBezierCurve3(p3, p3.clone().add(p3.clone().sub(p2).multiplyScalar(0.5)), end.clone().add(new THREE.Vector3(0, 1.6, 0)), end)
  const path = new THREE.CurvePath()
  path.add(a)
  path.add(b)
  return path
}
