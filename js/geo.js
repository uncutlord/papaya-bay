// Geometry toolkit. Everything in Papaya Bay is sculpted from these few shapes and merged into
// vertex-coloured buffers, so the whole villa draws in a handful of calls. No three.js needed here.

const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const seen = new Map();
/** '#rrggbb' -> linear [r,g,b]; arrays pass straight through. */
export const rgb = h => {
  if (Array.isArray(h)) return h;
  let v = seen.get(h);
  if (!v) { const n = parseInt(h.slice(1), 16); v = [lin((n >> 16 & 255) / 255), lin((n >> 8 & 255) / 255), lin((n & 255) / 255)]; seen.set(h, v); }
  return v;
};
export const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
export const shade = (h, k) => { const c = rgb(h); return [c[0] * k, c[1] * k, c[2] * k]; };
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const TAU = Math.PI * 2;

/** Small seeded random generator, so the island looks the same every time. */
export const rng = seed => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// 3x4 affine matrices, row major
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const mul = (a, b) => { const r = new Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0); return r; };
const trs = (x, y, z, ry = 0, s = 1, rx = 0, rz = 0) => {
  const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
  // Ry * Rx * Rz
  return [(cy * cz + sy * sx * sz) * s, (-cy * sz + sy * sx * cz) * s, sy * cx * s, x,
    cx * sz * s, cx * cz * s, -sx * s, y,
    (-sy * cz + cy * sx * sz) * s, (sy * sz + cy * sx * cz) * s, cy * cx * s, z];
};
/** Smooth curve through points; t in 0..1 */
export const spline = (P, t) => {
  const n = P.length - 1, f = clamp(t) * n, i = Math.min(n - 1, Math.floor(f)), w = f - i, g = k => P[clamp(k, 0, n)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
  return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * w + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * w * w + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * w * w * w));
};

export class Geo {
  /** skinned: also record bone indices and weights */
  constructor(skinned = false) { this.skinned = skinned; this.buckets = {}; this.m = ID; this.saved = []; this.ao = null; this.use('main'); }
  /** Send the following shapes to a named bucket (one bucket = one material). */
  use(name) { this.b = this.buckets[name] ??= { pos: [], nor: [], col: [], uv: [], idx: [], si: [], sw: [] }; return this; }
  /** Draw fn inside a moved / turned / scaled frame. */
  at(x, y, z, fn, ry = 0, s = 1, rx = 0, rz = 0) { this.saved.push(this.m); this.m = mul(this.m, trs(x, y, z, ry, s, rx, rz)); fn(this); this.m = this.saved.pop(); return this; }
  vert(p, n, c, u, v, w) {
    const m = this.m, b = this.b, i = b.pos.length / 3;
    const y = m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7];
    b.pos.push(m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], y, m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]);
    let nx = m[0] * n[0] + m[1] * n[1] + m[2] * n[2], ny = m[4] * n[0] + m[5] * n[1] + m[6] * n[2], nz = m[8] * n[0] + m[9] * n[1] + m[10] * n[2];
    let l = Math.hypot(nx, ny, nz); if (!(l > 1e-7)) { nx = nz = 0; ny = l = 1; } b.nor.push(nx / l, ny / l, nz / l); // a zero normal would light up as a broken pixel
    let k = 1; if (this.ao) { const [y0, h, lo] = this.ao; k = lerp(lo, 1, smooth(0, h, y - y0)); if (ny / l < -0.4) k *= 0.72; }
    b.col.push(c[0] * k, c[1] * k, c[2] * k); b.uv.push(u, v);
    if (this.skinned) { const q = w || [[0, 1]]; let t = 0; for (const x of q) t += x[1]; for (let j = 0; j < 4; j++) { b.si.push(q[j] ? q[j][0] : 0); b.sw.push(q[j] ? q[j][1] / t : 0); } }
    return i;
  }
  /** Parametric surface: f(u,v) -> [x,y,z]. Options: c colour or fn, uv fn, w weights fn, flip, open (keep winding as given), nor (n, p) to bend the light on it. */
  surf(nu, nv, f, o = {}) {
    const P = [], N = [], cx = [0, 0, 0], W = nu + 1, H = nv + 1;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const p = f(i / nu, j / nv); P.push(p); cx[0] += p[0]; cx[1] += p[1]; cx[2] += p[2]; }
    cx[0] /= P.length; cx[1] /= P.length; cx[2] /= P.length;
    const near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-6;
    const wrap = o.wrap ?? near(P[nu + W * (H >> 1)], P[W * (H >> 1)]);
    let facing = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const l = i > 0 ? i - 1 : wrap ? nu - 1 : 0, r = i < nu ? i + 1 : wrap ? 1 : nu, a = P[j * W + l], b = P[j * W + r], c = P[Math.max(0, j - 1) * W + i], d = P[Math.min(nv, j + 1) * W + i];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2];
      const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], len = Math.hypot(...n);
      if (len > 1e-9) { n[0] /= len; n[1] /= len; n[2] /= len; const p = P[j * W + i]; facing += n[0] * (p[0] - cx[0]) + n[1] * (p[1] - cx[1]) + n[2] * (p[2] - cx[2]); N.push(n); } else N.push(null);
    }
    // poles have no tangent: borrow the average normal of the next row
    for (const [j, k] of [[0, 1], [nv, nv - 1]]) { let s = null; for (let i = 0; i < W; i++) if (!N[j * W + i]) { if (!s) { s = [0, 0, 0]; for (let q = 0; q < W; q++) { const m = N[k * W + q]; if (m) { s[0] += m[0]; s[1] += m[1]; s[2] += m[2]; } } } N[j * W + i] = s; } }
    const flip = o.open ? !!o.flip : (facing < 0) !== !!o.flip, sg = flip ? -1 : 1, base = this.b.pos.length / 3;
    const cf = typeof o.c === 'function' ? o.c : null, cc = cf ? null : rgb(o.c || '#ffffff'), wf = typeof o.w === 'function' ? o.w : null;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i, u = i / nu, v = j / nv, n = N[k] || [0, 1, 0], t = o.uv ? o.uv(u, v, P[k]) : [u, v];
      this.vert(P[k], o.nor ? o.nor([n[0] * sg, n[1] * sg, n[2] * sg], P[k]) : [n[0] * sg, n[1] * sg, n[2] * sg], cf ? rgb(cf(u, v, P[k])) : cc, t[0], t[1], wf ? wf(u, v, P[k]) : o.w);
    }
    const I = this.b.idx;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = base + j * W + i, b = a + 1, c = a + W, d = c + 1;
      if (flip) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c);
    }
    return this;
  }
  /** Scenery the size of a cup or a bead does with fewer faces than was asked for. People keep every one. */
  few(r, a, b = 99) { if (this.skinned) return [a, b]; const k = r < 0.025 ? [6, 4] : r < 0.05 ? [8, 5] : r < 0.1 ? [10, 7] : r < 0.2 ? [14, 9] : r < 0.45 ? [20, 12] : [99, 99]; return [Math.min(a, k[0]), Math.min(b, k[1])]; }
  /** Ellipsoid. pow > 2 squares it off. */
  ball(x, y, z, rx, ry = rx, rz = rx, o = {}) {
    const p = o.pow || 2, [su, sv] = this.few(Math.max(rx, ry, rz), o.su || 14, o.sv || 9);
    return this.surf(su, sv, (u, v) => {
      const a = u * TAU, b = v * Math.PI; let dx = Math.sin(b) * Math.sin(a), dy = Math.cos(b), dz = Math.sin(b) * Math.cos(a);
      if (p !== 2) { const k = 1 / (Math.abs(dx) ** p + Math.abs(dy) ** p + Math.abs(dz) ** p) ** (1 / p); dx *= k; dy *= k; dz *= k; }
      if (o.flat && dy < 0) dy *= o.flat;
      return [x + dx * rx, y + dy * ry, z + dz * rz];
    }, { ...o, wrap: true });
  }
  /** Stack of horizontal rings: [{y,x,z,rx,rz,w,c,sq}]. The workhorse for bodies, clothes, pots, lamps. turn: where a ring starts, 0 the front, 0.5 the back.
   *  side: 1 or -1 keeps a ring on its own side of the middle, so two trouser legs meet in a seam instead of running through each other. */
  tower(rings, o = {}) {
    const n = rings.length - 1, seg = o.seg || 16;
    const put = (u, v) => { const r = rings[Math.round(v * n)], a = (u + (o.turn ?? 0.5)) * TAU, s = Math.sin(a), c = Math.cos(a), q = r.sq || 0, k = q ? 1 / (Math.abs(s) ** (2 + q) + Math.abs(c) ** (2 + q)) ** (1 / (2 + q)) : 1; const rz = r.rz ?? r.rx, X = (r.x || 0) + s * r.rx * k; return [r.side ? r.side * Math.max(r.side * X, r.near ?? 0.0012) : X, r.y + (r.dy ? r.dy(a) : 0), (r.z || 0) + c * rz * k * (r.bulge && c > 0 ? 1 + r.bulge * c : 1)]; };
    const at = v => rings[Math.round(v * n)];
    this.surf(seg, n, put, { c: (u, v, p) => (typeof at(v).c === 'function' ? at(v).c(u, p) : at(v).c) || o.c || '#ffffff', w: (u, v, p) => (typeof at(v).w === 'function' ? at(v).w(u, p) : at(v).w), uv: o.uv ? (u, v, p) => o.uv(u, at(v).v ?? v, p) : undefined, wrap: true, flip: o.flip, nor: o.nor });
    for (const [on, j] of [[o.cap0, 0], [o.cap1, n]]) if (on) {
      const r = rings[j], up = (r.y > rings[j ? j - 1 : 1].y ? 1 : -1) * (o.flip ? -1 : 1), col = rgb((typeof r.c === 'function' ? r.c(0, [0, r.y, 0]) : r.c) || o.c || '#ffffff'), W = u => (typeof r.w === 'function' ? r.w(u, put(u, j / n)) : r.w);
      const t = o.uv ? o.uv(0.5, r.v ?? j / n, [0, r.y, 0]) : [0.5, 0.5], c0 = this.vert([r.x || 0, r.y, r.z || 0], [0, up, 0], col, t[0], t[1], W(0));
      let prev = -1; for (let i = 0; i <= seg; i++) { const k = this.vert(put(i / seg, j / n), [0, up, 0], col, t[0], t[1], W(i / seg)); if (i) up > 0 ? this.b.idx.push(c0, prev, k) : this.b.idx.push(c0, k, prev); prev = k; }
    }
    return this;
  }
  /** Turned shape from a [radius, y] profile. Repeat a point to get a hard edge. */
  lathe(x, y, z, prof, o = {}) {
    const seg = this.few(Math.max(...prof.map(p => p[0])), o.seg || 18)[0];
    // which side is out follows from the way the whole profile turns: a lid or an inner wall cannot tell on its own
    let run = [prof[0]], turn = 0; { let r0 = 0, y0 = 0; for (const p of prof) { r0 += p[0] / prof.length; y0 += p[1] / prof.length; } for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i]; turn += (b[1] - a[1]) * ((a[0] + b[0]) / 2 - r0) - (b[0] - a[0]) * ((a[1] + b[1]) / 2 - y0); } }
    const flush = () => { if (run.length > 1) this.surf(seg, run.length - 1, (u, v) => { const q = run[Math.round(v * (run.length - 1))], a = u * TAU * (o.arc || 1) + (o.a0 || 0); return [x + Math.sin(a) * q[0], y + q[1], z + Math.cos(a) * q[0]]; }, { ...o, wrap: !o.arc, open: true, flip: (turn < 0) !== !!o.flip }); };
    for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i]; if (a[0] === b[0] && a[1] === b[1]) { flush(); run = [b]; } else run.push(b); }
    flush(); return this;
  }
  /** Cylinder with softened rims. */
  cyl(x, y, z, r0, r1, h, o = {}) { const e = Math.min(o.e ?? 0.02, h / 3, Math.max(r0, r1) / 3); return this.lathe(x, y, z, [[0, 0], [Math.max(0, r0 - e), 0], [Math.max(0, r0 - e), 0], [r0, e], [r1, h - e], [Math.max(0, r1 - e), h], [Math.max(0, r1 - e), h], [0, h]], o); }
  /** Rounded box, centred on x,z and standing on y. */
  box(x, y, z, w, h, d, o = {}) {
    const hx = w / 2, hy = h / 2, hz = d / 2, r = Math.min(o.r ?? 0.03, hx, hy, hz), c = rgb(o.c || '#ffffff'), top = o.top ? rgb(o.top) : c, C = [x, y + hy, z];
    if (r > 0 && r <= 0.032 && !o.uvs && !o.no && !this.skinned) return this.bevel(C, [hx, hy, hz], r < 0.005 && Math.max(w, h, d) < 1 ? 0 : r, c, top);
    const face = (n, a, b, ha, hb, hn, col) => {
      const ga = r ? [-ha, -ha + r, ha - r, ha] : [-ha, ha], base = this.b.pos.length / 3, gb = r ? [-hb, -hb + r, hb - r, hb] : [-hb, hb], K = ga.length;
      for (const q of gb) for (const p of ga) {
        const ip = r ? clamp(p, -ha + r, ha - r) : p, iq = r ? clamp(q, -hb + r, hb - r) : q; let nn = [0, 1, 2].map(k => a[k] * (p - ip) + b[k] * (q - iq) + n[k] * (r || 1)); const l = Math.hypot(...nn); nn = nn.map(v => v / l);
        const P = [0, 1, 2].map(k => C[k] + a[k] * ip + b[k] * iq + n[k] * (hn - r) + (r ? nn[k] * r : 0));
        this.vert(P, nn, col, o.uvs ? (p + (o.uo || 0)) / o.uvs : p / ha / 2 + 0.5, o.uvs ? q / o.uvs : q / hb / 2 + 0.5, o.w);
      }
      for (let j = 0; j < K - 1; j++) for (let i = 0; i < K - 1; i++) { const p = base + j * K + i; this.b.idx.push(p, p + 1, p + K, p + 1, p + K + 1, p + K); }
    };
    if (!o.no?.includes('z')) face([0, 0, 1], [1, 0, 0], [0, 1, 0], hx, hy, hz, c); if (!o.no?.includes('Z')) face([0, 0, -1], [-1, 0, 0], [0, 1, 0], hx, hy, hz, c);
    face([1, 0, 0], [0, 0, -1], [0, 1, 0], hz, hy, hx, c); face([-1, 0, 0], [0, 0, 1], [0, 1, 0], hz, hy, hx, c);
    face([0, 1, 0], [1, 0, 0], [0, 0, -1], hx, hz, hy, top); if (!o.no?.includes('Y')) face([0, -1, 0], [1, 0, 0], [0, 0, 1], hx, hz, hy, c);
    return this;
  }
  /** A box with its edges cut off, for small things: a third of the triangles, and the light still rolls round the corners. */
  bevel(C, H, r, c, top) {
    const I = this.b.idx, q = H.map(h => h - r), id = {}, at = (a, s) => (id[a + s.join()] ??= this.vert([0, 1, 2].map(k => C[k] + s[k] * (k === a ? H[k] : q[k])), [0, 1, 2].map(k => (k === a ? s[k] : 0)), a === 1 && s[1] > 0 ? top : c, 0.5 + s[(a + 1) % 3] * 0.5, 0.5 + s[(a + 2) % 3] * 0.5));
    const quad = (a, b, d, e, s) => (s > 0 ? I.push(a, b, d, a, d, e) : I.push(a, d, b, a, e, d)), P = (k, v, l, w, m, t) => { const s = [0, 0, 0]; s[k] = v; s[l] = w; s[m] = t; return s; };
    for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, d = (a + 2) % 3; for (const s of [-1, 1]) quad(at(a, P(a, s, b, -1, d, -1)), at(a, P(a, s, b, 1, d, -1)), at(a, P(a, s, b, 1, d, 1)), at(a, P(a, s, b, -1, d, 1)), s); if (r) for (const s of [-1, 1]) for (const t of [-1, 1]) { const lo = P(a, s, b, t, d, -1), hi = P(a, s, b, t, d, 1); quad(at(a, lo), at(b, lo), at(b, hi), at(a, hi), s * t); } }
    if (r) for (const s of [-1, 1]) for (const t of [-1, 1]) for (const u of [-1, 1]) { const p = [s, t, u]; s * t * u > 0 ? I.push(at(0, p), at(1, p), at(2, p)) : I.push(at(0, p), at(2, p), at(1, p)); }
    return this;
  }
  /** Tube along a smooth path. r: number or t => radius; flat squashes the section; w weights fn(t). */
  tube(path, r, o = {}) {
    let n = o.n || Math.max(2, (path.length - 1) * 4), seg = o.seg || 8; if (!this.skinned) { const R = typeof r === 'function' ? 1 : r; seg = Math.min(seg, R < 0.012 ? 4 : R < 0.02 ? 5 : R < 0.035 ? 6 : 99); if (typeof r !== 'function') { let L = 0; for (let i = 1; i < path.length; i++) L += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2]); n = Math.min(n, Math.max(path.length - 1 + (o.loop ? 1 : 0), Math.ceil(L / (0.035 + R * 1.6)))); } }
    const pts = [], fr = [], rf = typeof r === 'function' ? r : () => r, loop = o.loop;
    for (let i = 0; i <= n; i++) pts.push(o.straight && path.length === 2 ? path[0].map((v, k) => lerp(v, path[1][k], i / n)) : spline(loop ? [...path, path[0]] : path, i / n));
    let up = o.up || [0, 0, 1];
    for (let i = 0; i <= n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)]; let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...t) || 1; t = t.map(v => v / l);
      let s = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]]; let q = Math.hypot(...s);
      if (q < 1e-4) { s = Math.abs(t[1]) < 0.9 ? [-t[2], 0, t[0]] : [1, 0, 0]; q = Math.hypot(...s) || 1; } s = s.map(v => v / q);
      const f = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; if (!o.fixed) up = f; fr.push([s, f]);
    }
    const fx = o.flat?.[0] ?? 1, fy = o.flat?.[1] ?? 1;
    return this.surf(seg, n, (u, v) => { const i = Math.round(v * n), p = pts[i], [s, f] = fr[i], R = rf(v), a = u * TAU, x = Math.cos(a) * R * fx, y = Math.sin(a) * R * fy; return [p[0] + s[0] * x + f[0] * y, p[1] + s[1] * x + f[1] * y, p[2] + s[2] * x + f[2] * y]; }, { c: typeof o.c === 'function' ? (u, v, p) => o.c(v, u, p) : o.c, w: o.w ? (u, v, p) => (typeof o.w === 'function' ? o.w(v, p) : o.w) : undefined, uv: o.uv, wrap: true, open: true, flip: true });
  }
  /** Flat-topped slab from a 2-D outline [[x,z],...] seen from above. */
  slab(out, y0, y1, o = {}) {
    const n = out.length, c = rgb(o.c || '#ffffff'), cx = o.cx ?? out.reduce((s, p) => s + p[0], 0) / n, cz = o.cz ?? out.reduce((s, p) => s + p[1], 0) / n, S = o.uvs || 1;
    let area = 0; for (let i = 0; i < n; i++) { const a = out[i], b = out[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; } const ccw = area < 0;
    const base = this.vert([cx, y1, cz], [0, 1, 0], c, cx / S, cz / S); for (const p of out) this.vert([p[0], y1, p[1]], [0, 1, 0], c, p[0] / S, p[1] / S);
    for (let i = 0; i < n; i++) { const a = base + 1 + i, b = base + 1 + (i + 1) % n; ccw ? this.b.idx.push(base, a, b) : this.b.idx.push(base, b, a); }
    if (y1 > y0) this.surf(n, 1, (u, v) => { const p = out[Math.round(u * n) % n]; return [p[0], lerp(y0, y1, v), p[1]]; }, { c: o.side || o.c, wrap: true });
    return this;
  }
  /** Flat rectangle on the ground (or any y) with tiling uv. */
  floor(x0, z0, x1, z1, y, o = {}) {
    const c = rgb(o.c || '#ffffff'), S = o.uvs || 1, nx = o.nx || 1, nz = o.nz || 1, base = this.b.pos.length / 3;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = lerp(x0, x1, i / nx), z = lerp(z0, z1, j / nz); this.vert([x, y, z], [0, 1, 0], c, x / S, -z / S); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i, b = a + 1, d = a + nx + 1; this.b.idx.push(a, d, b, b, d, d + 1); }
    return this;
  }
}
