// Prints for clothes, drawn onto one small sheet per outfit.
import { rng } from './geo.js';
const heart = (c, x, y, s) => { c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.75, y - s * 1.15, x, y - s * 0.35); c.bezierCurveTo(x + s * 0.75, y - s * 1.15, x + s * 1.5, y - s * 0.1, x, y + s * 0.9); c.fill(); };
const star = (c, x, y, s, n = 5, k = 0.45, a0 = -Math.PI / 2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? s * k : s, a = a0 + i * Math.PI / n; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); };
/* ---------- fabric ---------- */
export const CLOTH = 256;
function fabric(c, p, a, b, w, h) {
  c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; c.strokeStyle = b; const G = (dx, dy, fn) => { let r = 0; for (let y = dy / 2; y < h + dy; y += dy, r++) for (let x = (r % 2) * dx / 2; x <= w; x += dx) fn(x, y, r); };
  switch (p) {
    case 1: for (let y = 6; y < h; y += 26) c.fillRect(0, y, w, 12); break;
    case 2: for (let x = 0; x < w; x += 16) c.fillRect(x, 0, 3.5, h); break;
    case 3: G(32, 24, (x, y) => { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }); break;
    case 4: G(64, 42, (x, y, r) => { for (let i = 0; i < 5; i++) { const t = i * 1.2566 + r; c.beginPath(); c.ellipse(x + Math.cos(t) * 9, y + Math.sin(t) * 9, 9, 6.5, t, 0, 7); c.fill(); } c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); c.fillStyle = b; }); break;
    case 5: G(42, 34, (x, y, r) => { c.save(); c.translate(x, y); c.rotate(r % 2 ? 0.7 : -0.6); c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(12, 0, 0, 17); c.quadraticCurveTo(-12, 0, 0, -17); c.fill(); c.strokeStyle = a; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -13); c.lineTo(0, 14); c.stroke(); c.restore(); }); break;
    case 6: c.globalAlpha = 0.55; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 16, h); for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 16); c.globalAlpha = 1; break;
    case 7: { const cs = [a, b, '#ffffff', b]; for (let r = 230; r > 0; r -= 17) { c.fillStyle = cs[(r / 17 | 0) % 4]; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * 6.283, q = r * (1 + 0.09 * Math.sin(t * 7 + r)); c.lineTo(w / 2 + Math.cos(t) * q, h * 0.55 + Math.sin(t) * q * 0.75); } c.fill(); } break; }
    case 8: G(36, 28, (x, y) => heart(c, x, y, 7.5)); break;
    case 9: G(40, 32, (x, y) => star(c, x, y, 9.5)); break;
    case 10: c.lineWidth = 7; c.lineCap = 'round'; for (let y = -10; y < h + 20; y += 19) for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 18, y + 16, x + 26, y - 14, x + 46, y + 7); c.stroke(); } break;
    case 12: for (let x = 0; x < w; x += 9) { c.globalAlpha = 0.5; c.fillRect(x, 0, 3.6, h); } c.globalAlpha = 0.22; for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 1.6); c.globalAlpha = 1; break;
    case 13: { c.lineWidth = 9; c.lineJoin = 'miter'; for (let y = -6; y < h + 20; y += 27) { c.beginPath(); for (let x = -16; x <= w + 16; x += 16) c.lineTo(x, y + ((x / 16) % 2 ? 9 : 0)); c.stroke(); } break; }
    case 14: { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0.08, a); g.addColorStop(0.92, b); c.fillStyle = g; c.fillRect(0, 0, w, h); break; }
    case 15: { const r = rng(7); for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, q = 4 + r() * 7; c.beginPath(); for (let k = 0; k <= 8; k++) { const t = k / 8 * 6.283; c.lineTo(x + Math.cos(t) * q * (0.7 + r() * 0.5), y + Math.sin(t) * q * (0.6 + r() * 0.4)); } c.fill(); } c.fillStyle = a; c.globalAlpha = 0.8; const r2 = rng(7); for (let i = 0; i < 70; i++) { const x = r2() * w, y = r2() * h, q = 4 + r2() * 7; for (let k = 0; k <= 8; k++) { r2(); r2(); } c.beginPath(); c.arc(x + 1, y + 1, q * 0.36, 0, 7); c.fill(); } c.globalAlpha = 1; break; }
    case 11: G(52, 42, (x, y, r) => { c.save(); c.translate(x, y); c.rotate(r % 2 ? 0.5 : -0.5); c.fillStyle = '#ff8a3d'; c.beginPath(); c.ellipse(0, 0, 11, 16, 0, 0, 7); c.fill(); c.fillStyle = '#fff1d6'; c.beginPath(); c.ellipse(0, 0, 5, 9, 0, 0, 7); c.fill(); c.fillStyle = '#2a1618'; for (const [q, w] of [[-3, 0], [2, 1], [-1, 5], [-4, -1]]) { c.beginPath(); c.arc(w * 1.4, q * 1.4, 1.6, 0, 7); c.fill(); } c.restore(); }); break;
  }
}
/** Top half of the sheet is the top's fabric, the bottom half the bottoms'. One corner stays white for plain parts. */
export function paintCloth(c, o) {
  c.setTransform(1, 0, 0, 1, 0, 0); const h = CLOTH / 2;
  for (const [y, p, a, b] of [[0, o.tp, o.tc, o.tc2], [h, o.bp, o.bc, o.bc2]]) { c.save(); c.beginPath(); c.rect(0, y, CLOTH, h); c.clip(); c.translate(0, y); fabric(c, p, a, b, CLOTH, h); c.restore(); }
  // a shirt number, front and back
  if (o.num !== undefined && o.num !== null && o.top === 14) { c.fillStyle = o.tc2; c.font = '700 52px "Trebuchet MS", "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const x of [0, CLOTH / 2, CLOTH]) { c.save(); c.translate(x, h * 0.42); c.scale(0.72, 1); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 5; c.strokeText(String(o.num), 0, 0); c.fillText(String(o.num), 0, 0); c.restore(); } }
  c.fillStyle = '#fff'; c.fillRect(0, CLOTH - 12, 12, 12);
}
