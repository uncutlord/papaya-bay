// Materials, textures, shaders and the four times of day.
import * as THREE from 'three';
import { toGeometry } from './avatar.js';
import { TOON as RIM, PLAIN, ROOM, ROOM_GLSL } from './toon.js';
import { rng, TAU, lerp, clamp } from './geo.js';
import { GRID, heights, SEA } from './land.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), Col = c => new THREE.Color(c);
/** One set of uniforms drives sky, sea, pool, leaves and fire together. */
export const U = { uTime: { value: 0 }, uSun: { value: V3(0.5, 0.7, 0.5) }, uSunCol: { value: Col('#fff1d0') }, uTop: { value: Col('#3fa9f0') }, uMid: { value: Col('#9fdcff') }, uHor: { value: Col('#fff0d8') }, uNight: { value: 0 }, uCloud: { value: 1 }, uClear: { value: 0 }, uSea: { value: Col('#ffffff') }, uParty: { value: 0 }, uBed: { value: null }, uBedAt: { value: new THREE.Vector4(GRID.x, GRID.z, 1 / (GRID.s * GRID.nx), 1 / (GRID.s * GRID.nz)) } };
/** The sea bed as a picture: red is the whole depth, green the last bit before the waterline, finer. */
function bedTexture() { const n = GRID.nx * GRID.nz, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const y = heights[i] - SEA; d[i * 4] = clamp((y + 8) / 8) * 255; d[i * 4 + 1] = clamp((y + 0.6) / 1.2) * 255; d[i * 4 + 3] = 255; } const t = new THREE.DataTexture(d, GRID.nx, GRID.nz); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
const BED = `
uniform sampler2D uBed; uniform vec4 uBedAt;
float pbBed( vec2 p ) { vec4 t = texture2D( uBed, ( p - uBedAt.xy ) * uBedAt.zw + 0.5 * uBedAt.zw * ${GRID.s.toFixed(1)} ); return ( t.g > 0.02 && t.g < 0.98 ) ? t.g * 1.2 - 0.6 : ( t.g >= 0.98 ? 0.6 : t.r * 8.0 - 8.0 ); }
`;

export const MOODS = {
  morning: { sun: '#ffeccb', sunI: 3.1, dir: [0.62, 0.72, 0.62], sky: '#cbe9ff', gnd: '#ffcf9e', hemi: 1.75, fill: 0.55, fillC: '#bfe3ff', top: '#2f9be8', mid: '#8fd6ff', hor: '#fff2dc', glow: 0.85, night: 0, sea: '#ffffff', rim: '#ffe2c4', rimK: 0.5, lamp: 0, cloud: 1 },
  afternoon: { sun: '#fff6e2', sunI: 3.35, dir: [0.22, 0.92, 0.5], sky: '#c2e6ff', gnd: '#ffd8a8', hemi: 1.85, fill: 0.5, fillC: '#bfe3ff', top: '#1c86e0', mid: '#74c9ff', hor: '#e9f8ff', glow: 0.8, night: 0, sea: '#ffffff', rim: '#fff0dc', rimK: 0.45, lamp: 0, cloud: 0.8 },
  evening: { sun: '#ff9a4d', sunI: 3.3, dir: [-0.62, 0.36, 0.7], sky: '#ffb0a0', gnd: '#b2668f', hemi: 1.35, fill: 0.5, fillC: '#b79bff', top: '#4a49b8', mid: '#ff8f8a', hor: '#ffd38a', glow: 1.7, night: 0.45, sea: '#ffc9ae', rim: '#ffb07a', rimK: 0.85, lamp: 0.55, cloud: 1 },
  night: { sun: '#9fb6ff', sunI: 1.15, dir: [0.42, 0.78, 0.46], sky: '#5a68cf', gnd: '#4a2f6e', hemi: 1.15, fill: 0.35, fillC: '#ff9d7a', top: '#0a1040', mid: '#22307c', hor: '#6a55a8', glow: 2.3, night: 1, sea: '#5f72c9', rim: '#a9b8ff', rimK: 0.6, lamp: 1, cloud: 0.55 },
};

/* ---------- painted textures ---------- */
const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const grey = v => `rgb(${v | 0},${v | 0},${v | 0})`;
const speckle = (c, w, h, n, r, a) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '90,60,40'},${a * r()})`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } };
function textures() {
  const r = rng(11);
  return {
    tile: paint(512, 512, (c, w) => { c.fillStyle = '#cdb79b'; c.fillRect(0, 0, w, w); const n = 4, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = 236 + r() * 16; c.fillStyle = `rgb(${k},${k - 14 - r() * 6},${k - 36 - r() * 10})`; c.beginPath(); c.roundRect(x * s + 3, y * s + 3, s - 6, s - 6, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x * s + 8, y * s + s - 8); c.lineTo(x * s + 8, y * s + 8); c.lineTo(x * s + s - 8, y * s + 8); c.stroke(); } speckle(c, w, w, 2600, r, 0.13); }),
    plank: paint(512, 512, (c, w) => { const n = 7, s = w / n; for (let i = 0; i < n; i++) { const k = 216 + r() * 30; c.fillStyle = `rgb(${k},${k * 0.86},${k * 0.68})`; c.fillRect(0, i * s, w, s); for (let j = 0; j < 9; j++) { c.strokeStyle = `rgba(110,64,30,${0.07 + r() * 0.13})`; c.lineWidth = 1 + r() * 1.6; const y = i * s + r() * s; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 9, w * 0.6, y + (r() - 0.5) * 9, w, y); c.stroke(); } c.fillStyle = 'rgba(80,44,20,.55)'; c.fillRect(0, i * s, w, 2.5); c.fillRect(r() * w, i * s, 2.5, s); } }),
    mosaic: paint(256, 256, (c, w) => { c.fillStyle = '#d9fbf6'; c.fillRect(0, 0, w, w); const n = 16, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = r(); c.fillStyle = k < 0.5 ? '#46cfd0' : k < 0.8 ? '#2fb9c6' : k < 0.94 ? '#7fe3dc' : '#1a9db8'; c.fillRect(x * s + 1, y * s + 1, s - 2, s - 2); } }),
    ktile: paint(256, 256, (c, w) => { c.fillStyle = '#d8d2c6'; c.fillRect(0, 0, w, w); const n = 5, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { c.fillStyle = (x + y) % 2 ? '#ffffff' : '#bfe8e0'; c.beginPath(); c.roundRect(x * s + 2, y * s + 2, s - 4, s - 4, 4); c.fill(); } }),
    sand: paint(256, 256, (c, w) => { c.fillStyle = '#f6f6f6'; c.fillRect(0, 0, w, w); for (let i = 0; i < 5200; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '150,120,90'},${0.1 + r() * 0.16})`; c.fillRect(r() * w, r() * w, 1.6, 1.6); } }),
    blob: (() => { const t = paint(64, 64, (c, w) => { const im = c.createImageData(w, w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const dx = Math.abs(x / (w - 1) * 2 - 1), dy = Math.abs(y / (w - 1) * 2 - 1), d = (dx ** 4 + dy ** 4) ** 0.25, a = Math.max(0, 1 - Math.max(0, d - 0.45) / 0.55); im.data[(y * w + x) * 4 + 3] = 255 * a * a * (3 - 2 * a); } c.putImageData(im, 0, 0); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; })(),
    mirror: paint(128, 128, (c, w) => { const g = c.createLinearGradient(0, 0, w, w); g.addColorStop(0, '#e9fbff'); g.addColorStop(0.45, '#a9dbe8'); g.addColorStop(1, '#7fb9d0'); c.fillStyle = g; c.fillRect(0, 0, w, w); c.fillStyle = 'rgba(255,255,255,.5)'; c.save(); c.translate(w * 0.42, 0); c.rotate(0.5); c.fillRect(0, -20, 13, w * 1.7); c.fillRect(22, -20, 5, w * 1.7); c.restore(); }),
  };
}

/* ---------- shader bits ---------- */
const NOISE = `
float pbHash( vec2 p ) { p = fract( p * vec2( 123.34, 345.45 ) ); p += dot( p, p + 34.345 ); return fract( p.x * p.y ); }
float pbNoise( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( pbHash( i ), pbHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( pbHash( i + vec2( 0.0, 1.0 ) ), pbHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
float pbFbm( vec2 p ) { return pbNoise( p ) * 0.5 + pbNoise( p * 2.03 + 7.1 ) * 0.27 + pbNoise( p * 4.1 + 3.7 ) * 0.15 + pbNoise( p * 8.3 + 1.3 ) * 0.08; }
`;
const CAUSTIC = `
float pbCell( vec2 p, float t ) { vec2 g = floor( p ), f = fract( p ); float a = 8.0, b = 8.0; for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { vec2 o = vec2( float( x ), float( y ) ); float h = pbHash( g + o ); vec2 q = o + 0.5 + 0.38 * vec2( sin( t + h * 6.283 ), cos( t * 0.9 + h * 17.0 ) ) - f; float d = dot( q, q ); if ( d < a ) { b = a; a = d; } else if ( d < b ) b = d; } return sqrt( b ) - sqrt( a ); }
float pbCaustic( vec2 p, float t ) { float a = pbCell( p * 1.15 + 0.2 * sin( p.yx * 1.7 + t * 0.6 ), t * 0.9 ), b = pbCell( p * 1.9 + 5.0, t * 1.2 ); return pow( 1.0 - smoothstep( 0.0, 0.34, a ), 2.0 ) * 0.75 + pow( 1.0 - smoothstep( 0.0, 0.3, b ), 2.0 ) * 0.35; }
`;
const SKYFN = `
uniform vec3 uTop, uMid, uHor, uSunCol, uSun; uniform float uTime, uNight, uCloud;
vec3 pbSky( vec3 d ) { float t = max( d.y, 0.0 ); vec3 c = mix( uHor, uMid, smoothstep( 0.0, 0.2, t ) ); return mix( c, uTop, smoothstep( 0.1, 0.75, t ) ); }
`;
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export function skyMaterial() {
  return new THREE.ShaderMaterial({ name: 'pbSky', side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTime: U.uTime, uSun: U.uSun, uSunCol: U.uSunCol, uTop: U.uTop, uMid: U.uMid, uHor: U.uHor, uNight: U.uNight, uCloud: U.uCloud },
    vertexShader: 'varying vec3 vDir;\nvoid main() { vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vDir;${SKYFN}${NOISE}
void main() {
  vec3 d = normalize( vDir ), c = pbSky( d ); float s = max( dot( d, normalize( uSun ) ), 0.0 );
  c += uSunCol * ( pow( s, 7.0 ) * 0.22 + pow( s, 60.0 ) * 0.35 ) * ( 1.0 - uNight * 0.55 );
  float disc = smoothstep( 0.9985, 0.9991, s ); c = mix( c, uSunCol * ( 2.6 - uNight * 1.2 ), disc );
  if ( uNight > 0.03 && d.y > 0.01 ) { float el = asin( min( d.y, 1.0 ) ), ce = max( cos( el ), 0.12 ), row = floor( el * 25.0 ), n = floor( 150.0 * ce ); vec2 g = vec2( ( atan( d.z, d.x ) / 6.2831853 + 0.5 ) * n, el * 25.0 ), i = vec2( floor( g.x ), row ), f = fract( g ) - 0.5; float h = pbHash( i + 3.7 ); if ( h > 0.36 ) { vec2 o = ( vec2( pbHash( i + 11.3 ), pbHash( i + 27.9 ) ) - 0.5 ) * 0.7; float big = pow( ( h - 0.36 ) / 0.64, 3.5 ), z = 0.05 + 0.09 * big, k = smoothstep( z, z * 0.25, length( f - o ) ); c += mix( vec3( 1.0, 0.93, 0.82 ), vec3( 0.8, 0.9, 1.0 ), pbHash( i + 5.1 ) ) * k * ( 0.5 + 0.9 * big ) * ( 0.72 + 0.28 * sin( uTime * ( 1.0 + 2.5 * h ) + h * 90.0 ) ) * uNight * smoothstep( 0.02, 0.22, d.y ); } }
  if ( d.y > 0.015 ) { vec2 p = d.xz / ( d.y + 0.16 ) * 1.05 + vec2( uTime * 0.008, 0.0 ); float n = pbFbm( p * 1.1 ), m = smoothstep( 0.5, 0.72, n ) * uCloud * smoothstep( 0.015, 0.12, d.y ); float lit = smoothstep( 0.0, 0.16, n - pbFbm( p * 1.1 + normalize( uSun ).xz * 0.22 ) + 0.06 ); vec3 cc = mix( mix( uMid, uHor, 0.55 ) * 0.92, mix( vec3( 1.0 ), uSunCol, 0.45 ) * mix( 1.12, 0.5, uNight * uNight ), lit ); c = mix( c, cc, m * mix( 0.9, 0.55, uNight ) ); }
  gl_FragColor = vec4( c, 1.0 );${OUT}}` });
}
const SEA_COMMON = { uTime: U.uTime, uSun: U.uSun, uSunCol: U.uSunCol, uTop: U.uTop, uMid: U.uMid, uHor: U.uHor, uNight: U.uNight, uCloud: U.uCloud, uSea: U.uSea, uBed: U.uBed, uBedAt: U.uBedAt, uClear: U.uClear };
export function seaMaterial() {
  U.uBed.value ??= bedTexture(); return new THREE.ShaderMaterial({ name: 'pbSea', transparent: true, fog: false, uniforms: SEA_COMMON,
    vertexShader: `uniform float uTime; varying vec3 vW;${BED}
void main() { vec3 p = position; float o = smoothstep( -0.4, -3.0, pbBed( p.xz ) ); p.y += ( sin( p.x * 0.32 + uTime * 0.9 ) * 0.05 + sin( p.z * 0.5 - uTime * 1.15 + p.x * 0.12 ) * 0.08 + sin( ( p.x + p.z ) * 1.05 + uTime * 1.6 ) * 0.02 ) * mix( 0.3, 1.0, o ) + 0.035 * sin( uTime * 0.7 ); vW = p; gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 ); }`,
    fragmentShader: `varying vec3 vW; uniform vec3 uSea; uniform float uClear;${SKYFN}${NOISE}${BED}
void main() {
  vec2 p = vW.xz; float depth = vW.y - pbBed( p ); if ( depth < -0.12 ) discard; depth = max( depth, 0.0 ); float dist = distance( cameraPosition, vW );
  float fade = 1.0 / ( 1.0 + dist * 0.035 ); vec2 q = p * 0.9; float e = 0.35; float n0 = pbNoise( q + vec2( uTime * 0.35, uTime * 0.2 ) ) + 0.5 * pbNoise( q * 2.3 - uTime * 0.5 ), nx = pbNoise( q + vec2( e + uTime * 0.35, uTime * 0.2 ) ) + 0.5 * pbNoise( ( q + vec2( e, 0.0 ) ) * 2.3 - uTime * 0.5 ), nz = pbNoise( q + vec2( uTime * 0.35, e + uTime * 0.2 ) ) + 0.5 * pbNoise( ( q + vec2( 0.0, e ) ) * 2.3 - uTime * 0.5 );
  vec3 N = normalize( vec3( ( n0 - nx ) * 0.9 * fade, 1.0, ( n0 - nz ) * 0.9 * fade ) ), Vv = normalize( cameraPosition - vW );
  vec3 c = mix( vec3( 0.30, 0.86, 0.78 ), vec3( 0.03, 0.60, 0.70 ), smoothstep( 0.05, 1.1, depth ) ); c = mix( c, vec3( 0.012, 0.27, 0.50 ), smoothstep( 1.0, 5.5, depth ) ); c *= uSea; c *= 0.92 + 0.16 * n0;
  float fr = 0.03 + 0.8 * pow( 1.0 - max( dot( N, Vv ), 0.0 ), 5.0 ); vec3 R = reflect( -Vv, N ); R.y = abs( R.y ); c = mix( c, pbSky( R ), clamp( fr, 0.0, 0.85 ) );
  vec3 H = normalize( normalize( uSun ) + Vv ); float g = pow( max( dot( N, H ), 0.0 ), 220.0 ); c += uSunCol * g * 1.6; c += uSunCol * smoothstep( 0.86, 0.98, n0 * 0.72 ) * pow( max( dot( N, H ), 0.0 ), 14.0 ) * 0.7;
  float edge = depth + ( pbNoise( p * 1.7 + uTime * 0.25 ) - 0.5 ) * 0.1; float foam = 1.0 - smoothstep( 0.015, 0.07, edge ); float w = fract( depth * 2.1 + uTime * 0.13 + pbNoise( p * 0.5 ) * 0.5 ); foam += smoothstep( 0.9, 0.98, w ) * ( 1.0 - smoothstep( 0.1, 0.75, depth ) ) * smoothstep( 0.35, 0.65, pbNoise( p * 2.4 - uTime * 0.3 ) );
  c = mix( c, mix( vec3( 1.0 ), uSea, 0.55 ), clamp( foam, 0.0, 1.0 ) * 0.92 ); float a = clamp( mix( 0.12, 0.97, smoothstep( 0.0, 1.0, depth ) ) + foam * 0.8, 0.0, 1.0 ) * smoothstep( 0.0, 0.02, depth );
  c = mix( c, uHor, smoothstep( 70.0 + uClear * 330.0, 330.0 + uClear * 1100.0, dist ) * 0.92 ); gl_FragColor = vec4( c, a );${OUT}}` });
}
export function poolMaterial(bubbly = 0) {
  return new THREE.ShaderMaterial({ name: 'pbPool', transparent: true, fog: false, depthWrite: false, uniforms: { ...SEA_COMMON, uBubbly: { value: bubbly } },
    vertexShader: 'varying vec3 vW;\nvoid main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW; uniform float uBubbly; uniform vec3 uSea;${SKYFN}${NOISE}
void main() {
  vec2 p = vW.xz * 1.7; float t = uTime, e = 0.3; vec2 a = vec2( t * 0.5, t * 0.3 ), b = vec2( -t * 0.4, t * 0.45 ); float n0 = pbNoise( p + a ) + 0.6 * pbNoise( p * 2.1 + b ), nx = pbNoise( p + vec2( e, 0.0 ) + a ) + 0.6 * pbNoise( ( p + vec2( e, 0.0 ) ) * 2.1 + b ), nz = pbNoise( p + vec2( 0.0, e ) + a ) + 0.6 * pbNoise( ( p + vec2( 0.0, e ) ) * 2.1 + b );
  vec3 N = normalize( vec3( ( n0 - nx ) * 0.55, 1.0, ( n0 - nz ) * 0.55 ) ), Vv = normalize( cameraPosition - vW ); float fr = 0.04 + 0.86 * pow( 1.0 - max( dot( N, Vv ), 0.0 ), 5.0 ); vec3 R = reflect( -Vv, N ); R.y = abs( R.y );
  vec3 c = mix( vec3( 0.05, 0.70, 0.78 ), vec3( 0.25, 0.92, 0.92 ), n0 * 0.5 ) * uSea; c = mix( c, vec3( 0.10, 0.75, 0.95 ) * 1.1, uNight * 0.75 ); c = mix( c, pbSky( R ), clamp( fr, 0.0, 0.8 ) ); vec3 H = normalize( normalize( uSun ) + Vv ); float s = max( dot( N, H ), 0.0 ); c += uSunCol * ( pow( s, 260.0 ) * 2.2 + pow( s, 40.0 ) * 0.12 );
  float bub = smoothstep( 0.72, 0.9, pbNoise( p * 5.0 + t * vec2( 1.6, -1.2 ) ) * 0.6 + pbNoise( p * 9.0 - t * 2.0 ) * 0.5 ) * uBubbly; c = mix( c, vec3( 1.0 ), bub * 0.8 );
  gl_FragColor = vec4( c, clamp( 0.34 + fr * 0.7 + bub * 0.5 + uBubbly * 0.2, 0.0, 0.94 ) );${OUT}}` });
}
export function fireMaterial() {
  return new THREE.ShaderMaterial({ name: 'pbFire', transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uAmp: { value: 1 } },
    vertexShader: 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: `varying vec2 vUv; uniform float uTime, uAmp;${NOISE}
void main() { vec2 p = vUv; float n = pbFbm( vec2( p.x * 3.2, p.y * 2.6 - uTime * 1.9 ) ), x = ( p.x - 0.5 ) * 2.0 + ( n - 0.5 ) * 0.9 * p.y; float w = mix( 0.72, 0.05, pow( p.y, 0.8 ) ); float f = smoothstep( w, w * 0.25, abs( x ) ) * smoothstep( 1.0, 0.35, p.y + ( 0.55 - n ) * 0.8 ) * smoothstep( 0.0, 0.06, p.y ); vec3 c = mix( vec3( 1.0, 0.22, 0.03 ), vec3( 1.0, 0.72, 0.16 ), smoothstep( 0.2, 0.75, f ) ); c = mix( c, vec3( 1.0, 0.96, 0.72 ), smoothstep( 0.75, 1.0, f ) ); gl_FragColor = vec4( c * 1.7, f * uAmp );${OUT}}` });
}
/** Rain as thin streaks that follow the camera's subject. */
export function makeRain(n = 460) {
  const P = [], C = [], I = [], r = rng(5); for (let i = 0; i < n; i++) { const s = [r(), r(), r()], b = i * 4; for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(...s); C.push(u, v); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(C), 2)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1)); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'pbRain', transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { uTime: U.uTime, uAt: { value: V3(0, 0, 0) }, uWet: { value: 0 } },
    vertexShader: 'uniform float uTime; uniform vec3 uAt; varying float vA; void main() { vec3 p = position * vec3( 18.0, 8.0, 18.0 ); p.y = mod( p.y - uTime * ( 9.0 + position.x * 3.0 ), 8.0 ) - 0.6; p.xz = mod( p.xz - uAt.xz, 18.0 ) - 9.0 + uAt.xz; vec3 r = vec3( viewMatrix[ 0 ][ 0 ], viewMatrix[ 1 ][ 0 ], viewMatrix[ 2 ][ 0 ] ); p += r * uv.x * 0.007; p.y += uv.y * 0.42; p.x += uv.y * 0.06; vA = uv.y; gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 ); }', fragmentShader: `varying float vA; uniform float uWet; void main() { gl_FragColor = vec4( vec3( 0.82, 0.92, 1.0 ), 0.5 * uWet * ( 1.0 - vA ) );${OUT}}` })); m.frustumCulled = false; m.renderOrder = 6; m.visible = false; return m;
}
/** Leaves, palms and flowers sway together. */
const windy = m => { m.onBeforeCompile = s => { if (PLAIN.on) return; s.uniforms.uTime = U.uTime; s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vec3 pbO = vec3( 0.0 );
#ifdef USE_INSTANCING
pbO = instanceMatrix[ 3 ].xyz;
#endif
float pbS = smoothstep( 0.1, 6.0, transformed.y ) * 0.16 + uv.x * 0.05 * step( 1.0, transformed.y ); float pbP = pbO.x * 0.35 + pbO.z * 0.27;
transformed.x += sin( uTime * 1.15 + pbP ) * pbS * 1.1; transformed.z += cos( uTime * 0.95 + pbP ) * pbS * 0.7; transformed.y += sin( uTime * 2.3 + pbP + transformed.x * 2.1 ) * 0.035 * smoothstep( 0.25, 0.9, transformed.y );`); }; m.customProgramCacheKey = () => 'pbWindy' + PLAIN.on; return m; };
/** Things that can stand indoors take the lamplight of the rooms. */
const cosy = m => { m.onBeforeCompile = s => { if (PLAIN.on) return; s.uniforms.uRoom = ROOM.uRoom; s.fragmentShader = ROOM_GLSL + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += pbRoom( vViewPosition ) * diffuseColor.rgb;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'pbCosy' + PLAIN.on; return m; };
const poolFloor = m => { m.onBeforeCompile = s => { if (PLAIN.on) return; s.uniforms.uTime = U.uTime; s.uniforms.uNight = U.uNight; s.uniforms.uSunCol = U.uSunCol; s.vertexShader = 'varying vec3 vPbW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;'); s.fragmentShader = 'varying vec3 vPbW;\nuniform float uTime, uNight;\nuniform vec3 uSunCol;\n' + NOISE + CAUSTIC + s.fragmentShader.replace('#include <opaque_fragment>', `float pbUnder = smoothstep( -0.02, -0.25, vPbW.y ); float pbC = pbCaustic( vPbW.xz + vPbW.y * 0.6, uTime ); outgoingLight = mix( outgoingLight, outgoingLight * vec3( 0.55, 0.95, 1.0 ), pbUnder ); outgoingLight += pbC * pbUnder * mix( uSunCol * 0.62, vec3( 0.2, 0.9, 1.0 ) * 0.75, uNight ) + vec3( 0.0, 0.28, 0.36 ) * pbUnder * uNight;\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'pbPool' + PLAIN.on; return m; };

export function makeMaterials() {
  const T = textures(), std = (o, f = cosy) => f(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9, ...o }));
  return {
    T, matte: std({ roughness: 0.92 }), plaster: std({ roughness: 0.96 }), stone: std({ roughness: 0.85 }), wood: std({ roughness: 0.66 }), gloss: std({ roughness: 0.3 }), cloth: std({ roughness: 1 }), roof: std({ roughness: 0.88 }), tile: std({ map: T.tile, roughness: 0.72 }), plank: std({ map: T.plank, roughness: 0.62 }), ktile: std({ map: T.ktile, roughness: 0.35 }), sandy: std({ roughness: 1 }), sand: std({ map: T.sand, roughness: 1 }), pool: std({ map: T.mosaic, roughness: 0.4 }, poolFloor),
    leaf: std({ roughness: 0.75 }, windy), mirror: new THREE.MeshBasicMaterial({ map: T.mirror, side: THREE.DoubleSide }), glow: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
    blob: new THREE.MeshBasicMaterial({ map: T.blob, color: '#2a1230', transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  };
}
/** Merge geometry buckets into meshes. */
export function meshes(g, M, opt = {}) {
  const out = [];
  for (const [k, b] of Object.entries(g.buckets)) { if (!b.pos.length) continue; const m = new THREE.Mesh(toGeometry(b), k === 'bulbs' ? M.glow : k === 'post' ? M.wood : M[k] || M.matte); m.name = k; const flat = ['blob', 'glow', 'mirror', 'bulbs'].includes(k); m.castShadow = !flat && !['tile', 'plank', 'pool', 'sand', 'ktile'].includes(k) && opt.cast !== false; m.receiveShadow = !flat; if (k === 'blob') m.renderOrder = 1; out.push(m); }
  return out;
}
export function instanced(g, M, list, put, opt = {}) {
  const d = new THREE.Object3D(), c = new THREE.Color();
  return meshes(g, M, opt).map(m => { const i = new THREE.InstancedMesh(m.geometry, m.material, list.length); i.castShadow = m.castShadow && opt.cast !== false; i.receiveShadow = opt.receive !== false; i.frustumCulled = false; list.forEach((p, k) => { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); const t = put(d, p, k); d.updateMatrix(); i.setMatrixAt(k, d.matrix); if (t) i.setColorAt(k, c.set(t)); }); i.instanceMatrix.needsUpdate = true; return i; });
}
/** Blend every light and colour towards a time of day. k = 1 snaps. */
export function applyMood(L, mood, party = 0) {
  U.uTop.value.copy(mood.top); U.uMid.value.copy(mood.mid); U.uHor.value.copy(mood.hor); U.uSunCol.value.copy(mood.sun); U.uSun.value.copy(mood.dir).normalize(); U.uNight.value = mood.night; ROOM.uRoom.value = 0.6 * mood.lamp; U.uCloud.value = mood.cloud; U.uSea.value.copy(mood.sea); RIM.uRim.value.copy(mood.rim); RIM.uRimK.value = mood.rimK; RIM.uKey.value.copy(mood.dir).normalize(); RIM.uKeyC.value.copy(mood.sun);
  if (L.sun) { L.sun.color.copy(mood.sun); L.sun.intensity = mood.sunI; } if (L.hemi) { L.hemi.color.copy(mood.sky); L.hemi.groundColor.copy(mood.gnd); L.hemi.intensity = mood.hemi; } if (L.fill) { L.fill.color.copy(mood.fillC); L.fill.intensity = mood.fill; } if (L.glow) L.glow.color.setScalar(mood.glow); if (L.fog) L.fog.color.copy(mood.hor).lerp(mood.mid, 0.35);
}
export const liveMood = name => { const m = MOODS[name]; return { sun: Col(m.sun), sunI: m.sunI, dir: V3(...m.dir), sky: Col(m.sky), gnd: Col(m.gnd), hemi: m.hemi, fill: m.fill, fillC: Col(m.fillC), top: Col(m.top), mid: Col(m.mid), hor: Col(m.hor), glow: m.glow, night: m.night, sea: Col(m.sea), rim: Col(m.rim), rimK: m.rimK, lamp: m.lamp, cloud: m.cloud }; };
export function mixMood(cur, name, t) { const to = liveMood(name); for (const k in to) { const v = cur[k]; if (typeof v === 'number') cur[k] = lerp(v, to[k], t); else v.lerp(to[k], t); } return cur; }

/** Sea surface as a grid all round the island: fine near the shore, coarse at the horizon. */
export function seaGeometry() {
  const n = 96, P = [], I = [], f = t => (Math.abs(t) < 0.72 ? t / 0.72 * 118 : Math.sign(t) * (118 + 420 * ((Math.abs(t) - 0.72) / 0.28) ** 1.8)); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) P.push(f(i / n * 2 - 1), 0, -20 + f(j / n * 2 - 1));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; I.push(a, c, b, b, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); return g;
}
export const fanGeometry = (pts, y) => { const P = [0, y, 0], I = []; let cx = 0, cz = 0; for (const p of pts) { cx += p[0] / pts.length; cz += p[1] / pts.length; } P[0] = cx; P[2] = cz; pts.forEach(p => P.push(p[0], y, p[1])); for (let i = 0; i < pts.length; i++) I.push(0, 1 + (i + 1) % pts.length, 1 + i); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1)); return g; };
export { TAU };
