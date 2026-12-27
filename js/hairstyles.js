// The haircuts on offer, in the order of the style grid. How each one is drawn lives in cuts.js and cuts-a.js to cuts-h.js.
import { CUTS } from './kit.js';
import './cuts.js';
import './cuts-a.js';
import './cuts-b.js';
import './cuts-c.js';
import './cuts-d.js';
import './cuts-e.js';
import './cuts-f.js';
import './cuts-g.js';
import './cuts-h.js';
import './cuts-i.js';

export const HAIR = [];
const BY = {}, ORDER = ['Short', 'Medium', 'Long', 'Curly', 'Braids', 'Locs'];
/** cover: hides the ears. feel: how it moves. split: comes with a second colour on one side. plain: one smooth form, no locks. */
const style = (id, name, group, tags, o = {}) => { const h = { id, name, group, tags, feel: group === 'Locs' || group === 'Braids' ? 'Long' : group, ...o, build: b => { if (!o.plain) b.g.use('locks'); CUTS[id]?.(b); } }; HAIR.push(h); BY[id] = h; };

style('bald', 'Bald', 'Short', 'bald shaved none', { build: () => {} });
style('jagged-fringe', 'Jagged fringe', 'Short', 'jagged choppy see-through fringe bowl crop two block');
style('flicked-curtains', 'Flicked curtains', 'Medium', 'middle part wavy flicked ends curtains wolf cut layers', { cover: true, feel: 'Curly' });
style('afro', 'Rounded afro', 'Curly', 'rounded afro natural coily', { cover: true });
style('buzz-cut', 'Buzz cut', 'Short', 'buzz cut shaved military clipped');

style('zigzag-bowl', 'Zigzag bowl', 'Short', 'smooth bowl cut zigzag points fringe black round', { cover: true });
style('smooth-sweep', 'Smooth sweep', 'Medium', 'smooth side swept bob round flicked ends side part', { cover: true });
style('pointed-sides', 'Pointed sides', 'Medium', 'long points beside the face level fringe', { cover: true });
style('toy-spikes', 'Swept points', 'Short', 'points swept fringe ruffled crown shaggy short');
style('big-spikes', 'Big spikes', 'Short', 'spiky mop messy anime tall');
style('short-spikes', 'Short spikes', 'Short', 'spiky crop undercut two tone sides teeth');
style('long-side-flicks', 'Long with side flicks', 'Long', 'long straight cowlick curled flicks one side', { cover: true });
style('long-side-part', 'Long side part', 'Long', 'long straight deep side parting smooth');
style('bob-and-tails', 'Bob with two tails', 'Medium', 'layered bob low tails pigtails round', { cover: true });
style('swept-waves', 'Swept-out waves', 'Medium', 'wavy middle part wings swept back open forehead', { cover: true });
style('tousled-waves', 'Tousled waves', 'Medium', 'tousled wavy messy side part flicks', { cover: true });
style('swirl-mop', 'Swirl mop', 'Short', 'round mop crown swirl cowlick thick fringe');
style('open-side-fringe', 'Open side fringe', 'Short', 'smooth side fringe open forehead points');
style('flipped-wolf', 'Flipped wolf cut', 'Medium', 'wolf cut shag full fringe flipped ends', { cover: true });
style('locs-up', 'Locs tied up', 'Locs', 'locs dreads tied up top bun edge up');
style('kiss-curls', 'Kiss-curl bob', 'Curly', 'twenties flapper bob waves spit curls', { cover: true });
style('side-puffs', 'Long with side puffs', 'Long', 'blunt fringe side puffs buns long straight', { cover: true });
style('curtain-tail', 'Curtains and low tail', 'Medium', 'curtains middle part low ponytail tied back');
style('big-cloud', 'Cloud curls', 'Curly', 'big round curls cloud fluffy one eye', { cover: true });
style('shaggy-locs', 'Shaggy locs', 'Locs', 'locs dreads shaggy fringe blunt ends', { cover: true });
style('tucked-bob', 'Tucked bob', 'Medium', 'round bob turned in side parting', { cover: true });
style('wavy-bangs', 'Long with side bangs', 'Long', 'long wavy side fringe flicks', { cover: true });
style('loose-tendrils', 'Long with tendrils', 'Long', 'long curved in loose curls strands', { cover: true });
style('sleek-layers', 'Long sleek layers', 'Long', 'long straight layers side parting cheek pieces', { cover: true });
style('pointed-fringe', 'Pointed fringe', 'Short', 'round cut long points fringe between the eyes');
style('open-straight', 'Long open front', 'Long', 'long straight open forehead sidelocks');
style('side-tail', 'High side tail', 'Long', 'high side ponytail swept bangs big wavy');
style('stepped-bangs', 'Stepped bangs', 'Long', 'hime cut blunt fringe steps long straight', { cover: true });
style('flipped-long', 'Long flipped ends', 'Long', 'long middle part flipped ends antenna', { cover: true });
style('crimped', 'Crimped lengths', 'Long', 'crimped zigzag long baby hairs swept');
style('two-tone', 'Two-tone layers', 'Short', 'two colours split half messy layers', { split: true });
style('cowlick-layers', 'Layers with a cowlick', 'Medium', 'layered cowlick antenna flicks long fringe');
style('soft-cowlick', 'Soft cowlick', 'Short', 'layered cowlick tidy flicks');
style('fluffy-part', 'Fluffy middle part', 'Short', 'fluffy middle part rounded arches wide');
style('curled-tips', 'Curled tips', 'Short', 'tousled curled tips horns messy');
style('round-cowlicks', 'Round cut, two cowlicks', 'Short', 'round cut cowlicks heavy fringe');
style('comma-hair', 'Comma hair', 'Short', 'comma hair side part long strands one side');
style('square-fringe', 'Square opening', 'Short', 'short open square fringe points');
style('feathered', 'Feathered', 'Medium', 'feathered seventies swept back centre peak');
style('soft-bowl', 'Soft bowl cut', 'Short', 'bowl cut mushroom wispy fringe');
style('mop-top', 'Mop top', 'Short', 'mop top sixties flicks over the ears');
style('long-loose-curls', 'Long loose curls', 'Curly', 'long loose curls big spirals', { cover: true });
style('wild-curls', 'Long wild curls', 'Curly', 'long wild curly wavy tendrils spirals rock middle part', { cover: true, feel: 'Long' });
style('box-braids', 'Box braids', 'Braids', 'box braids long plaits protective', { cover: true });
style('dutch-braids', 'Two Dutch braids', 'Braids', 'dutch braids pigtails plaits parting');
style('cornrows', 'Cornrows', 'Braids', 'cornrows rows braided flat');
style('twists', 'Short twists', 'Braids', 'twists two strand short natural');
style('curly-fade', 'Curly top, faded sides', 'Curly', 'curly fade taper short curls fringe');
style('curly-puff', 'High curly puff', 'Curly', 'high puff curly bun pineapple tied up');
style('quiff', 'Quiff', 'Short', 'quiff pompadour swept up back fade');
style('glamour-waves', 'Glamour waves', 'Long', 'hollywood waves glamour side part long shiny', { cover: true });

/** Styles from earlier versions, matched to the closest one of today, so old characters keep their character. */
const OLD = { 'textured-crop': 'short-spikes', 'messy-wavy-fringe': 'curled-tips', curtains: 'flicked-curtains', 'side-swept': 'open-side-fringe', 'long-layers': 'flipped-long', 'shoulder-layers': 'flipped-wolf', 'curly-taper': 'big-cloud', 'long-braids': 'box-braids', 'medium-locs': 'shaggy-locs', 'high-ponytail': 'side-tail', 'long-waves': 'wavy-bangs', 'long-straight': 'long-side-part', bob: 'tucked-bob', 'slicked-back': 'feathered', 'fluffy-middle-part': 'fluffy-part', 'straight-bangs': 'stepped-bangs', 'shoulder-curls': 'long-loose-curls', 'modern-mullet': 'flipped-wolf', 'fluffy-fringe': 'mop-top',
  'messy-fluff': 'curled-tips', 'cloud-curls': 'big-cloud', 'long-side-fringe': 'flipped-long', 'rockstar-waves': 'swept-waves', 'lion-mane': 'long-loose-curls', 'rounded-afro': 'afro', 'shoulder-locs': 'shaggy-locs', 'pompadour-fade': 'quiff', 'crew-cut': 'buzz-cut', 'caesar-cut': 'short-spikes', 'french-crop': 'short-spikes', 'short-fringe': 'soft-bowl', 'side-part': 'open-side-fringe', 'taper-fade': 'short-spikes', 'high-fade': 'short-spikes', 'low-fade': 'short-spikes', undercut: 'mop-top', 'faux-hawk': 'big-spikes', 'pixie-cut': 'pointed-fringe', 'middle-part': 'fluffy-part', 'wolf-cut': 'flipped-wolf', shag: 'flipped-wolf', mullet: 'flipped-wolf', 'shoulder-length': 'flipped-wolf', 'soft-waves': 'wavy-bangs', surfer: 'swept-waves', 'swept-back': 'feathered', 'curtain-bangs': 'flicked-curtains', 'wispy-bangs': 'stepped-bangs', 'blunt-bangs': 'stepped-bangs', 'side-swept-bangs': 'long-side-part', 'hime-cut': 'stepped-bangs', 'layered-bob': 'tucked-bob', 'emo-fringe': 'comma-hair', 'gothic-layers': 'flipped-long', 'loose-curls': 'long-loose-curls', 'tight-curls': 'big-cloud', 'short-afro': 'afro', 'high-top': 'afro', 'curly-fringe': 'big-cloud', 'coily-crop': 'buzz-cut', 'curly-undercut': 'curled-tips', 'long-curls': 'long-loose-curls', 'finger-coils': 'big-cloud', 'twist-out': 'afro', 'knotless-braids': 'shaggy-locs', 'fulani-braids': 'shaggy-locs', 'two-strand-twists': 'shaggy-locs', 'short-twists': 'locs-up', 'short-locs': 'shaggy-locs', 'long-locs': 'shaggy-locs', 'freeform-locs': 'shaggy-locs', 'braided-ponytail': 'side-tail', 'braided-bun': 'locs-up', 'bantu-knots': 'locs-up', 'twin-plaits': 'bob-and-tails', 'side-braid': 'side-tail', 'low-ponytail': 'curtain-tail', 'bubble-ponytail': 'side-tail', 'textured-ponytail': 'side-tail', pigtails: 'bob-and-tails', 'space-buns': 'side-puffs', 'double-puffs': 'side-puffs', 'messy-bun': 'side-tail', 'slick-bun': 'side-tail', 'top-knot': 'locs-up', 'half-up': 'long-side-part', mohawk: 'big-spikes', 'liberty-spikes': 'big-spikes', spikes: 'big-spikes', headscarf: 'tucked-bob' };
/** The style an id stands for today. */
export const styleId = id => (BY[id] ? id : OLD[id] || 'curled-tips');
export const hairStyle = id => BY[styleId(id)];
export const HAIR_GROUPS = ORDER.filter(g => HAIR.some(h => h.group === g));
