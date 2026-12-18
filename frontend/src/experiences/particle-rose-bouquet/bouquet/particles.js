// Builds the particle buffers. Sunflower particles store only *where on which ray petal, disc floret,
// or bract* they live; the GPU evaluates the surface every frame, so blooming and wind move whole
// petals and seed heads coherently — particles never scatter.
import * as THREE from 'three'
import { ROSES, LEAVES, rng, stemCurve } from './layout'

const GOLDEN = 2.39996323
export const PER_ROSE = 7800
export const PETALS = 26

// Slender pointed sunflower ray petal (narrow base, full middle, tapered pointed tip)
const petalShape = (u) => {
  return Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 0.72))), 0.85) * (1 - 0.16 * u)
}

export function buildRoses(density = 1) {
  const per = Math.round(PER_ROSE * density)
  const n = Math.ceil(ROSES.length * per * 1.06) // headroom for per-petal rounding
  const A = (k) => new Float32Array(n * k)
  const at = { position: A(3), aRoseA: A(4), aRoseB: A(4), aRoseT: A(4), aPetal: A(4), aPetal2: A(4), aUV: A(4) }
  let o = 0
  const counts = []
  ROSES.forEach((r) => {
    const R = rng(1000 + r.id)
    const start = o
    const halfCount = PETALS / 2
    // Two staggered rings of long, pointed golden ray petals (inner ring k=0, outer ring k=1)
    const petals = Array.from({ length: PETALS }, (_, i) => {
      const outer = i >= halfCount ? 1 : 0
      const idx = i % halfCount
      const step = (Math.PI * 2) / halfCount
      const k = outer ? 0.75 + R() * 0.25 : R() * 0.28
      return {
        k,
        theta: idx * step + outer * step * 0.5 + r.spin + (R() - 0.5) * 0.08,
        L: (outer ? 0.84 : 0.76) * (0.93 + R() * 0.14),
        W: (outer ? 0.185 : 0.17) * (0.92 + R() * 0.16),
        r0: outer ? 0.45 : 0.41,
        jit: (R() - 0.5) * 8,
      }
    })
    const area = petals.map((p) => p.L * p.W)
    const total = area.reduce((a, b) => a + b, 0)
    const nDisc = Math.round(per * 0.29)
    const nSepal = Math.round(per * 0.09)
    const nReceptacle = Math.round(per * 0.04)
    const nPetal = per - nDisc - nSepal - nReceptacle
    const put = (pt, u, v, type) => {
      at.aRoseA.set([r.head.x, r.head.y, r.head.z, r.size], o * 4)
      at.aRoseB.set([r.axis.x, r.axis.y, r.axis.z, r.spin], o * 4)
      at.aRoseT.set([r.appear, r.bloom, r.dur, r.final], o * 4)
      at.aPetal.set([pt.theta, pt.k, pt.L, pt.W], o * 4)
      at.aPetal2.set([pt.r0, pt.jit, type, r.id], o * 4)
      at.aUV.set([u, v, R(), R()], o * 4)
      o++
    }
    // Type 0: golden ray petals
    petals.forEach((p, i) => {
      const cnt = Math.round((nPetal * area[i]) / total)
      for (let c = 0; c < cnt; c++) {
        let u, v
        if (c % 8 === 0) {
          // crisp outline along petal edges & pointed tip
          u = 0.05 + R() * 0.95
          v = (R() < 0.5 ? -1 : 1) * (0.94 + R() * 0.06)
          if (R() < 0.22) { u = 0.9 + R() * 0.1; v = (R() * 2 - 1) * 0.6 }
        } else {
          do { u = R() } while (R() > petalShape(u) + 0.05)
          v = R() * 2 - 1
        }
        put(p, u, v, 0)
      }
    })
    // Type 1: green calyx / phyllaries (bracts) cradling the back of the head
    const bractCount = 10
    for (let s = 0; s < bractCount; s++) {
      const sp = {
        theta: (s / bractCount) * Math.PI * 2 + r.spin + 0.25,
        k: s % 2 === 0 ? 0.3 : 0.8,
        L: 0.68 + R() * 0.16,
        W: 0.17,
        r0: 0.43,
        jit: (R() - 0.5) * 6,
      }
      for (let c = 0; c < Math.round(nSepal / bractCount); c++) put(sp, Math.sqrt(R()), R() * 2 - 1, 1)
    }
    // Type 2: Vogel-spiral disc florets (the iconic brown & golden-pollen sunflower center)
    const disc = { theta: 0, k: 0, L: 0.48, W: 0, r0: 0, jit: 0 }
    for (let c = 0; c < nDisc; c++) {
      const rn = Math.sqrt((c + 0.5) / nDisc)
      const ang = ((c * GOLDEN) % (Math.PI * 2)) / (Math.PI * 2)
      put(disc, rn, ang, 2)
    }
    // Type 3: broad green receptacle cup underneath the disc connecting to the stem
    const rec = { theta: 0, k: 0, L: 0.46, W: 0, r0: 0, jit: 0 }
    for (let c = 0; c < nReceptacle; c++) put(rec, Math.sqrt(R()), R(), 3)
    counts.push(o - start)
  })
  for (const k in at) at[k] = at[k].slice(0, o * (at[k].length / n))
  return { attributes: at, count: o, perRose: counts }
}

/* ---------------------------------------------------------------- foliage: broad leaves & sturdy stems */
export function buildFoliage(density = 1) {
  const recs = []
  const R = rng(4242)
  const roseInfo = (id) => (id < 0 ? [0, 0, 0, -1] : [ROSES[id].head.x, ROSES[id].head.y, ROSES[id].head.z, ROSES[id].appear])

  // broad, heart-ovate sunflower leaves
  LEAVES.forEach((lf) => {
    const N = lf.normal.clone().normalize()
    const Dv = lf.dirv.clone().addScaledVector(N, -lf.dirv.dot(N)).normalize()
    const S = N.clone().cross(Dv).normalize()
    const Ll = 1.0 * lf.size, Wl = 0.48 * lf.size
    const fold = 0.28 + R() * 0.18, curl = 0.18 + R() * 0.22
    const cnt = Math.round(1650 * lf.size * lf.size * density)
    for (let c = 0; c < cnt; c++) {
      let u, v
      if (c % 10 === 0) { u = R(); v = (R() - 0.5) * 0.06 } // midrib
      else {
        do { u = R() } while (R() > Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 0.62))), 0.85) + 0.03)
        v = R() * 2 - 1
      }
      const w = Wl * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 0.62))), 0.85) * (1 + 0.04 * Math.sin(u * 36))
      const p = lf.base.clone().addScaledVector(Dv, u * Ll).addScaledVector(S, v * w)
        .addScaledVector(N, fold * Math.abs(v) * w * 0.35 - curl * u * u * Ll * 0.24)
      recs.push({ p, base: lf.base, rose: roseInfo(lf.rose), info: [0, lf.rose, lf.appear, lf.seed], param: [u, v, lf.rose < 0 ? 1 : 0.12, R()], n: N })
    }
  })

  // sturdy green sunflower stems (no thorns)
  ROSES.forEach((r) => {
    const path = stemCurve(r)
    const cnt = Math.round(560 * density)
    const rad = 0.056
    const up = new THREE.Vector3(0, 0, 1)
    for (let c = 0; c < cnt; c++) {
      const s = R()
      const P = path.getPointAt(s), T = path.getTangentAt(s)
      const A = T.clone().cross(up).normalize(), B = T.clone().cross(A).normalize()
      const ang = R() * Math.PI * 2
      const nrm = A.clone().multiplyScalar(Math.cos(ang)).addScaledVector(B, Math.sin(ang))
      recs.push({ p: P.clone().addScaledVector(nrm, rad), base: P, rose: roseInfo(r.id), info: [1, r.id, r.appear, R()], param: [s, Math.cos(ang), s, R()], n: nrm })
    }
  })

  const n = recs.length
  const at = { position: new Float32Array(n * 3), aBase: new Float32Array(n * 3), aRose: new Float32Array(n * 4), aInfo: new Float32Array(n * 4), aParam: new Float32Array(n * 4), aNormal: new Float32Array(n * 3) }
  recs.forEach((q, i) => {
    q.p.toArray(at.position, i * 3)
    q.base.toArray(at.aBase, i * 3)
    at.aRose.set(q.rose, i * 4)
    at.aInfo.set(q.info, i * 4)
    at.aParam.set(q.param, i * 4)
    q.n.toArray(at.aNormal, i * 3)
  })
  return { attributes: at, count: n }
}

export function buildDust(count = 2000) {
  const R = rng(99)
  const pos = new Float32Array(count * 3), seed = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    pos.set([(R() - 0.5) * 16, -8 + R() * 18, -9 + R() * 12], i * 3)
    seed[i] = R()
  }
  return { position: pos, seed }
}
