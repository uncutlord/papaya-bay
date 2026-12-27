// What is lying about: letters half under a pillow, the flag on the letterbox, whatever somebody dropped. The player can find these before anybody else does.
import * as THREE from 'three';
import { toGeometry, propMat } from './avatar.js';
import { lying } from './props.js';
import { Geo } from './geo.js';
import { POST } from './villa.js';

const shapes = new Map(), V = new THREE.Vector3();
/** One of each shape is enough, however many are lying about. */
const shape = (k, n) => { const id = k + n; let g = shapes.get(id); if (!g) { const s = lying(k, n); if (!s) return null; g = toGeometry(s.shapes.main || s.shapes); shapes.set(id, g); } return g; };
export class Stuff {
  constructor(engine) {
    this.e = engine; this.root = new THREE.Group(); this.on = new Map(); this.t = 0; const box = (this.box = new THREE.Group()); box.position.set(POST[0], 0, POST[1]); box.rotation.y = POST[2]; this.root.add(box);
    const g = new Geo(); g.box(0, 0, 0, 0.026, 0.25, 0.026, { c: '#d9dde4', r: 0.006 }); g.box(0, 0.15, 0.075, 0.018, 0.115, 0.16, { c: '#f42d67', r: 0.006 }); this.flag = new THREE.Mesh(toGeometry(g.buckets.main), propMat()); this.flag.castShadow = true; this.flag.position.set(0.292, 1.02, 0); this.flag.rotation.x = 1.72; box.add(this.flag);
    this.post = [0, 1].map(i => { const m = new THREE.Mesh(shape('letter', 0), propMat()); m.castShadow = true; m.rotation.set(0.95 + i * 0.12, i ? 0.24 : -0.12, i ? 0.2 : -0.1); m.position.set(i ? 0.055 : -0.03, 1.16, 0.262 + i * 0.012); m.scale.setScalar(0.82); m.visible = false; box.add(m); return m; });
  }
  get T() { return this.e.days?.H?.stuff || null; }
  /** Letters waiting to be collected. */
  mail() { return this.T?.at('mail') || []; }
  update(dt, focus) {
    const T = this.T, L = T ? T.L : [], n = this.mail().length, up = n ? 0 : 1.72; this.flag.rotation.x += (up - this.flag.rotation.x) * Math.min(1, dt * 7); this.post[0].visible = n > 0; this.post[1].visible = n > 2; const seen = new Set();
    for (const x of L) { if (x.at?.x === undefined) continue; seen.add(x.id); let m = this.on.get(x.id); if (!m) { const k = x.note ? 'letter' : x.shot ? 'photo' : x.clip ? 'phone' : x.wrap ? 'box' : x.k, g = shape(k, x.wrap ? x.wrap - 1 : x.n % 6); if (!g) continue; m = new THREE.Mesh(g, propMat()); m.castShadow = m.receiveShadow = true; m.position.set(x.at.x, x.at.y, x.at.z); m.rotation.y = x.at.r || 0; m.glint = Math.random() * 2; this.on.set(x.id, m); this.root.add(m); } if ((m.glint -= dt) < 0) { m.glint = 2 + Math.random() * 2; if (m.position.distanceTo(focus) < 8) this.e.fx?.emit('spark', V.copy(m.position).setY(m.position.y + 0.1), { n: 1, size: 0.11, rise: 0.2, spread: 0.06, life: 1.2 }); } }
    if (seen.size !== this.on.size) for (const [id, m] of this.on) if (!seen.has(id)) { this.root.remove(m); this.on.delete(id); }
  }
  /** What can be found near where the camera is looking: [{ id, p, n }]. The letterbox is 'mail'. */
  near(focus, reach = 7) { const out = []; for (const [id, m] of this.on) if (m.position.distanceTo(focus) < reach) out.push({ id, p: m.position, n: 1 }); const n = this.mail().length; if (n && Math.hypot(POST[0] - focus.x, POST[1] - focus.z) < reach) out.push({ id: 'mail', p: V.clone().set(POST[0], 1.62, POST[1]), n }); return out; }
}
/** A thing on its own, for pictures of it. */
export const model = (k, n) => shape(k, n);
