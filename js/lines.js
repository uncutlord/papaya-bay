// What people say when it matters: owning up to a crush, saying sorry, breaking it off, sticking up for each other.
// One line each in turn, whoever starts first. A line can carry a feeling and a move: "words|Feeling|move". "a:" or "b:" at the front says who, when it is not simply the next one.
// Slots: {a} whoever starts, {b} the other one, {c} whoever it is about.

/** How each thing begins. */
export const OPEN = {
  confess: [
    ['Can I say something without you saying anything?|Nervous|nervous', 'I have not said anything.|Confused', 'I like you. Not like a towel. More than that.|Shy|shy'],
    ['I have run out of excuses to stand near you.|Nervous', 'You needed excuses?|Happy', 'I had a whole list. You were the only thing on it.|Shy|shy'],
    ['I walked past you six times today.|Nervous|nervous', 'I counted seven.|Happy', 'Then you know. I like you. I really like you.|Shy|shy'],
    ['If I say this and it goes badly, can we blame the sun?|Nervous', 'Say what?|Confused', 'I think about you when the kettle is on. And when it is off.|Shy|shy'],
    ['I practised this on a pineapple.|Nervous|nervous', 'How did the pineapple take it?|Happy|laugh', 'It said to just ask you. So. You and me?|Shy|shy'],
    ['You make my stomach do a thing.|Nervous', 'A good thing?|Confused|think', 'A lift going up too fast. I want it to be you and me.|Shy|shy'],
    ['I am going to be brave for about four seconds.|Nervous|nervous', 'All right. Go.|Happy', 'I am falling for you. That was the four seconds.|Shy|shy'],
    ['Everybody thinks I come out here for the view.|Confident', 'It is a nice view.|Happy', 'I am looking at it. Be mine?|Flirty|flirt'],
    ['I wrote it all down, and then I lost the paper.|Nervous|nervous', 'What did it say?|Happy', 'Your name. A lot. With hearts.|Embarrassed|embarrassed'],
    ['Do you ever look at somebody and forget the word for chair?|Nervous', 'What?|Confused|think', 'You. I am saying you. I like you.|Shy|shy'],
  ],
  kiss: [
    ['You have sauce on your face.|Flirty', 'Where?|Confused', 'Nowhere.|Flirty|flirt'],
    ['Close your eyes.|Flirty', 'If it is a crab again, we are finished.|Suspicious', 'It is not a crab.|In love'],
    ['What are you thinking about?|Happy', 'Nothing. Your mouth.|Flirty|flirt'],
    ['Is anybody looking?|Shy', 'Everybody.|Happy', 'Good.|Confident'],
    ['I missed you.|In love', 'I was gone for nine minutes.|Happy', 'It was a long nine.|In love'],
    ['If you stand there, I will have to kiss you.|Flirty', 'I am standing here.|Confident'],
    ['Come here. No, closer. That is still a metre.|Flirty', 'How is this?|Flirty', 'Hello.|In love'],
    ['Your lips are blue.|Happy', 'It was the slush.|Embarrassed', 'What flavour?|Flirty'],
  ],
  first: [
    ['You are very close.|Nervous|nervous', 'So are you.|Nervous', 'Somebody should do something about it.|Flirty'],
    ['I am going to stop talking now.|Nervous', 'You said that a minute ago.|Flirty'],
    ['Should we?|Shy|shy', 'I think we already are.|In love'],
    ['This is usually where I trip over.|Nervous', 'I have got you.|Confident'],
  ],
  cold: [
    ['We only talk about towels now.|Sad', 'I like talking about towels with you.|Confused', 'I think we are finished.|Sad|sigh'],
    ['When did we stop laughing?|Sad', 'Tuesday?|Confused', 'I think we should stop the rest of it too.|Sad|sigh'],
    ['You were gone all afternoon, and I forgot to miss you.|Sad', 'I was building you a sandcastle.|Shocked|shock', 'I am sorry. I think this is over.|Sad|sigh'],
  ],
  angry: [
    ['I cannot do this any more.|Angry|argue', 'Do what?|Confused', 'This. Us. All of it.|Angry|argue'],
    ['I am tired of being cross with you.|Angry', 'Then stop!|Annoyed|argue', 'I am stopping. I am stopping everything.|Sad|sigh'],
    ['I counted. Nine arguments and two good days.|Annoyed', 'Which were the good days?|Sad', 'I cannot remember. That is the problem.|Sad|sigh'],
  ],
  doubt: [
    ['I do not believe you any more. I want to, and I do not.|Sad', 'What do I have to say?|Nervous|nervous', 'Nothing. That is the sad part.|Sad|sigh'],
    ['I looked in your eyes and I saw an excuse.|Suspicious', 'That is just how my eyes are!|Shocked|shock', 'We are done.|Angry|crossed'],
  ],
  other: [
    ['It is not you. It is {c}.|Embarrassed|embarrassed', 'It is not me, it is {c}? That is worse!|Betrayed|shock'],
    ['I said the name {c} in my sleep.|Nervous|nervous', 'I know. I was awake. You said it twice.|Sad', 'I have to go and find out why.|Sad|sigh'],
    ['I have feelings for somebody else. I hate it.|Sad', 'Tell me it is not {c}.|Nervous', 'I am so sorry.|Sad|sigh'],
  ],
  sorry: [
    ['I brought you a peace offering.|Nervous', 'It is a potato.|Confused|think', 'It is a very sorry potato.|Nervous|nervous'],
    ['I was wrong. I have said it out loud now. It was horrible.|Embarrassed|embarrassed'],
    ['I wrote sorry in the sand. The sea took it.|Sad', 'How convenient.|Sarcastic|crossed', 'So I came to say it. I am sorry.|Nervous'],
    ['Can we go back to before I was an idiot?|Embarrassed', 'How far back is that?|Annoyed|crossed', 'Fair. I am sorry, though.|Sad'],
    ['I have been practising this on a duck.|Nervous|nervous', 'What did the duck say?|Annoyed', 'That I should have come sooner. I am sorry.|Sad'],
    ['I am sorry. There is no but. I found one, and I put it in the bin.|Nervous'],
    ['I keep thinking about your face. When I said that thing.|Sad', 'I keep thinking about it too.|Annoyed|crossed', 'I am sorry. I would unsay it if I could.|Sad'],
  ],
  comfort: [
    ['You have been stirring that for ten minutes.|Nervous', 'It is not even a drink. It is sand.|Sad', 'Budge up.|Happy'],
    ['I brought two spoons and no questions.|Happy', 'What is it?|Sad', 'Everything that was in the freezer.|Happy'],
    ['You do not have to talk. I can do both voices.|Happy', 'Do mine, then.|Sad', '"Thank you for sitting with me. What lovely hair you have."|Happy|laugh'],
    ['Is it a hug day or a leave-me-alone day?|Nervous', 'I do not know. Both?|Sad', 'I will hug you from over here, then.|Happy'],
    ['Who do I have to glare at?|Annoyed', 'Nobody. Me.|Sad', 'Then I will glare at the sea until you feel better.|Happy'],
    ['I have never seen you this quiet.|Nervous', 'I ran out of noise.|Sad', 'I have some spare. Listen to this. Moo.|Happy|laugh'],
  ],
  lie: [
    ['You did not hear this from me.|Suspicious', 'Hear what?|Confused', '{c} says you chew too loudly.|Smug', '{c} said that?|Shocked|shock'],
    ['I like you, so I will tell you. {c} laughs when you leave the room.|Suspicious', 'At what?|Sad', 'At how much bigger the room looks.|Smug'],
    ['{c} has a nickname for you.|Smug', 'Is it nice?|Nervous', 'It rhymes with pudding.|Smug|sass'],
    ['{c} is only being nice for the cameras.|Suspicious', '{c}? No.|Confused', 'I have seen the face {c} makes afterwards.|Smug'],
    ['{c} told me you are boring. I said you are quiet.|Smug', 'I am not quiet!|Annoyed', 'That is what I said!|Smug'],
    ['Ask {c} who hid your shoe.|Smug', 'Who hid my shoe?|Confused', 'I said, ask {c}.|Suspicious'],
  ],
  tell: [
    ['Can I tell you something? It has to stay by this wall.|Nervous|nervous', 'I am the wall.|Happy', '(whispering)|Nervous', 'Oh. Oh! Thank you for telling me.|Shocked'],
    ['Do you ever carry something until your arms hurt?|Sad', 'Put it down. I am listening.|Happy', '(whispering)|Nervous', 'That is not as bad as you think it is.|Happy'],
    ['If I tell you this, you will look at me differently.|Nervous', 'I look at you through a straw most of the day. Try me.|Happy', '(whispering)|Embarrassed', 'I still think you are great. More, if anything.|Happy'],
    ['Promise not to laugh.|Nervous', 'I promise to laugh later, in another room.|Happy', '(whispering)|Embarrassed|embarrassed', 'No. Really? No! Who else knows?|Shocked|shock', 'Just you.|Nervous'],
  ],
  snipe: [
    ['Nice shirt. Did it lose a bet?|Smug|sass', 'At least mine fits.|Annoyed|crossed'],
    ['Is that your laugh, or is something stuck?|Smug', 'Wow.|Shocked|recoil'],
    ['Oh, you are still here.|Sarcastic', 'I live here.|Annoyed|crossed'],
    ['You missed a bit. All of it.|Smug|sass', 'Nobody asked you.|Annoyed|crossed'],
    ['I heard you singing. I called a vet.|Sarcastic|laugh', 'That was a private shower!|Embarrassed|embarrassed'],
    ['I saved you the small chair.|Smug', 'How thoughtful. I hope yours breaks.|Annoyed|sass'],
    ['Is that what you are wearing, or are you halfway?|Smug|sass', 'I was happy a minute ago.|Sad'],
    ['You again.|Annoyed', 'Me again. What a treat for you.|Sarcastic|sass'],
    ['I did not know people still danced like that.|Smug', 'I was waving for help.|Embarrassed'],
    ['I would explain the joke, but the boat leaves on Friday.|Smug', 'I got the joke. It was small.|Annoyed|crossed'],
  ],
  // what a row is about
  steal: [
    ['Could you stand any closer to {c}?|Jealous|crossed', 'I could try.|Smug', 'I was being sarcastic!|Angry|argue'],
    ['I saw you laughing at something {c} said.|Jealous', 'It was a funny joke.|Confused|shrug', 'It was MY joke!|Furious|argue'],
    ['You know how I feel about {c}.|Angry', 'Everybody knows. The parrot knows.|Sarcastic', 'Then what are you doing?|Angry|argue'],
    ['You are wearing perfume. To breakfast. Next to {c}.|Suspicious', 'It is sun cream.|Annoyed', 'It is FLIRTY sun cream.|Furious|argue'],
  ],
  cheat: [
    ['What was that with {c}?|Angry|argue', 'What was what?|Nervous|nervous', 'I have eyes. I have two eyes!|Furious|argue'],
    ['You touched {c} on the arm. For four seconds.|Jealous', 'You counted?|Shocked|shock', 'I counted in my HEAD and I counted on my FINGERS.|Furious|argue'],
    ['Are you with me, or are you with the whole island?|Angry|argue', 'With you! Mostly!|Nervous', 'MOSTLY?|Furious|shout'],
    ['I turned round for one minute.|Betrayed', 'We were only talking.|Nervous', 'With your EYES!|Angry|argue'],
  ],
  bad: [
    ['You told {c} something about me that is not true.|Betrayed|argue', 'It was nearly true.|Nervous', 'It had a HORSE in it!|Furious|shout'],
    ['Look at me and say it again. What you said to {c}.|Angry', 'I would rather not.|Embarrassed|embarrassed', 'I bet you would rather not!|Furious|argue'],
    ['I compared notes with {c}.|Suspicious|crossed', 'That sounds nice.|Nervous', 'It was not nice. It was very educational.|Angry|argue'],
  ],
  leak: [
    ['I told you one thing. One. In private.|Betrayed', 'I only told {c}.|Nervous', '{c} has told the whole pool!|Furious|shout'],
    ['Which word was hard? Was it "secret"?|Sarcastic|argue', 'It came out by itself.|Embarrassed', 'Then your mouth can stay shut by itself!|Angry|argue'],
  ],
  // two people work out that {c} made it up
  caught: [
    ['{c} said you think I am boring.|Nervous', 'I never said that.|Shocked|shock', 'You never said that?|Confused', '{c} made it UP!|Angry'],
    ['Why did you say that thing about my chewing?|Sad', 'What thing?|Confused|shrug', '{c} told me.|Suspicious', 'Then {c} and I need a little chat.|Angry|crossed'],
    ['I heard you do an impression of me.|Sad', 'I cannot even do an impression of myself. Who said so?|Confused|shrug', '{c}.|Suspicious', 'Of course it was {c}.|Angry|crossed'],
  ],
  slip: [
    ['That is just like when {c}... Look, a boat.|Nervous', 'When {c} what?|Suspicious', 'Lovely boat.|Nervous|nervous', 'WHEN {c} WHAT?|Shocked|shock'],
    ['I am not supposed to talk about {c}.|Nervous', 'I did not ask about {c}.|Confused', 'Oh no.|Embarrassed|facepalm'],
    ['{c} will be so cross if I tell you.|Nervous', 'Tell me what?|Excited', 'I have said too much. I have said exactly all of it.|Embarrassed|embarrassed'],
  ],
};
/** Before the big things: a quiet word, somewhere with a bit more room. */
export const ASIDE = { confess: ['Have you got a minute?', 'Can I borrow you?', 'Come with me. Just over there.', 'Can we talk? Not here. There.'], answer: ['About that thing you asked me. Come over here.', 'Walk with me for a second.'], part: ['We need to talk. Over there.', 'Can we go somewhere quieter?'], sorry: ['Can I say something? Over there?', 'Two minutes. Please.'], kiss: ['Come with me.', 'I want to show you something.', 'Over here. Quick.'] };
/** Somebody asked for time to think. Here is the answer: [how it begins, yes, only friends]. */
export const ANSWER = [
  [['I have thought about it. I made a chart.|Nervous', 'What did the chart say?|Nervous|nervous'], ['It said yes. The whole chart is just the word yes.|In love|swoon', 'That is the best chart I have ever heard of.|Extremely happy|joy'], ['It said friends. I checked it twice.|Sad', 'Could you check it a third time?|Nervous', 'I did.|Sad|sigh']],
  [['About what you asked me.|Nervous', 'I have not slept. Say it fast.|Nervous|nervous'], ['Yes. Was that fast enough?|In love|swoon', 'Perfect speed.|Extremely happy|joy'], ['I cannot. I am sorry. I did try.|Sad', 'That was fast. Thank you.|Heartbroken|slump']],
  [['I said I needed a minute. The minute is over.|Shy|shy', 'It was a very long minute.|Nervous'], ['Yes. I want you to sit next to me. At everything.|In love|swoon', 'Even the dentist?|Extremely happy|laugh', 'Especially the dentist.|In love'], ['I think we are friends. I think we are really good friends.|Awkward|awkward', 'I had a feeling the minute was too long.|Disappointed|sigh']],
  [['I found my glasses. And my head. We had a talk.|Happy', 'And?|Nervous|nervous'], ['It is you. It was obviously you.|In love|swoon', 'I love those glasses.|Extremely happy|joy'], ['The head won. It says friends.|Sad', 'I would like to speak to the heart.|Sad|sigh']],
];
/** How each thing ends. The other one speaks first, unless a line says who. */
export const END = {
  confess: {
    yes: [
      ['Finally. I thought I would have to do it.|Extremely happy|joy', 'You could have said!|Extremely happy|laugh', 'You were doing so well.|In love|swoon'],
      ['Yes. A hundred times. Is that too many?|In love|swoon', 'It is exactly enough.|In love'],
      ['Come here, you.|In love', 'I cannot feel my knees.|Extremely happy|joy'],
      ['I was going to tell you on Sunday. I had a candle.|Extremely happy|laugh', 'Keep the candle.|In love'],
      ['Me too. Since the thing with the spoon.|In love|swoon', 'That was the first day!|Extremely happy|joy', 'It was a very good spoon.|Happy'],
      ['Say it again. Slower.|In love|swoon', 'I. Like. You.|Happy', 'Yes. You and me. Yes.|Extremely happy|joy'],
      ['I have been standing near you on purpose for days.|In love', 'I thought you liked the wall.|Extremely happy|laugh', 'I do not care about the wall.|In love'],
      ['You are shaking.|Happy', 'I am not. The island is.|Nervous', 'Then we should hold on to each other.|In love|swoon'],
    ],
    time: [
      ['I like you. I need a minute. A long minute.|Nervous|nervous', 'Take two. I will be by the toaster.|Happy'],
      ['I do not want to say it wrong. Can I sleep on it?|Awkward|awkward', 'Of course. Sleep well. Sleep quickly.|Nervous'],
      ['My heart says yes, and my head is looking for its glasses.|Shy|shy', 'I can wait for the glasses.|Happy'],
      ['Ask me again tomorrow. Please ask me again.|Shy|shy', 'I have put it in my diary. In pen.|Happy'],
      ['That is a lot of feeling at once. Let me think.|Embarrassed|embarrassed', 'Think with your mouth full. I do not mind.|Nervous'],
    ],
    friend: [
      ['You are one of my favourite people. I do not want to kiss my favourite people.|Awkward|awkward', 'That is the nicest way anybody has ever said no.|Disappointed|sigh'],
      ['I think of you as a friend. A really good one.|Awkward', 'A friend. Yes. Great. I love friends.|Sad'],
      ['Can we stay like this? I like this.|Nervous', 'Like this. All right. I can do like this.|Disappointed|sigh'],
      ['If I ruined this, who would I sit with at breakfast?|Awkward', 'Me. Still me. I just need a moment with the sea.|Sad'],
      ['I wish I felt it. I looked for it. It is not there.|Sad', 'Thank you for looking.|Disappointed|sigh'],
    ],
    other: [
      ['It is {c}. I am sorry. It is {c}.|Sad', 'Of course it is {c}. Everybody loves {c}.|Heartbroken|slump'],
      ['There is somebody else in my head, and they will not pay rent.|Awkward', 'Is it {c}?|Sad', 'It is {c}.|Embarrassed|embarrassed'],
      ['If it was not for {c}, I would say yes.|Sad', 'Then I will go and have a word with {c}. No. I will not. I will lie down.|Heartbroken|slump'],
      ['I like somebody. You will be cross.|Nervous', 'It is {c}. I saw you pass the salt.|Disappointed|sigh'],
    ],
    taken: [
      ['I am with {c}. You know I am with {c}.|Awkward|awkward', 'I know. I had to say it once.|Sad'],
      ['That is a beautiful thing to say to somebody who is with {c}.|Embarrassed|embarrassed', 'I know. My timing has never been good.|Disappointed|sigh'],
      ['{c} makes my toast. I cannot leave somebody who makes my toast.|Awkward', 'What kind of toast?|Sad', 'The good kind.|Happy'],
      ['Please do not. I am happy. I think I am happy.|Nervous|nervous', 'Then be happy. I will be over there. Being fine.|Sad'],
    ],
    no: [
      ['No. Sorry. No.|Awkward|recoil', 'Two noes. You did not need two.|Heartbroken|slump'],
      ['We have spoken about cheese. Once.|Confused|shrug', 'It was a very good talk about cheese.|Heartbroken|slump'],
      ['I am going to be honest. It is not going to happen.|Neutral', 'Could you be less honest?|Sad'],
      ['Me? And you? In that order?|Shocked|shock', 'I see. I will go and stand in the sea.|Heartbroken|slump'],
    ],
    swap: [
      ['I have to talk to {c}. Then yes. Oh no. Yes.|Nervous|nervous', 'Is that a good yes?|Nervous', 'It is a terrible yes. I mean it, though.|In love'],
      ['I am supposed to say no.|Nervous', 'Are you saying no?|Nervous|nervous', 'I am not saying no. Do not tell {c}. I will tell {c}.|In love'],
      ['{c} is going to be so angry. Come here.|Flirty', 'We are bad people.|Embarrassed', 'We are very bad people.|In love'],
    ],
  },
  kiss: [
    ['Oh.|In love|swoon', 'Yes. Oh.|In love'], ['I have forgotten my name.|In love|swoon', 'It is lovely, your name.|Happy'], ['Again?|Flirty', 'My ears are ringing. Yes.|Extremely happy|joy'], ['Strawberry.|Happy', 'Rude. It was raspberry.|Happy|laugh'], ['Did you hear music?|In love', 'That was the ice cream van.|Happy|laugh'], ['Well.|Shy|shy', 'Well, indeed.|In love'], ['My heart is doing a lap of the pool.|In love|swoon', 'Mine is still in the changing room.|Happy'],
  ],
  part: [
    ['I want my hoodie back.|Heartbroken|slump', 'I am wearing it.|Awkward', 'I know. That is why I am crying.|Crying|cry'], ['Fine. FINE. I never liked your towel.|Crying|cry'], ['Say something nice. One thing. Then go.|Heartbroken|slump', 'You made the best toast I have ever had.|Sad'], ['I was going to do it first. I was going to do it tomorrow.|Betrayed|betrayed'], ['Do not hug me. All right. One hug.|Crying|cry'], ['I told my mum about you.|Heartbroken|slump', 'I liked your mum.|Sad', 'You never met her!|Crying|cry'],
  ],
  sorry: {
    good: [
      ['I missed being annoyed with you in a nice way.|Happy', 'So we are all right?|Nervous', 'We are all right. Come here.|Happy'],
      ['You are forgiven. The next ice cream is yours to pay for.|Happy', 'Two scoops.|Happy', 'Three.|Happy|laugh'],
      ['I was going to say sorry first. I had a whole speech.|Happy|laugh', 'Do the speech.|Happy', 'It is mostly crying.|Happy|laugh'],
      ['It still stings. But yes. Thank you.|Sad', 'I will do better. I have written it on my hand.|Happy'],
      ['Good. Being cross with you was very tiring.|Happy', 'You were good at it, though.|Happy|laugh'],
    ],
    bad: [
      ['No.|Annoyed|crossed', 'No, as in not yet?|Nervous', 'No, as in no.|Annoyed|crossed'],
      ['You are sorry you got caught.|Angry|argue', 'I am sorry about that too.|Sad'],
      ['I heard you. I am still cross. Try again when I have eaten.|Annoyed|crossed', 'What time do you eat?|Nervous'],
      ['Keep it. I have a drawer full of your sorries.|Sarcastic|sass', 'This one is new.|Sad'],
      ['I want to forgive you. I cannot find where I put it.|Sad', 'I can help you look.|Nervous', 'Not today.|Annoyed'],
    ],
  },
  row: {
    good: [
      ['You are right. I am a nightmare.|Embarrassed', 'You are. A small one.|Annoyed', 'Hug?|Nervous', 'Fine.|Happy'],
      ['I did not know it mattered that much. Sorry.|Sad', 'It does not. It did. Thank you.|Happy'],
      ['What are we even shouting about?|Confused|shrug', 'I had it a minute ago.|Embarrassed|laugh'],
    ],
    meh: [
      ['Can we stop? People are eating.|Annoyed', 'Fine. For the people.|Annoyed|crossed'],
      ['I am going to agree with you so that this ends.|Sarcastic', 'I will take it.|Annoyed'],
      ['We will talk later.|Annoyed', 'We will not.|Annoyed|crossed'],
      ['Are you finished?|Annoyed|crossed', 'I am having a breath.|Angry'],
    ],
    bad: [
      ['Have you met yourself?|Angry|argue', 'Every morning, and I have never been this disappointed!|Furious|shout'],
      ['You are being ridiculous.|Annoyed|sass', 'I will SHOW you ridiculous!|Furious|shout'],
      ['Do not walk away from me!|Angry|argue', 'I am not walking away. I am storming!|Furious|argue'],
      ['I am not talking to you.|Angry|crossed', 'You are talking to me now!|Furious|argue', 'That was the last one!|Furious|shout'],
      ['That is it. I am telling the sea about you.|Furious|argue', 'The sea is on MY side!|Furious|shout'],
    ],
  },
  comfort: {
    good: [
      ['That helped. I do not know why that helped.|Happy', 'It is my face. It has been tested.|Happy|laugh'],
      ['Thank you for coming over.|Happy', 'I was already on my way.|Happy'],
      ['You are a good friend. Do not tell anybody I cried.|Happy', 'You cried? I saw a bit of rain.|Happy'],
      ['I feel about forty per cent better.|Happy', 'I will stay until it is ninety.|Happy|laugh'],
    ],
    bad: [
      ['I think I need to be on my own.|Sad', 'I will be right there. Behind that plant.|Happy'],
      ['It is kind of you. It is not working.|Sad', 'I can try a different voice.|Nervous'],
    ],
  },
  /** The other one has just heard something: about somebody they love, or about anybody else. */
  hot: [
    ['Say that again. Slowly.|Betrayed|shock', 'I thought you knew!|Shocked', 'I did not know.|Angry|crossed'],
    ['I need to go and have a word with somebody.|Angry|crossed', 'Oh dear. What have I done?|Nervous|nervous'],
  ],
  cool: [
    ['I did not want to know that. Tell me more.|Shocked|shock'], ['I will take it to my grave. Or to lunch.|Happy|laugh'], ['Poor {c}. Does anybody else know?|Sad', 'Only everybody I have told.|Smug'], ['No. {c}? OUR {c}?|Shocked|shock', 'The very same.|Smug'],
  ],
  flirt: {
    3: [['Stop it. Do not stop it.|In love|swoon', 'I was not going to.|Flirty'], ['I have gone red, have I not?|Embarrassed|embarrassed', 'It suits you.|Flirty'], ['Say something else. Anything. Read me a menu.|In love|swoon', 'Soup of the day.|Flirty']],
    2: [['Go on, then. One more.|Happy'], ['You are good at this.|Shy|shy'], []],
    1: [['That was nearly smooth.|Happy', 'I will keep working on it.|Nervous'], ['Cute. Careful.|Happy'], []],
    0: [['Does that usually work?|Sarcastic|crossed', 'It worked on a lifeguard once.|Embarrassed'], ['I am going to pretend that was the wind.|Awkward|recoil', 'It was a strong wind.|Embarrassed|embarrassed'], ['Are you flirting, or are you unwell?|Confused', 'I do not know any more.|Embarrassed']],
  },
};
/** Small talk that only fits one time of day. */
export const HOUR = {
  wake: [
    ['You talk in your sleep.', 'What did I say?', 'You ordered a pizza.', 'Did it come?'], ['Why are you awake?', 'The sun came in and sat on my face.', 'It does that.', 'It was rude about it.'], ['Did you sleep?', 'I closed my eyes and argued with a pillow.', 'Who won?', 'The pillow is in the pool.'], ['Somebody was snoring like a tractor.', 'That was you.', 'I know. I woke myself up.', 'You indicated before you turned over.'],
    ['I dreamed I was a spoon.', 'Big or small?', 'Small.', 'That explains the face.'], ['What day is it?', 'It is toast day.', 'You said that yesterday.', 'It is a long festival.'], ['Your hair is doing something.', 'It has its own plans.', 'Is it waving at me?', 'It likes you.'], ['Are those my slippers?', 'They were nearest.', 'They are on the wrong feet.', 'So that is why I keep going left.'],
  ],
  meal: [
    ['Are you going to eat that?', 'I am eating it now.', 'And after that?', 'After that, there will be no that.'], ['This soup is cold.', 'It is a smoothie.', 'Then it is a very good smoothie.', 'It is soup.'], ['Pass the salt.', 'What do we say?', 'Quickly.', 'Close enough.'], ['Who cooked?', 'I did.', 'It is very... brave.', 'It is still moving, is it not?'],
    ['I found a button in mine.', 'That is good luck.', 'I have found four.', 'You have found a shirt.'], ['You cut toast into triangles?', 'How do you cut it?', 'I fold it.', 'I do not think I can be seen with you.'], ['If you had to eat one thing for ever?', 'Crisps.', 'For ever?', 'Not the same crisp.'], ['Who put a pineapple in the fruit bowl?', 'That is where pineapples go.', 'It is wearing sunglasses.', 'That is MY pineapple.'], ['I think the chef winked at me.', 'You are the chef. That is a mirror.', 'Then I still have it.', 'You also have egg on your chin.'],
  ],
  night: [
    ['Are you asleep?', 'Yes.', 'Good. Me too.', 'Sweet dreams.'], ['I can hear the sea.', 'That is the fridge.', 'I like it.', 'So do I. Goodnight, fridge.'], ['Do you think the stars can see us?', 'I hope not. I am wearing one sock.', 'Which one?', 'The lucky one.'], ['Tell me something boring so I fall asleep.', 'I went to a meeting about meetings once.', 'Go on.', 'It was moved to Thursday.'],
    ['What are you thinking about?', 'Breakfast.', 'It is the middle of the night.', 'I like to be early.'], ['If there is a crab in my bed, I am sleeping in yours.', 'There is a crab in my bed.', 'Then who is in mine?', 'Another crab.'],
  ],
};
/** What somebody mutters when they think nobody is listening. {b} is whoever they cannot stop thinking about. */
export const MUTTER = {
  crush: ['Do not look at {b}. Do not look. I looked.', 'Was that smile for me? There is nobody behind me. I checked.', 'I will talk to {b} after this. Or after the thing after this.', '{b} has a very nice way of holding a cup.', 'I should have said something funny to {b}. I said "ham".'],
  mate: ['I hope {b} is thinking about me. I am thinking about how {b} says "hello".', 'I should pick {b} a flower. Not that one. That one has a bee.', 'We have a song now. It is the sound of the blender.', 'I saved {b} the good half of my sandwich. I have never done that before.'],
  grudge: ['I am not thinking about {b}. I am thinking about {b} falling in the pool.', 'And another thing! I should have said another thing.', 'I will be the bigger person. Tomorrow.', '{b} knows what {b} did.'],
  rival: ['{b} did eleven. I will do twelve.', 'If {b} can do it, I can do it in better shoes.', 'I am not racing {b}. I am just ahead.'],
  green: ['Look at {b}. Laughing. With teeth.', 'I am not jealous of {b}. I am just very interested in where {b} is.'],
  sad: ['It is only sea water. It is coming out of my eyes.', 'I am fine. I am very fine. I am the finest.', 'I want my own bed and my own kettle.', 'If I sit very still, I will be a rock. Rocks are happy.'],
  tired: ['My eyes are closing one at a time.', 'Who moved the bed so far away?'], wake: ['Who turned the sun on?', 'Five more minutes. Or hours.', 'I dreamed I was already dressed.'], hungry: ['I could eat a deckchair.', 'My stomach just asked me a question.'], explore: ['I have never been over here. There is a whole other shade.', 'Has this always been here?', 'I am not lost. I am looking round.'],
  // hints at why they are really here
  love: ['It could be today. It could be any minute. Is my hair all right?', 'Somewhere on this island is my person. Hopefully not the one with the crab.'], win: ['Smile. Chin up. Which camera is on?', 'Everybody likes whoever brings the drinks.'], ex: ['I wonder if they are watching this.', 'That song again. Of all the songs.', 'I nearly wrote home. I nearly wrote to the wrong person.'], peace: ['Nobody is shouting. Listen to that. Lovely.', 'If they start again, I am hiding the plates.'],
  stir: ['It is very calm today. Somebody should fix that.', 'I wonder what would happen if I said something. Anything.'], friend: ['I came for the sun and I got a whole family. How embarrassing.', 'I hope we all still talk to each other in winter.'], shy: ['I will say hello. On three. One. Two. Two and a half.', 'If somebody talks to me first, I will be amazing.'], prove: ['I am not competing. I am winning quietly.', 'Somebody should be counting this.'],
};
