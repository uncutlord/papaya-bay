// Putting the website on a Home Screen or a desktop: what to press, on this very device. Inside Claude there is nothing to install, so none of this shows. Also the credits.
import { h, useState, Icon, Btn, Sheet, useS, toast, sfx } from './ui.js';

const INK = '#241226', line = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' }, G = (o, ...c) => h('g', o, ...c), R = (x, y, w, H, r, fill, o = {}) => h('rect', { x, y, width: w, height: H, rx: r, fill, ...o });
const SHARE = (x, y, s) => h('path', { d: 'M8 9.5H5.5v11h13v-11H16M12 3.5v11M8.5 6.8 12 3.5l3.5 3.3', transform: `translate(${x} ${y}) scale(${s})`, fill: 'none', ...line, strokeWidth: 2.7 });
/** A little phone with the thing to press lit up. */
const Phone = ({ step, top, icon }) => h('svg', { className: 'in-phone', viewBox: '0 0 76 104', width: 76, height: 104, 'aria-hidden': true }, R(4, 3, 68, 98, 13, '#fff', line),
  step === 1 ? G(null, h('path', { d: 'M5.4 60c12-7 22 5 33 0s20-6 32.2-1V24H5.4z', fill: '#ffd98f' }), h('path', { d: 'M5.4 62c12-7 22 5 33 0s20-6 32.2-1v19H5.4z', fill: '#0aa5a0' }), h('circle', { cx: 52, cy: 38, r: 7, fill: '#f42d67' }), R(12, top ? 11 : 85, 32, 9, 4.5, '#e6f7f5', { stroke: INK, strokeWidth: 1.8 }), h('circle', { cx: 57, cy: top ? 15.5 : 85, r: 10, fill: '#ffc52e', ...line, className: 'in-lit' }), SHARE(57 - 7.4, (top ? 15.5 : 85) - 7.7, 0.62))
    : step === 2 ? G(null, R(5.2, 4.2, 65.6, 30, 11, '#d5cfd8'), h('path', { d: 'M5.2 36c0-6 3-9 8-9h49.6c5 0 8 3 8 9v52c0 8-4 11.8-11 11.8H16.2c-7 0-11-3.8-11-11.8z', fill: '#e6f7f5', ...line, strokeWidth: 1.8 }), [36, 70, 82].map((y, i) => R(13, y, i ? 40 : 50, 6, 3, '#b9dcd9', { key: y })), R(9, 47, 58, 17, 8, '#ffc52e', { ...line, className: 'in-lit' }), h('path', { d: 'M50 51.5h8v8h-8zM54 53.5v4M52 55.5h4', fill: 'none', ...line, strokeWidth: 1.7 }), R(14, 53, 28, 5, 2.5, INK))
      : G(null, R(6, 5, 64, 94, 11, '#a6e6e1'), [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => i !== 4).map(i => R(12 + (i % 3) * 19, 16 + (i / 3 | 0) * 22, 14, 14, 4.5, '#fff', { key: i, opacity: 0.75 })), icon ? h('image', { href: icon, x: 27, y: 34, width: 22, height: 22, className: 'in-lit' }) : R(27, 34, 22, 22, 6, '#ffc52e', { className: 'in-lit' }), R(27, 34, 22, 22, 6, 'none', line)));
const Step = ({ n, title, text, ...o }) => h('li', null, h(Phone, { step: n, ...o }), h('div', null, h('b', null, `${n}. ${title}`), h('p', null, text)));

/** How to get the game as an app. web: what the website found out about this browser. */
export function Install({ onClose }) {
  const web = useS(s => s.web) || {}, games = useS(s => s.games.length), [busy, setBusy] = useState(false), shut = () => { web.asked?.(); onClose(); }, copy = async () => { try { await navigator.clipboard.writeText(location.origin + location.pathname); toast('Address copied'); } catch { toast(location.host + location.pathname, 5000); } };
  const go = async () => { sfx('tap'); setBusy(true); const r = await web.go?.(); setBusy(false); if (r === 'accepted') shut(); };
  return h(Sheet, { title: 'Install app', onClose: shut }, h('p', { className: 'in-why' }, web.kind === 'inapp' ? 'This is another app\u2019s browser, and it cannot keep apps. Copy the address and open it in Safari.' : 'Papaya Bay then opens like any other app: the whole screen, and without internet too.'),
    web.kind === 'ios' ? h('ol', { className: 'in-steps' }, h(Step, { n: 1, top: web.top, title: 'Tap Share', text: web.top ? 'The square with an arrow, at the top of the screen.' : 'The square with an arrow, by the address. Not there? Tap the three dots first.' }), h(Step, { n: 2, title: 'Tap Add to Home Screen', text: 'It is further down that list. Scroll a little.' }), h(Step, { n: 3, icon: web.icon, title: 'Tap Add', text: 'Leave Open as Web App switched on.' }))
      : web.kind === 'mac' ? h('p', { className: 'hint' }, 'In Safari, open the File menu and choose Add to Dock.') : web.kind === 'menu' ? h('p', { className: 'hint' }, 'Open the menu of your browser and choose Install app, or Add to Home screen.') : null,
    web.kind !== 'inapp' && h('p', { className: 'hint' }, games ? 'The app keeps its own saved games. To take one with you, open Load game, choose Save as a file, and bring that file in from inside the app.' : 'The app keeps its own saved games, so do this before you start one.'),
    h('div', { className: 'acts' }, web.kind === 'prompt' ? h(Btn, { kind: 'big main', icon: 'install', disabled: busy, onClick: go }, 'Install') : web.kind === 'inapp' ? h(Btn, { kind: 'big main', icon: 'copy', onClick: copy }, 'Copy the address') : h(Btn, { kind: 'big main', onClick: shut }, 'Got it')));
}

const MADE = [['Three.js', 'the 3D engine'], ['React', 'every button and page'], ['React Three Fiber', 'React and 3D, holding hands'], ['Drei', 'helpers for the 3D scene'], ['React Three Postprocessing', 'light, colour and glow'], ['GSAP', 'the smooth movements']];
/** Who and what made this. */
export const Credits = ({ onClose }) => h(Sheet, { title: 'Credits', onClose },
  h('dl', { className: 'cr' }, h('div', null, h('dt', null, 'Idea and direction'), h('dd', null, 'uncutlord')), h('div', null, h('dt', null, 'Drawing, writing, music and code'), h('dd', null, 'Made with Claude')), h('div', null, h('dt', null, 'Lettering'), h('dd', null, 'Dela Gothic One, M PLUS Rounded 1c and Patrick Hand'))),
  h('h3', null, 'Built on the work of others'), h('ul', { className: 'cr-list' }, MADE.map(([n, t]) => h('li', { key: n }, h('b', null, n), h('span', null, t)))),
  h('p', { className: 'hint' }, 'Every tune and every sound is played live by the game while you watch. All islanders are grown-ups, and all of them are made up. Nobody real was dumped, or pushed into a pool.'));
