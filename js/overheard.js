// What people say to each other when nobody has written them a scene. Whole little exchanges, one line each in turn.
// Slots: {a} whoever starts, {b} the other one, {c} somebody else who is about.
import * as T from './text.js';

const TALK = {
  fun: [
    ['Race you to the end of the pool.', 'I am wearing jeans.', 'Then I will win with dignity.', 'You will win with a head start.'],
    ['Guess how many grapes I can fit in my mouth.', 'Please do not.', 'Eleven.', 'I said please do not. Could you do twelve?'],
    ['I named the duck.', 'Which duck?', 'The pool one. He is called Gary.', 'He does look like a Gary.'],
    ['I think that gull knows me.', 'It stole your chips.', 'That is how it says hello.', 'It is very friendly, then.'],
    ['Would you rather be a crab or a deckchair?', 'Deckchair. People sit down to see me.', 'Crab. I would get things done.', 'Sideways, though.'],
    ['I made up a handshake.', 'Show me.', 'It takes four minutes.', 'Cancel my afternoon.'],
    ['What is for dinner?', 'I was going to ask you.', 'So nobody is cooking.', 'We are calling it a salad.'],
    ['I can do an impression of {c}.', 'Go on, then.', 'Has anybody seen my other shoe?', 'That is uncanny. Never do it again.'],
    ['My horoscope says I will meet somebody tall today.', 'How tall?', 'It does not say.', 'I will go and stand on the step.'],
    ['I have invented a cocktail.', 'What is in it?', 'Regret, mostly. And mango.', 'Two, please.'],
    ['Look at that cloud.', 'It looks like a toaster.', 'I was going to say a horse.', 'A horse-shaped toaster. We are both right.'],
    ['Do you ever wave at boats?', 'Every one.', 'Do they wave back?', 'One did. I think about him a lot.'],
    ['I have been practising my surprised face.', 'Let me see.', 'This is it.', 'I am surprised.'],
    ['Is it still morning?', 'It is four o\'clock.', 'In the morning?', 'You need a nap about the nap you had.'],
  ],
  flirt: [
    ['Is this seat taken?', 'It was waiting for you.', 'Was it? It never said.', 'It is shy. I am not.'],
    ['You have something in your hair.', 'What is it?', 'Nothing. I wanted a closer look.', 'Take your time, then.'],
    ['What are you smiling at?', 'Nothing.', 'It is a very good nothing.', 'It is wearing your shirt.'],
    ['I saved you the last slice.', 'That is the kindest thing anybody has done here.', 'I did lick it.', 'And there it goes.'],
    ['If I asked you to dance, would you laugh?', 'Only at first.', 'And then?', 'Then I would want another one.'],
    ['You smell like sun cream and trouble.', 'Factor fifty trouble.', 'I burn easily.', 'I will be careful.'],
    ['I keep bumping into you.', 'It is a small island.', 'I walked round it twice.', 'I know. I was waving.'],
    ['Tell me a secret.', 'I like somebody here.', 'That is half a secret. What is their name?', 'You are warm. Getting warmer.'],
    ['Hold my drink.', 'Why?', 'So you have to wait here until I am back.', 'I was going to anyway.'],
    ['Do you believe in fate?', 'I believe in seating plans.', 'And who did yours?', 'Me. I moved my name next to yours.'],
    ['Your eyes are doing something.', 'They are looking at you.', 'They should do it more often.', 'They have nothing on tonight.'],
    ['What is your type?', 'Kind. Funny. Bad at parking.', 'I cannot park at all.', 'Go on.'],
    ['I had a dream about you.', 'Was I nice?', 'You were a lighthouse.', 'I have been called worse.'],
  ],
  gossip: [
    ['Do not look now.', 'I am looking.', 'I said do not look. {c} is looking back.', 'Act natural. Point at a bird.'],
    ['Did you hear about {c}?', 'No. Tell me everything.', 'I heard nothing. I was hoping you had.', 'This is a disaster.'],
    ['{c} was up at four in the morning.', 'Doing what?', 'Moving the sun loungers.', 'By height?', 'By grudge.'],
    ['Swear you will not tell anybody.', 'I swear.', 'You told everybody last time.', 'I swore less hard last time.'],
    ['I saw two people behind the bar.', 'Kissing?', 'Restocking the ice. Very romantically.', 'I knew it.'],
    ['{c} likes somebody.', 'Who?', 'They would not say. They went red at the word Tuesday.', 'Who do we know called Tuesday?'],
    ['Somebody was crying in the bathroom last night.', 'Sad crying?', 'Onion crying, they said.', 'At midnight. With no onions.'],
    ['What do you think of {c}?', 'Lovely. Why, what have you heard?', 'Nothing. What have you heard?', 'You first.'],
    ['I have a theory about {c}.', 'Is it a good one?', 'It has string and photographs.', 'Show me the wall.'],
    ['They moved their beds closer together.', 'By how much?', 'I measured. Nine centimetres.', 'That is practically a wedding.'],
    ['{c} said something about you.', 'Something nice?', 'It had the word quite in it.', 'Quite nice or quite not nice?'],
  ],
  deep: [
    ['Do you miss home?', 'I miss my own kettle.', 'Only the kettle?', 'It is easier to say kettle.'],
    ['I pretend to be braver than I am.', 'I know.', 'Is it obvious?', 'Only to people who do it too.'],
    ['What if nobody picks me?', 'Then I will pick you. For lunch. Every day.', 'That helps.', 'It is a very good lunch.'],
    ['I talk a lot when I am nervous.', 'You are quiet now.', 'Yes.', 'Good.'],
    ['Are you happy here?', 'In the mornings. Before I remember we are being filmed.', 'And now?', 'Now is all right too.'],
    ['I never told my sister I was coming.', 'Why not?', 'She would be proud, and then I would have to do it properly.', 'You are doing it properly.'],
    ['Do you think people change?', 'I think they get tired of pretending.', 'That sounds worse.', 'It is better. You finally meet them.'],
    ['I kept every birthday card.', 'All of them?', 'Even the one from my dentist.', 'Especially that one.'],
    ['I am scared of going back to normal.', 'What is normal?', 'A very long corridor.', 'We could put some lamps in it.'],
    ['Thank you for yesterday.', 'What did I do yesterday?', 'You sat next to me and did not ask.', 'Any time.'],
  ],
  row: [
    ['You ate my yoghurt.', 'It did not have your name on it.', 'It had my name on it twice.', 'Then it is a very popular name.'],
    ['You said you would save me a seat.', 'I did. Somebody sat in it.', 'You sat in it.', 'It was a very good seat.'],
    ['Stop correcting how I swim.', 'I was not correcting. I was saving your life.', 'It was the shallow end.', 'You looked worried.'],
    ['You told {c} I snore.', 'You do snore.', 'That is not the point.', 'It is a loud point.'],
    ['Say it to my face.', 'I did. You had headphones on.', 'Then say it again.', 'I have gone off the idea.'],
    ['You always do this.', 'Do what?', 'That. That face.', 'This is just my face!'],
    ['I waited an hour for you.', 'I said eight.', 'It was eight when I started waiting.', 'Which eight?'],
    ['You laughed at my dance.', 'I laughed near your dance.', 'Everybody heard.', 'Everybody saw.'],
    ['That was private. I told you in private.', 'I only told {c}.', '{c} told the pool.', 'Then blame the pool.'],
    ['You used my towel.', 'There were six of them.', 'And you picked mine.', 'It was the softest. Take it as a compliment.'],
    ['I am not angry.', 'You are stirring that very hard.', 'It needs stirring.', 'It is a glass of water.'],
    ['You never listen.', 'Sorry, what?', 'Exactly.', 'No, really. A wasp went past.'],
  ],
};
const recent = [], pick = L => { const free = L.filter(x => !recent.includes(x)), x = (free.length ? free : L)[Math.random() * (free.length || L.length) | 0]; recent.push(x); if (recent.length > 46) recent.shift(); return x; };
/** How somebody would answer, given who they are: the tones that suit them come up more often. */
const tone = (t, L) => { const W = { w: 0.2 + t.kindness, f: 0.2 + t.humour, b: 0.1 + (t.confidence + t.charm) / 2, h: 0.2 + t.honesty, s: 0.1 + t.drama * 0.9 }, w = L.map(x => W[x[0]] ?? 0.4); let k = Math.random() * w.reduce((a, b) => a + b, 0); return (L.find((x, i) => (k -= w[i]) <= 0) || L[0]).slice(2); };
/** An exchange for two people: a list of lines, a first, then in turn. o: { place, spark, c, story } where story means the season's own scenes use the other words too. */
export function script(kind, a, b, o = {}) {
  const name = p => p?.name.split(' ')[0] || 'somebody', fill = s => s.replace(/\{a\}/g, name(a)).replace(/\{b\}/g, name(b)).replace(/\{c\}/g, name(o.c)), usable = L => { const q = o.c ? L : L.filter(x => !x.some(s => typeof s === 'string' && s.includes('{c}'))); return q.length ? q : T.CHAT.any.filter(x => !x.some(s => typeof s === 'string' && s.includes('{c}'))); }; let L = null; const old = Math.random() < (o.story ? 0.14 : 0.4);
  if (old && kind === 'fun') { const at = T.AT[o.place], both = a.likes.filter(x => b.likes.includes(x) && T.CHAT[x]), x = pick(usable(at && Math.random() < 0.5 ? at : both.length && Math.random() < 0.6 ? T.CHAT[both[0]] : T.CHAT.any)); L = [x[0], tone(b.traits, x.slice(1))]; }
  else if (old && kind === 'deep') { const x = pick(usable(T.DEEP)); L = [x[0], tone(b.traits, x.slice(1))]; } else if (old && kind === 'flirt') { const x = pick(usable(T.FLIRT)); L = [x[1], x[(o.spark ?? 0.5) > 0.42 ? 2 : 3]]; } L ??= pick(usable(TALK[kind] || TALK.fun)); return L.map(fill);
}
/** Seconds a line stays up: long enough to read. */
export const reading = s => Math.min(5, 1.35 + s.length * 0.052);
export { TALK, pick as fresh };
