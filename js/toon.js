// The house look: two flat tones with a soft step between them, a faint warm edge, and nothing wet.
// Skin, hair and cloth all share it, so a face, a fringe and a collar are always lit by the same rule.
import * as THREE from 'three';

/** Shared by every character, so the time of day can tint them all at once. */
export const TOON = { uRim: { value: new THREE.Color('#ffdcc4') }, uRimK: { value: 0.3 }, uKey: { value: new THREE.Vector3(0.45, 0.75, 0.6) }, uKeyC: { value: new THREE.Color('#fff6e6') }, uFill: { value: new THREE.Color(0, 0, 0) } };
/** Safety net: if a graphics chip rejects the painted extras, everything falls back to plain cel shading. */
export const PLAIN = { on: false };
/** Lamplight indoors after dark: everything standing in a room of the villa is lit warmly, walls and people alike, at no cost in lamps. */
export const ROOM = { uRoom: { value: 0 } }, ROOM_GLSL = `uniform float uRoom;
vec3 pbRoom( vec3 pbVp ) { if ( uRoom <= 0.0 ) return vec3( 0.0 ); vec3 w = cameraPosition - pbVp * mat3( viewMatrix ); float x = abs( w.x ); return vec3( 1.0, 0.77, 0.52 ) * uRoom * smoothstep( -4.4, -7.0, w.z ) * step( -13.02, w.z ) * smoothstep( 0.0, 0.14, w.y ) * step( w.y, 3.04 ) * max( step( x, 14.05 ), step( 16.95, x ) * step( x, 34.05 ) ) * ( 1.14 - 0.17 * w.y ); }
`;
let ramp;
export const tex = (n, fn, repeat) => { const c = document.createElement('canvas'); c.width = c.height = n; fn(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
const S01 = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, RAMPS = {
  cloth: x => 0.04 * S01(0.2, 0.5, x) + 0.92 * S01(0.5, 0.548, x) + 0.04 * S01(0.6, 1, x),        // shade, one crisp step, then flat light
  skin: x => 0.22 * S01(0.12, 0.5, x) + 0.58 * S01(0.36, 0.6, x) + 0.2 * S01(0.56, 0.96, x),        // skin turns from light to shade softly, so cheekbones, nose and jaw can be seen
  hair: x => 0.45 * S01(0.12, 0.9, x) + 0.55 * S01(0.36, 0.64, x), // hair turns from light to shade softly
};
/** Light ramps. Cast shadows land on exactly the same shade as turned-away sides. */
export const toonRamp = (kind = 'cloth') => { ramp ??= {}; if (ramp[kind]) return ramp[kind]; const n = 256, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const v = RAMPS[kind](i / (n - 1)) * 255; d.set([v, v, v, 255], i * 4); } const t = (ramp[kind] = new THREE.DataTexture(d, n, 1)); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };

/** gloss: a small painted highlight, only for things that really shine. warm: the blush where light meets shade on skin. rim: strength of the edge light.
 *  toe: 1 undoes the film curve's habit of crushing dark colours to nothing, so soft black hair stays the black that was picked.
 *  plum: how far skin turned from the light goes towards a dusky plum, the drawn shade under a jaw.
 *  clear: ignore shadows cast from nearer than this many metres, so a fringe does not stripe the face but a parasol still shades it. */
export function toon(o = {}, { gloss = 0, sharp = 24, rim = 1, warm = 0, clear = 0, tones = 'cloth', toe = 1, plum = 0 } = {}) {
  const m = new THREE.MeshToonMaterial({ gradientMap: toonRamp(tones), vertexColors: true, ...o }), own = { uGloss: { value: gloss }, uSharp: { value: sharp }, uRimM: { value: rim }, uWarm: { value: warm }, uClear: { value: clear }, uToe: { value: toe }, uPlum: { value: plum } }; m.userData.u = own;
  m.onBeforeCompile = s => {
    if (PLAIN.on) return; Object.assign(s.uniforms, TOON, own, ROOM);
    if (clear) s.vertexShader = 'uniform vec3 uKey; uniform float uClear;\n' + s.vertexShader.replace('#include <shadowmap_vertex>', '#ifdef USE_SHADOWMAP\nworldPosition.xyz += uKey * uClear;\n#endif\n#include <shadowmap_vertex>');
    s.fragmentShader = ROOM_GLSL + 'uniform vec3 uRim, uKeyC, uKey, uFill;\nuniform float uRimK, uGloss, uSharp, uRimM, uWarm, uToe, uPlum;\n' + s.fragmentShader.replace('#include <tonemapping_fragment>', '{ float pbM = max( 0.0, min( gl_FragColor.r, min( gl_FragColor.g, gl_FragColor.b ) ) ); gl_FragColor.rgb += uToe * ( ( pbM < 0.04 ? 0.4 * sqrt( pbM ) : pbM + 0.04 ) - pbM ); }\n#include <tonemapping_fragment>').replace('#include <opaque_fragment>', `vec3 pbV = normalize( vViewPosition ), pbL = normalize( ( viewMatrix * vec4( uKey, 0.0 ) ).xyz ); float pbN = dot( normal, pbL ), pbF = clamp( dot( normal, pbV ), 0.0, 1.0 );
outgoingLight += uFill * diffuseColor.rgb * ( 0.45 + 0.55 * pbF ) + pbRoom( vViewPosition ) * diffuseColor.rgb * 0.8;
outgoingLight += uRim * uRimK * uRimM * smoothstep( 0.66, 0.9, 1.0 - pbF ) * smoothstep( -0.25, 0.4, normal.y + 0.3 * pbN ) * ( 0.2 + diffuseColor.rgb * 0.8 );
if ( uPlum > 0.0 ) outgoingLight *= mix( vec3( 1.0 ), vec3( 0.66, 0.6, 0.68 ), uPlum * ( 1.0 - smoothstep( -0.42, 0.08, pbN ) ) );
if ( uWarm > 0.0 ) outgoingLight += diffuseColor.rgb * vec3( 0.12, 0.0, -0.02 ) * uWarm * ( 1.0 - smoothstep( 0.0, 0.09, abs( pbN - 0.05 ) ) );
if ( uGloss > 0.0 ) outgoingLight += uKeyC * uGloss * smoothstep( 0.34, 0.6, pow( max( dot( normal, normalize( pbL + pbV ) ), 0.0 ), uSharp ) ) * ( 0.12 + diffuseColor.rgb * 0.6 );
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => (PLAIN.on ? 'pbPlain' : clear ? 'pbToonC' : 'pbToon'); return m;
}
/** Hair: the same two tones, drawn over with a pen. Each lock carries its own coordinates (flow.x across it from -1 to 1, uv.y from
 *  root to tip, flow.z which lock, flow.y how much line work, flow.w how much sheen; uv.x is the height on the head), so the lines
 *  run with the hair, close up towards the tips and never shimmer. */
export function hairToon() {
  const own = { uSheen: { value: 1 } }, m = toon({}, { rim: 0.22, toe: 1 }), base = m.onBeforeCompile; m.userData.hair = own;
  m.onBeforeCompile = s => {
    base(s); if (PLAIN.on) return; Object.assign(s.uniforms, own);
    s.vertexShader = 'attribute vec4 flow;\nvarying vec4 vFlow;\nvarying vec2 vRun;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlow = flow; vRun = uv;');
    s.fragmentShader = `uniform float uSheen; varying vec4 vFlow; varying vec2 vRun;
float pbLine( float x, float at, float w ) { float d = abs( x - at ), a = max( fwidth( x ), 1e-4 ); return ( 1.0 - smoothstep( w, w + a * 1.3, d ) ) * smoothstep( 0.9, 0.35, a ); }
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
if ( vFlow.y > 3.5 ) {
  // curls: one flat form with a scatter of little C-shaped pen marks, as many to a row as fit round the head at that height. flow.x: turn, flow.w: height, flow.z: size
  float size = 13.0 * vFlow.z, turn = radians( vFlow.x ), h = vFlow.w / size + 0.24 * sin( turn * 3.0 + 1.0 ) + 0.16 * sin( turn * 7.0 + vFlow.w * 0.06 ), r = floor( h ), px = fwidth( h ) + 1e-4, n = max( 3.0, floor( 360.0 * sin( radians( clamp( ( r + 0.5 ) * size, 7.0, 90.0 ) ) ) / size ) ), u = ( vFlow.x / 360.0 + 2.0 ) * n + 0.5 * mod( r, 2.0 ), seed = fract( sin( mod( floor( u ), n ) * 12.99 + r * 78.23 ) * 437.58 ), s2 = fract( seed * 17.3 );
  vec2 q = vec2( fract( u ) - 0.5 + ( seed - 0.5 ) * 0.2, fract( h ) - 0.5 + ( s2 - 0.5 ) * 0.2 ); float R = 0.25 + 0.07 * s2, th = atan( q.y, q.x ) - 1.57 - ( seed - 0.5 ) * 2.4; th = abs( mod( th + 3.1416, 6.2832 ) - 3.1416 ) / 2.1; float w = 0.05 * ( 1.0 - th * th ), line = ( 1.0 - smoothstep( w, w + px * 1.2, abs( length( q ) - R ) ) ) * step( th, 1.0 ), far = 1.0 - smoothstep( 0.12, 0.4, px );
  if ( seed < 0.66 ) diffuseColor.rgb *= 1.0 - 0.5 * line * far; else diffuseColor.rgb += ( diffuseColor.rgb * 0.42 + vec3( 0.014 ) ) * line * far;
} else if ( vFlow.y > 1.5 ) {
  // ropes: twists drawn round a loc, or the crossing strands of a plait
  float x = mod( vFlow.x + 1.0, 2.0 ) - 1.0, v = vRun.y + floor( ( vFlow.x + 1.0 ) * 0.5 ) * 0.37, far = smoothstep( 0.75, 0.3, fwidth( vRun.y ) ), ink;
  if ( vFlow.y > 2.5 ) { float s = step( 0.0, x ), p = fract( v + s * 0.5 - abs( x ) * 0.62 ); ink = 1.0 - smoothstep( 0.07, 0.14, min( p, 1.0 - p ) ); ink = max( ink, 1.0 - smoothstep( 0.03, 0.09, abs( x ) ) ); }
  else { float p = fract( v + 0.16 * sin( x * 2.6 + vFlow.z * 9.0 ) + 0.1 * x ); ink = ( 1.0 - smoothstep( 0.07, 0.13, min( p, 1.0 - p ) ) ) * smoothstep( 0.95, 0.6, abs( x + 0.25 * sin( v * 5.0 + vFlow.z * 30.0 ) ) ); }
  diffuseColor.rgb *= 1.0 - 0.5 * smoothstep( 0.62, 1.0, abs( x ) ); diffuseColor.rgb *= 1.0 - 0.45 * ink * far; diffuseColor.rgb += ( diffuseColor.rgb * 0.22 + vec3( 0.008 ) ) * ( 1.0 - smoothstep( 0.1, 0.32, abs( x + 0.3 ) ) ) * ( 1.0 - ink ) * far;
} else if ( vFlow.y > 0.01 ) {
  float x = vFlow.x, id = vFlow.z, z = vRun.y, pen = vFlow.y;
  float gap = smoothstep( 0.93 - 0.05 * z, 0.985, abs( x ) ) * smoothstep( 0.24, 0.6, z ) * 0.5;
  float w = 0.035 * smoothstep( 0.0, 0.35, z ) * smoothstep( 1.02, 0.62, z );
  float ink = pbLine( x, -0.3 + id * 0.2, w ) * smoothstep( 0.3 + 0.18 * id, 0.62, z ) + pbLine( x, 0.42 + id * 0.18, w * 0.8 ) * smoothstep( 0.5 - 0.14 * id, 0.74, z ) * 0.8;
  float lift = pbLine( x, 0.12 + id * 0.24, w * 2.3 ) * smoothstep( 0.42, 0.66, z ) * smoothstep( 0.98, 0.8, z );
  diffuseColor.rgb *= 1.0 - pen * clamp( gap + ink * 0.42, 0.0, 0.62 ); diffuseColor.rgb += ( diffuseColor.rgb * 0.34 + vec3( 0.01 ) ) * lift * pen;
}`).replace('#include <opaque_fragment>', `if ( vFlow.y < 1.5 && vFlow.w > 0.01 ) {
  // the light on the crown: a band of flat patches, each strand catching a little more or less of it than the next
  float pbX = vFlow.x * 1.55 + 0.35 + vFlow.z * 0.4, pbC = floor( pbX ), pbL = abs( fract( pbX ) - 0.5 ), pbR = fract( sin( pbC * 12.9 + vFlow.z * 78.2 ) * 43.7 ), pbA = ( vRun.x - 0.47 - 0.045 * vFlow.z - 0.05 * pbR ) / ( 0.052 + 0.062 * pbR );
  float pbW = fwidth( pbA ) * 0.8 + 0.01, pbE = fwidth( vFlow.x ) * 1.55 + 0.004, pbT = 1.0 - 1.5 * pbL * pbL, pbS = smoothstep( -1.0 - pbW, -1.0 + pbW, pbA ) * ( 1.0 - smoothstep( pbT - pbW, pbT + pbW, pbA ) ) * ( 1.0 - smoothstep( 0.44 - pbE, 0.44 + pbE, pbL ) ) * step( 0.16, pbR ) * ( 1.0 - smoothstep( 0.9, 0.97, abs( vFlow.x ) ) );
  outgoingLight += ( diffuseColor.rgb * 0.55 + vec3( 0.024 ) ) * uKeyC * uSheen * vFlow.w * pbS * smoothstep( -0.05, 0.3, dot( normal, normalize( ( viewMatrix * vec4( uKey, 0.0 ) ).xyz ) ) );
}
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => (PLAIN.on ? 'pbPlain' : 'pbHair'); return m;
}
/** Strands: a small tiling picture of combed hair. Red is how high each strand stands, green its slope across, blue slow drifts of light and dark. */
let strands; const strandTex = () => {
  if (strands) return strands; const W = 256, H = 128, d = new Uint8Array(W * H * 4), F = new Float32Array(W * H), R = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, cut = (n, k) => { const e = [0]; for (let i = 0; i < n; i++) e.push(e[i] + 0.45 + R(i * 3.3 + k)); return e.map(v => v / e[n]); }, A = cut(26, 1), B = cut(68, 9);
  const at = (E, x, v, k) => { x -= Math.floor(x); let i = 0; while (i < E.length - 2 && E[i + 1] <= x) i++; const f = (x - E[i]) / (E[i + 1] - E[i]), c = 2 * f - 1, run = 0.5 + 0.5 * Math.cos(6.2832 * (v + R(i * 5.1 + k))); return (1 - Math.abs(c) ** 2.6) * (0.45 + 0.35 * R(i * 1.9 + k) + 0.2 * run); };
  const soft = (x, y, nx, ny, k) => { x = (x - Math.floor(x)) * nx; y = (y - Math.floor(y)) * ny; const i = x | 0, j = y | 0, u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, r) => R(((p % nx) + nx) % nx * 7.3 + ((r % ny) + ny) % ny * 31.7 + k); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = j / H, x = i / W + 0.007 * Math.sin(6.2832 * v + 3) + 0.004 * Math.sin(6.2832 * (2 * v + 2 * i / W)); F[j * W + i] = 0.62 * at(A, x, v, 1) + 0.38 * at(B, x + 0.003 * Math.sin(12.566 * v), v, 2); }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 4, g = F[j * W + (i + 1) % W] - F[j * W + (i + W - 1) % W]; d[k] = Math.min(255, F[j * W + i] * 290); d[k + 1] = Math.max(0, Math.min(255, 127.5 + g * 190)); d[k + 2] = 255 * (0.65 * soft(i / W, j / H, 9, 2, 5) + 0.35 * soft(i / W, j / H, 23, 3, 8)); d[k + 3] = 255; }
  strands = new THREE.DataTexture(d, W, H); strands.wrapS = strands.wrapT = THREE.RepeatWrapping; strands.magFilter = THREE.LinearFilter; strands.minFilter = THREE.LinearMipmapLinearFilter; strands.generateMipmaps = true; strands.anisotropy = 4; strands.needsUpdate = true; return strands;
};
/** Sculpted hair. Each lock brings flow = (across it -1..1, root to tip 0..1, which lock, how many strands wide) and uv = (how much it may shine, how open it lies).
 *  Strands are engraved: they tilt the surface, so light breaks along them, darken in the grooves, and fray the edges of the highlight. */
export function hairInk() {
  const own = { uStrand: { value: strandTex() }, uGleam: { value: 1 } }, m = toon({ side: THREE.DoubleSide }, { rim: 0.25, tones: 'hair', toe: 1, clear: 0.3 }), base = m.onBeforeCompile; m.userData.hair = own;
  m.onBeforeCompile = s => {
    base(s); if (PLAIN.on) return; Object.assign(s.uniforms, own);
    s.vertexShader = 'attribute vec4 flow;\nattribute vec3 run;\nattribute vec4 hue;\nvarying vec4 vFlow, vHue;\nvarying vec2 vInk;\nvarying vec3 vBare, vRunV;\n' + s.vertexShader.replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
{ vec3 hr = run;
#ifdef USE_SKINNING
hr = vec4( skinMatrix * vec4( hr, 0.0 ) ).xyz;
#endif
vRunV = normalMatrix * hr; }`).replace('#include <begin_vertex>', `#include <begin_vertex>
vFlow = flow; vInk = uv; vBare = vec3( 0.0 ); vHue = hue;
if ( uv.x < -0.5 ) { float k = - uv.x - 1.0, r = floor( k / 65536.0 ), q = floor( ( k - r * 65536.0 ) / 256.0 ); vBare = vec3( r, q, k - r * 65536.0 - q * 256.0 ) / 255.0; vBare *= vBare; vInk.x = 0.0; } else if ( uv.x > 1.5 ) { vBare.x = 1.0; vInk.x -= 2.0; }`).replace('#include <project_vertex>', `#include <project_vertex>
// which lock lies on top: drawn a few millimetres nearer than the one it covers, so its edge stays one clean line where the two run into each other
if ( flow.w < 9.5 ) { float zb = floor( flow.z ) * 0.001; vec4 zq = projectionMatrix * vec4( mvPosition.xyz * ( 1.0 - zb / max( length( mvPosition.xyz ), 0.3 ) ), 1.0 ); gl_Position.z = zq.z / zq.w * gl_Position.w; }`);
    s.fragmentShader = `uniform sampler2D uStrand; uniform float uGleam; varying vec4 vFlow, vHue; varying vec2 vInk; varying vec3 vBare, vRunV;
float hkHash( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
` + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float hkU = vFlow.x, hkT = vFlow.y, hkW = vFlow.w, hkR = hkU, hkV = hkT * 0.5, hkE = abs( hkU ); vec4 hkS = vec4( 0.5 ); vec3 hkRun = vec3( 0.0, 1.0, 0.0 ), hkN = normal;
if ( hkW > 19.5 && hkW < 21.5 ) {
  // clipped hair: short dashes in staggered rows, thinning out to bare skin. flow: turn, millimetres down the head, -, how much hair
  float d = hkW - 20.0, px = max( length( vec2( dFdx( vFlow.y ), dFdy( vFlow.y ) ) ), 1e-4 ), on = 0.0, light = 0.0; vec3 hair = diffuseColor.rgb;
  for ( int k = 0; k < 3; k ++ ) {
    float fk = float( k ), L = 7.4 - 1.1 * fk, y = ( vFlow.y + 2.9 * sin( vFlow.x * 0.157 + fk * 2.0 ) + 2.1 * sin( vFlow.x * 0.42 + vFlow.y * 0.17 + fk ) + 1.3 * sin( vFlow.x * 1.13 + fk * 4.0 ) ) / L + 0.37 * fk, r = floor( y ), n = floor( 1194.0 * sin( clamp( ( r + 0.5 - 0.37 * fk ) * L / 190.0, 0.1, 1.5 ) ) / 2.3 ), u = ( vFlow.x / 360.0 + 2.0 ) * n + hkHash( vec2( r, fk ) ), h = hkHash( vec2( mod( floor( u ), n ), r + fk * 31.0 ) );
    vec2 q = vec2( fract( u ) - 0.5, fract( y ) ); q.x += ( h * 7.0 - floor( h * 7.0 ) - 0.5 ) * 0.7 * ( q.y - 0.4 ); float e = px * 0.35;
    float m = ( 1.0 - smoothstep( 0.24 - e, 0.24 + e, abs( q.x ) + 0.2 * q.y * q.y ) ) * smoothstep( 0.0, 0.16, q.y ) * smoothstep( 1.0, 0.72, q.y ) * step( h, d * 1.12 - 0.05 ); if ( m > on ) { on = m; light = h; }
  }
  float far = smoothstep( 0.9, 2.6, px ); if ( d < mix( 0.9 * ( 1.0 - on ), 0.62 * hkHash( floor( gl_FragCoord.xy ) ) + 0.2, far ) || d < 0.05 ) discard; vec3 near = mix( vBare, hair * 0.88, smoothstep( 0.18, 0.95, d ) * 0.985 ); near = mix( near, hair * ( 0.7 + 0.95 * fract( light * 13.0 ) ), on );
  diffuseColor.rgb = mix( near, mix( vBare, hair, d ), far ); hkW = 0.0;
} else if ( hkW > 49.5 ) {
  // coils: small spirals packed over the form, each wound its own way. flow: turn, millimetres down, size of one coil, place from crown to edge
  float az = radians( vFlow.x ), S = 17.0 * vFlow.z, coat = floor( hkW - 50.0 ), y = ( vFlow.y + coat * 5.3 + 9.0 * sin( az * 5.0 + vFlow.y * 0.031 ) + 3.4 * sin( az * 13.0 - vFlow.y * 0.052 ) + 1.6 * sin( az * 23.0 + vFlow.y * 0.09 ) ) / S, px = max( fwidth( y ), 1e-4 ), best = 9.0, seed = 0.0; vec2 q = vec2( 0.0 ); hkT = fract( hkW );
  for ( int k = 0; k < 2; k ++ ) { float r = floor( y - 0.5 ) + float( k ), n = max( 5.0, floor( 1634.0 * sin( clamp( ( r + 0.5 ) * S / 260.0, 0.05, 1.45 ) ) / S ) ), u = ( vFlow.x / 360.0 + 2.0 ) * n + 0.5 * mod( r, 2.0 ) + 0.22 * sin( az * 9.0 + vFlow.y * 0.05 ) + 0.37 * coat;
    for ( int j = 0; j < 2; j ++ ) { float c = floor( u - 0.5 ) + float( j ), id = mod( c, n ), h1 = hkHash( vec2( id, r ) ), h2 = hkHash( vec2( r + 7.0, id ) ); vec2 v = vec2( u - c - 0.5 - ( h1 - 0.5 ) * 0.5, y - r - 0.5 - ( h2 - 0.5 ) * 0.5 ); float dd = dot( v, v ); if ( dd < best ) { best = dd; q = v; seed = h1; } } }
  float rho = sqrt( best ), way = seed > 0.5 ? 1.0 : -1.0, turn = fract( rho * 2.5 + way * atan( q.y, q.x ) / 6.2832 + seed * 5.0 ), ridge = sin( 3.1416 * turn ), hgt = ( 1.0 - smoothstep( 0.2, 0.78, rho ) ) * 0.7 + 0.3 * ridge, far = smoothstep( 0.1, 0.42, px );
  if ( coat > 0.5 && mix( hgt + 0.3 * ( seed - 0.5 ), seed, far ) < 0.12 + 0.16 * coat ) discard;
  vec3 pdx = dFdx( vViewPosition ), pdy = dFdy( vViewPosition ), c1 = cross( pdy, normal ), c2 = cross( normal, pdx ); float dt = dot( pdx, c1 ); vec3 gr = sign( dt ) * ( dFdx( hgt ) * c1 + dFdy( hgt ) * c2 );
  normal = normalize( ( abs( dt ) + 1e-10 ) * normal + gr * 0.0034 * vFlow.z * ( 1.0 - far ) );
  diffuseColor.rgb *= mix( mix( 0.66, 1.22, ridge ) * mix( 1.1, 0.6, smoothstep( 0.3, 0.72, rho ) ) * ( 0.88 + 0.24 * seed ), 0.96, far ) * ( 0.8 + 0.09 * coat ); hkW = 0.0;
} else if ( hkW > 39.5 ) {
  // a plait: strands crossing over the middle from both sides. flow: round it -1..1, crossings along it, which one, root to tip
  hkT = hkW - 40.0; float xx = hkE < 0.5 ? hkU * 2.0 : ( 1.0 - hkE ) * 2.0 * sign( hkU ), p = vFlow.y + 0.5 * step( 0.0, xx ) - abs( xx ) * 0.62; hkR = p * 2.0; hkU = fract( p ) * 2.0 - 1.0; hkV = abs( xx ) * 0.14 + floor( p ) * 0.31; hkW = 0.42; hkE = abs( hkU );
  diffuseColor.rgb *= 1.0 - 0.45 * ( 1.0 - smoothstep( 0.02, 0.16, abs( xx ) ) ); hkT = max( hkT, 0.2 );
} else if ( hkW > 29.5 ) {
  // a loc: hair wound round and round. flow: round it -1..1, turns along it, which one, root to tip
  hkT = hkW - 30.0; float w = vFlow.y + 0.16 * sin( vFlow.y * 5.1 + vFlow.z * 40.0 ); hkR = hkU + 2.0 * w; hkU = fract( hkU * 0.5 + 0.5 + w ) * 2.0 - 1.0; hkV = vFlow.y * 0.12; hkW = 0.8; hkE = abs( hkU ); hkT = max( hkT, 0.14 );
}
if ( hkW > 0.01 ) {
  vec3 px = dFdx( vViewPosition ), py = dFdy( vViewPosition ), r1 = cross( py, normal ), r2 = cross( normal, px ); float det = dot( px, r1 ), dn = max( abs( det ), 1e-12 ); vec3 side = ( dFdx( hkR ) * r1 + dFdy( hkR ) * r2 ) * sign( det ); float gu = length( side ) / dn; side /= max( length( side ), 1e-9 ); if ( dot( vRunV, vRunV ) > 0.01 ) { hkRun = normalize( vRunV ); vec3 sd = cross( hkRun, normal ); side = normalize( sd ) * ( dot( sd, side ) < 0.0 ? - 1.0 : 1.0 ); } else hkRun = normalize( cross( normal, side ) );
  if ( vFlow.w > 29.5 ) {
    // ropes and plaits keep their fine strands
    hkS = texture2D( uStrand, vec2( hkU * 0.5 * hkW + vFlow.z * 13.7, hkV + vFlow.z * 5.1 ) ); float body = smoothstep( 0.0, 0.12, hkT ); normal = normalize( normal + side * ( hkS.g - 0.5 ) * 1.2 * body );
    diffuseColor.rgb *= 1.12 * ( 1.0 - 0.3 * smoothstep( 0.46, 0.14, hkS.r ) * body ) * ( 1.0 - 0.4 * smoothstep( 0.6, 1.0, hkE ) );
  } else if ( hkW < 9.0 ) {
    // a lock of hair: a handful of strands side by side, each a little round, that part from one another on the way down and end in points of their own
    float mm = 1000.0 / max( gu, 1e-3 ), rim = ( 1.0 - hkE ) * mm, pix = max( length( px ), length( py ) ) * 1000.0, id = fract( vFlow.z ), far = smoothstep( 1.5, 6.0, pix ), wide = hkW * 62.0, blunt = vBare.x, span = 1000.0 / max( length( dFdx( hkT ) * r1 + dFdy( hkT ) * r2 ) / dn, 1e-3 );
    float n = max( 1.0, floor( wide / 19.0 + 0.5 ) ), key = floor( id * 997.0 + 0.5 ), cu = ( hkU * 0.5 + 0.5 ) * n, ci = min( floor( cu ), n - 1.0 ), cf = ( cu - ci ) * 2.0 - 1.0, rr = hkHash( vec2( ci, key ) );
    float stop = 1.0 - ( n > 1.5 ? min( 0.3, mix( 46.0, 14.0, blunt ) / span ) : 0.0 ) * rr, slim = min( 0.4, mix( 62.0, 16.0, blunt ) / span ), go = clamp( ( hkT - stop + slim ) / slim, 0.0, 1.0 ), keep = sqrt( max( 0.0, 1.0 - go * go ) );
    cf += ( rr - 0.5 ) * 0.9 * go * go; if ( abs( cf ) > keep + 0.35 * far || hkT > stop + 0.2 * far ) discard;
    hkS = texture2D( uStrand, vec2( hkU * hkW * 0.16 + id * 7.31, hkT * 0.3 + id * 3.7 ) ); float part = smoothstep( 0.12, 0.62, hkT ), born = hkT * span / 34.0; if ( hkS.r + 0.1 < ( 1.0 - born ) * 1.1 * ( 1.0 - far ) ) discard; // roots come out of the hair below strand by strand
    // highlights are fine strands here and there, streaks are whole strands
    if ( vHue.w > 1.01 ) { float am = vHue.w - 1.0, r5 = hkHash( vec2( ci + 11.0, key ) ), fine = texture2D( uStrand, vec2( hkU * hkW * 0.37 + id * 3.11, hkT * 0.2 + id ) ).r, m = am > 1.5 ? smoothstep( 1.0 - ( am - 2.0 ) * 0.72, 1.04 - ( am - 2.0 ) * 0.72, r5 ) : smoothstep( 1.0 - am * 0.85, 1.25 - am * 0.85, r5 * 0.55 + fine * 0.6 ) * 0.8; diffuseColor.rgb = mix( diffuseColor.rgb, vHue.rgb, m * smoothstep( 0.02, 0.16, hkT ) ); }
    normal = normalize( normal + side * ( ( hkS.g - 0.5 ) * 0.55 * ( 1.0 - 0.7 * far ) + cf * ( 0.1 + 0.2 * part ) * step( 1.5, n ) ) );
    diffuseColor.rgb *= 1.0 + ( hkS.r - 0.55 ) * 0.2 * ( 1.0 - 0.6 * far ) + ( hkS.b - 0.5 ) * 0.24 + ( rr - 0.5 ) * 0.1 * part;
    diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.62, 0.55, 0.58 ), clamp( exp( - rim / 5.0 ) * smoothstep( 0.05, 0.4, hkT ) * ( 1.0 - 0.6 * go ) + 0.32 * part * smoothstep( 0.55, 1.0, abs( cf ) ) * step( 1.5, n ), 0.0, 1.0 ) );
  } else if ( hkW > 10.0 ) {
    // the hair that lies on the scalp itself, combed away from the crown
    float pix = max( length( px ), length( py ) ) * 1000.0, far = smoothstep( 1.5, 6.0, pix ); hkS = texture2D( uStrand, vec2( hkU * 3.0, hkT * 0.55 ) ); normal = normalize( normal + side * ( hkS.g - 0.5 ) * 0.5 * ( 1.0 - 0.7 * far ) * smoothstep( 0.02, 0.2, hkT ) );
    diffuseColor.rgb *= 1.0 + ( ( hkS.r - 0.55 ) * 0.2 * ( 1.0 - 0.6 * far ) + ( hkS.b - 0.5 ) * 0.2 ) * smoothstep( 0.02, 0.2, hkT );
  }
}
diffuseColor.rgb *= mix( vec3( 0.42, 0.35, 0.39 ), vec3( 1.0 ), smoothstep( 0.0, 0.95, vInk.y ) );`).replace('#include <opaque_fragment>', `if ( hkW > 0.01 && vInk.x > 0.01 ) {
  // the shine: light runs round the head in a band across the strands, broken up because no two of them lie quite alike
  vec3 hV = normalize( vViewPosition ), hL = normalize( ( viewMatrix * vec4( uKey.x * 0.55, 1.0, uKey.z * 0.55, 0.0 ) ).xyz ), hH = normalize( hL + hV );
  float slip = ( hkS.r - 0.55 ) * 0.34 + ( hkS.b - 0.5 ) * 0.3; vec3 t1 = normalize( hkRun * sign( hkRun.y + 1e-5 ) + hkN * ( slip - 0.02 ) ), t2 = normalize( hkRun * sign( hkRun.y + 1e-5 ) + hkN * ( slip * 0.6 + 0.12 ) );
  float d1 = dot( t1, hH ), d2 = dot( t2, hH ), a1 = pow( max( 0.0, 1.0 - d1 * d1 ), 45.0 ), a2 = pow( max( 0.0, 1.0 - d2 * d2 ), 9.0 ), on = smoothstep( 0.05, 0.5, dot( hkN, hH ) ) * smoothstep( 0.35, 0.9, vInk.y ) * min( 1.0, vInk.x * 1.4 );
  outgoingLight += uKeyC * uGleam * on * ( ( diffuseColor.rgb * 0.75 + vec3( 0.035 ) ) * a1 * 0.9 + diffuseColor.rgb * a2 * 0.28 );
}
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => (PLAIN.on ? 'pbPlain' : 'pbLocksB'); return m;
}
let shared; export const hairMats = () => { if (!shared) { const hair = hairToon(); shared = { hair, curl: hair, locks: hairInk(), gloss: toon({ side: THREE.DoubleSide }, { gloss: 0.5, sharp: 48 }), cloth: toon({ side: THREE.DoubleSide }) }; } return shared; };
