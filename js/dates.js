// Dates for two, word by word. Every date is a handful of moments: somebody has to do something, and the other one has to make something of it.
// A line is "words|Feeling|move", with "a:" or "b:" in front when it matters who says it. {a} and {b} are the two of them, {c} is somebody else.
// A moment is { q, L }: what is going on, and three things to do about it, each [way of being charming, what the button says, words].

/** Asking somebody out, one set for each plan. */
export const ASK = {
  picnic: ['I have made sandwiches. I have made too many sandwiches. Beach?|Nervous', 'Have you ever been on a picnic? Would you like to be on one now?|Shy', 'I found a blanket. It is big enough for two. I measured.|Excited'],
  boat: ['The boat is free. So am I.|Flirty', 'I want to show you something. It is the sea, but from the middle.|Excited', 'Come out on the boat with me. I promise not to sing.|Nervous'],
  tub: ['The hot tub is empty. It is never empty. This is a sign.|Excited', 'Do you want to go wrinkly with me?|Nervous', 'I have been told I am better company in bubbles.|Flirty'],
  stars: ['The sky is showing off tonight. Do you want to go and look at it?|Shy', 'I know the names of three stars. You can have one.|Happy', 'I will bring the blanket. You bring the wishes.|Flirty'],
  cook: ['I want to cook something. I need somebody to stop me.|Nervous', 'How are you with onions? Emotionally?|Happy', 'Cook with me. If it goes wrong, we were never there.|Excited'],
  paint: ['Can I paint you? It is not a strange question. It is a slightly strange question.|Nervous', 'I have two easels and one good idea. Can you sit still?|Happy', 'I would like to paint your face. On paper.|Shy'],
  jets: ['You, me and two jet skis. The loser washes up.|Confident', 'I bet you cannot keep up with me.|Smug', 'Race you round the buoys. Unless you are scared of buoys.|Confident'],
  quiz: ['What is my favourite colour? You see, this is why we need to do this.|Happy', 'Let us find out how well we know each other. I am a bit scared.|Nervous', 'Six questions. No looking at my face for clues.|Confident'],
};
export const REPLY = {
  yes: ['Yes. Before you change your mind.|Excited', 'I thought you would never ask.|Happy', 'Is this a date? Do not answer that. Yes.|Shy', 'I am already wearing the right shoes.|Excited|joy'],
  pal: ['Go on, then. Bring snacks.|Happy', 'I am in. As friends. Loudly as friends.|Happy', 'You know what? Yes.|Happy'],
  no: ['That is kind. No.|Awkward', 'I am washing my hair. All week.|Awkward', 'I do not think that is a good idea.|Sad', 'Not today. I am very busy looking at that wall.|Awkward'],
  taken: ['{c} would not like that. I would not either, if I was {c}.|Awkward', 'I am with {c}. You know that. You were at breakfast.|Annoyed', 'I cannot. You know why I cannot.|Sad'],
  ow: ['Right. No. Of course. I was only asking.|Embarrassed', 'Good. Great. More for me.|Sad', 'I was asking for a friend. The friend is me.|Embarrassed'],
};

/** What somebody says when it went down 3 wonderfully, 2 well, 1 not really, or 0 badly. */
export const REACT = {
  sweet: [['That is a lot. I only came for the food.|Awkward', 'Oh. Let us look at the sea for a bit.|Awkward'], null, null, ['You cannot just say that. Say it again.|In love', 'My ears are hot. Are they red?|Embarrassed', 'I am keeping that one for bad days.|In love']],
  bold: [['Too close. That is my elbow.|Annoyed', 'Maybe finish chewing first.|Disgusted'], null, null, ['Well. Hello.|Flirty', 'You have been practising that.|Flirty', 'I had a cool answer ready. It has gone.|Embarrassed']],
  funny: [['Was that the joke?|Confused', 'I do not get it. Please do not explain it.|Bored'], null, null, ['Stop. I have a stitch.|Extremely happy|laugh', 'I snorted. Nobody heard that.|Extremely happy|laugh', 'You are the funniest person on this island, and I include the duck.|Extremely happy|laugh']],
  honest: [['I was not ready for that. I was looking at a bird.|Awkward', 'That got heavy quickly.|Nervous'], null, null, ['Thank you for telling me.|In love', 'Nobody ever says that out loud. I think it all the time.|Happy', 'I like this you.|In love']],
  kind: [['I can do it myself, thank you.|Annoyed', 'I am not a plant. You do not need to water me.|Annoyed'], null, null, ['You noticed. Nobody notices.|In love', 'Can I keep you?|Happy', 'That was very kind. I am not crying.|Happy']],
  cheeky: [['That hurt, actually.|Sad', 'Was that meant to be nice?|Annoyed'], null, null, ['Rude. Carry on.|Flirty', 'I am telling everybody you did that.|Extremely happy|laugh', 'You will pay for that. Probably today.|Smug']],
  quiet: [['Are you still here?|Bored', 'Say something. Anything. Say a fruit.|Bored'], null, null, ['This is nice. Not talking.|Happy', 'I can hear you smiling.|In love', 'You are very easy to be quiet with.|In love']],
  show: [['Very nice. Who is it for?|Sarcastic', 'People are looking. I do not like it when people look.|Embarrassed'], null, null, ['Do it again. I blinked.|Excited', 'Where did you learn that?|Shocked', 'I would clap, but my hands are full.|Extremely happy']],
};
export const MEH = ['Right.|Awkward', 'Mm.|Neutral|shrug', 'I see.|Awkward', 'That is certainly a sentence.|Awkward', 'Okay.|Neutral'], FINE = ['Ha. All right.|Happy', 'I will allow it.|Happy', 'Good answer.|Happy', 'You are all right, you know.|Happy', 'That is fair.|Happy', 'I did not expect that. I liked it.|Happy'];

/** How it ends. */
export const LAST = {
  kiss: [['a:There is something on your face.|Flirty', 'b:Is there?|Shy', 'a:No.|In love'], ['b:You are doing the face.|Shy', 'a:Which face?|Flirty', 'b:The one before.|In love'], ['a:Can I be brave for one second?|Nervous', 'b:Take two.|In love']],
  pair: [['a:So what are we now?|Nervous', 'b:Late for dinner. Also, together.|In love'], ['a:Does this make us a thing?|Shy', 'b:I already told my pillow about it.|In love'], ['b:Are we a we?|Shy', 'a:I think we have been a we for ages. Nobody told us.|In love'], ['a:Do you want to do this all the time? With me? Officially?|Nervous', 'b:Do I get a badge?|Happy', 'a:You get me.|In love']],
  after: ['I have forgotten what I was saying.|In love', 'My knees have gone home without me.|Embarrassed', 'Again? For science?|Flirty', 'Somebody should write that down.|In love'],
  close: [['a:I had the best time. I am just going to say it.|Shy', 'b:Good. I was going to say it if you did not.|In love'], ['b:Can we stay a bit longer?|Shy', 'a:I was never going to leave.|In love'], ['a:I keep nearly saying something.|Nervous', 'b:I know. I keep nearly hearing it.|In love']],
  great: [['a:We should do this every week.|Extremely happy', 'b:Every day. No. Every week. Be normal.|Happy'], ['b:My face hurts from laughing.|Extremely happy', 'a:Mine hurts from the sun. But also that.|Happy'], ['a:I forgot there were other people on this island.|Happy', 'b:There are other people on this island?|Extremely happy']],
  nice: [['a:That was nice.|Happy', 'b:It was. It really was.|Happy'], ['b:Thank you for asking me.|Happy', 'a:Thank you for saying yes.|Happy']],
  awkward: [['a:So. That happened.|Awkward', 'b:It did. I have to go and stand somewhere else now.|Awkward'], ['b:Well. This was a thing we did.|Awkward', 'a:We certainly did it.|Embarrassed']],
  bad: [['b:I think I am going to go.|Annoyed', 'a:Right. Yes. Me too. In the other direction.|Sad'], ['b:Next time, ask somebody else.|Annoyed', 'a:There will not be a next time.|Heartbroken']],
};
/** Somebody turns up who was not invited. c is the one who minds. */
export const BARGE = {
  in: ['Oh. I did not know anybody was here.|Suspicious', 'What is this? It looks like a date. Is it a date?|Jealous', 'Do not mind me. I am just going to stand here.|Smug', 'There you are, {b}. I have been looking for you everywhere.|Jealous'],
  no: ['We are in the middle of something, {c}.|Annoyed', 'It was going so well.|Disappointed', '{c}. Not now.|Annoyed'],
  yes: ['No, no. Sit down. There is plenty.|Awkward', 'Hello, {c}. How long have you been there?|Awkward'],
  off: ['Fine. I will go and be somewhere else. Loudly.|Angry', 'I see how it is.|Heartbroken'], stay: ['Lovely. Is that cake?|Smug', 'Thank you. I will only be an hour.|Smug'],
};

export const DATE = {
  picnic: {
    open: [['a:I packed three kinds of sandwich. One of them is a surprise.|Excited', 'b:Is the surprise sand?|Happy'], ['a:Sit anywhere. Not there. That is the cake.|Nervous', 'b:It was the cake.|Embarrassed'], ['b:You did all this?|Shocked', 'a:I did the folding. The folding was hard.|Confident']],
    berry: { q: 'There is one strawberry left', L: [['sweet', 'Give it to them', 'You have it. I have been watching you look at it.|Shy|offer'], ['funny', 'Balance it on your nose', 'Watch this. Three seconds. It is my record.|Confident|proud'], ['cheeky', 'Eat it, very slowly', 'Mmm. Was somebody saving this?|Smug|smug']] },
    crumbs: { q: 'There are crumbs on their face', L: [['bold', 'Brush them off', 'Hold still. You are wearing half a sandwich.|Flirty|offer'], ['kind', 'Pass them a napkin', 'Here. I always bring two. One is for whoever I like.|Happy|offer'], ['cheeky', 'Say nothing, and stare', 'No, no. Carry on. It suits you.|Smug']] },
    gull: { q: 'A seagull has taken the best sandwich', L: [['show', 'Chase it down the beach', 'OI. THAT IS TUNA.|Angry|shout'], ['funny', 'Wave it goodbye', 'He has a family to feed. Probably.|Happy|wave'], ['kind', 'Share what is left', 'Have half of mine. It is the good half.|Happy|offer']] },
    quiet: { q: 'It has gone quiet', L: [['quiet', 'Listen to the sea', 'We do not have to talk. This is nice.|Happy|sigh'], ['honest', 'Say why you asked them', 'I asked you because I feel less silly when you are about.|Nervous'], ['bold', 'Ask if this is a date', 'So. Is this a date, or are we two people with a lot of bread?|Flirty']] },
    gone: ['It looked me in the eye.|Shocked', 'It knew which one was the good one.|Shocked', 'That bird has been here before.|Suspicious'],
  },
  boat: {
    open: [['a:I am the captain. There is a hat. You cannot see it.|Confident', 'b:What am I?|Happy', 'a:Also the captain.|Shy'], ['b:Do you know how to drive this?|Nervous', 'a:I know how to start it.|Nervous']],
    small: { q: 'The villa is getting smaller and smaller', L: [['honest', 'Say you like it out here', 'Nobody can hear me out here. I like who I am when nobody can hear me.|Happy'], ['cheeky', 'Say you have forgotten the way back', 'Which island was ours? Do not worry about it.|Smug'], ['kind', 'Ask if they are cold', 'Are you cold? You can have my towel. It is only a little bit wet.|Happy']] },
    dolphins: { q: 'Dolphins! Two of them', L: [['funny', 'Speak to them in dolphin', 'EEE EEE EEE. I told them we are fine for fish.|Extremely happy'], ['sweet', 'Say they look like the two of you', 'The one on the left cannot keep still. The one on the right does not mind.|In love'], ['show', 'Stand up and wave with both arms', 'HELLO. WE ARE ALSO ON HOLIDAY.|Excited|cheer']] },
    sun: { q: 'The sun is touching the water', L: [['bold', 'Put an arm round them', 'I am just checking the boat is balanced.|Flirty'], ['quiet', 'Watch it go down', 'Three. Two. One. Goodnight.|Happy|sigh'], ['honest', 'Say what you are scared of', 'I am scared that this is the best bit, and I will not notice until after.|Nervous']] },
  },
  tub: {
    open: [['a:It is very hot. I am a soup.|Happy', 'b:We are both a soup.|Extremely happy'], ['b:Is it meant to bubble like that?|Nervous', 'a:That is me. No, it is not. It is the button.|Embarrassed']],
    foam: { q: 'There is a lot of foam', L: [['funny', 'Make a beard out of it', 'I have aged forty years. What did I miss?|Happy'], ['sweet', 'Put some on their nose', 'There. Now you are perfect. You were before. Now you have a hat for your nose.|Flirty|offer'], ['quiet', 'Lean back and close your eyes', 'If I fall asleep, do not let me drink it.|Happy|sigh']] },
    ask: { q: 'They want to know what you are really like', L: [['honest', 'Tell them the truth', 'I talk a lot when I am nervous. I have been talking since Monday.|Nervous'], ['cheeky', 'Answer a different question', 'Forty-two. Twice. And never in a boat.|Smug'], ['kind', 'Ask about them instead', 'I will tell you. But you first. Nobody ever asks you first.|Happy']] },
    feet: { q: 'Your feet touch under the water', L: [['bold', 'Leave them there', 'That is my foot. It says hello.|Flirty'], ['funny', 'Say it was a fish', 'There is a fish in here. A friendly one. It has five toes.|Happy'], ['quiet', 'Go very red', 'Nothing. I am hot. The water is hot.|Embarrassed']] },
    towel: { q: 'Your fingers have gone like raisins', L: [['sweet', 'Ask for five more minutes', 'Five more minutes. I do not need fingers.|In love'], ['kind', 'Say you will get the towels', 'Stay there. I will get your towel. The warm one.|Happy'], ['show', 'Do a dramatic farewell', 'Goodbye, bubbles. You were the best of us.|Sad|swoon']] },
  },
  stars: {
    open: [['a:That one is mine. I called it Kevin.|Happy', 'b:That one is a plane.|Happy'], ['b:There are so many.|Shocked', 'a:I counted them for you. There are nine hundred and a bit.|Confident']],
    name: { q: 'They point at the sky and ask what that is', L: [['funny', 'Make something up', 'That is the Great Colander. Sailors used it to drain pasta.|Confident'], ['show', 'Know the real name', 'That is Orion. The three in a row are his belt. He dressed up.|Confident'], ['honest', 'Say you have no idea', 'I do not know. I brought you here because I wanted you to be next to me while I did not know.|Nervous']] },
    wish: { q: 'A shooting star', L: [['sweet', 'Say yours has already come true', 'I did not make one. I looked up, and then I looked at you, and I could not think of anything.|In love'], ['cheeky', 'Steal their wish', 'I wished for your wish. It is mine now. What is it?|Smug'], ['quiet', 'Keep it a secret', 'I cannot tell you. It is about you, though.|Shy']] },
    cold: { q: 'It is getting chilly', L: [['kind', 'Share the blanket', 'Here. You have the side without the sand.|Happy|offer'], ['bold', 'Take their hand', 'Your hand is freezing. I had better look after it.|Flirty'], ['funny', 'Do some star jumps', 'Star jumps. Because of the stars. I will stop.|Happy']] },
    home: { q: 'It is very quiet up there', L: [['honest', 'Talk about home', 'These are the same stars as at home. It makes home feel a bit closer. So do you.|Sad'], ['quiet', 'Just look', 'I keep forgetting to blink.|Happy|sigh'], ['sweet', 'Look at them instead', 'I am looking at the best one.|In love']] },
    saw: ['LOOK. LOOK. LOOK.|Excited|point', 'Did you see that? Tell me you saw that.|Excited|point'],
  },
  cook: {
    open: [['a:The recipe says a pinch. How big is a pinch?|Confused', 'b:How big is your hand?|Happy'], ['b:What are we making?|Happy', 'a:A mess, first.|Confident']],
    flour: { q: 'There is flour everywhere', L: [['cheeky', 'Throw some at them', 'Oops. It slipped. All of it. Twice.|Smug'], ['sweet', 'Say it suits them', 'You look like a very handsome ghost.|Flirty'], ['funny', 'Give yourself a flour moustache', 'Good evening. I am the chef. This is my kitchen. That is my other moustache.|Confident']] },
    taste: { q: 'Somebody has to taste it', L: [['bold', 'Hold out the spoon for them', 'Open wide. Trust me. Do not trust the sauce.|Flirty|offer'], ['kind', 'Let them have the first bite', 'You first. You did the hard bit. I did the shouting.|Happy|offer'], ['honest', 'Say what is wrong with it', 'It needs salt. And help. Mostly help.|Nervous']] },
    serve: { q: 'Dinner is served', L: [['show', 'Present it like a waiter', 'Tonight: brown, on a bed of brown, with a hint of smoke.|Confident|proud'], ['sweet', 'Say who it is for', 'I have never cooked for anybody I wanted to impress before.|Shy'], ['cheeky', 'Take all the credit', 'I want everybody to know that I did this. You were also in the room.|Smug']] },
    out: { perfect: ['It tastes like a holiday. We are on holiday. It tastes like another one.|Extremely happy', 'We made that. Us. With our hands.|Excited'], fine: ['It is food. I am proud of it.|Happy', 'It is a bit chewy. I like chewing.|Happy'], burnt: ['It is black. It is also moving.|Shocked', 'It is not burnt. It is confident.|Nervous', 'Should it be on fire?|Shocked|recoil'] },
  },
  paint: {
    open: [['a:Do not move. Especially your nose.|Confident', 'b:What is wrong with my nose?|Nervous'], ['b:Which side is my good side?|Confused', 'a:I am looking for it.|Smug']],
    going: { q: 'They ask how it is going', L: [['honest', 'Say it is going badly', 'I have drawn three ears. I am working on it.|Nervous'], ['sweet', 'Say you have run out of nice colours', 'I used up all the good colours on your eyes.|In love'], ['cheeky', 'Laugh, and say nothing', 'Nothing. Nothing! Hold that chin.|Extremely happy|laugh']] },
    cheek: { q: 'They have paint on their cheek', L: [['cheeky', 'Add some more', 'Now it matches the other side.|Smug|offer'], ['kind', 'Lend them your sleeve', 'You have a bit of blue. It is fine. I did not like this sleeve.|Happy|offer'], ['bold', 'Say it suits them', 'Leave it. You are the best thing I have painted all day.|Flirty']] },
    done: ['Ready? I am not ready. Turn round. No. Wait. Now.|Nervous', 'Close your eyes. Open them. Close them again. Sorry.|Nervous'],
    got: { good: ['That is me. That is actually me.|Shocked', 'You made me look like somebody I would like to meet.|In love'], fine: ['I can see it. If I tilt my head.|Happy', 'That is my hair. I would know that hair anywhere.|Happy'], bad: ['Is that a potato? Is that me? Am I the potato?|Confused', 'You have given me the chin of an old king.|Shocked'] },
    end: { q: 'Now it is on show for everybody', L: [['kind', 'Say theirs is better', 'Mine is a painting. Yours is art. I am keeping it for ever.|Happy'], ['funny', 'Hold an auction', 'Who will give me one biscuit? One biscuit. Two! Sold, to the person with the paint on.|Excited'], ['honest', 'Say what you were really doing', 'I painted slowly on purpose. It is the only time I am allowed to stare.|Embarrassed']] },
  },
  jets: {
    open: [['a:Last one back washes up.|Confident', 'b:I do not know where the brakes are.|Nervous'], ['b:What do I get if I win?|Smug', 'a:You will not find out.|Confident']],
    start: { q: 'You are both on the start line', L: [['cheeky', 'Say something about their driving', 'I have seen you park a chair. This will not take long.|Smug'], ['kind', 'Check their life jacket', 'Wait. Your strap is loose. There. Now I can beat you safely.|Happy'], ['show', 'Rev the engine and stare ahead', 'I was born for this. I was born near a lake.|Confident']] },
    won: { q: 'You won', L: [['kind', 'Say it was nearly a draw', 'You had me until the last buoy. Honestly.|Happy'], ['show', 'Do a victory dance', 'WHO IS THE KING OF THE SEA? It is me. In case anybody missed it.|Extremely happy|joy'], ['sweet', 'Offer to wash up anyway', 'I will wash up. You can sit on the counter and tell me I was lucky.|Flirty']] },
    lost: { q: 'You lost', L: [['honest', 'Admit you were watching them', 'I was not looking at the buoy. I was looking at you.|Embarrassed'], ['funny', 'Blame a fish', 'There was a fish. He pulled out in front of me. No lights.|Annoyed'], ['cheeky', 'Demand another go', 'Best of three. Best of nine. Best of whatever I need to win.|Confident']] },
    go: ['THREE. TWO. GO!|Excited', 'THREE. TWO. I SAID WAIT FOR ONE!|Shocked'], shout: ['SEE YOU LATER!|Extremely happy', 'I CANNOT SEE ANYTHING!|Shocked', 'WHOOO!|Extremely happy', 'THIS WAS A MISTAKE!|Shocked', 'IS THIS THE FASTEST IT GOES?|Smug'],
  },
  quiz: {
    open: [['a:The rules are simple. Do not be wrong.|Confident', 'b:What happens if I am wrong?|Nervous', 'a:I will remember it for ever.|Happy'], ['b:I know everything about you.|Confident', 'a:What is my middle name?|Suspicious', 'b:Starting now.|Nervous']],
    right: ['How did you know that?|Shocked', 'You were listening. You actually listen.|In love', 'Correct. I am slightly worried.|Happy', 'I told you that once. In a queue.|Extremely happy'], wrong: ['No. Who have you been talking to?|Annoyed', 'That is somebody else. That is somebody else completely.|Shocked', 'Wrong. I am not cross. I am writing it down.|Sarcastic', 'Oh. Oh dear.|Disappointed'],
    sum: { q: 'The results are in', L: [['sweet', 'Say you want to know the rest', 'I got some of them wrong. I would like to spend a long time getting them right.|In love'], ['funny', 'Ask for a certificate', 'Do I get a certificate? I would like it framed. I would like it big.|Happy'], ['honest', 'Say what surprised you', 'I thought I knew you. I like that there is more.|Happy']] },
  },
};
