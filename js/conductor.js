// The conductor listens to the villa and decides two things: which tune fits, and how intense it should be (0 to 1).
// It hears three kinds of news: the time of day (the bed), what the scene is about (the cue), and what people feel. Strong feelings can
// take over from both for a while, then fade; weak ones only add colour. No sound is made here, so it can be tested by itself.

/** Feeling -> the tune it calls for, and how loudly it calls at full strength. */
export const FEELS = {
  Happy: ['happy', 0.36], 'Extremely happy': ['happy', 0.95], Excited: ['happy', 0.85], Confident: ['flirty', 0.36], Smug: ['playful', 0.5], Flirty: ['flirty', 0.72], 'In love': ['love', 0.95], Shy: ['love', 0.42],
  Embarrassed: ['playful', 0.66], Awkward: ['playful', 0.5], Confused: ['playful', 0.42], Sarcastic: ['playful', 0.5], Disgusted: ['playful', 0.55], Bored: ['cosy', 0.36], Sleepy: ['cosy', 0.36],
  Nervous: ['tense', 0.5], Suspicious: ['mystery', 0.68], Shocked: ['tense', 0.86], Jealous: ['jealous', 0.92], Annoyed: ['jealous', 0.46], Angry: ['angry', 0.86], Furious: ['angry', 1.05], Betrayed: ['heartbreak', 0.86],
  Sad: ['sad', 0.76], Disappointed: ['sad', 0.56], Crying: ['heartbreak', 0.86], Heartbroken: ['heartbreak', 1.02],
};
/** Tunes that may cut in on the next beat instead of waiting for the end of the bar. */
const SUDDEN = new Set(['angry', 'tense', 'heartbreak', 'jealous', 'victory', 'happy']);
/** Feelings strong enough to break into a scene that has a tune of its own. */
const HEAVY = new Set(['heartbreak', 'angry', 'jealous']);
/** Seconds a feeling hangs in the air. */
const FADE = { heartbreak: 16, sad: 14, love: 14, angry: 11, jealous: 11, tense: 9 };
/** Some moods sit close together: moving between them takes less. */
const NEAR = [['sad', 'heartbreak'], ['love', 'flirty'], ['jealous', 'angry'], ['tense', 'mystery'], ['happy', 'playful'], ['tense', 'ceremony']], near = (a, b) => NEAR.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export class Conductor {
  constructor() { this.reset(); }
  reset() { this.E = {}; this.bed = null; this.base = 0.35; this.cue = null; this.now = null; this.I = 0.15; this.since = 99; this.build = 0; this.arc = 0; this.stir = 0; }
  /** The tune for when nothing is going on, and how lively it is. */
  setBed(name, base = 0.35) { if (name !== this.bed && !this.cue) this.calm(0.5); this.bed = name; this.base = base; }
  /** What the scene is about: a tune and how much is at stake, 0 to 1. null: nothing special any more. */
  setCue(name, k = 0.55) { if (!name) { if (this.cue) this.calm(0.55); this.cue = null; this.build = 0; return; } if (this.cue?.n !== name) this.build = 0; this.cue = { n: name, k }; }
  calm(x = 0) { for (const t in this.E) this.E[t] *= x; }
  /** Somebody feels something. w: how much this person matters to the player, about 1 for the one speaking and less for bystanders. */
  feel(e, k = 0.8, w = 1) { const f = FEELS[e]; if (!f || !(k > 0)) return; const v = f[1] * Math.min(1, k * 1.08) * w, was = this.E[f[0]] || 0; this.E[f[0]] = Math.min(1.1, Math.max(was, v) + Math.min(was, v) * 0.16); this.stir = Math.min(1, this.stir + 0.25 * v); }
  /** Every tune that is being asked for, and how loudly. */
  votes() { const S = {}; if (this.bed) S[this.bed] = 0.34; if (this.cue) S[this.cue.n] = 0.5 + 0.3 * this.cue.k + 0.1 * this.build; for (const t in this.E) S[t] = t in S ? Math.max(S[t], this.E[t]) + 0.08 : this.E[t]; return S; }
  /** Move on by dt seconds. Returns { name, I, sudden }: sudden is true once, when the change should not wait for the bar. */
  step(dt) {
    for (const t in this.E) { this.E[t] *= Math.exp(-dt / (FADE[t] || 8)); if (this.E[t] < 0.03) delete this.E[t]; } this.stir *= Math.exp(-dt / 12); this.since += dt; this.build = Math.min(1, this.build + dt / 45);
    const S = this.votes(); let best = null; for (const t in S) if (best === null || S[t] > S[best]) best = t; let sudden = false;
    if (best !== this.now && best !== null) { const lead = S[best] - (S[this.now] ?? 0), hot = SUDDEN.has(best) && S[best] > 0.68, held = this.cue && this.now === this.cue.n && !HEAVY.has(best), quick = this.now === null || (held ? lead > 0.3 : (hot && this.since > 2.5) || (near(best, this.now) && (lead > 0.25 || (lead > 0.08 && this.since > 4))) || lead > (this.since < 6 ? 0.36 : 0.1)); if (quick) { sudden = hot && this.now !== null && S[best] > 0.74; this.now = best; this.since = 0; } }
    if (best === null) this.now = null; const e = this.E[this.now] || 0, others = Math.max(0, ...Object.entries(this.E).filter(([t]) => t !== this.now).map(x => x[1])), want = this.cue && this.now === this.cue.n ? 0.1 + 0.66 * this.cue.k + 0.2 * this.build + 0.24 * Math.max(e, others) : this.now === this.bed ? this.base + 0.16 * others + 0.12 * this.stir : 0.12 + 0.86 * Math.min(1, e), T = Math.max(0.05, Math.min(1, want + this.arc));
    this.I += (T - this.I) * (1 - Math.exp(-dt / (T > this.I ? 0.9 : 4.2))); return { name: this.now, I: this.I, sudden };
  }
}
/** How intense, in a word. */
export const inWords = I => (I < 0.28 ? 'soft' : I < 0.5 ? 'steady' : I < 0.7 ? 'building' : I < 0.86 ? 'strong' : 'full blast');
