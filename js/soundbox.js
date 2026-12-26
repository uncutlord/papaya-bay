// Sound settings, shared by the gate and the ad break, and a place to hear what the band does with every mood.
import { h, useState, useEffect, Range, chips, useS, set, get, sfx } from './ui.js';
import { save } from './store.js';
import { audio } from './sound.js';
import { music } from './music.js';

const MOODS = [['happy', 'Happy'], ['playful', 'Playful'], ['flirty', 'Flirty'], ['love', 'In love'], ['jealous', 'Jealous'], ['mystery', 'Secrets'], ['tense', 'Tense'], ['angry', 'Angry'], ['sad', 'Sad'], ['heartbreak', 'Heartbroken'], ['ceremony', 'Lantern Night'], ['challenge', 'Challenge'], ['dance', 'Party'], ['victory', 'Winners']], WORDS = I => (I < 0.28 ? 'Soft' : I < 0.5 ? 'Steady' : I < 0.7 ? 'Building' : I < 0.86 ? 'Strong' : 'Full blast');
const put = (k, v) => { set({ prefs: { ...get().prefs, [k]: v } }); save(); };
/** What the band is playing right now. */
function Now() { const [t, setT] = useState(null); useEffect(() => { const f = () => { const n = music.now(); setT(n && `${n.name}, ${n.word}`); }; f(); const id = setInterval(f, 500); return () => clearInterval(id); }, []); return t && h('p', { className: 'hint now', role: 'status' }, 'Now playing: ' + t); }
export function SoundBox() {
  const p = useS(s => s.prefs), [pick, setPick] = useState(null), [I, setI] = useState(0.55), on = p.sound && p.music !== false; useEffect(() => () => music.free(), []);
  const hear = (n, k = I) => { audio(true); if (n) music.only(n, k); else music.free(); setPick(n); };
  return h('div', { className: 'field' }, h('div', { className: 'field-l' }, 'Sound'), h('div', { className: 'chips' }, [['sound', 'Sound'], ['music', 'Music']].map(([k, n]) => { const yes = !!p[k] && p[k] !== false; return h('button', { key: k, type: 'button', className: 'chip' + (yes ? ' on' : ''), 'aria-pressed': yes, onClick: () => { put(k, !yes); music.start(); sfx('tick'); } }, n); })),
    p.sound && h('div', { className: 'ranges' }, on && h(Range, { id: 'vol-music', label: 'Music volume', value: p.mvol ?? 0.8, home: 0.8, onChange: v => put('mvol', v) }), h(Range, { id: 'vol-fx', label: 'Effects volume', value: p.svol ?? 0.8, home: 0.8, onChange: v => put('svol', v), onDone: () => sfx('good') })),
    on && h(Now), on && h('p', { className: 'hint' }, 'The music follows what people feel, and how strongly. Hear each mood here:'), on && chips(MOODS, pick, n => hear(n === pick ? null : n), 'Hear a mood'), on && pick && h('div', { className: 'ranges' }, h(Range, { id: 'mood-strength', label: 'How intense', show: WORDS(I), value: I, home: 0.55, onChange: v => { setI(v); hear(pick, v); } })));
}
