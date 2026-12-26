// The drawn face. Eyes, brows, nose and mouth are clean cartoon drawings, made fresh from the rig and laid on the
// curved head by the pen (pen.js). Nothing here is modelled: a mood changes the drawing, not the skull.
import * as THREE from 'three';
import { lerp, clamp, smooth, rgb, mix } from './geo.js';
import { NOSES, MORPHS, JAW } from './head.js';
import { EYES, BROWS, MOUTHS, LASHES, LINERS, SHADOWS, PX } from './paint.js';
import { toon, PLAIN } from './toon.js';
import { Pen, PI, NONE, WHITE, f32, dim, rand, swell, A, B, C, D } from './pen.js';

const X = f32(40), U = f32(40), L = f32(40), O = f32(40), LX = f32(64), LY = f32(64), MX = f32(40), IU = f32(40), IL = f32(40), OU = f32(40), OL = f32(40);
/** The larger of two numbers, with the corner between them rounded over k. */
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };

/** Flat colour on top of the house cel shading, plus the iris: flat shapes with crisp edges, drawn inside the white of the eye. */
function faceMaterial(own) {
  const m = toon({ side: THREE.DoubleSide, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor }, { rim: 0, clear: 0.2 }), base = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    base(s); Object.assign(s.uniforms, own); if (PLAIN.on) return;
    // each point is drawn a few millimetres nearer along the line of sight: same place on the picture, never lost under the curve of the cheek
    s.vertexShader = 'attribute vec4 eye;\nvarying vec4 vEye;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvEye = eye;').replace('#include <project_vertex>', '#include <project_vertex>\nmvPosition.xyz *= 1.0 - 0.0045 / max( length( mvPosition.xyz ), 0.05 ); gl_Position = projectionMatrix * mvPosition;');
    s.fragmentShader = 'uniform vec3 uIrisL, uIrisR; uniform vec4 uHi; varying vec4 vEye;\nfloat irH( float x ) { return fract( sin( x * 127.1 + 3.7 ) * 43758.5453 ); }\nfloat irN( float x, float n ) { float i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f ); return mix( irH( mod( i, n ) ), irH( mod( i + 1.0, n ) ), f ); }\n' + s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize( vNormal );').replace('#include <color_fragment>', `#include <color_fragment>
if ( vEye.w > 0.5 ) {
  float kk = floor( vEye.w - 0.5 ), side = mod( kk, 2.0 ), form = floor( kk / 2.0 + 0.01 ), sx = 1.0 - 2.0 * side; vec2 e = vEye.xy; float r = length( e ), aa = clamp( fwidth( r ) * 0.8, 0.002, 0.5 ); vec3 ic = side > 0.5 ? uIrisR : uIrisL; float lit = vColor.r;
  float turn = atan( e.y, e.x ) / 6.28318 + 0.5, near = 1.0 - smoothstep( 0.03, 0.09, aa ), spokes = irN( turn * 46.0, 46.0 ) * 0.6 + irN( turn * 97.0, 97.0 ) * 0.4; float pq = vEye.z;
  vec3 c = mix( ic * 0.4, ic * 1.12, smoothstep( -0.75, 0.6, e.y ) );
  c *= 1.0 + near * ( spokes - 0.5 ) * 0.95 * smoothstep( pq * 0.9, pq + 0.22, r ) * ( 1.0 - smoothstep( 0.78, 0.98, r ) );
  c = mix( c, ic * 1.35 + vec3( 0.05, 0.034, 0.012 ), 0.5 * exp( -pow( ( r - pq - 0.1 - 0.05 * spokes ) / 0.085, 2.0 ) ) * ( 0.45 + 0.55 * smoothstep( -0.5, 0.4, e.y ) ) );
  c = mix( c, ic * 1.5 + vec3( 0.045 ), 0.62 * ( 1.0 - smoothstep( 0.45, 1.05, length( ( e - vec2( 0.0, 0.58 ) ) / vec2( 0.62, 0.34 ) ) ) ) );
  c = mix( c, ic * 0.12, smoothstep( 0.76, 0.96, r ) );
  float pr = vEye.z, pd = form > 0.5 && form < 1.5 ? length( e / vec2( pr * 0.34, min( 0.92, pr * 1.55 ) ) ) : r / pr; c = mix( vec3( 0.0075, 0.0037, 0.0048 ), c, smoothstep( 0.93 - aa / pr, 1.05 + aa / pr, pd ) );
  if ( form > 1.5 ) { vec2 q = abs( e - vec2( 0.0, 0.03 ) ); float st = sqrt( q.x ) + sqrt( q.y ); c = mix( vec3( 1.0 ), c, smoothstep( 0.5, 0.56, st ) ); }
  float hs = max( uHi.y, 0.01 ), h1 = 9.0, h2 = 9.0;
  if ( uHi.x < 0.5 ) h1 = 9.0;
  else if ( uHi.x < 1.5 ) h1 = length( e - vec2( -0.3 * sx, -0.36 ) ) / ( 0.2 * hs );
  else if ( uHi.x < 2.5 ) { h1 = length( e - vec2( -0.32 * sx, -0.36 ) ) / ( 0.2 * hs ); h2 = length( e - vec2( 0.34 * sx, 0.2 ) ) / ( 0.105 * hs ); }
  else if ( uHi.x < 3.5 ) { vec2 q = abs( e - vec2( -0.06 * sx, -0.32 ) ) / ( vec2( 0.17, 0.2 ) * hs ); h1 = pow( pow( q.x, 6.0 ) + pow( q.y, 6.0 ), 1.0 / 6.0 ); }
  else if ( uHi.x < 4.5 ) { h1 = length( ( e - vec2( -0.05 * sx, -0.44 ) ) / ( vec2( 0.42, 0.13 ) * hs ) ); }
  else { vec2 q = abs( e - vec2( -0.26 * sx, -0.32 ) ) / ( 0.34 * hs ); h1 = ( sqrt( q.x ) + sqrt( q.y ) ); h1 *= h1; h2 = length( e - vec2( 0.34 * sx, 0.2 ) ) / ( 0.09 * hs ); }
  c = mix( vec3( 1.0 ), c, smoothstep( 1.0 - aa * 4.0, 1.0 + aa * 4.0, h1 ) ); c = mix( vec3( 1.0 ), c, smoothstep( 1.0 - aa * 8.0, 1.0 + aa * 8.0, h2 ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, c * lit, 1.0 - smoothstep( 1.0 - aa, 1.0 + aa, r ) );
}`);
  };
  m.customProgramCacheKey = () => (PLAIN.on ? 'pbPlainFace' : 'pbFace'); return m;
}

const dk_ = f => f.dark;
/** Lid curves of one eye, inner corner to outer corner, in face pixels around the eye's centre.
 *  Fills X, U (upper lid now), L (lower lid) and O (upper lid when open). */
export function lids(look, side, R, n = 24) {
  const E = look.eyes, S = EYES[E.style], F = S[10] || NONE, k = lerp(0.84, 1.5, E.size), tall = lerp(0.62, 1.38, E.h ?? 0.5), as = (E.asym || 0) + (F.asym || 0), low = side > 0 ? 1 - 0.42 * as : 1, w = S[1] * 256 * k * lerp(0.76, 1.26, E.w ?? 0.5), hu = S[2] * 256 * k * low * tall, hl = S[3] * 256 * k * tall * (side > 0 ? 1 - 0.12 * as : 1);
  const s = side > 0 ? 'L' : 'R', o = R['lid' + s], sq = R['sq' + s], ba = R['ba' + s] || 0, an = clamp(-ba - 0.12), wo = clamp(ba * 0.9 - 0.15), droop = ((E.lid ?? 0.5) - 0.5) * 0.9, au = Math.log(0.5) / Math.log(S[4]), al = Math.log(0.5) / Math.log(S[6]), wide = 1 + Math.max(0, o - 1) * 0.75, m = clamp(o);
  const bump = (t, a, b) => { const v = Math.max(0, Math.sin(PI * t ** a)); return F.poly ? Math.min(1, v * 1.35) ** b * 0.92 : v ** b; };
  for (let i = 0; i <= n; i++) {
    const t = i / n; X[i] = lerp(-w, w, t); L[i] = (hl * (1 - 1.15 * sq) - (sq > 0.5 ? (sq - 0.5) * 26 * k : 0)) * bump(t, al, S[7]); let y = -hu * wide * bump(t, au, S[5]) + droop * hu * 0.9 * t * bump(t, 0.6, 0.6);
    // the brow leans on the lid: anger presses its inner end down, worry lets its outer end hang
    if (an > 0.01) y = smax(y, -hu * wide * lerp(1.1 - 1.02 * an, 1.12, t), 9 * k); if (wo > 0.01) y = smax(y, -hu * wide * lerp(1.12, 1.1 - 0.92 * wo, t), 9 * k);
    O[i] = Math.min(y, L[i]); U[i] = lerp(L[i], O[i], m);
  }
  return { n, w, hu, hl, k, F, S, o, sq, tilt: S[8] + (E.tilt - 0.5) * 0.75, low: as * side > 0 ? 5 * as : 0 };
}

export class Face extends Pen {
  constructor() { const own = { uIrisL: { value: new THREE.Color() }, uIrisR: { value: new THREE.Color() }, uHi: { value: new THREE.Vector4(2, 1, 0, 0) } }; super(faceMaterial(own)); this.own = own; }
  /** New look or new head: work out everything that does not move. */
  set(look, HD, oy) {
    this.look = look; this.HD = HD; this.oy = oy; const dk = parseInt(look.skin.slice(1, 3), 16) < 120, E = look.eyes, M = look.makeup; this.skin = rgb(look.skin); this.INK = dk ? [0.0061, 0.0021, 0.0027] : mix('#1d1114', look.skin, 0.02); this.dark = dk; this.thin = lerp(5.6, 14.2, look.ink);
    /** Skin with ink in it: for the quiet lines of nose, lids and folds. */
    this.soften = k => mix(dim(this.skin, dk ? 0.5 : 0.66), this.INK, k); this.warm = rgb(dk ? '#b2402f' : '#ff5a4d'); this.hair = look.brows.color === 'hair' ? mix(look.hair.color, '#1d1114', 0.22) : rgb(look.brows.color); if (M.brow > 0) this.hair = mix(this.hair, '#1d1114', M.brow * 0.65);
    const iris = c => (M.lens.amt > 0 ? mix(c, M.lens.color, M.lens.amt) : rgb(c)); this.own.uIrisL.value.setRGB(...iris(E.color2 || E.color), THREE.LinearSRGBColorSpace); this.own.uIrisR.value.setRGB(...iris(E.color), THREE.LinearSRGBColorSpace); this.own.uHi.value.set((E.shine ?? 0.5) < 0.02 ? 0 : (E.hi ?? 1) + 1, lerp(0.55, 1.45, E.shine ?? 0.5), 0, 0); this.ex = HD.round(HD.eyeX, HD.eyeY) * PX; this.ey = -HD.eyeY * PX; this.geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, oy, 0), 0.7 * HD.hs);
  }

  eye(side, R) {
    const { look, INK, skin, hi } = this, E = look.eyes, M = look.makeup, e = lids(look, side, R, hi ? 24 : 12), { n: N, w, hu, hl, k, F, S, o, sq } = e, s = side > 0 ? 'L' : 'R', q5 = k ** 0.5, at = t => Math.round(t * N); this.frame(side * this.ex, this.ey + e.low, side, -e.tilt);
    const th = this.thin * (F.line || 1) * q5, sh = SHADOWS[M.shadow.style], amt = M.shadow.amt, c1 = rgb(M.shadow.c1), c2 = rgb(M.shadow.c2), shut = o < 0.1, fold = this.soften(0.42);
    if (F.deep || F.hood) this.ink(X, O, 1, N - 1, swell(17 * k, 0, 0), dim(skin, 0.72), 0.5, { dy: -9 * k });
    // eyeshadow lies between the lid and the brow and fades upwards
    if (sh[3] && amt > 0) {
      const Q = sh[3], big = (Q.big || 1) * 256 * 0.13 * k, lidc = Q.grad || Q.big ? c2 : c1; for (let i = 0; i <= N; i++) { const t = i / N; A[i] = X[i] * 1.12 + 7 * t; B[i] = Math.min(U[i], O[i] * 0.4) - big * Math.sin(PI * clamp(t * 0.86 + 0.09)) ** 0.7 * lerp(0.7, 1.15, t); }
      let a0 = -1, b0 = -1, d0 = -1; for (let i = 0; i <= N; i++) { const t = i / N, cc = Q.split ? mix(c1, c2, smooth(0.42, 0.58, t)) : lidc, ct = Q.split ? cc : c1, a = this.v(A[i], B[i], ct, 0), b = this.v(lerp(A[i], X[i], 0.42), lerp(B[i], U[i], 0.42), ct, amt * 0.72), d = this.v(X[i], U[i] + 4, cc, amt); if (i) { this.t(a0, b0, a); this.t(b0, b, a); this.t(b0, d0, b); this.t(d0, d, b); } a0 = a; b0 = b; d0 = d; }
      if (Q.shim) this.oval(0, -hu * lerp(0.6, 1, o) - big * 0.35, w * 0.7, big * 0.4, rgb('#fff6e0'), 0.5 * amt, 0); if ((Q.glit || M.lidGlitter > 0) && hi) { const r = rand(9), n = (Q.glit ? 26 : 0) + M.lidGlitter * 26; for (let i = 0; i < n; i++) { const j = Math.min(N, r() * N | 0), v = r() ** 0.7; this.star(lerp(A[j], X[j], v), lerp(B[j], U[j], v), 1.8 + r() * 3, i % 3 ? WHITE : rgb('#fff3c4'), 0.85, 4, 0.3); } }
      if (Q.under) this.ink(X, L, at(0.12), N, swell(13 * k, 0, 0.3), c2, amt * 0.6 * Q.under, { dy: 6 }); if (Q.drip) for (const [q, l] of [[0.35, 26], [0.55, 40], [0.72, 22]]) { const j = at(q); this.line(X[j], L[j], X[j], L[j] + l, t => lerp(7, 2.5, t), c2, amt * 0.85); }
    } else if (M.lidGlitter > 0 && hi) { const r = rand(9); for (let i = 0; i < M.lidGlitter * 26; i++) { const j = Math.min(N, r() * N | 0); this.star(X[j], U[j] - r() * 24 * k, 1.8 + r() * 3, i % 3 ? WHITE : rgb('#fff3c4'), 0.85, 4, 0.3); } }
    // the lid itself: a shade warmer than the face, deepest along the lashes, with a little light on its curve
    if (!F.solid && F.crease !== 0) {
      const up = (F.hood ? 5 : 10) * k + th * 0.35, lidc = mix(dim(skin, dk_(this) ? 0.74 : 0.8), '#a8432f', dk_(this) ? 0.08 : 0.12); let a0 = -1, b0 = -1; for (let i = 1; i < N; i++) { const t = i / N, q = Math.sin(PI * t) ** 0.6, a = this.v(X[i] * 1.02, O[i] - up * q, lidc, 0.1 * q), b = this.v(X[i], Math.max(U[i], O[i]), lidc, 0.62 * q); if (a0 >= 0) { this.t(a0, b0, a); this.t(b0, b, a); } a0 = a; b0 = b; }
      if (hi && o > 0.4) this.ink(X, O, at(0.34), at(0.66), swell(3.4 * q5, 0, 0), mix(skin, '#fff4e8', 0.5), 0.4, { dy: -up * 0.52 });
    }
    // the fold above the lid
    if (F.crease !== 0 && !F.solid) this.ink(X, O, at(0.08), N, t => th * 0.36 * Math.sin(PI * Math.min(1, t * 0.86 + 0.04)) ** 1.3, fold, 0.92, { dy: -(F.hood ? 5 : 10) * k - th * 0.35 + 5 * (1 - clamp(o)) - Math.max(0, o - 1) * 4 });
    const bag = clamp((look.details.bags || 0) + (F.bag || 0) * 0.6 + R.gloom * 0.8); if (bag > 0.02) { this.ink(X, L, 2, N - 1, swell(17 * k, 0, 0), mix(skin, '#5a2f52', 0.6), bag * 0.3, { dy: 12 * k }); for (let i = 0; i <= N; i++) A[i] = Math.max(L[i], 0) * 0.6; this.ink(X, A, at(0.2), at(0.85), swell(th * 0.3, 0, 0), fold, bag * 0.8, { dy: 17 * k + 3 }); }
    if (R.heart > 0.5 || R.star > 0.5 || R.swirl > 0.5) { const z = Math.min(Math.max(w * 0.95, 34 * k), 58) * (0.94 + 0.06 * Math.sin(this.time * 7)); this.frame(side * this.ex, this.ey, 1); if (R.swirl > 0.5) { for (let i = 0; i <= 44; i++) { const a = i * 0.38 + this.time * 3 * side, r = i / 44 * z; A[i] = Math.cos(a) * r; B[i] = Math.sin(a) * r; } this.ink(A, B, 0, 44, () => th * 0.8, INK); } else if (R.heart > 0.5) { this.heart(0, 0, z * 1.16, INK); this.heart(0, 0, z, rgb('#ff2f5e')); this.oval(-z * 0.4, -z * 0.36, z * 0.2, z * 0.13, WHITE, 0.9, 0.9, -0.6); } else { this.star(0, 0, z * 1.28, INK, 1, 5, 0.54); this.star(0, 0, z * 1.02, rgb('#ffc21a'), 1, 5, 0.52); this.oval(-z * 0.26, -z * 0.24, z * 0.16, z * 0.1, WHITE, 0.9, 0.9, -0.6); } return; }
    const gx = R['gx' + s] * side, gy = -R['gy' + s];
    if (F.solid) {
      if (!shut) { const oy = Math.min(1.15, o), cx = gx * w * 0.35, cy = gy * hu * 0.2, rx = w * (E.iris * 0.5 + 0.75), ry = hu * oy * (1 - sq * 0.4), g = lerp(0.5, 1.3, E.shine ?? 0.5); this.oval(cx, cy, rx, ry, INK, 1, 1, 0, 26); this.oval(cx - 0.28 * w * side, cy - hu * 0.36 * oy, w * 0.27 * g, hu * 0.21 * oy * g, WHITE); }
    } else if (!shut) {
      // the white of the eye, in two flat tones, with the iris drawn into the same patch so the lids always cover it
      const ir = 0.116 * 256 * k * lerp(0.62, 1.34, E.iris) * S[9], ry = ir * (F.tall || 1), ix = clamp(gx * w * 0.46, -(w - ir * 0.62), w - ir * 0.62), iy = lerp(-hu, hl, 0.5) * 0.45 + gy * (hu + hl) * 0.24, pr = lerp(0.28, 0.68, E.pupil) * (1 + R.pup * 0.35), kind = 1 + (side > 0 ? 0 : 1) + (F.slit ? 2 : F.star ? 4 : 0), W = rgb('#fffaf2'), V = [0, 0.13, 0.36, 1], lit = [0.6, 0.76, 0.985, 1], row = this.n;
      for (let r = 0; r < 4; r++) for (let i = 0; i <= N; i++) { const y = lerp(U[i], L[i], V[r]), q = lit[r] * (1 - 0.2 * Math.abs(i / N * 2 - 1) ** 3); this.v(X[i], y, [W[0] * q, W[1] * q * lerp(0.95, 1, q), W[2] * q * lerp(1.0, 0.98, q)], 1, 0, (X[i] - ix) / ir, (y - iy) / ry, pr, kind); if (r && i) { const b = row + r * (N + 1) + i; this.t(b - N - 2, b - 1, b - N - 1); this.t(b - N - 1, b - 1, b); } }
      if (hi) { const pk = mix(skin, '#d9605c', 0.45), n3 = at(0.13); let a0 = -1, b0 = -1; for (let i = 0; i <= n3; i++) { const z = (i / n3) ** 2, a = this.v(X[i], lerp(U[i], L[i], 0.12), pk, 0.95 * (1 - z)), b = this.v(X[i], L[i], pk, 0.95 * (1 - z)); if (a0 >= 0) { this.t(a0, b0, a); this.t(b0, b, a); } a0 = a; b0 = b; } this.ink(X, L, at(0.14), at(0.92), swell(1.9 * q5, 0.3, 0.3), mix(skin, '#fff0e6', 0.4), 0.6, { dy: -1.2 * q5 }); }
      if (R.tear > 0.2) { for (let i = 0; i <= N; i++) A[i] = Math.max(U[i], L[i] - 8 * k * R.tear); this.band(X, A, L, 1, N - 1, rgb('#bfe6ff'), rgb('#e8f6ff'), 0.85); }
    }
    // lower lid: a light line under the outer half only
    const LN = LINERS[M.liner.style], Q = LN[4] || NONE, lc = rgb(M.liner.color), low = E.low ?? 0.5; if (!F.solid && !shut) { this.ink(X, L, F.low ? 0 : at(lerp(0.7, 0.2, low)), N, t => th * Math.max(F.low || 0, lerp(0.16, 0.6, low)) * lerp(0.12, 1, t ** 0.7), INK); if (!F.low && hi) this.ink(X, L, 0, at(0.2), t => th * 0.3 * (1 - t), INK); } if (Q.lower && !shut) this.ink(X, L, Q.lower > 1 ? 0 : at(0.2), N, t => th * 0.7 * Q.lower * lerp(0.5, 1, t), lc, M.liner.amt);
    // lashes stand behind the lid line, one by one, and swing down with it
    const La = LASHES[M.lash.style]; if (La[1] && !(F.solid && shut)) {
      const [, n, len, bw, curl, fan, from, to, nl, lx = NONE] = La, ll = len * lerp(0.5, 1.5, M.lash.len) * q5, cl = curl * lerp(0.2, 1.8, M.lash.curl ?? 0.5), thick = lerp(0.6, 1.5, M.lash.thick ?? 0.5), sw = smooth(0.08, 0.6, o), r = rand(M.lash.style * 7 + 3), lash = rgb(M.lash.color), one = (px, py, t, l, dn, b2) => { const a = dn ? lerp(2.0, 0.62, t) : lerp(lerp(2.2, 0.6, t), lerp(-2.25, lerp(-1.2, -0.12, fan), t ** 1.15), sw), d0 = Math.cos(a), d1 = Math.sin(a), up_ = dn ? 1.57 : lerp(1.57, -1.57, sw), a2 = a + (up_ - a) * clamp(cl * 0.62, 0, 1), e0 = Math.cos(a2), e1 = Math.sin(a2), tx = px + d0 * l * 0.6 + e0 * l * 0.46, ty = py + d1 * l * 0.6 + e1 * l * 0.46, g = hi ? 7 : 3; this.bez(px, py, px + d0 * l * 0.42, py + d1 * l * 0.42, tx - e0 * l * 0.3, ty - e1 * l * 0.3, tx, ty, g); this.ink(A, B, 0, g, q => b2 * thick * (1 - q) ** 1.05 + 0.2, lash, 1, { lift: l * 0.00022, cut0: 0 }); };
      for (let i = 0; i < n; i++) { let t = n > 1 ? lerp(from, to, i / (n - 1)) : to; if (lx.clump) t = lerp(from, to, (Math.floor(i / lx.clump) + 0.5) / Math.ceil(n / lx.clump)); const j = clamp(at(t), 0, N), px = F.solid ? w * lerp(0.2, 0.95, t) : X[j] + (t > 0.985 ? 5 * q5 : 0), py = F.solid ? -hu * Math.cos(t * 1.2) * o : U[j], q = lx.clump ? t + ((i % lx.clump) / (lx.clump - 1) - 0.5) * 0.34 : t; one(px, py, clamp(q), ll * (lx.ramp ? lerp(1 - lx.ramp * 0.45, 1.1, t) : 0.85 + 0.15 * Math.sin(t * 3)) * (lx.wisp ? 0.55 + 0.65 * r() : i % 2 ? 1.04 : 0.78 + 0.1 * r()), 0, bw * q5); }
      if (nl && !shut) for (let i = 0; i < nl; i++) { const t = lerp(0.42, 0.95, i / (nl - 1 || 1)), j = at(t); one(X[j], L[j], t, ll * (0.3 + 0.12 * (i % 2)) * (lx.low || 1), 1, bw * 0.5); }
    }
    // upper lid: one pen line from the inner corner, over the eye and out past the outer corner
    if (F.solid) { if (shut) { for (let i = 0; i <= N; i++) { A[i] = X[i] * 1.5; B[i] = Math.sin(i / N * PI) * hl * 0.25 * (sq > 0.5 ? -1 : 1); } this.ink(A, B, 0, N, t => th * lerp(0.5, 1, t), INK); } return; }
    let j = 0; const put = (x, y) => { LX[j] = x; LY[j++] = y; }, fl = 19 * q5 * lerp(0, 2, E.corner ?? 0.5) * (F.flick ?? 1), a0 = F.flat ? 0.7 : 0.26; put(X[0] - 4 * q5, U[0] + 3 * q5); for (let i = 0; i <= N; i++) put(X[i], U[i]); if (fl > 1) { put(X[N] + fl * 0.34, U[N] - fl * 0.06); put(X[N] + fl * 0.7, U[N] - fl * 0.24); put(X[N] + fl, U[N] - fl * 0.5); } const z = (N + 1) / (j - 1);
    this.ink(LX, LY, 0, j - 1, t => th * lerp(a0, 1.1, smooth(0, 0.62, t)) * (t > z ? (1 - (t - z) / (1 - z || 1)) * 0.94 + 0.03 : 1), INK);
    if (LN[1]) {
      const lt = LN[1] * lerp(4, 13, M.liner.amt), wl = LN[2] || 0, wx = wl * w, wy = -LN[3] * wl * w * 1.2, ox = X[N], oy = U[N]; if (Q.smudge) this.ink(X, U, 1, N, swell(lt * 2.6, 0.2, 0.4), lc, 0.4, { dy: -5 }); this.ink(X, U, 0, N, t => lt * lerp(Q.inner ? 0.8 : 0.2, 1.15, t), lc, 1, { dy: -lt * 0.3 });
      const wing = (dy, q) => { A[0] = X[N - 3]; B[0] = U[N - 3] - lt * 0.4 + dy; A[1] = X[N - 1]; B[1] = U[N - 1] - lt * 0.3 + dy; const n = this.bez(ox - 1, oy - lt * 0.1 + dy, ox + wx * 0.35 * q, oy + dy, ox + wx * 0.7 * q, oy + wy * 0.6 * q + dy, ox + wx * q, oy + wy * q + dy, 8, 2); this.ink(A, B, 0, n, t => lt * 1.3 * (1 - t) ** 0.8 + 0.4, lc); }; if (wl > 0.05) { wing(0, 1); if (Q.double) wing(lt * 1.1 + 6, 0.72); }
      if (Q.inner) this.line(X[0] + 5, U[0], X[0] - 9 * k, U[0] + 5 * k, t => lt * lerp(0.7, 0.1, t), lc); if (Q.graphic) { const i0 = at(0.12); for (let i = i0; i <= N; i++) { A[i - i0] = X[i] * 1.03; B[i - i0] = O[i] - 18 * k; } A[N - i0 + 1] = ox + wx; B[N - i0 + 1] = oy + wy - 12 * k; this.ink(A, B, 0, N - i0 + 1, swell(lt * 0.75, 0.1, 0.2), lc); }
    }
  }

  brows(R) {
    const { look, HD, hi, skin } = this, bk = look.brows, S = BROWS[bk.style], F = S[7] || NONE, col = this.hair, str = look.makeup.brow, ends = []; if (S[1]) {
      const th = lerp(0.6, 1.75, bk.thick) * (1 + str * 0.25), al = F.fade || (F.soft ? 0.9 : 1);
      for (const side of [-1, 1]) {
        const e = lids(look, side, REST, 6), s = side > 0 ? 'L' : 'R', lift = ((bk.lift ?? 0.5) - 0.5) * side * 2, up = R['br' + s] + Math.max(0, lift) * 0.9, an = R['ba' + s], len = S[3] * 256 * lerp(0.85, 1.5, bk.len ?? 0.5), gap = (F.gap || 0) * 256 + ((bk.gap ?? 0.5) - 0.5) * 60, open = Math.max(0, R['lid' + s] - 1) * 0.75 * e.hu, y0 = this.ey - e.hu - lerp(0.05, 0.21, bk.y) * 256 - (F.up || 0) * 256 - up * 27 + R.bs * 5 + Math.max(0, -an) * 5 - open, rot = S[6] + (bk.tilt - 0.5) * 0.8 - an * 0.4, arch = S[4] + (bk.arch - 0.5) * 24 + up * 5, ap = Math.log(0.5) / Math.log(S[5]);
        this.frame(side * (this.ex + gap - R.bs * 10), y0, side);
        // the brow turns around its own middle, so an angry brow tips instead of flying off
        const mid = t => { const x = lerp(-len, len, t); return [x, -arch * Math.max(0, Math.sin(PI * clamp(t) ** ap)) - rot * x - (an > 0 ? 9 : 5) * an * (1 - t) ** 2]; };
        const W = t => th * (F.block ? lerp(S[1], S[2], t) : lerp(S[1], S[2], t ** 0.8) * (F.round ? Math.min(1, 0.72 + t * 3) : 1) * Math.min(1, 0.1 + (1 - t) * lerp(3.2, 6, S[2] / S[1])));
        // the body of the brow, cut by any slits. It is faint where it starts, so the hairs make the edge
        const cuts = [...(F.slit || []), 2], g = 3.4 / len, bare = F.block ? 0.86 : F.soft ? 0.5 : 0.7; let t0 = 0; for (const c of cuts) { const t1 = c > 1 ? 1 : c - g, n = Math.max(2, Math.round((t1 - t0) * (hi ? 22 : 10))); for (let i = 0; i <= n; i++) { const p = mid(lerp(t0, t1, i / n)); A[i] = p[0]; B[i] = p[1]; } const a = t0, w0 = W(a) * 0.5; this.ink(A, B, 0, n, t => W(lerp(a, t1, t)) * (hi ? 0.9 : 1), col, hi ? Math.min(al, 0.94) : al, { cut0: a > 0 ? 4 : F.round ? undefined : -w0 * (F.block ? 0.12 : 0.34), cut1: c <= 1 ? 4 : F.block ? W(1) * 0.12 : undefined, fade: hi ? t => smooth(-0.02, lerp(0.42, 0.24, bare), lerp(a, t1, t)) : null }); t0 = c + g; }
        const [hx, hy] = mid(0); ends.push([this.M[0] * hx + this.M[1] * hy + this.M[4], this.M[2] * hx + this.M[3] * hy + this.M[5]]);
        // brow hairs, one at a time: upright at the inner end, leaning outwards along the arch, lying flat and downwards at the tail
        if (hi && !F.fade) {
          const r = rand(4 + bk.style * 3 + (side > 0 ? 0 : 1)), bushy = F.hairs || 0.5, n = Math.round(44 + 24 * bushy), pale = mix(col, skin, 0.22), deep = dim(col, 0.72), cutAt = t => (F.slit || []).some(c => Math.abs(t - c) < g * 1.6);
          for (let i = 0; i < n; i++) {
            const t = clamp(((i + r() * 0.9) / n) ** 1.12 * 0.97 + (r() - 0.5) * 0.09 * smooth(0.3, 0, i / n), 0, 0.97); if (cutAt(t) || cutAt(t + 0.05)) continue; const [x, y] = mid(t), [x2, y2] = mid(Math.min(1, t + 0.03)), slope = Math.atan2(y2 - y, x2 - x), h = W(t) / 2, low = i % 3 !== 1, grow = lerp(-1.12, -0.14, smooth(0, 0.5, t)) + (low ? 0 : 0.5 * smooth(0.25, 0.8, t)) + (r() - 0.5) * lerp(0.6, 0.24, smooth(0, 0.3, t)), dir = slope + grow, l = h * lerp(1.15, 1.7, smooth(0, 0.4, t)) * lerp(0.75, 1.15, r()) * lerp(0.7, 1, smooth(0, 0.2, t)) + 3.5, y1 = y + h * (t < 0.16 ? lerp(0.85, -0.6, r()) : low ? lerp(0.75, 0.1, r()) : lerp(-0.1, -0.8, r())), bend = dir + 0.5 * smooth(0, 0.5, t) + 0.14, cx = Math.cos(dir), cy = Math.sin(dir), ex = Math.cos(bend), ey = Math.sin(bend);
            this.curve(x, y1, x + cx * l * 0.55, y1 + cy * l * 0.55, x + cx * l * 0.55 + ex * l * 0.5, y1 + cy * l * 0.55 + ey * l * 0.5, 4); this.ink(A, B, 0, 4, q => lerp(1.3, 2.1, th / 1.75) * lerp(0.7, 1, smooth(0, 0.25, t)) * (1 - q ** 1.8) + 0.25, i % 4 === 2 ? pale : i % 4 ? col : deep, al * (i % 4 === 2 ? 0.75 : 0.95) * lerp(0.55, 1, smooth(0, 0.16, t)), { cut0: 0 });
          }
        }
      }
      if (F.uni) { this.frame(0, 0); const r = rand(3); for (let i = 0; i < 13; i++) { const t = r(), x = lerp(ends[0][0], ends[1][0], t), y = lerp(ends[0][1], ends[1][1], t) + 5 * Math.sin(t * PI); this.line(x - 3, y + 6, x + 3, y - 8, q => 3.6 * (1 - q * 0.8), col); } }
    }
    const f = clamp(R.bs * 1.1 + look.details.wrinkles * 0.4 - 0.1); if (f > 0.1) { this.frame(0, this.ey - 32); for (const s of [-1, 1]) { this.bez(s * 12, -24 * f, s * 6, -13, s * 6, -3, s * 12, 11, 10); this.ink(A, B, 0, 10, swell(this.thin * 0.42, 0, 0), this.soften(0.6), f); } }
  }

  /** Noses are a few pen marks in a darker skin colour. */
  nose(R) {
    const { look, HD, skin } = this, N = look.nose, S = NOSES[N.style][1], size = lerp(0.6, 1.4, N.size ?? 0.5), w = 25 * S.W * lerp(0.62, 1.38, N.width) * size, l = 40 * S.L * lerp(0.6, 1.4, N.height) * size, th = this.thin * lerp(0.3, 0.86, N.line ?? 0.5) * lerp(0.85, 1.1, size), c = (N.color ?? 'auto') === 'auto' ? this.soften(0.42) : rgb(N.color), k = S.ink, y = -(HD.tipY - 0.0165) * PX, up = -R.nose * 3; this.frame(((N.x ?? 0.5) - 0.5) * 70, y + up, 1, ((N.tilt ?? 0.5) - 0.5) * 0.9);
    const ln = (P, a = 0.16, b = 0.16, m = 1, al = 1) => this.trace(P, swell(th * m, a, b), c, al), shade = (x, y, rx, ry, a) => this.oval(x, y, rx, ry, dim(skin, 0.72), a, 0, 0, 18), light = (x, y, rx, ry, r = 0) => this.oval(x, y, rx, ry, mix(skin, '#ffffff', 0.55), 0.85, 0.85, r, 14);
    switch (k) {
      case 'button': ln([[-w * 0.44, -w * 0.06], [-w * 0.2, w * 0.17], [w * 0.2, w * 0.17], [w * 0.44, -w * 0.06]]); break;
      case 'round': ln([[-w * 0.46, -w * 0.42], [-w * 0.6, w * 0.02], [-w * 0.22, w * 0.3], [w * 0.24, w * 0.28], [w * 0.52, w * 0.02]], 0.1, 0.2); break;
      case 'point': ln([[w * 0.06, -l * 0.95], [-w * 0.2, -l * 0.4], [-w * 0.62, -w * 0.06], [-w * 0.42, w * 0.16], [w * 0.26, w * 0.12]], 0.04, 0.1); break;
      case 'wide': ln([[-w * 0.42, w * 0.02], [-w * 0.18, w * 0.18], [w * 0.18, w * 0.18], [w * 0.42, w * 0.02]], 0.12, 0.12); for (const s of [-1, 1]) ln([[s * w * 0.62, -w * 0.3], [s * w * 0.84, -w * 0.1], [s * w * 0.7, w * 0.1]], 0.1, 0.2, 0.86); break;
      case 'slim': ln([[-w * 0.34, -l * 0.72], [-w * 0.42, -l * 0.3], [-w * 0.5, w * 0.02], [-w * 0.16, w * 0.22], [w * 0.3, w * 0.08]], 0.02, 0.1); break;
      case 'up': for (const s of [-1, 1]) this.oval(s * w * 0.28, 0, th * 0.72, th * 0.46, c, 1, 1, s * 0.55, 14); ln([[-w * 0.36, -w * 0.4], [0, -w * 0.58], [w * 0.36, -w * 0.4]], 0, 0, 0.7, 0.8); break;
      case 'hook': ln([[-w * 0.12, -l], [-w * 0.42, -l * 0.5], [-w * 0.52, -w * 0.02], [-w * 0.12, w * 0.4], [w * 0.2, w * 0.14]], 0.03, 0.1); ln([[w * 0.5, -w * 0.18], [w * 0.62, w * 0.04], [w * 0.4, w * 0.14]], 0.1, 0.1, 0.8); break;
      case 'long': ln([[-w * 0.3, -l * 1.3], [-w * 0.3, -l * 0.6], [-w * 0.52, -w * 0.02], [-w * 0.2, w * 0.24], [w * 0.34, w * 0.12]], 0.02, 0.1); break;
      case 'dash': ln([[0, -l * 0.6], [-w * 0.05, 0]], 0.3, 0.7, 1.05); break;
      case 'curve': ln([[-w * 0.06, -l * 0.42], [-w * 0.36, -w * 0.02], [-w * 0.05, w * 0.16], [w * 0.16, w * 0.1]], 0.05, 0.15); break;
      case 'flat': ln([[-w * 0.5, 0], [0, w * 0.08], [w * 0.5, 0]], 0.2, 0.2); break;
      case 'bridge': ln([[-w * 0.36, -l * 1.15], [-w * 0.2, -l * 0.55], [-w * 0.5, w * 0.0], [-w * 0.18, w * 0.24], [w * 0.2, w * 0.2]], 0.02, 0.2); ln([[w * 0.4, -w * 0.22], [w * 0.62, w * 0.02], [w * 0.42, w * 0.16]], 0.08, 0.1, 0.85); break;
      case 'tri': this.shape(0, 0, 24, i => { const a = i / 24 * PI * 2 - PI / 2, q = ((a + PI / 2) % (PI * 2 / 3)) - PI / 3, r = w * 0.5 * Math.min(1, 0.56 / Math.cos(q)); return [Math.cos(a) * r, Math.sin(a) * r * 0.92]; }, dim(skin, 0.74), 1); break;
      case 'dab': shade(0, w * 0.04, w * 0.62, w * 0.44, 0.75); break;
      case 'bulb': for (let i = 0; i <= 14; i++) { const a = lerp(-0.62, PI + 0.62, i / 14); A[i] = Math.cos(a) * w * 0.5; B[i] = -w * 0.14 + Math.sin(a) * w * 0.44; } this.ink(A, B, 0, 14, swell(th, 0.1, 0.1), c); break;
      case 'dots': for (const s of [-1, 1]) this.oval(s * w * 0.32, 0, th * 0.56, th * 0.5, c, 1, 1, 0, 12); break;
      case 'dot': this.oval(0, 0, th * 0.75, th * 0.66, c, 1, 1, 0, 14); break;
      case 'lit': light(-w * 0.1, -w * 0.06, w * 0.17, w * 0.26, 0.5); ln([[w * 0.16, -w * 0.12], [w * 0.2, w * 0.14], [-w * 0.1, w * 0.24]], 0.1, 0.1, 0.9); break;
      default: break;
    }
    if (R.nose > 0.12) { const a = clamp(R.nose * 1.1); for (const [q, b] of [[l * 0.5 + 16, 11], [l * 0.5 + 27, 8]]) { this.curve(-b, -q, 0, -q + 5, b, -q); this.ink(A, B, 0, 10, swell(th * 0.7, 0, 0), c, a); } for (const s of [-1, 1]) ln([[s * w * 0.9, -w * 0.5], [s * w * 1.2, -w * 0.12], [s * w * 1.24, w * 0.35]], 0, 0, 0.75, a); }
  }

  /** The mouth: one pen line, or two when it opens, with flat lips around it if the style or the make-up asks for them. */
  mouth(R) {
    const { look, HD, INK, skin, hi } = this, G = hi ? 28 : 14, M = look.mouth, S = MOUTHS[M.style], F = S[8] || NONE, mk = look.makeup, size = lerp(0.68, 1.32, M.size ?? 0.5), th = this.thin * lerp(0.62, 1.38, M.line ?? 0.5) * lerp(0.9, 1.08, size), y0 = -HD.mouthY * PX, smile = Math.max(0, (R.mL + R.mR) / 2), cu = (M.curve - 0.5) * 1.4, room = (HD.mouthY - HD.chinY) * PX, face = HD.round(HD.atY(HD.mouthY).w * 0.72, HD.mouthY) * PX, ink = (M.color ?? 'auto') === 'auto' ? INK : rgb(M.color);
    const w = Math.min(face, (S[1] * 256 * lerp(0.7, 1.45, M.width) * size * (1 + R.mw * 0.36) + smile * 15) * (1 - R.pout * 0.4)), cL = clamp(S[2] + cu + R.mL + (S[6] > 0 ? S[6] : 0) * 0.8, -1.3, 1.4), cR = clamp(S[2] + cu + R.mR + (S[6] < 0 ? -S[6] : 0) * 0.8, -1.3, 1.4), avg = (cL + cR) / 2, bow = clamp(S[5] + ((M.bow ?? 0.5) - 0.5) * 0.9);
    // how far the lips part: the style's own gap, the jaw, and lifted lips; always leaves a chin
    const drop = JAW * PX * R.jaw, op = clamp((S[7] * (1 - R.press) + R.jaw * 0.62) * 96 * lerp(0.8, 1.15, M.size ?? 0.5) + (R.upL + R.loL) * 6 * (1 - R.press), 0, room * 0.62 + drop), wide = smooth(3, 24, op), full = lerp(0.35, 1.9, M.thick) * size * (1 + R.pout * 0.6) * (1 - R.press * 0.7) * (1 - 0.32 * smile), painted = mk.lip.style > 0, lt = (S[3] || (painted ? 6 : 0)) * full * lerp(0.5, 1.5, M.up ?? 0.5), lb = (S[4] || (painted ? 8 : 0)) * full * lerp(0.5, 1.5, M.lo ?? 0.5), lips = lt + lb > 5, open = op > 4.5, zig = F.zig || R.wob;
    // an open smile is nearly straight along the top and deep below, like a slice of melon
    const K = lerp(12, 24, clamp(w / 78)) * lerp(1, 0.5, wide * (avg > 0 ? 1 : 0.3)), yR = -cR * K, yL = -cL * K, yc = avg * K * 0.55;
    this.frame((F.shift || 0) * 256 + (cL - cR) * 4 + ((M.x ?? 0.5) - 0.5) * 110, y0, 1, ((M.tilt ?? 0.5) - 0.5) * 0.9);
    for (let i = 0; i <= G; i++) {
      const t = i / G, x = lerp(-w, w, t), b = 4 * t * (1 - t), u = Math.abs(2 * t - 1), rest = lerp(yR, yL, t) + (yc - (yR + yL) / 2) * b ** 0.85; let a, d; MX[i] = x;
      // lips meet in a soft wave: down under the bow, up on either side of it
      const wave = lips && !open ? bow * 3.4 * full * (Math.exp(-((u / 0.2) ** 2)) - 0.55 * Math.exp(-(((u - 0.46) / 0.2) ** 2))) : 0;
      if (F.o && R.mw < 0.4) { a = rest - op * 0.58 * b ** 0.5; d = rest + op * 0.58 * b ** 0.5; } else { const up = smooth(-0.35, 0.25, avg); a = rest - op * lerp(0.62, 0.08, up) * b ** 0.62 - R.upL * 5 * (1 - R.press) * b ** 0.6; d = rest + op * lerp(0.4, 1, up) * b ** lerp(0.62, 0.52, up); }
      IU[i] = a + wave; IL[i] = Math.max(a, d) + wave; const hump = u < 0.3 ? 1 - bow * 0.5 * (1 + Math.cos(PI * u / 0.3)) / 2 : Math.max(0, 1 - ((u - 0.3) / 0.7) ** 2) ** 0.85; OU[i] = a - lt * hump; OL[i] = Math.max(IL[i], Math.max(a, d) + lb * Math.max(0, 1 - u ** 3) ** 0.7);
    }
    const natural = mix(skin, '#c0403f', this.dark ? 0.26 : 0.36), tone = painted ? mix(skin, mk.lip.color, clamp(lerp(0.25, 1.06, mk.lip.amt))) : mix(skin, natural, clamp((M.tone ?? 0.6) * 1.67)), at = t => Math.round(t * G);
    if (lips) {
      const up = mk.lip.style === 4 ? mix(mk.lip.color, '#2a0a14', 0.55) : dim(tone, 0.82), edge = dim(tone, 0.62), sh = M.shade ?? 0.5, hl = Math.max(M.hi ?? 0.35, mk.gloss, [0, 0, 0.4, 0.85, 0.3, 0.75][mk.lip.style] || 0);
      const inner = dim(tone, 0.6), glowL = mix(tone, '#ffd9cf', 0.14); this.band(MX, OU, IU, 0, G, mix(up, tone, 0.35), mix(up, inner, 0.55)); if (hi) { for (let i = 0; i <= G; i++) D[i] = lerp(IL[i], OL[i], 0.46); this.band(MX, IL, D, 0, G, dim(tone, 0.84), glowL); this.band(MX, D, OL, 0, G, glowL, dim(tone, 0.86)); } else this.band(MX, IL, OL, 0, G, tone); const low_ = OL[at(0.5)]; if (hi) { this.ink(MX, OU, 0, G, swell(1.5, 0.2, 0.2), up, 0.8); this.ink(MX, OL, 1, G - 1, swell(1.7, 0.1, 0.1), edge, 0.5); this.ink(MX, OU, at(0.3), at(0.7), swell(2.2, 0, 0), mix(skin, '#fff3e6', 0.55), 0.5, { dy: -3.2 }); }
      if (mk.lipliner.amt > 0) { const lc = rgb(mk.lipliner.color); this.ink(MX, OU, 0, G, swell(3.6, 0.5, 0.5), lc, mk.lipliner.amt); this.ink(MX, OL, 0, G, swell(3.6, 0.5, 0.5), lc, mk.lipliner.amt); }
      // one flat patch of light on the lower lip
      if (hl > 0.03 && lb > 5 && !(open && lb < 8)) { const c = mix(tone, mk.lip.style === 5 ? '#ffe9c4' : '#ffffff', 0.16 + 0.42 * hl), h = Math.min(lb * 0.36, lerp(2.2, 5.6, hl) * size); for (const [p, q, m] of [[0.33, 0.52, 1], [0.6, 0.635, 0.85]]) { for (let i = 0; i <= 6; i++) { const t = lerp(p, q, i / 6), g = t * G, j = Math.min(G - 1, g | 0), f = g - j; A[i] = lerp(MX[j], MX[j + 1], f); B[i] = lerp(lerp(IL[j], IL[j + 1], f), lerp(OL[j], OL[j + 1], f), 0.5); } this.ink(A, B, 0, 6, swell(h * m, 0.35, 0.35), c, 0.72); } }
      if (sh > 0.03 && !open) { this.curve(-w * 0.36, low_ + 7, 0, low_ + 12.5, w * 0.36, low_ + 7); this.ink(A, B, 0, 10, swell(lerp(2, 6.5, sh), 0, 0), mix(dim(skin, 0.78), '#a8432f', 0.08), 0.6); }
    }
    if (open) {
      const cave = rgb('#4c0d1d'), grit = Math.max(R.grit, F.grit || 0), teeth = rgb('#fffdf6'); this.band(MX, IU, IL, 0, G, cave);
      if (op > 13 && grit < 0.5) { for (let i = 0; i <= G; i++) { const t = i / G * 2 - 1; C[i] = Math.max(IU[i], IL[i] - op * 0.44 * Math.sqrt(Math.max(0, 1 - (t / 0.72) ** 2))); } this.band(MX, C, IL, at(0.14), at(0.86), rgb('#ee7683')); }
      if (!F.o || grit > 0.3) {
        const all = grit > 0.5, h = all ? 400 : clamp(op * 0.46, 7, 24); for (let i = 0; i <= G; i++) { const t = i / G; D[i] = Math.min(IL[i], IU[i] + h * (all ? 1 : 0.35 + 0.65 * Math.sin(t * PI) ** 0.6)); } this.band(MX, IU, D, 0, G, teeth); const line = rgb('#a58d8f'), bottom = x => { const i = clamp(Math.round((x / w + 1) / 2 * G), 0, G); return [IU[i], D[i]]; };
        if (all) { for (let i = -3; i <= 3; i++) { const x = i * w * 0.25, [p, q] = bottom(x); if (q - p > 4) this.line(x, p, x, q, () => 2, line); } for (let i = 0; i <= G; i++) C[i] = (IU[i] + IL[i]) / 2; this.ink(MX, C, 1, G - 1, () => 2.6, line); }
        if (F.gap) { const [p, q] = bottom(0); this.line(0, p, 0, q + 2, () => 8.5, cave, 1, { cut0: 0, cut1: 0 }); } if (F.fang) for (const s of [-1, 1]) { const x = s * w * 0.46, [, q] = bottom(x); this.line(x, q - 4, x, q + 13, t => 13 * (1 - t), teeth); }
      }
      if (F.tongue) { const tx = w * 0.12, ty = IL[at(0.55)] - 8; this.oval(tx, ty + 12, 21, 24, ink); this.oval(tx, ty + 11, 17, 20, rgb('#ee7683')); this.line(tx, ty + 3, tx + 1, ty + 18, () => 2.6, rgb('#b94a5b')); }
      { const q = lips ? 0.5 : 0.8, c = lips ? mix(ink, tone, 0.12) : ink; this.ink(MX, IU, 0, G, t => th * q * lerp(0.7, 1, Math.sin(t * PI)), c); this.ink(MX, IL, 0, G, swell(th * q * 0.9, 0.8, 0.8), c); }
    } else if (F.cat && avg > 0) { this.bez(-w, yR, -w * 0.75, 15, -w * 0.2, 16, 0, -3, 12); this.bez(0, -3, w * 0.2, 16, w * 0.75, 15, w, yL, 12, 12); this.ink(A, B, 0, 24, swell(th, 0.4, 0.4), ink); }
    else if (zig > 0.3) { const P = [[-1, yR * 0.4 + 2], [-0.66, -4 * zig], [-0.33, 6 * zig], [0, -6 * zig], [0.33, 6 * zig], [0.66, -4 * zig], [1, yL * 0.4 + 2]]; for (let i = 0; i <= G; i++) { const u = i / G * 6, j = Math.min(5, u | 0), f = u - j, q = f * f * (3 - 2 * f); C[i] = lerp(P[j][1], P[j + 1][1], q) + Math.sin(this.time * 13 + i * 0.9) * 1.1 * R.wob; } this.ink(MX, C, 0, G, swell(th * 0.95, 0.55, 0.55), ink); }
    else {
      // a closed mouth: the line thins towards its ends and turns up (or down) in a small hook
      const hook = 5 * size; let j = 0; const put = (x, y) => { LX[j] = x; LY[j++] = y; }; put(-w - hook * 0.7, yR - hook * clamp(cR * 2, -1, 1) * 0.9); for (let i = 0; i <= G; i++) put(MX[i], IU[i]); put(w + hook * 0.7, yL - hook * clamp(cL * 2, -1, 1) * 0.9);
      this.ink(LX, LY, 0, j - 1, t => th * (lips ? 0.62 : 0.92) * lerp(0.42, 1, Math.min(1, Math.sin(t * PI) * 1.7)), lips ? mix(ink, tone, painted ? 0.12 : 0.24) : ink);
      if (!lips && (M.tone ?? 0.6) > 0.05) { const i0 = at(0.26), i1 = at(0.74), n = i1 - i0; for (let i = 0; i <= n; i++) { A[i] = MX[i0 + i]; B[i] = IU[i0 + i] + th * 0.5 + 3.6 * size; } this.ink(A, B, 0, n, swell(5.4 * size, 0, 0), tone, 0.9); }
    }
    for (const [s, v, y] of [[-1, cR, yR], [1, cL, yL]]) {
      const x = s * w, dm = Math.max(look.details.dimples, 0) * clamp(0.35 + v); if (dm > 0.03) { this.curve(x + s * 19, y - 12, x + s * 27, y, x + s * 19, y + 12); this.ink(A, B, 0, 10, swell(th * 0.5), this.soften(0.5), clamp(dm * 1.4)); }
      const nl = clamp(Math.max(0, v - 0.9) * 0.4 + Math.max(0, -v - 0.45) * 0.4 + look.details.wrinkles * 0.75); if (nl > 0.06) { const ny = -HD.noseY * PX - y0; this.bez(s * 27, ny - 1, s * (w * 0.6 + 25), ny + 6, x + s * 21, y - 24, x + s * 18, y - 5); this.ink(A, B, 0, 12, swell(th * 0.36), this.soften(0.3), clamp(nl * 0.9)); }
    }
  }

  /** Blushing, tears, sweat, temper and gloom. */
  under(R) { if (R.blush < 0.03) return; const f = R.blush, c = this.warm, y = this.ey + 74; for (const s of [-1, 1]) { this.frame(s * this.ex * 1.08, y); this.oval(0, 0, 62, 40, c, f * 0.5, 0, 0, 24); const a = clamp(f * 1.3 - 0.25); if (a > 0.02) for (let i = -1; i <= 1; i++) this.line(i * 15 + 5, -10, i * 15 - 5, 10, swell(4.6, 0.3, 0.3), rgb(this.dark ? '#6b0f18' : '#e8505a'), a); } }
  over(R) {
    const t = this.time, { INK } = this; if (R.tear > 0.05) for (const s of [-1, 1]) { const q = (t * 0.7 + (s > 0 ? 0.5 : 0)) % 1, x = s * (this.ex + 6), y0 = this.ey + 26, y = y0 + q * 84, a = R.tear * smooth(0, 0.12, q) * smooth(1, 0.85, q); this.frame(0, 0); this.line(x, y0 - 4, x + s * 5, y, () => 7, rgb('#d6f0ff'), R.tear * 0.42); this.frame(x + s * 5, y); this.drop(0, 0, 12, rgb('#4aa3e8'), a * 0.9); this.drop(0, 0.4, 9.6, rgb('#a6dcff'), a); this.oval(-3, 2, 2.8, 3.4, WHITE, 0.9 * a, 0.9 * a, 0, 10); }
    if (R.sweat > 0.1) { this.frame(132, -104 + (t * 22 % 36)); const a = clamp(R.sweat); this.drop(0, 0, 19, INK, a); this.drop(0, 0.6, 15.5, rgb('#8fd4ff'), a); this.oval(-5, 4, 3.4, 4.2, WHITE, a, a, 0, 10); }
    if (R.vein > 0.1) { const s = 0.92 + 0.12 * Math.sin(t * 13), a = clamp(R.vein * 1.4); for (let i = 0; i < 4; i++) { this.frame(118, -142, 1, i * PI / 2, s); this.curve(8, 24, 8, 8, 24, 8, 6); this.ink(A, B, 0, 6, () => 7.5, rgb('#e2202c'), a); } }
    if (R.gloom > 0.1) { this.frame(0, 0); for (let i = 0; i < 7; i++) this.line(-108 + i * 36, -178, -108 + i * 36, -124 + (i % 3) * 14, swell(4.6, 0.6, 0), rgb('#3b3f78'), R.gloom * 0.55); }
  }
  /** Redraw everything for rig R. Far away the lines are simpler and a little bolder, so a face still reads. */
  update(R, time, hi = true) { const thin = this.thin; if (!hi) this.thin *= 1.18; this.start(hi); this.time = time; this.under(R); this.nose(R); this.mouth(R); this.eye(-1, R); this.eye(1, R); this.brows(R); this.over(R); this.thin = thin; this.finish(R, this.HD, this.oy, skinWeights); }
}
const REST = { lidL: 1, lidR: 1, sqL: 0, sqR: 0 };
/** How strongly each skin push is on for this rig. Shared by the skin mesh and the features. */
export const skinWeights = (R, out = f32(MORPHS.length)) => { out[0] = R.jaw * (1 - R.press * 0.5); out[1] = R.puff; out[2] = Math.max(R.chkL, R.mL * 0.35); out[3] = Math.max(R.chkR, R.mR * 0.35); out[4] = R.nose; out[5] = R.pout; out[6] = (R.brL + R.brR) / 2; return out; };
