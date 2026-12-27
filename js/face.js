// The drawn face. Eyes, brows, nose and mouth are flat cartoon drawings, made fresh from the rig and laid on the
// curved head by the pen (pen.js). Nothing here is modelled: a mood changes the drawing, not the skull.
import * as THREE from 'three';
import { lerp, clamp, smooth, rgb, mix } from './geo.js';
import { NOSES, MORPHS, JAW } from './head.js';
import { EYES, sheet, eyeScale, lidTop, inkWeight } from './eyes.js';
import { BROWS, MOUTHS, LASHES, LINERS, SHADOWS, PX } from './paint.js';
import { toon, PLAIN } from './toon.js';
import { Pen, PI, NONE, WHITE, f32, dim, rand, swell, A, B, C, D } from './pen.js';

const X = f32(40), U = f32(40), L = f32(40), O = f32(40), Y = f32(40), TH = f32(40), LX = f32(64), LY = f32(64), MX = f32(40), IU = f32(40), IL = f32(40), OU = f32(40), OL = f32(40);
/** The larger of two numbers, with the corner between them rounded over k. */
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };

/** Flat colour on top of the house cel shading, plus the iris: a few flat shapes with crisp edges, drawn inside the white of the eye.
 *  near: how many metres nearer than the skin it is drawn. seen: how strongly. A second, fainter coat of the brows lies over the fringe, the way
 *  cartoonists let a brow show through the hair, so a mood can always be read. */
function faceMaterial(own, near = 0.0045, seen = 1) {
  const m = toon({ side: THREE.DoubleSide, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor }, { rim: 0, clear: 0.2, tones: 'skin', toe: 0.15 }), base = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    base(s); Object.assign(s.uniforms, own); if (PLAIN.on) return;
    // each point is drawn a few millimetres nearer along the line of sight: same place on the picture, never lost under the curve of the cheek
    s.vertexShader = 'attribute vec4 eye;\nvarying vec4 vEye; uniform vec2 uSeen; varying float vSeen;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvEye = eye; vSeen = mix( uSeen.y, uSeen.x, step( 0.0, position.x ) );').replace('#include <project_vertex>', `#include <project_vertex>\n${seen < 1 ? `float lift = ${near.toFixed(4)} + 0.17 * smoothstep( 0.02, -0.5, normalize( normalMatrix * objectNormal ).y );` : `float lift = ${near.toFixed(4)};`} mvPosition.xyz *= 1.0 - lift / max( length( mvPosition.xyz ), 0.05 ); gl_Position = projectionMatrix * mvPosition;`);
    s.fragmentShader = 'uniform vec3 uIrisL, uIrisR; uniform vec4 uHi; varying vec4 vEye; varying float vSeen;\n' + s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize( vNormal );').replace('#include <color_fragment>', `#include <color_fragment>
if ( vEye.w > 0.5 ) {
  float kk = floor( vEye.w - 0.5 ), side = mod( kk, 2.0 ), form = floor( kk / 2.0 + 0.01 ), sx = 1.0 - 2.0 * side; vec2 e = vEye.xy; float r = length( e ), aa = clamp( fwidth( r ) * 0.8, 0.002, 0.5 ); vec3 ic = side > 0.5 ? uIrisR : uIrisL; float lit = vColor.r;
  // the iris: dark under the lid, glowing low down, fine rays, and a soft dark ring round the edge
  float ang = atan( e.y, e.x ), ray = 0.5 + 0.5 * sin( ang * 29.0 + 2.6 * sin( ang * 7.0 + 1.3 ) );
  vec3 c = ic * mix( 0.3, 1.0, smoothstep( -0.85, 0.12, e.y ) ); c *= 1.0 + ( ray - 0.5 ) * 0.3 * smoothstep( 0.34, 0.62, r ) * ( 1.0 - smoothstep( 0.8, 0.95, r ) );
  c = mix( c, ic * 1.55 + vec3( 0.05 ), 0.72 * smoothstep( 1.0, 0.35, length( ( e - vec2( 0.0, 0.56 ) ) / vec2( 0.8, 0.46 ) ) ) );
  c = mix( c, ic * 0.14, smoothstep( 0.76, 0.96, r ) );
  float pr = vEye.z, pd = form > 0.5 && form < 1.5 ? length( e / vec2( pr * 0.34, min( 0.92, pr * 1.55 ) ) ) : r / pr; c = mix( vec3( 0.006, 0.0035, 0.0045 ), c, smoothstep( 0.97 - aa / pr, 1.03 + aa / pr, pd ) );
  if ( form > 1.5 ) { vec2 q = abs( e - vec2( 0.0, 0.03 ) ); float st = sqrt( q.x ) + sqrt( q.y ); c = mix( vec3( 1.0 ), c, smoothstep( 0.5, 0.56, st ) ); }
  float hs = max( uHi.y, 0.01 ), h1 = 9.0, h2 = 9.0; vec2 o = vec2( -0.36 * sx, -0.44 );
  if ( uHi.x < 0.5 ) h1 = 9.0;
  else if ( uHi.x < 2.5 ) { h1 = length( ( e - o ) / ( vec2( 0.33, 0.26 ) * hs ) ); if ( uHi.x > 1.5 ) h2 = length( e - vec2( 0.4 * sx, 0.36 ) ) / ( 0.13 * hs ); }
  else if ( uHi.x < 3.5 ) { vec2 q = abs( e - vec2( -0.2 * sx, -0.4 ) ) / ( vec2( 0.24, 0.25 ) * hs ); h1 = pow( pow( q.x, 7.0 ) + pow( q.y, 7.0 ), 1.0 / 7.0 ); }
  else if ( uHi.x < 4.5 ) h1 = length( ( e - vec2( -0.05 * sx, -0.5 ) ) / ( vec2( 0.5, 0.15 ) * hs ) );
  else if ( uHi.x < 5.5 ) { vec2 q = abs( e - o * 0.85 ) / ( 0.5 * hs ); h1 = ( sqrt( q.x ) + sqrt( q.y ) ); h1 *= h1; h2 = length( e - vec2( 0.38 * sx, 0.34 ) ) / ( 0.1 * hs ); }
  else { vec2 q = ( e - vec2( -0.3 * sx, -0.36 ) ) / ( 0.34 * hs ); q.y = -q.y; q.x = abs( q.x ); h1 = length( vec2( q.x, q.y * 1.1 - sqrt( q.x ) * 0.72 ) ) / 0.86; }
  c = mix( vec3( 1.0 ), c, smoothstep( 1.0 - aa * 3.5, 1.0 + aa * 3.5, h1 ) ); c = mix( vec3( 1.0 ), c, smoothstep( 1.0 - aa * 8.0, 1.0 + aa * 8.0, h2 ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, c * lit, 1.0 - smoothstep( 1.0 - aa, 1.0 + aa, r ) );
}${seen < 1 ? `
diffuseColor.a *= vSeen * ${seen.toFixed(2)} * smoothstep( 0.25, 0.6, dot( normalize( vNormal ), normalize( vViewPosition ) ) );` : ''}`);
  };
  m.customProgramCacheKey = () => (PLAIN.on ? 'pbPlainFace' : 'pbFace5' + near + seen); return m;
}

/** Lid curves of one eye, inner corner to outer corner, in face pixels around the pupil at rest.
 *  Fills X, U (upper lid now), L (lower lid), O (upper lid when open), Y (the lid line, which may run on past the eye) and TH (its weight). */
export function lids(look, side, R, n = 24) {
  const E = look.eyes, st = EYES[E.style] ? E.style : 13, S = EYES[st][1], { k, kw, kh } = eyeScale(E), Q = sheet(st, n), as = (E.asym || 0) + (S.asym || 0), few = side > 0 ? 1 - 0.42 * as : 1, w = S.w * kw, hu = -Math.min(...S.up) * kh * few, hl = Math.max(...S.lo) * kh, ink = inkWeight(look.ink) * k ** 0.6;
  const s = side > 0 ? 'L' : 'R', o = R['lid' + s], sq = R['sq' + s], ba = R['ba' + s] || 0, an = clamp(-ba - 0.12), wo = clamp(ba * 0.9 - 0.15), droop = ((E.lid ?? 0.5) - 0.5) * 0.9, wide = 1 + Math.max(0, o - 1) * 0.55, m = clamp(o), c0 = Q.up[0] * kh, c1 = Q.up[n] * kh, beam = Math.max(0, sq - 0.5) * 2, drop = 13 * k * beam * (1 - m), rise = lerp(0.5, 1, m) * (1 - 1.15 * sq);
  let i0 = 0, i1 = n; for (let i = 0; i <= n; i++) {
    const t = i / n, arch = Math.sin(PI * t) ** 0.7, c = lerp(c0, c1, t); X[i] = lerp(-w, w, t); L[i] = c + drop + (Q.lo[i] * kh - c) * rise - beam * 21 * k * arch; let y = c + (Q.up[i] * kh - c) * wide * few + droop * hu * 0.9 * t * arch;
    // the brow leans on the lid: anger presses its inner end down, worry lets its outer end hang
    if (an > 0.01) y = smax(y, -hu * wide * lerp(1.06 - 1.0 * an, 1.1, t) + 4 * an * k, 9 * k); if (wo > 0.01) y = smax(y, -hu * wide * lerp(1.1, 1.06 - 0.9 * wo, t), 9 * k);
    O[i] = Math.min(y, L[i]); U[i] = lerp(L[i], O[i], m); Y[i] = lerp(L[i], y, m); TH[i] = Q.th[i] * ink * lerp(0.78, 1, m);
  }
  if (m > 0.12) { while (i0 < n / 2 && Y[i0] > L[i0] - 1) i0++; while (i1 > n / 2 && Y[i1] > L[i1] - 1) i1--; i0 = Math.max(0, i0 - (n > 12 ? 2 : 1)); i1 = Math.min(n, i1 + (n > 12 ? 2 : 1)); }
  return { n, w, hu, hl, k, kh, ink, S, o, sq, i0, i1, tilt: (E.tilt - 0.5) * 0.75, low: as * side > 0 ? 5 * as : 0 };
}

export class Face extends Pen {
  constructor() { const own = { uIrisL: { value: new THREE.Color() }, uIrisR: { value: new THREE.Color() }, uHi: { value: new THREE.Vector4(2, 1, 0, 0) }, uSeen: { value: new THREE.Vector2(1, 1) } }; super(faceMaterial(own)); this.own = own; this.seen = [1, 1];
    const g = (this.geo2 = new THREE.BufferGeometry()); for (const n of ['position', 'normal', 'color', 'eye']) g.setAttribute(n, this.geo.getAttribute(n)); g.setIndex(this.geo.index); g.setDrawRange(0, 0); this.mat2 = faceMaterial(own, 0.1, 0.55); this.coat = new THREE.Mesh(g, this.mat2); this.coat.renderOrder = 2; this.mesh.add(this.coat); }
  dispose() { super.dispose(); this.geo2.dispose(); this.mat2.dispose(); }
  /** New look or new head: work out everything that does not move. */
  set(look, HD, oy) {
    this.look = look; this.HD = HD; this.oy = oy; const dk = parseInt(look.skin.slice(1, 3), 16) < 120, E = look.eyes, M = look.makeup; this.skin = rgb(look.skin); this.INK = dk ? [0.0061, 0.0021, 0.0027] : mix('#1a1012', look.skin, 0.015); this.dark = dk; this.thin = 9.9 * inkWeight(look.ink);
    /** Skin with ink in it: for the quiet lines of nose, lids and folds. */
    this.soften = k => mix(dim(this.skin, dk ? 0.5 : 0.66), this.INK, k); this.warm = rgb(dk ? '#c04a38' : '#ff7a6e'); this.hair = look.brows.color === 'hair' ? mix(look.hair.color, '#1d1114', 0.3) : rgb(look.brows.color); if (M.brow > 0) this.hair = mix(this.hair, '#1d1114', M.brow * 0.65);
    const iris = c => (M.lens.amt > 0 ? mix(c, M.lens.color, M.lens.amt) : rgb(c)), g = E.hi ?? 0; this.own.uIrisL.value.setRGB(...iris(E.color2 || E.color), THREE.LinearSRGBColorSpace); this.own.uIrisR.value.setRGB(...iris(E.color), THREE.LinearSRGBColorSpace); this.own.uHi.value.set((E.shine ?? 0.5) < 0.02 || g > 5 ? 0 : g + 1, lerp(0.62, 1.38, E.shine ?? 0.5), 0, 0); this.ex = HD.round(HD.eyeX, HD.eyeY) * PX; this.ey = -HD.eyeY * PX; this.geo.boundingSphere = this.geo2.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, oy, 0), 0.7 * HD.hs);
  }

  eye(side, R) {
    const { look, INK, skin, hi } = this, E = look.eyes, M = look.makeup, e = lids(look, side, R, hi ? 24 : 12), { n: N, w, hu, hl, k, ink: lw, S, o, sq, i0, i1 } = e, s = side > 0 ? 'L' : 'R', at = t => clamp(Math.round(t * N), 0, N); this.frame(side * this.ex, this.ey + e.low, side, -e.tilt);
    const sh = SHADOWS[M.shadow.style], amt = M.shadow.amt, c1 = rgb(M.shadow.c1), c2 = rgb(M.shadow.c2), shut = o < 0.1, fold = this.soften(0.5), open = clamp(o);
    if (S.deep) this.ink(X, O, 1, N - 1, swell(16 * k, 0, 0), dim(skin, 0.78), 0.5 * S.deep, { dy: -15 * k });
    // eyeshadow lies between the lid and the brow and fades upwards
    if (sh[3] && amt > 0) {
      const Q = sh[3], big = (Q.big || 1) * 34 * k, lidc = Q.grad || Q.big ? c2 : c1; for (let i = 0; i <= N; i++) { const t = i / N; A[i] = X[i] * 1.12 + 7 * t; B[i] = Math.min(U[i], O[i] * 0.7) - TH[i] * 0.6 - big * Math.sin(PI * clamp(t * 0.86 + 0.09)) ** 0.7 * lerp(0.7, 1.15, t); }
      let a0 = -1, b0 = -1, d0 = -1; for (let i = 0; i <= N; i++) { const t = i / N, cc = Q.split ? mix(c1, c2, smooth(0.42, 0.58, t)) : lidc, ct = Q.split ? cc : c1, a = this.v(A[i], B[i], ct, 0), b = this.v(lerp(A[i], X[i], 0.42), lerp(B[i], U[i], 0.42), ct, amt * 0.72), d = this.v(X[i], U[i] + 4, cc, amt); if (i) { this.t(a0, b0, a); this.t(b0, b, a); this.t(b0, d0, b); this.t(d0, d, b); } a0 = a; b0 = b; d0 = d; }
      if (Q.shim) this.oval(0, -hu * lerp(0.6, 1, o) - big * 0.35, w * 0.7, big * 0.4, rgb('#fff6e0'), 0.5 * amt, 0); if ((Q.glit || M.lidGlitter > 0) && hi) { const r = rand(9), n = (Q.glit ? 26 : 0) + M.lidGlitter * 26; for (let i = 0; i < n; i++) { const j = Math.min(N, r() * N | 0), v = r() ** 0.7; this.star(lerp(A[j], X[j], v), lerp(B[j], U[j], v), 1.8 + r() * 3, i % 3 ? WHITE : rgb('#fff3c4'), 0.85, 4, 0.3); } }
      if (Q.under) this.ink(X, L, at(0.12), N, swell(13 * k, 0, 0.3), c2, amt * 0.6 * Q.under, { dy: 6 }); if (Q.drip) for (const [q, l] of [[0.35, 26], [0.55, 40], [0.72, 22]]) { const j = at(q); this.line(X[j], L[j], X[j], L[j] + l, t => lerp(7, 2.5, t), c2, amt * 0.85); }
    } else if (M.lidGlitter > 0 && hi) { const r = rand(9); for (let i = 0; i < M.lidGlitter * 26; i++) { const j = Math.min(N, r() * N | 0); this.star(X[j], U[j] - TH[j] - r() * 22 * k, 1.8 + r() * 3, i % 3 ? WHITE : rgb('#fff3c4'), 0.85, 4, 0.3); } }
    // bags: one flat crescent of tired colour, and a line under it when they are heavy
    const bag = clamp((look.details.bags || 0) + (S.bag || 0) * 0.7 + R.gloom * 0.8); if (bag > 0.02 && !S.solid) { for (let i = 0; i <= N; i++) { const t = i / N; A[i] = L[i] + 2; B[i] = L[i] + 2 + 15 * k * Math.sin(PI * clamp((t - 0.06) / 0.88)) ** 0.8; } this.band(X, A, B, at(0.06), at(0.94), mix(skin, this.dark ? '#2a1022' : '#7a62b4', 0.62), mix(skin, this.dark ? '#2a1022' : '#7a62b4', 0.62), clamp(bag * 1.1)); if (bag > 0.55) this.ink(X, B, at(0.2), at(0.8), swell(3.2, 0, 0), fold, (bag - 0.45) * 1.2, { dy: 2 }); }
    if (R.heart > 0.5 || R.star > 0.5 || R.swirl > 0.5) { const u = clamp(Math.max(R.heart, R.star, R.swirl) * 2 - 1) - 1, z = clamp(w * 0.86, 36, 56) * (0.94 + 0.06 * Math.sin(this.time * 7)) * Math.max(0.02, 1 + 2.2 * u * u * u + 1.2 * u * u); this.frame(side * this.ex, this.ey, 1); if (R.swirl > 0.5) { for (let i = 0; i <= 44; i++) { const a = i * 0.38 + this.time * 3 * side, r = i / 44 * z; A[i] = Math.cos(a) * r; B[i] = Math.sin(a) * r; } this.ink(A, B, 0, 44, () => 7.5 * lw, INK); } else if (R.heart > 0.5) { this.heart(0, 0, z * 1.16, INK); this.heart(0, 0, z, rgb('#ff2f5e')); this.oval(-z * 0.4, -z * 0.36, z * 0.22, z * 0.15, WHITE, 1, 1, -0.6); } else { this.star(0, 0, z * 1.28, INK, 1, 5, 0.54); this.star(0, 0, z * 1.02, rgb('#ffc21a'), 1, 5, 0.52); this.oval(-z * 0.26, -z * 0.24, z * 0.16, z * 0.1, WHITE, 1, 1, -0.6); } return; }
    const gx = R['gx' + s] * side, gy = -R['gy' + s], La = LASHES[M.lash.style], [, n, len, bw, curl, fan, from, to, nl, lx = NONE] = La, lash = rgb(M.lash.color), lsw = smooth(0.08, 0.6, o);
    /** One lash: a short stroke that is thick where it grows and curves to a point. */
    const one = (px, py, t, l, dn, b2, cl, c, fn = 0.62) => { const a = dn ? lerp(1.9, 0.7, t) : lerp(lerp(2.1, 0.7, t), lerp(-2.25, lerp(-1.2, -0.16, fn), t ** 1.15), lsw), d0 = Math.cos(a), d1 = Math.sin(a), up = dn ? 1.57 : lerp(1.57, -1.57, lsw), a2 = a + (up - a) * clamp(cl * 0.62, 0, 1), e0 = Math.cos(a2), e1 = Math.sin(a2), tx = px + d0 * l * 0.6 + e0 * l * 0.46, ty = py + d1 * l * 0.6 + e1 * l * 0.46, g = hi ? 6 : 3; this.bez(px, py, px + d0 * l * 0.42, py + d1 * l * 0.42, tx - e0 * l * 0.3, ty - e1 * l * 0.3, tx, ty, g); this.ink(A, B, 0, g, q => b2 * (1 - q) ** 0.9 + 0.3, c, 1, { cut0: 0 }); };
    if (S.solid) {
      // one black shape with a light in it
      if (!shut && !S.arc) { const oy = Math.min(1.12, o), cx = gx * w * 0.35, cy = gy * hu * 0.2, rx = w, ry = hu * oy * (1 - sq * 0.4), g = lerp(0.6, 1.4, E.shine ?? 0.5); if (S.spikes) for (const [t, l, b] of S.spikes) { const a = lerp(-1.9, -0.25, t); one(cx + Math.cos(a) * rx * 0.86, cy + Math.sin(a) * ry * 0.86, t, l * k, 0, b * lw, 0.4, INK, 0.8); } this.oval(cx, cy, rx, ry, INK, 1, 1, 0, 26); if ((E.hi ?? 0) < 6 && (E.shine ?? 0.5) > 0.02) { this.oval(cx - 0.3 * w * side, cy - ry * 0.42, w * 0.36 * g, ry * 0.24 * g, WHITE); if (E.hi === 1) this.oval(cx + 0.36 * w * side, cy + ry * 0.4, w * 0.16 * g, ry * 0.1 * g, WHITE); } }
      else { const W = Math.max(w * 1.25, 30 * k); for (let i = 0; i <= N; i++) { A[i] = lerp(-W, W, i / N); B[i] = Math.sin(i / N * PI) * (S.arc ? 21 : 15) * k * (sq > 0.5 || S.arc ? -1 : 0.8) + (sq > 0.5 || S.arc ? 6 : 4) * k; } this.ink(A, B, 0, N, swell(11 * lw, 0.55, 0.55), INK); }
      return;
    }
    // one eye squeezed shut for good
    if (S.wink && side > 0) { for (const q of [-1, 1]) this.line(-w * 0.62, 0, w * (q < 0 ? 0.74 : 0.6), q * 27 * k + 1, t => lerp(13.5, 11, t) * lw * k, INK, 1, { cut0: 5, cut1: 0 }); return; }
    if (!shut && S.black) {
      const g = lerp(0.6, 1.4, E.shine ?? 0.5), ix = gx * w * 0.24, iy = gy * hu * 0.2; this.band(X, U, L, 0, N, INK); this.ink(X, L, 1, N - 1, () => 2.4, INK); if ((E.hi ?? 0) < 6 && (E.shine ?? 0.5) > 0.02) { this.oval(ix - w * 0.24 * side, lerp(-hu, hl, 0.4) + iy, w * 0.072 * g, (hu + hl) * 0.235 * g, WHITE); if (E.hi === 1) this.oval(ix + w * 0.26 * side, lerp(-hu, hl, 0.68) + iy, w * 0.06 * g, w * 0.06 * g, WHITE); }
    } else if (!shut) {
      // the white of the eye, shaded in one step under the lid, with the iris drawn into the same patch so the lids always cover it
      const ir = S.iris * k * lerp(0.72, 1.28, E.iris), ry = ir * (S.tall || 1), ix = clamp(gx * w * 0.42, -(w - ir * 0.66), w - ir * 0.66), iy = (S.iy || 0) * k + gy * (hu + hl) * 0.2, pr = S.dark ? 1.4 : lerp(0.36, 0.76, E.pupil) * (1 + R.pup * 0.32), base = S.bare ? skin : null, kind = 1 + (side > 0 ? 0 : 1) + (S.slit ? 2 : S.star ? 4 : 0), V = [0, 0.09, 0.3, 1], lit = [0.7, 0.8, 0.97, 1], row = this.n;
      for (let r = 0; r < 4; r++) for (let i = 0; i <= N; i++) { const y = lerp(U[i], L[i], V[r]), q = lit[r]; this.v(X[i], y, base || [q, q * lerp(0.97, 0.99, q), q * lerp(1.06, 0.975, clamp((q - 0.8) * 5))], 1, 0, (X[i] - ix) / ir, (y - iy) / ry, pr, kind); if (r && i) { const b = row + r * (N + 1) + i; this.t(b - N - 2, b - 1, b - N - 1); this.t(b - N - 1, b - 1, b); } }
      if (R.tear > 0.2) { for (let i = 0; i <= N; i++) A[i] = Math.max(U[i], L[i] - 9 * k * R.tear); this.band(X, A, L, 1, N - 1, rgb('#bfe6ff'), rgb('#e8f6ff'), 0.85); }
    }
    // below: a short line towards the outer corner, and a few small lashes
    const LN = LINERS[M.liner.style], Q = LN[4] || NONE, lc = rgb(M.liner.color), low = E.low ?? 0.5, lo = S.low || [0.62, 0.3]; if (!shut) {
      const f = at(clamp(lo[0] + (0.5 - low) * 0.8, 0, 0.94)), wd = 14 * lo[1] * lw * lerp(0.35, 1.6, low); if (low > 0.03) { for (let i = f; i <= N; i++) { const a = Math.max(0, i - 1), b = Math.min(N, i + 1), dx = X[b] - X[a], dy = L[b] - L[a], l = Math.hypot(dx, dy) || 1; A[i - f] = X[i] - dy / l * wd * 0.35; B[i - f] = L[i] + dx / l * wd * 0.35; } this.ink(A, B, 0, N - f, t => wd * lerp(f ? 0.15 : 0.8, 1, t ** 0.7), INK); }
      if (Q.lower) this.ink(X, L, Q.lower > 1 ? 0 : at(0.2), N, t => 6 * lw * Q.lower * lerp(0.5, 1, t), lc, M.liner.amt);
      const T = []; for (const t of S.ticks || []) T.push([t, 7.5]); if (n) for (let i = 0; i < nl; i++) T.push([lerp(lx.wide ? 0.2 : 0.5, 0.92, i / (nl - 1 || 1)), len * lerp(0.5, 1.2, M.lash.len) * 0.42 * (lx.low || 1)]);
      for (const [t, l] of T) { const j = at(t), a = lerp(1.95, 0.75, t), x = X[j], y = L[j] + 4.5 * lw + wd * 0.4 * smooth(f / N - 0.02, f / N + 0.1, t); this.line(x, y, x + Math.cos(a) * l * k, y + Math.sin(a) * l * k, q => 4 * lw * (1 - 0.45 * q), n ? lash : INK); }
    }
    // the fold above the lid
    const gap = S.crease ?? 11; if (gap) { const f0 = at(0.1), f1 = at(0.94), up = gap * k + 7 * (1 - open) * k; for (let i = f0; i <= f1; i++) { A[i - f0] = X[i] * 1.03; B[i - f0] = lerp(lerp(L[i], O[i], 0.72), O[i], smooth(0, 0.8, o)) - TH[i] * 0.8 - up * (S.hood ? 1 : Math.sin(PI * clamp((i / N - 0.02) * 0.98)) ** 0.25) - Math.max(0, o - 1) * 4; } this.ink(A, B, 0, f1 - f0, t => (S.hood ? 5.4 : 4) * lw * Math.sin(PI * clamp(t * 0.94 + 0.03)) ** 0.8, fold, S.hood ? 0.95 : 0.8); }
    // lashes stand on the lid line and swing down with it
    const root = (t, k2 = 0.35) => { const j = at(t), i = clamp(j, 1, N - 1), dx = X[i + 1] - X[i - 1], dy = Y[i + 1] - Y[i - 1], l = Math.hypot(dx, dy) || 1; return [X[j] + dy / l * TH[j] * k2, Y[j] - dx / l * TH[j] * k2]; };
    for (const [t, l, b] of S.spikes || []) { const [px, py] = root(t); one(px, py, t, (l + TH[at(t)] * 0.7) * k, 0, b * lw, 0.5, INK, 0.62); }
    if (n) { const ll = len * lerp(0.5, 1.35, M.lash.len), cl = curl * lerp(0.2, 1.8, M.lash.curl ?? 0.5), thick = lerp(0.72, 1.4, M.lash.thick ?? 0.5), r = rand(M.lash.style * 7 + 3); for (let i = 0; i < n; i++) { let t = n > 1 ? lerp(from, to, i / (n - 1)) : to; if (lx.clump) t = lerp(from, to, (Math.floor(i / lx.clump) + 0.5) / Math.ceil(n / lx.clump)); const [px, py] = root(t), q = lx.clump ? t + ((i % lx.clump) / (lx.clump - 1) - 0.5) * 0.34 : t; one(px, py, clamp(q), (ll * (lx.ramp ? lerp(1 - lx.ramp * 0.5, 1.1, (t - from) / (to - from || 1)) : 1) * (lx.wisp ? 0.6 + 0.6 * r() : 1) + TH[at(t)] * 0.6) * k, 0, bw * thick * lw, cl, lash, fan); } }
    // the lid: one heavy brush stroke from the inner corner, over the eye and out into a flick
    let j = 0; const wd = f32(64), put = (x, y, q) => { LX[j] = x; LY[j] = y; wd[j++] = q; }, cor = lerp(0, 2, E.corner ?? 0.5), up = i => { const a = Math.max(i0, i - 1), b = Math.min(i1, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.hypot(dx, dy) || 1, h = TH[i] / 2 - 1.2; return [X[i] + dy / l * h, Y[i] - dx / l * h]; };
    { const [x, y] = up(i0), [x2, y2] = up(Math.min(N, i0 + 1)), l = Math.hypot(x2 - x, y2 - y) || 1; put(x - (x2 - x) / l * 4 * lw, y - (y2 - y) / l * 4 * lw + 1.4, TH[i0] * 0.62); } for (let i = i0; i <= i1; i++) put(...up(i), TH[i]);
    { const [x, y] = up(i1), wx = S.tip[0] * cor * k * lerp(0.7, 1, open) + 3, wy = S.tip[1] * cor * k + (1 - open) * 3 * (sq > 0.5 ? 1 : -1), h = TH[i1]; put(x + wx * 0.34, y + wy * 0.22 + h * 0.06, h * 0.74); put(x + wx * 0.7, y + wy * 0.58 + h * 0.1, h * 0.42); put(x + wx, y + wy + h * 0.1, 0.8); }
    this.ink(LX, LY, 0, j - 1, t => { const g = t * (j - 1), a = Math.min(j - 2, g | 0); return lerp(wd[a], wd[a + 1], g - a); }, INK);
    if (LN[1]) {
      // eyeliner rides on top of the lid line
      const lt = LN[1] * lerp(3, 10, M.liner.amt) * lw, wl = LN[2] || 0, wx = wl * w, wy = -LN[3] * wl * w * 1.2, ox = X[N], oy = Y[N] - TH[N] * 0.6, ly = i => Y[i] - TH[i] * 0.9; for (let i = 0; i <= N; i++) LY[i] = ly(i); if (Q.smudge) this.ink(X, LY, 1, N, swell(lt * 2.6, 0.2, 0.4), lc, 0.4, { dy: -5 }); this.ink(X, LY, 0, N, t => lt * lerp(Q.inner ? 0.8 : 0.2, 1.15, t), lc, 1, { dy: -lt * 0.3 });
      const wing = (dy, q) => { A[0] = X[N - 3]; B[0] = ly(N - 3) + dy; A[1] = X[N - 1]; B[1] = ly(N - 1) + dy; const m2 = this.bez(ox - 1, oy - lt * 0.1 + dy, ox + wx * 0.35 * q, oy + dy, ox + wx * 0.7 * q, oy + wy * 0.6 * q + dy, ox + wx * q, oy + wy * q + dy, 8, 2); this.ink(A, B, 0, m2, t => lt * 1.4 * (1 - t) ** 0.8 + 0.4, lc); }; if (wl > 0.05) { wing(0, 1); if (Q.double) wing(lt * 1.1 + 9, 0.72); }
      if (Q.inner) this.line(X[0] + 5, U[0], X[0] - 9 * k, U[0] + 5 * k, t => lt * lerp(0.8, 0.1, t), lc); if (Q.graphic) { const f = at(0.12); for (let i = f; i <= N; i++) { A[i - f] = X[i] * 1.03; B[i - f] = O[i] - TH[i] - 15 * k; } A[N - f + 1] = ox + wx; B[N - f + 1] = oy + wy - 12 * k; this.ink(A, B, 0, N - f + 1, swell(lt * 0.75, 0.1, 0.2), lc); }
    }
  }

  brows(R) {
    const { look, HD, hi, skin } = this, bk = look.brows, S = BROWS[bk.style], F = S[7] || NONE, col = this.hair, str = look.makeup.brow, ends = []; if (S[1]) {
      const th = lerp(0.42, 1.18, bk.thick) * (1 + str * 0.25), al = F.fade || (F.soft ? 0.9 : 1), top = lidTop(look.eyes), hu = top - 8;
      for (const side of [-1, 1]) {
        const s = side > 0 ? 'L' : 'R', lift = ((bk.lift ?? 0.5) - 0.5) * side * 2, up = R['br' + s] + Math.max(0, lift) * 0.9, an = R['ba' + s], len = S[3] * 256 * lerp(0.8, 1.42, bk.len ?? 0.5), gap = (F.gap || 0) * 256 + ((bk.gap ?? 0.5) - 0.5) * 60, open = Math.max(0, R['lid' + s] - 1) * 0.55 * hu, y0 = this.ey - top * 0.86 - lerp(20, 92, bk.y) - (F.up || 0) * 256 - up * 25 + R.bs * 6 + Math.max(0, -an) * 9 - open, rot = S[6] + (bk.tilt - 0.5) * 0.8 - an * 0.4, arch = S[4] + (bk.arch - 0.5) * 24 + up * 5, ap = Math.log(0.5) / Math.log(S[5]);
        this.frame(side * (this.ex + 3 + gap - R.bs * 10), y0, side);
        // the brow turns around its own middle, so an angry brow tips instead of flying off
        const mid = t => { const x = lerp(-len, len, t); return [x, -arch * Math.max(0, Math.sin(PI * clamp(t) ** ap)) - rot * x - (an > 0 ? 9 : 5) * an * (1 - t) ** 2]; };
        const W = t => th * lerp(S[1], S[2], F.block ? t : t ** 0.8) * (F.block || F.round ? 1 : Math.min(1, 0.34 + t * 6)) * (F.block ? 1 : F.round ? Math.min(1, 0.6 + (1 - t) * 4) : Math.min(1, 0.12 + (1 - t) * lerp(3, 5.5, S[2] / S[1])));
        const cuts = [...(F.slit || []), 2], g = 3.4 / len; let t0 = 0; for (const c of cuts) { const t1 = c > 1 ? 1 : c - g, n = Math.max(2, Math.round((t1 - t0) * (hi ? 22 : 10))); for (let i = 0; i <= n; i++) { const p = mid(lerp(t0, t1, i / n)); A[i] = p[0]; B[i] = p[1]; } const a = t0; this.ink(A, B, 0, n, t => W(lerp(a, t1, t)), col, al, { cut0: a > 0 ? 4 : F.block ? -W(0) * 0.08 : undefined, cut1: c <= 1 ? 4 : F.block ? W(1) * 0.12 : undefined }); t0 = c + g; }
        const [hx, hy] = mid(0); ends.push([this.M[0] * hx + this.M[1] * hy + this.M[4], this.M[2] * hx + this.M[3] * hy + this.M[5]]);
        // shaggy brows: a few pointed tufts along the top edge, leaning outwards
        if ((F.hairs || 0) > 0.75) { const n = hi ? 7 : 4; for (let i = 0; i < n; i++) { const t = lerp(0.04, 0.86, i / (n - 1)), [x, y] = mid(t), [x2, y2] = mid(Math.min(1, t + 0.03)), a = Math.atan2(y2 - y, x2 - x) + lerp(-1.25, -0.5, t), h = W(t), l = h * lerp(0.9, 1.25, (i * 0.618) % 1); this.line(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, q => h * 0.62 * (1 - q) + 0.4, col, al, { cut0: 0 }); } }
      }
      if (F.uni) { this.frame(0, 0); this.curve(ends[0][0], ends[0][1] + 1, 0, (ends[0][1] + ends[1][1]) / 2 + 7, ends[1][0], ends[1][1] + 1); this.ink(A, B, 0, 10, () => th * S[1] * 0.72, col, al); }
    }
    const f = clamp(R.bs * 1.1 + look.details.wrinkles * 0.4 - 0.1); if (f > 0.1) { this.frame(0, this.ey - 50); for (const s of [-1, 1]) { this.bez(s * 11, -18 * f, s * 6, -10, s * 6, -2, s * 11, 8, 10); this.ink(A, B, 0, 10, swell(this.thin * 0.36, 0, 0), this.soften(0.6), f); } }
  }

  /** Noses are a pen mark or two in a darker skin colour. */
  nose(R) {
    const { look, HD, skin } = this, N = look.nose, S = NOSES[N.style][1], size = lerp(0.6, 1.4, N.size ?? 0.5), w = 17.5 * S.W * lerp(0.62, 1.38, N.width) * size, l = 27 * S.L * lerp(0.6, 1.4, N.height) * size, th = this.thin * lerp(0.24, 0.74, N.line ?? 0.5) * lerp(0.85, 1.1, size), c = (N.color ?? 'auto') === 'auto' ? this.soften(0.62) : rgb(N.color), k = S.ink, y = -HD.noseY * PX + 2, up = -R.nose * 3; this.frame(((N.x ?? 0.5) - 0.5) * 70, y + up, 1, ((N.tilt ?? 0.5) - 0.5) * 0.9);
    const ln = (P, a = 0.16, b = 0.16, m = 1, al = 1) => this.trace(P, swell(th * m, a, b), c, al), light = (x, y, rx, ry, r = 0, a = 0.9) => this.oval(x, y, rx, ry, mix(skin, '#ffffff', 0.72), a, a * 0.9, r, 14), dot = (x, y, r = 0.62, q = 0.9) => this.oval(x, y, th * r, th * r * q, c, 1, 1, 0, 12);
    switch (k) {
      case 'button': ln([[-w * 0.44, -w * 0.06], [-w * 0.2, w * 0.17], [w * 0.2, w * 0.17], [w * 0.44, -w * 0.06]]); break;
      case 'round': ln([[-w * 0.46, -w * 0.42], [-w * 0.6, w * 0.02], [-w * 0.22, w * 0.3], [w * 0.24, w * 0.28], [w * 0.52, w * 0.02]], 0.1, 0.2); break;
      case 'point': ln([[w * 0.06, -l * 0.95], [-w * 0.2, -l * 0.4], [-w * 0.62, -w * 0.06], [-w * 0.42, w * 0.16], [w * 0.26, w * 0.12]], 0.04, 0.1); break;
      case 'wide': ln([[-w * 0.42, w * 0.02], [-w * 0.18, w * 0.18], [w * 0.18, w * 0.18], [w * 0.42, w * 0.02]], 0.12, 0.12); for (const s of [-1, 1]) ln([[s * w * 0.62, -w * 0.3], [s * w * 0.84, -w * 0.1], [s * w * 0.7, w * 0.1]], 0.1, 0.2, 0.86); break;
      case 'slim': ln([[-w * 0.34, -l * 0.72], [-w * 0.42, -l * 0.3], [-w * 0.5, w * 0.02], [-w * 0.16, w * 0.22], [w * 0.3, w * 0.08]], 0.02, 0.1); break;
      case 'up': for (const s of [-1, 1]) this.oval(s * w * 0.28, 0, th * 0.72, th * 0.46, c, 1, 1, s * 0.55, 14); ln([[-w * 0.36, -w * 0.4], [0, -w * 0.58], [w * 0.36, -w * 0.4]], 0, 0, 0.7, 0.8); break;
      case 'hook': ln([[-w * 0.12, -l], [-w * 0.42, -l * 0.5], [-w * 0.52, -w * 0.02], [-w * 0.12, w * 0.4], [w * 0.2, w * 0.14]], 0.03, 0.1); ln([[w * 0.5, -w * 0.18], [w * 0.62, w * 0.04], [w * 0.4, w * 0.14]], 0.1, 0.1, 0.8); break;
      case 'long': ln([[-w * 0.3, -l * 1.3], [-w * 0.3, -l * 0.6], [-w * 0.52, -w * 0.02], [-w * 0.2, w * 0.24], [w * 0.34, w * 0.12]], 0.02, 0.1); break;
      case 'dash': ln([[0, -l * 0.42], [-w * 0.05, l * 0.12]], 0.4, 0.8, 1.05); break;
      case 'curve': ln([[-w * 0.06, -l * 0.42], [-w * 0.36, -w * 0.02], [-w * 0.05, w * 0.16], [w * 0.16, w * 0.1]], 0.05, 0.15); break;
      case 'flat': ln([[-w * 0.5, 0], [0, w * 0.08], [w * 0.5, 0]], 0.2, 0.2); break;
      case 'bridge': ln([[-w * 0.36, -l * 1.15], [-w * 0.2, -l * 0.55], [-w * 0.5, w * 0.0], [-w * 0.18, w * 0.24], [w * 0.2, w * 0.2]], 0.02, 0.2); ln([[w * 0.4, -w * 0.22], [w * 0.62, w * 0.02], [w * 0.42, w * 0.16]], 0.08, 0.1, 0.85); break;
      case 'tri': this.shape(0, 0, 24, i => { const a = i / 24 * PI * 2 - PI / 2, q = ((a + PI / 2) % (PI * 2 / 3)) - PI / 3, r = w * 0.5 * Math.min(1, 0.56 / Math.cos(q)); return [Math.cos(a) * r, Math.sin(a) * r * 0.92]; }, dim(skin, 0.7), 1); break;
      case 'dab': this.oval(0, w * 0.04, w * 0.7, w * 0.44, mix(skin, this.dark ? '#a8402e' : '#ff7f70', 0.45), 0.85, 0.75, 0, 18); break;
      case 'bulb': for (let i = 0; i <= 14; i++) { const a = lerp(-0.62, PI + 0.62, i / 14); A[i] = Math.cos(a) * w * 0.5; B[i] = -w * 0.14 + Math.sin(a) * w * 0.44; } this.ink(A, B, 0, 14, swell(th, 0.1, 0.1), c); break;
      case 'dots': for (const s of [-1, 1]) dot(s * w * 0.32, 0, 0.6); break;
      case 'dot': dot(0, 0, 0.72, 0.92); break;
      case 'lit': light(-w * 0.02, -w * 0.3, w * 0.3, w * 0.26, 0.3); ln([[w * 0.12, -w * 0.02], [w * 0.02, w * 0.22]], 0.4, 0.6, 0.9); break;
      case 'shine': light(0, -w * 0.2, w * 0.42, w * 0.4, 0, 0.95); dot(w * 0.05, w * 0.08, 0.46); break;
      case 'smile': for (let i = 0; i <= 12; i++) { const a = lerp(PI * 0.06, PI * 0.94, i / 12); A[i] = -Math.cos(a) * w * 1.25; B[i] = -w * 0.55 + Math.sin(a) * w * 1.05; } this.ink(A, B, 0, 12, swell(th * 1.5, 0.7, 0.7), this.INK); break;
      case 'jay': this.trace([[w * 0.42, -l * 1.02], [w * 0.2, -l * 0.62], [-w * 0.34, -l * 0.26], [-w * 0.5, w * 0.12], [-w * 0.2, w * 0.42], [w * 0.16, w * 0.44]], swell(th * 1.75, 0.8, 0.8), (N.color ?? 'auto') === 'auto' ? this.INK : c); break;
      case 'tick': ln([[w * 0.1, -l * 0.5], [-w * 0.3, w * 0.1], [w * 0.12, w * 0.16]], 0.1, 0.3); break;
      default: break;
    }
    if (R.nose > 0.12) { const a = clamp(R.nose * 1.1); for (const [q, b] of [[l * 0.4 + 14, 10], [l * 0.4 + 24, 7]]) { this.curve(-b, -q, 0, -q + 5, b, -q); this.ink(A, B, 0, 10, swell(th * 0.7, 0, 0), c, a); } for (const s of [-1, 1]) ln([[s * w * 0.9, -w * 0.5], [s * w * 1.2, -w * 0.12], [s * w * 1.24, w * 0.35]], 0, 0, 0.75, a); }
  }

  /** The mouth: one thin line, or a small flat shape when it opens. Lips are two flat tones, and only there if the style or the make-up asks for them. */
  mouth(R) {
    const { look, HD, INK, skin, hi } = this, G = hi ? 28 : 14, M = look.mouth, S = MOUTHS[M.style], F = S[8] || NONE, mk = look.makeup, size = lerp(0.72, 1.28, M.size ?? 0.5), th = this.thin * lerp(0.34, 0.86, M.line ?? 0.5) * lerp(0.92, 1.06, size), y0 = -HD.mouthY * PX, smile = Math.max(0, (R.mL + R.mR) / 2), cu = (M.curve - 0.5) * 1.4, room = (HD.mouthY - HD.chinY) * PX, face = HD.round(HD.atY(HD.mouthY).w * 0.66, HD.mouthY) * PX, ink = (M.color ?? 'auto') === 'auto' ? INK : rgb(M.color);
    const w = Math.min(face, (30 * (S[1] / 0.11) ** 0.78 * lerp(0.72, 1.36, M.width) * size * (1 + R.mw * 0.36) + smile * 9) * (1 - R.pout * 0.4)), cL = clamp(S[2] + cu + R.mL + (S[6] > 0 ? S[6] : 0) * 0.8, -1.3, 1.4), cR = clamp(S[2] + cu + R.mR + (S[6] < 0 ? -S[6] : 0) * 0.8, -1.3, 1.4), avg = (cL + cR) / 2, bow = clamp(S[5] + ((M.bow ?? 0.5) - 0.5) * 0.9);
    // how far the lips part: the style's own gap, the jaw, and lifted lips; always leaves a chin
    const drop = JAW * PX * R.jaw, op = clamp((S[7] * (1 - R.press) + R.jaw * 0.62) * 80 * lerp(0.8, 1.15, M.size ?? 0.5) + (R.upL + R.loL) * 5 * (1 - R.press), 0, room * 0.66 + drop), wide = smooth(3, 24, op), full = lerp(0.35, 1.9, M.thick) * size * 0.72 * (1 + R.pout * 0.6) * (1 - R.press * 0.7) * (1 - 0.3 * smile), painted = mk.lip.style > 0, bare = F.cat || F.zig || F.pts || R.wob > 0.3 ? 0 : 1, lt = (S[3] || (painted ? 6 : 4.4 * bare)) * full * lerp(0.5, 1.5, M.up ?? 0.5), lb = (S[4] || (painted ? 8 : 6.2 * bare)) * full * lerp(0.5, 1.5, M.lo ?? 0.5), lips = lt + lb > 3, open = op > 4, zig = F.zig || R.wob;
    // an open smile is nearly straight along the top and deep below, like a slice of melon
    const K = lerp(10, 21, clamp(w / 66)) * lerp(1, 0.5, wide * (avg > 0 ? 1 : 0.3)), yR = -cR * K, yL = -cL * K, yc = avg * K * 0.55;
    this.frame((F.shift || 0) * 200 + (cL - cR) * 4 + ((M.x ?? 0.5) - 0.5) * 100, y0, 1, ((M.tilt ?? 0.5) - 0.5) * 0.9);
    for (let i = 0; i <= G; i++) {
      const t = i / G, x = lerp(-w, w, t), b = 4 * t * (1 - t), u = Math.abs(2 * t - 1), rest = lerp(yR, yL, t) + (yc - (yR + yL) / 2) * b ** 0.85; let a, d; MX[i] = x;
      // lips meet in a soft wave: down under the bow, up on either side of it
      const wave = lips && !open ? bow * 3 * full * (Math.exp(-((u / 0.2) ** 2)) - 0.55 * Math.exp(-(((u - 0.46) / 0.2) ** 2))) : 0;
      if (F.o && R.mw < 0.4) { a = rest - op * 0.58 * b ** 0.5; d = rest + op * 0.58 * b ** 0.5; } else { const up = smooth(-0.35, 0.25, avg); a = rest - op * lerp(0.62, 0.08, up) * b ** 0.62 - R.upL * 5 * (1 - R.press) * b ** 0.6; d = rest + op * lerp(0.4, 1, up) * b ** lerp(0.62, 0.52, up); }
      IU[i] = a + wave; IL[i] = Math.max(a, d) + wave; const hump = u < 0.3 ? 1 - bow * 0.5 * (1 + Math.cos(PI * u / 0.3)) / 2 : Math.max(0, 1 - ((u - 0.3) / 0.7) ** 2) ** 0.85; OU[i] = a - lt * hump; OL[i] = Math.max(IL[i], Math.max(a, d) + lb * Math.max(0, 1 - u ** 3) ** 0.7);
    }
    const natural = mix(skin, this.dark ? '#b2453f' : '#e0605c', this.dark ? 0.3 : 0.36), tone = painted ? mix(skin, mk.lip.color, clamp(lerp(0.3, 1.06, mk.lip.amt))) : mix(skin, natural, clamp((M.tone ?? 0.6) * 1.67)), at = t => Math.round(t * G);
    if (lips) {
      const up = mk.lip.style === 4 ? mix(mk.lip.color, '#2a0a14', 0.55) : dim(tone, 0.84), hl = Math.max((M.hi ?? 0.35) - 0.2, mk.gloss, [0, 0, 0.4, 0.85, 0.3, 0.75][mk.lip.style] || 0); this.band(MX, OU, IU, 0, G, up); this.band(MX, IL, OL, 0, G, tone); if (hi) { this.ink(MX, OU, 0, G, swell(1.4, 0.2, 0.2), up, 1); this.ink(MX, OL, 1, G - 1, swell(1.4, 0.1, 0.1), tone, 1); }
      if (mk.lipliner.amt > 0) { const lc = rgb(mk.lipliner.color); this.ink(MX, OU, 0, G, swell(3, 0.5, 0.5), lc, mk.lipliner.amt); this.ink(MX, OL, 0, G, swell(3, 0.5, 0.5), lc, mk.lipliner.amt); }
      // one flat patch of light on the lower lip
      if (hl > 0.18 && lb > 4 && !(open && lb < 6)) { const c = mix(tone, mk.lip.style === 5 ? '#ffe9c4' : '#ffffff', 0.3 + 0.4 * hl); for (let i = 0; i <= 6; i++) { const t = lerp(0.36, 0.52, i / 6), g = t * G, j = Math.min(G - 1, g | 0), f = g - j; A[i] = lerp(MX[j], MX[j + 1], f); B[i] = lerp(lerp(IL[j], IL[j + 1], f), lerp(OL[j], OL[j + 1], f), 0.52); } this.ink(A, B, 0, 6, () => Math.min(lb * 0.34, 4.4 * size), c, 0.95); }
    }
    if (open) {
      const cave = rgb('#5a1220'), grit = Math.max(R.grit, F.grit || 0), teeth = rgb('#fffdf6'); this.band(MX, IU, IL, 0, G, cave);
      if (op > 11 && grit < 0.5) { for (let i = 0; i <= G; i++) { const t = i / G * 2 - 1; C[i] = Math.max(IU[i], IL[i] - op * 0.46 * Math.sqrt(Math.max(0, 1 - (t / 0.7) ** 2))); } this.band(MX, C, IL, at(0.15), at(0.85), rgb('#f0707c')); }
      if (!F.o || grit > 0.3) {
        const all = grit > 0.5, h = all ? 400 : clamp(op * 0.34, 0, 14) * smooth(9, 16, op); if (h > 2) { for (let i = 0; i <= G; i++) { const t = i / G; D[i] = Math.min(IL[i], IU[i] + h * (all ? 1 : 0.35 + 0.65 * Math.sin(t * PI) ** 0.6)); } this.band(MX, IU, D, 0, G, teeth); } const line = rgb('#a58d8f'), bottom = x => { const i = clamp(Math.round((x / w + 1) / 2 * G), 0, G); return [IU[i], h > 2 ? D[i] : IU[i]]; };
        if (all) { for (let i = -2; i <= 2; i++) { const x = i * w * 0.34, [p, q] = bottom(x); if (q - p > 4) this.line(x, p, x, q, () => 1.8, line); } for (let i = 0; i <= G; i++) C[i] = (IU[i] + IL[i]) / 2; this.ink(MX, C, 1, G - 1, () => 2.2, line); }
        if (F.gap) { const [p, q] = bottom(0); this.line(0, p, 0, q + 2, () => 6.5, cave, 1, { cut0: 0, cut1: 0 }); } if (F.fang) for (const s of [-1, 1]) { const x = s * w * 0.46, [p, q] = bottom(x); this.line(x, Math.max(p, q - 4), x, Math.max(p, q) + 9, t => 10 * (1 - t), teeth); }
      }
      if (F.tongue) { const tx = w * 0.12, ty = IL[at(0.55)] - 6; this.oval(tx, ty + 9, 15.5, 18, ink); this.oval(tx, ty + 8, 12.5, 15, rgb('#f0707c')); this.line(tx, ty + 2, tx + 1, ty + 13, () => 2, rgb('#b94a5b')); }
      { const q = lips ? 0.7 : 0.95, c = lips ? mix(ink, tone, 0.12) : ink; this.ink(MX, IU, 0, G, t => th * q * lerp(0.75, 1, Math.sin(t * PI)), c); this.ink(MX, IL, 0, G, swell(th * q * 0.9, 0.8, 0.8), c); }
    } else if (F.pts) { const q = w / 44; this.trace(F.pts.map(([x, y]) => [x * w, y * q + lerp(yR, yL, (x + 1) / 2) * Math.abs(x) - 0]), swell(th, 0.7, 0.7), ink); }
    else if (F.cat && avg > 0) { const q = F.cat; this.bez(-w, yR * q, -w * 0.75, 12 * q, -w * 0.2, 13 * q, 0, -3 * q, 12); this.bez(0, -3 * q, w * 0.2, 13 * q, w * 0.75, 12 * q, w, yL * q, 12, 12); this.ink(A, B, 0, 24, swell(th, 0.5, 0.5), ink); }
    else if (zig > 0.3) { const P = [[-1, yR * 0.4 + 2], [-0.66, -3.2 * zig], [-0.33, 4.8 * zig], [0, -4.8 * zig], [0.33, 4.8 * zig], [0.66, -3.2 * zig], [1, yL * 0.4 + 2]]; for (let i = 0; i <= G; i++) { const u = i / G * 6, j = Math.min(5, u | 0), f = u - j, q = f * f * (3 - 2 * f); C[i] = lerp(P[j][1], P[j + 1][1], q) + Math.sin(this.time * 13 + i * 0.9) * 1.0 * R.wob; } this.ink(MX, C, 0, G, swell(th * 0.95, 0.6, 0.6), ink); }
    else {
      // a closed mouth: one even line, a touch thinner at its ends
      this.ink(MX, IU, 0, G, t => th * (lips ? 0.8 : 1) * lerp(0.6, 1, Math.min(1, Math.sin(t * PI) * 2.2)), lips ? mix(ink, tone, painted ? 0.1 : 0.2) : ink); if (F.tick) this.line(w * 0.98, yL, w * 0.7, yL + 7, t => th * (1 - 0.4 * t), ink);
      if (!lips && (M.shade ?? 0.5) > 0.55) { this.curve(-w * 0.34, IU[at(0.5)] + 11, 0, IU[at(0.5)] + 14, w * 0.34, IU[at(0.5)] + 11); this.ink(A, B, 0, 10, swell(lerp(0, 5, (M.shade - 0.5) * 2), 0, 0), dim(skin, 0.8), 0.8); }
    }
    for (const [s, v, y] of [[-1, cR, yR], [1, cL, yL]]) {
      const x = s * w, dm = Math.max(look.details.dimples, 0) * clamp(0.35 + v); if (dm > 0.03) { this.curve(x + s * 15, y - 9, x + s * 21, y, x + s * 15, y + 9); this.ink(A, B, 0, 10, swell(th * 0.9), this.soften(0.5), clamp(dm * 1.4)); }
      const nl = clamp(Math.max(0, -v - 0.45) * 0.3 + look.details.wrinkles * 0.75); if (nl > 0.06) { const ny = -HD.noseY * PX - y0; this.bez(s * 22, ny + 2, s * (w * 0.6 + 20), ny + 6, x + s * 16, y - 18, x + s * 14, y - 4); this.ink(A, B, 0, 12, swell(th * 0.6), this.soften(0.3), clamp(nl * 0.9)); }
    }
  }

  /** Blushing, tears, sweat, temper and gloom. */
  under(R) { if (R.blush < 0.03) return; const f = R.blush, c = this.warm, y = this.ey + 57; for (const s of [-1, 1]) { this.frame(s * this.ex * 1.17, y); this.oval(0, 0, 37, 25, c, f * 0.55, f * 0.42, 0, 26); const a = clamp(f * 1.5 - 0.35); if (a > 0.02) for (let i = -1; i <= 1; i++) this.line(i * 13 + 4, -9, i * 13 - 4, 9, swell(3.8, 0.5, 0.5), rgb(this.dark ? '#7a1420' : '#e8505a'), a); } }
  over(R) {
    const t = this.time, { INK } = this; if (R.tear > 0.05) for (const s of [-1, 1]) { const q = (t * 0.7 + (s > 0 ? 0.5 : 0)) % 1, x = s * (this.ex + 6), y0 = this.ey + 38, y = y0 + q * 62, a = R.tear * smooth(0, 0.12, q) * smooth(1, 0.85, q); this.frame(0, 0); this.line(x, y0 - 4, x + s * 5, y, () => 6, rgb('#d6f0ff'), R.tear * 0.42); this.frame(x + s * 5, y); this.drop(0, 0, 11, rgb('#4aa3e8'), a * 0.9); this.drop(0, 0.4, 8.8, rgb('#a6dcff'), a); this.oval(-3, 2, 2.6, 3.2, WHITE, 0.9 * a, 0.9 * a, 0, 10); }
    if (R.sweat > 0.1) { this.frame(150, -84 + (t * 22 % 34)); const a = clamp(R.sweat); this.drop(0, 0, 17, INK, a); this.drop(0, 0.6, 13.5, rgb('#8fd4ff'), a); this.oval(-4.5, 3.6, 3, 3.8, WHITE, a, a, 0, 10); }
    if (R.vein > 0.1) { const s = 0.92 + 0.12 * Math.sin(t * 13), a = clamp(R.vein * 1.4); for (let i = 0; i < 4; i++) { this.frame(122, -118, 1, i * PI / 2, s); this.curve(8, 24, 8, 8, 24, 8, 6); this.ink(A, B, 0, 6, () => 7.5, rgb('#e2202c'), a); } }
    if (R.gloom > 0.1) { this.frame(0, 0); for (let i = 0; i < 7; i++) this.line(-108 + i * 36, -150, -108 + i * 36, -104 + (i % 3) * 14, swell(4.6, 0.6, 0), rgb('#3b3f78'), R.gloom * 0.55); }
  }
  /** Redraw everything for rig R. Far away the lines are simpler and a little bolder, so a face still reads. */
  update(R, time, hi = true) { const thin = this.thin; if (!hi) this.thin *= 1.18; this.start(hi); this.time = time; this.under(R); this.nose(R); this.mouth(R); this.eye(-1, R); this.eye(1, R); this.top = this.m; this.brows(R); this.over(R); this.thin = thin; this.finish(R, this.HD, this.oy, skinWeights); const sn = this.seen; this.coat.visible = hi && this.m > this.top && sn[0] + sn[1] > 0.02; this.own.uSeen.value.set(sn[0], sn[1]); this.geo2.setDrawRange(this.top, this.m - this.top); }
}
/** How strongly each skin push is on for this rig. Shared by the skin mesh and the features. */
export const skinWeights = (R, out = f32(MORPHS.length)) => { out[0] = R.jaw * (1 - R.press * 0.5); out[1] = R.puff; out[2] = Math.max(R.chkL, R.mL * 0.35); out[3] = Math.max(R.chkR, R.mR * 0.35); out[4] = R.nose; out[5] = R.pout; out[6] = (R.brL + R.brR) / 2; return out; };
