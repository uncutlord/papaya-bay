// The front of the house: the main menu, saved games, the cast a player makes for a game, and everybody they have ever made.
import { h, useState, useEffect, useRef, Icon, Btn, Range, Portrait, Sheet, Logo, chips, useS, set, get, toast, sfx } from './ui.js';
import { inside, createGame, renameGame, copyGame, dropGame, exportGame, importGame, openGame, castPerson, uncast, setLate, setGame, dropPerson, copyOf, openDraft, forget, lastGame, LEAST, MOST } from './store.js';
import { View, Profile, Settings } from './screens.js';
import { begin, carryOn } from './director.js';
import { somebody } from './somebody.js';
import { newPerson, fixPerson } from './store.js';
import { openSalon } from './salon.js';
import { PHASES } from './season.js';
import { music } from './music.js';
import { giveFile, readyFiles } from './keep.js';
import { Install, Credits } from './install.js';

const first = p => p.name.split(' ')[0] || 'New arrival', many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;
/** Where a saved game has got to, in a few words. */
const where = g => (!g.on ? `Casting, ${g.cast} of ${Math.max(g.size, g.cast)} made` : g.over ? (g.win ? `Won by ${g.win.filter(Boolean).join(' and ')}` : 'Season finished') : `Day ${g.day} of ${g.days}, ${(PHASES[g.phase] || 'night').toLowerCase()}`);
const ago = t => { const m = (Date.now() - t) / 6e4, d = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return m < 2 ? 'Played just now' : m < 60 ? `Played ${Math.round(m)} minutes ago` : d === 0 ? 'Played today' : d === 1 ? 'Played yesterday' : d < 30 ? `Played ${d} days ago` : 'Played ' + new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); };
/** Somebody rolled at random, opened in the creator so the player decides what stays. */
const surprise = to => { sfx('dice'); openDraft(fixPerson({ ...newPerson(), ...somebody(get().cast.map(first)) }), to, true); };

/* ---------- the main menu: a signpost in the sand ---------- */
const SIGN = { r: 'M2.5 4.5 88 3 98 20 89 37 3.5 35.5z', l: 'M97.5 4.5 12 3 2 20 11 37 96.5 35.5z' }, GRAIN = { r: 'M8 8.5c14-1 22 1 34 0M52 34c12 1 20-1 33 0', l: 'M92 8.5c-14-1-22 1-34 0M48 34c-12 1-20-1-33 0' };
const Plank = ({ to = 'r', kind = '', icon, sub, i = 0, children, onClick }) => h('button', { type: 'button', className: `plank ${to} ${kind}`, style: { '--i': i }, onClick: () => { sfx('tap'); onClick(); } }, h('svg', { viewBox: '0 0 100 40', preserveAspectRatio: 'none', 'aria-hidden': true }, h('path', { d: SIGN[to] }), h('path', { className: 'grain', d: GRAIN[to] })), h(Icon, { n: icon }), h('span', null, children, sub && h('small', null, sub)));
export function Home() {
  const last = useS(lastGame), left = useS(s => s.left), web = useS(s => s.web), [sheet, setSheet] = useState(null), go = o => () => { sfx('swish'); set(o); }; useEffect(() => { music.place(); music.mood('home'); }, []); useEffect(() => { if (web?.first) setSheet('install'); }, [web?.first]);
  const finishOff = async () => { const { p, where: to, game } = left, ok = to !== 'cast' || (game && await openGame(game)); openDraft(p, ok ? to : 'people', true); };
  return h('main', { className: 'home' }, h('div', { className: 'home-top' }, h(Logo), h('p', null, 'You make the cast. They make the trouble.')), h(View, { label: 'The villa at sunset' }),
    h('div', { className: 'home-foot' }, left && h('div', { className: 'leftover' }, h(Portrait, { p: left.p, bg: '#ffd98f', size: 96 }), h('span', null, `Still making ${left.p.name.trim() ? first(left.p) : 'somebody'}?`), h(Btn, { kind: 'main small', onClick: finishOff }, 'Carry on'), h(Btn, { icon: 'close', label: 'Let them go', kind: 'plain', onClick: forget })),
      h('nav', { className: 'signpost', 'aria-label': 'Main menu' },
        last && h(Plank, { kind: 'love wide', icon: 'play', i: 0, sub: `${last.name}. ${where(last)}`, onClick: () => { sfx('conch'); carryOn(last.id); } }, last.over ? 'See how it ended' : 'Continue'),
        h(Plank, { to: last ? 'l' : 'r', kind: 'mango wide', icon: 'plus', i: 1, sub: last ? null : 'A new season, with your own cast', onClick: () => setSheet('new') }, 'New game'),
        h(Plank, { to: 'l', icon: 'star', i: 2, onClick: go({ screen: 'games' }) }, 'Load game'), h(Plank, { to: 'r', icon: 'face', i: 3, onClick: go({ screen: 'people' }) }, 'Create characters'),
        h(Plank, { to: 'l', icon: 'walk', kind: web?.kind ? '' : 'span', i: 4, onClick: go({ screen: 'villa', from: 'home', place: null }) }, 'Visit the villa'), web?.kind && h(Plank, { to: 'r', icon: 'install', i: 5, onClick: () => setSheet('install') }, 'Install app'),
        h(Plank, { to: 'l', icon: 'gear', i: 6, onClick: () => setSheet('gear') }, 'Settings'), h(Plank, { to: 'r', icon: 'shell', i: 7, onClick: () => setSheet('credits') }, 'Credits'))),
    sheet === 'new' && h(Season, { onClose: () => setSheet(null) }), sheet === 'gear' && h(Settings, { onClose: () => setSheet(null) }), sheet === 'install' && h(Install, { onClose: () => setSheet(null) }), sheet === 'credits' && h(Credits, { onClose: () => setSheet(null) }));
}
/** Name, places and length. Without a game: the first step of a new one. */
function Season({ game, onClose }) {
  const n = useS(s => s.games.length), [name, setName] = useState(game?.name || ''), [size, setSize] = useState(game?.size || 8), [days, setDays] = useState(game?.days || 5), here = useS(s => (game ? s.cast.length : 0)), ph = `Season ${n + 1}`;
  const done = async () => { const o = { name: name.trim() || game?.name || ph, size, days }; if (game) { setGame(o); return onClose(); } await createGame(o); };
  return h(Sheet, { title: game ? 'About this season' : 'New game', onClose }, h('form', { onSubmit: e => { e.preventDefault(); done(); } }, h('label', { className: 'text' }, h('span', null, 'Name the season'), h('input', { id: 'season-name', value: name, placeholder: ph, maxLength: 32, autoComplete: 'off', onChange: e => setName(e.target.value) })),
    h(Range, { id: 'season-size', label: 'Contestants', min: Math.max(LEAST, here), max: MOST, step: 1, home: 8, value: size, show: size, onChange: setSize }), h('p', { className: 'hint' }, `You make every one of them yourself, up to ${MOST}. You can add more later, even in the middle of a season.`),
    h('div', { className: 'field' }, h('div', { className: 'field-l' }, 'How long is it?'), chips([[5, 'Five days, a quick one'], [10, 'Ten days, the full story']], days, setDays, 'Length')),
    h('div', { className: 'home-acts' }, h(Btn, { kind: 'big love', icon: game ? 'check' : 'next', type: 'submit' }, game ? 'Done' : 'Next: make your cast'))));
}

/* ---------- a page with the villa above and a panel below ---------- */
const Page = ({ title, back, aside, children, foot, kind = '' }) => h('main', { className: 'create front ' + kind }, h('div', { className: 'bar' }, h(Btn, { icon: 'back', label: 'Main menu', kind: 'float', onClick: back || (() => set({ screen: 'home' })) }), h('h2', { className: 'where' }, title), aside), h(View, { label: 'The villa at sunset' }), h('section', { className: 'panel', 'aria-label': title }, h('div', { className: 'panel-in' }, children), foot && h('div', { className: 'panel-foot' }, foot)));
const Mug = ({ p, tag, onClick, on }) => h('button', { type: 'button', className: 'mug' + (on ? ' on' : ''), onClick: () => { sfx('tap'); onClick(p); } }, h(Portrait, { p }), h('b', null, first(p)), tag && h('small', null, tag));

/* ---------- the cast of one game ---------- */
export function CastRoom() {
  const g = useS(s => s.game), cast = useS(s => s.cast), on = useS(s => !!s.show && !s.show.over), P = useS(s => (s.show && !s.show.over ? s.show.people : null)), full = useS(inside) >= MOST, [who, setWho] = useState(null), [sheet, setSheet] = useState(null); useEffect(() => { music.place(); music.mood('cosy'); }, []);
  const late = g.late.filter(id => cast.some(p => p.id === id)), need = LEAST - (cast.length - late.length), empty = on ? (full ? 0 : 1) : Math.max(0, g.size - cast.length, cast.length < MOST && cast.length >= g.size ? 1 : 0), p = cast.find(x => x.id === who), love = cast.some(a => cast.some(b => a !== b && a.into.includes(b.who) && b.into.includes(a.who)));
  const start = () => { sfx('conch'); begin({ days: g.days, starters: cast.filter(x => !late.includes(x.id)).map(x => x.id), late }); };
  return h(Page, { title: g.name, kind: 'casting', aside: h('div', { className: 'bar-end' }, h(Btn, { icon: 'walk', label: 'Look round the villa', kind: 'float', onClick: () => set({ screen: 'villa', from: 'cast', place: null }) }), h(Btn, { icon: 'gear', label: 'About this season', kind: 'float', onClick: () => setSheet('gear') })),
    foot: on ? h(Btn, { kind: 'big love', icon: 'play', onClick: () => { sfx('conch'); carryOn(g.id); } }, 'Back to the season') : need > 0 ? h(Btn, { kind: 'big', icon: 'plus', onClick: () => setSheet('add') }, `Make ${many(need, cast.length ? 'more person' : 'person', cast.length ? 'more people' : 'people')} to start`) : h(Btn, { kind: 'big love', icon: 'heart', onClick: start }, 'Start the season') },
    h('div', { className: 'panel-top' }, h('h2', null, 'Your cast'), h('b', { role: 'status' }, on ? `${Object.keys(P).filter(id => P[id].in).length} in the villa` : `${cast.length} of ${Math.max(g.size, cast.length)}`)),
    h('div', { className: 'faces pickers slots' }, cast.map(x => h(Mug, { key: x.id, p: x, tag: P ? (!P[x.id] ? 'On the boat' : !P[x.id].in ? 'Went home' : null) : late.includes(x.id) ? 'Arrives later' : null, onClick: () => setWho(x.id) })), Array.from({ length: empty }, (_, i) => h('button', { key: 'e' + i, type: 'button', className: 'mug vacant' + (i ? '' : ' next'), 'aria-label': `Fill place ${cast.length + i + 1}`, onClick: () => { sfx('tap'); setSheet('add'); } }, h('span', { className: 'plus' }, h(Icon, { n: 'plus', s: 30 })), h('b', null, i ? 'Empty' : on ? 'New islander' : cast.length >= g.size ? 'One more' : 'Make one')))),
    h('p', { className: 'hint' }, on ? `Anybody you add now comes over on the next boat. The villa holds ${MOST}.` : !cast.length ? 'Nobody lives here yet. Tap a place to make your first contestant.' : need > 0 ? 'Tap a face to change them. Tap a place to fill it.' : !love ? 'Nobody here could fall for anybody else yet. Check who they fall for, under Personality.' : empty ? `Ready when you are. The last ${empty === 1 ? 'place' : many(empty, 'place')} can stay empty.` : 'Everybody is here. Tap a face to change them, or to have them arrive later by boat.'),
    p && h(Profile, { p, onClose: () => setWho(null), acts: close => [h(Btn, { key: 'c', icon: 'face', kind: 'main', onClick: () => { close(); openDraft(p, 'cast'); } }, 'Change them'), !on && h(Btn, { key: 'l', icon: 'wave', 'aria-pressed': late.includes(p.id), onClick: () => { const x = !late.includes(p.id); if (x && cast.length - late.length <= LEAST) return toast(`Keep at least ${LEAST} people for day one.`); setLate(p.id, x); toast(x ? `${first(p)} arrives later, by boat` : `${first(p)} is in from day one`); close(); } }, late.includes(p.id) ? 'Be there from day one' : 'Arrive later by boat'), !on && h(Btn, { key: 'o', icon: 'leave', onClick: () => { uncast(p.id); toast(`${first(p)} is out of this game, and still in your characters`); close(); } }, 'Take out')] }),
    sheet === 'add' && h(Fill, { onClose: () => setSheet(null) }), sheet === 'gear' && h(Season, { game: g, onClose: () => setSheet(null) }));
}
/** An empty place, and three ways to fill it. */
function Fill({ onClose }) {
  const cast = useS(s => s.cast), size = useS(s => s.game.size), people = useS(s => s.people), rest = people.filter(p => !cast.some(q => q.id === p.id)); const full = useS(inside) >= MOST; useEffect(() => { if (full || cast.length === size) onClose(); }, [cast.length]);
  return h(Sheet, { title: `Place ${cast.length + 1}`, onClose }, h('div', { className: 'opts-list' }, h('button', { type: 'button', className: 'choice t-w', onClick: () => { sfx('tap'); openDraft(null, 'cast'); } }, h('i', null, h(Icon, { n: 'face', s: 21 })), h('span', null, 'Make somebody new', h('small', null, 'Face, hair, clothes, personality and secrets, all yours'))), h('button', { type: 'button', className: 'choice t-f', onClick: () => surprise('cast') }, h('i', null, h(Icon, { n: 'dice', s: 21 })), h('span', null, 'Surprise me', h('small', null, 'A random stranger to change as much as you like')))),
    rest.length > 0 && h('div', null, h('h3', null, 'From your characters'), h('div', { className: 'faces pickers' }, rest.map(p => h(Mug, { key: p.id, p, onClick: () => { const d = castPerson(p); if (d) { sfx('good'); toast(`${first(p)} is in`); } } })))));
}

/* ---------- everybody the player has made ---------- */
export function People() {
  const people = useS(s => s.people), [who, setWho] = useState(null), p = people.find(x => x.id === who), tried = useRef(null), [sure, setSure] = useState(false); useEffect(() => { music.place(); music.mood('cosy'); }, []); useEffect(() => setSure(false), [who]); void tried;
  return h(Page, { title: 'Create characters', kind: 'casting' }, h('div', { className: 'panel-top' }, h('h2', null, 'My characters'), people.length > 0 && h('b', null, people.length)),
    h('div', { className: 'faces pickers slots' }, h('button', { type: 'button', className: 'mug vacant next', onClick: () => { sfx('tap'); openDraft(null, 'people'); } }, h('span', { className: 'plus' }, h(Icon, { n: 'plus', s: 30 })), h('b', null, 'Make one')), h('button', { type: 'button', className: 'mug vacant', onClick: () => surprise('people') }, h('span', { className: 'plus' }, h(Icon, { n: 'dice', s: 28 })), h('b', null, 'Random')), people.map(x => h(Mug, { key: x.id, p: x, onClick: () => setWho(x.id) }))),
    h('p', { className: 'hint' }, people.length ? 'These people are ready for any game. Each game keeps its own copy, so nothing you change here touches a season that is already on.' : 'Nobody here yet. Whoever you make waits here, ready for any game.'),
    h('div', { className: 'chips' }, people.length > 0 && h('button', { type: 'button', className: 'chip with', onClick: () => { sfx('swish'); set({ screen: 'test', view: 'auto', emo: { name: 'Neutral', k: 1, manual: {} } }); } }, h(Icon, { n: 'flask', s: 20 }), 'Test room'), h('button', { type: 'button', className: 'chip with', onClick: () => { sfx('swish'); openSalon(null, 'people'); } }, h(Icon, { n: 'hair', s: 20 }), 'Hair room')),
    p && h(Profile, { p, onClose: () => setWho(null), acts: close => [h(Btn, { key: 'c', icon: 'face', kind: 'main', onClick: () => { close(); openDraft(p, 'people'); } }, 'Change them'), h(Btn, { key: 'd', icon: 'copy', onClick: () => { const d = copyOf(p); toast(`${d.name} is here`); close(); } }, 'Make a copy'), h(Btn, { key: 'x', icon: 'trash', onClick: () => { if (!sure) return setSure(true); dropPerson(p.id); toast(`${first(p)} is gone`); close(); } }, sure ? 'Tap again to delete' : 'Delete')] }));
}

/* ---------- saved games ---------- */
export function Games() {
  const games = useS(s => s.games), kept = useS(s => s.kept), [more, setMore] = useState(null), [sheet, setSheet] = useState(null), g = games.find(x => x.id === more);
  return h(Page, { title: 'Load game', kind: 'saves', foot: h(Btn, { kind: 'big main', icon: 'plus', onClick: () => setSheet('new') }, 'New game') },
    games.length ? h('ul', { className: 'save-list' }, games.map(x => h('li', { key: x.id }, h('button', { type: 'button', className: 'save-go', onClick: () => { sfx('conch'); carryOn(x.id); } }, h('span', { className: 'huddle' }, x.faces.length ? x.faces.slice(0, 3).map(f => h(Portrait, { key: f.id, p: f, size: 96 })) : h('span', { className: 'plus' }, h(Icon, { n: 'users', s: 26 }))), h('span', null, h('b', null, x.name), h('small', null, where(x)), h('small', null, (x.on && !x.over ? `${x.inside} still in. ` : '') + ago(x.played)))), h(Btn, { icon: 'menu', label: `More for ${x.name}`, kind: 'plain', onClick: () => setMore(x.id) })))) : h('p', { className: 'hint' }, 'No games yet. Every game you create is kept here, with its own cast and its own story.'),
    h('div', { className: 'chips' }, h('button', { type: 'button', className: 'chip with', onClick: () => { sfx('tap'); setSheet('bring'); } }, h(Icon, { n: 'down', s: 20 }), 'Bring in a game')), h('p', { className: 'hint', style: { marginTop: 14 } }, kept === 'memory' ? 'This browser is not keeping anything between visits. Save a game as a file to keep it.' : 'Games save themselves after every moment, in this browser on this device.'),
    g && h(More, { g, onClose: () => setMore(null) }), sheet === 'bring' && h(Bring, { onClose: () => setSheet(null) }), sheet === 'new' && h(Season, { onClose: () => setSheet(null) }));
}
const file = g => `Papaya Bay - ${g.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'game'}.json`;
/** Rename, copy, keep a file, or delete. */
function More({ g, onClose }) {
  const [name, setName] = useState(g.name), [sure, setSure] = useState(false), [text, setText] = useState(null), box = useRef(null);
  useEffect(readyFiles, []); const down = async () => { const t = await exportGame(g.id), r = t && await giveFile(file(g), t); if (r === 'saved') toast('Saved as a file'); else if (t && !r) { setText(t); toast('Files cannot be saved from here. Copy the text below instead.', 4200); } }, copy = async () => { const t = await exportGame(g.id); if (!t) return; try { await navigator.clipboard.writeText(t); toast('Copied. Paste it somewhere safe.'); } catch { setText(t); setTimeout(() => box.current?.select(), 60); } };
  return h(Sheet, { title: g.name, onClose }, h('label', { className: 'text' }, h('span', null, 'Name'), h('div', { className: 'pair' }, h('input', { id: 'game-name', value: name, maxLength: 32, autoComplete: 'off', onChange: e => setName(e.target.value) }), h(Btn, { disabled: !name.trim() || name.trim() === g.name, onClick: async () => { await renameGame(g.id, name); toast('Renamed'); } }, 'Rename'))),
    h('div', { className: 'acts' }, h(Btn, { icon: 'play', kind: 'main', onClick: () => { sfx('conch'); carryOn(g.id); } }, 'Play'), h(Btn, { icon: 'copy', onClick: async () => { await copyGame(g.id); onClose(); } }, 'Duplicate'), h(Btn, { icon: 'down', onClick: down }, 'Save as a file'), h(Btn, { icon: 'letter', onClick: copy }, 'Copy as text'), h(Btn, { icon: 'trash', onClick: async () => { if (!sure) return setSure(true); await dropGame(g.id); toast(`${g.name} is deleted`); onClose(); } }, sure ? 'Tap again to delete it for good' : 'Delete')),
    sure && h('p', { className: 'hint', role: 'status', style: { marginTop: 12 } }, 'This cannot be undone. The people in it stay in your characters.'), text && h('label', { className: 'text', style: { marginTop: 14 } }, h('span', null, 'Select all of this and copy it'), h('textarea', { ref: box, readOnly: true, rows: 4, value: text })));
}
/** A game from a file or from pasted text. */
function Bring({ onClose }) {
  const [text, setText] = useState(''), [bad, setBad] = useState(null), take = async t => { try { const d = await importGame(t); sfx('good'); toast(`${d.name} is in your games`); onClose(); } catch (e) { sfx('bad'); setBad(e.message); } };
  return h(Sheet, { title: 'Bring in a game', onClose }, h('p', { className: 'hint' }, 'Open a game you saved as a file, or paste one that was copied as text.'), h('label', { className: 'btn big' }, h(Icon, { n: 'down' }), h('span', null, 'Choose a file'), h('input', { type: 'file', className: 'unseen', accept: '.json,.txt,application/json,text/plain', onChange: async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) take(await f.text()); } })), h('label', { className: 'text', style: { marginTop: 16 } }, h('span', null, 'Or paste it here'), h('textarea', { id: 'game-text', rows: 4, value: text, onChange: e => { setText(e.target.value); setBad(null); } })), bad && h('p', { className: 'hint', role: 'alert' }, bad), h(Btn, { kind: 'main', disabled: !text.trim(), onClick: () => take(text) }, 'Bring it in'));
}
