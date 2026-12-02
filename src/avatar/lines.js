// What the avatar says, by person type ("voice pack"). Edit freely.
// One line is picked at random, never the same line twice in a row.
// {male|female} picks a word by the avatar's gender, e.g. "Ask your {mother|father}".
// A type that leaves out a reaction uses the COMMON lines for it.
//
// Reactions: greet, planeEye, planeHead, planeBody, balloonHead, balloonBody,
//            bananaHat, slip, ko, miss

export const COMMON = {
  greet: ["Oh. It's you.", 'What do YOU want?'],
  planeEye: ['MY EYE!', 'Ow ow ow!', 'Not the eye!', "I can't see!"],
  planeHead: ['Hey!', 'Rude!', 'Ow!'],
  planeBody: ['Hey!', 'Seriously?', 'Stop that!'],
  balloonHead: ['My hair!!', 'Cold! Cold!', 'Not the hair!'],
  balloonBody: ["I'm soaked!", 'My clothes!'],
  bananaHat: ['Is this... a banana?', 'Very funny.'],
  slip: ['Whoa-oa-oa!', 'Oof!', 'My back!'],
  ko: ['Ugh...', 'You win...'],
  miss: ['Ha! Missed!', 'Nice aim.', 'Too slow!'],
  pieFace: ['Is that... banana cream?', "I can't see!", 'Pie?! Really?!', 'Who made this pie?!'],
  pieBody: ['My clothes! So sticky!', 'Who throws a PIE?!', 'Ew! Cream!'],
  tomatoFace: ['Is this... ketchup?!', 'SPLAT! Really?!', 'Tomato?! In my eye?!'],
  tomatoBody: ['That will stain!', 'My shirt! Tomato!', 'Gross! Seeds!'],
  chickenHead: ['A CHICKEN?!', 'Bok bok... OW!', 'Why a chicken?!'],
  chickenBody: ['Was that a chicken?', 'Hey! Fowl play!'],
  pillowHead: ['Feathers! Everywhere!', 'Pillow fight? Really?'],
  pillowBody: ['Hey! Pillow fight?', 'Soft... but rude!'],
  sneeze: ['Ah... ah... ACHOO!', 'Ah... AH... CHOO!'],
  // Fighting back
  dodge: ['Too slow!', 'Missed me!', 'Ha! Nope!', 'Whoa, close one!'],
  block: ['Blocked!', 'Nice try!', 'Not today!'],
  catch: ['Catch!', 'Right back at you!', 'Return to sender!'],
  taunt: ['Na-na na-na na!', 'Is that all you got?', "Can't hit me!"],
  signature: ['Hmph.'],
  back: ["I'm back!", "Ha! I'm back!", 'Good as new!', "Time's up! I'm back!"],
  fresh: ["I'm back!", "Ha! I'm back!", 'Good as new!'], // health reset by switching difficulty (no time ran out)
};

// title: [male, female] shown in the creator and used as the default name.
// tag: the word on the name sticker before the title: "I AM YOUR MOM" (default YOUR).
// voice: small changes to pitch and speed (keep near 0, big changes sound robotic).
export const PACKS = {
  boss: {
    title: ['Boss', 'Boss'],
    voice: { pitch: -0.05 },
    lines: {
      signature: ["Tick tock! You're FIRED!", 'Is it five already? No! Back to work!', 'Time is money!'],
      greet: ["Oh. It's you.", 'What do YOU want?', 'Make it quick.', "I'm very busy."],
      planeHead: ['Was that a memo?', 'Rude!', 'In my office. Now!'],
      balloonHead: ['My hair!!', 'I just got it done!', 'Not the hair!'],
      balloonBody: ['This is silk!', 'My good shirt!'],
      bananaHat: ['Is this... a banana?', 'See me after this.'],
      slip: ['Not again...', 'My back!', 'Whoa-oa-oa!'],
      ko: ['I quit...', 'Ugh...', 'Take the day off...', 'You win...'],
      miss: ['Ha! Missed!', 'You call that work?', 'Is that all?'],
    },
  },
  parent: {
    title: ['Dad', 'Mom'],
    voice: {},
    lines: {
      signature: ["Don't you DARE!", 'What did I just say?!', 'Not in this house!'],
      greet: ['Did you clean your room?', 'We need to talk.', "I'm not angry. Just disappointed."],
      planeEye: ["You'll poke someone's eye out!", 'MY EYE!'],
      planeHead: ['Hey! I gave you life!', "Don't make me count to three!"],
      balloonHead: ['My hair! I just did it!', 'Go to your room!'],
      balloonBody: ['Who is doing this laundry? Not me!', "That's it, no dessert!"],
      bananaHat: ["Eat your fruit, don't throw it!"],
      slip: ['My back! My poor back!', 'Who left this here?'],
      ko: ["You're grounded... forever...", 'Ask your {mother|father}...', 'I need a nap...'],
      miss: ['Ha! You get that aim from your {mother|father}.', 'Missed! Now do your homework.'],
    },
  },
  sibling: {
    title: ['Brother', 'Sister'],
    voice: { pitch: 0.1, rate: 0.08 },
    lines: {
      signature: ['MOOOM! They hit me!', 'Nyeh nyeh nyeh!', "I'm telling!"],
      greet: ["Mom! They're looking at me!", 'Get out of my room!', "What? I didn't take it."],
      planeEye: ["MY EYE! I'm telling!", 'MOM!!'],
      planeHead: ["I'm telling Mom!", 'Ow! Loser!'],
      balloonHead: ['My hair! You are SO dead!', "I'm telling!"],
      balloonBody: ['Ew! Gross!', "You're paying for this!"],
      bananaHat: ['Real mature.', 'Ha ha. So funny.'],
      slip: ['Whoa! Not cool!', "That's it, I'm telling!"],
      ko: ['Fine... you win... this time...', "I'm telling Mom..."],
      miss: ['Ha! You throw like a baby!', 'Missed! Loser!'],
    },
  },
  grandparent: {
    title: ['Grandpa', 'Grandma'],
    voice: { pitch: -0.08, rate: -0.15 },
    lines: {
      signature: ['Ptooey! My teeth!', 'Back in my day... oops, my teeth!'],
      greet: ['Back in my day, we respected our elders!', "Who's there? Speak up!", "You've grown! Still rude."],
      planeEye: ['My good eye!', 'Ooh! My eye!'],
      planeHead: ['In my day, planes were bigger!', 'Whippersnapper!'],
      balloonHead: ['My perm!!', "Oh! It's raining indoors!"],
      balloonBody: ['My {good shirt|cardigan}!', 'Brr! My old bones!'],
      bananaHat: ['A banana? Lovely, saves me a trip.'],
      slip: ['My hip! My hip!', 'Oh my stars!'],
      ko: ['I need my nap...', 'Wake me for dinner...', 'Back in my day... zzz...'],
      miss: ['Ha! Missed me, slowpoke!', 'Even I can dodge that!'],
    },
  },
  teacher: {
    title: ['Teacher', 'Teacher'],
    voice: { rate: -0.05 },
    lines: {
      signature: ['DETENTION!', 'See me after class!', 'Eyes on the board!'],
      greet: ['Is that gum in your mouth?', 'Where is your homework?', 'Eyes on the board, please!'],
      planeEye: ['MY EYE! Detention!', "Ow! Principal's office, NOW!"],
      planeHead: ['Who threw that?!', 'No paper planes in class!', 'Detention!'],
      planeBody: ['I saw that!', 'Is this your homework?'],
      balloonHead: ['My hair! Detention for a month!', 'This is going on your report card!'],
      balloonBody: ['My {good shirt|cardigan}! See me after class!'],
      bananaHat: ['Very funny. Write me an essay about it.'],
      slip: ['Whoa! No running in the halls!', 'My back! Detention!'],
      ko: ['Class... dismissed...', 'I should have been a dentist...', 'Pop quiz... cancelled...'],
      miss: ['Ha! F for aim!', 'Missed! See me after class.', 'Must try harder!'],
    },
  },
  colleague: {
    title: ['Colleague', 'Colleague'],
    voice: {},
    lines: {
      signature: ['...I was never here.', "Can't talk. Coffee.", 'Is it Friday yet?'],
      greet: ['Per my last email...', "Got a minute? It's about the printer.", 'Did you eat my lunch?'],
      planeEye: ['MY EYE! HR!!'],
      planeHead: ["Let's take this offline!", "I'm reporting this to HR!"],
      balloonHead: ["My hair! I'm calling HR!", 'Not before the meeting!'],
      balloonBody: ['My shirt! I have a client call!'],
      bananaHat: ['Is this a team building thing?'],
      slip: ['Whoa! No wet floor sign!', "I'm filing a report!"],
      ko: ["I'm taking a sick day...", "Let's circle back... later..."],
      miss: ['Missed! Just like your deadlines.', 'Ha! Not my job to get hit.'],
    },
  },
  customer: {
    title: ['Customer', 'Customer'],
    tag: 'THE',
    voice: {},
    lines: {
      signature: ['REFUND! NOW!', 'I have the receipt!', 'This is unacceptable!'],
      greet: ['Is the manager around?', "I've been waiting for ages!", 'Do you even work here?'],
      planeEye: ['MY EYE! One star!'],
      planeHead: ['Is THIS customer service?', 'One star!'],
      balloonHead: ['My hair! I want a refund!'],
      balloonBody: ['My outfit! Who is paying for this?'],
      bananaHat: ["I didn't order this!"],
      slip: ['Whoa! I could sue!', "I'm writing a review!"],
      ko: ['One star... one star...', 'I want... a refund...'],
      miss: ['Missed! Just like my order!', 'Ha! Terrible service!'],
    },
  },
  friend: {
    title: ['Friend', 'Friend'],
    voice: { rate: 0.05 },
    lines: {
      signature: ['Can I borrow twenty bucks?', "Pleeease? I'll pay you back!"],
      greet: ['Hey! Can I borrow some money?', "Sorry I'm late. Again.", 'So... I told everyone your secret.'],
      planeEye: ['My eye! Not cool!'],
      planeHead: ['Hey! I thought we were friends!', 'Dude!'],
      balloonHead: ['My hair! I have a date!', 'Not cool, dude!'],
      balloonBody: ['Ugh! This is your shirt anyway.'],
      bananaHat: ['Ha... good one.'],
      slip: ['Whoa! Okay, I deserved that.'],
      ko: ["I'll pay you back... someday...", 'Still... friends...?'],
      miss: ['Ha! Missed!', "That's why you never get picked!"],
    },
  },
  neighbor: {
    title: ['Neighbor', 'Neighbor'],
    voice: { pitch: -0.03 },
    lines: {
      signature: ['Get off my lawn!', 'Hey! You kids!', 'Keep it DOWN!'],
      greet: ['Your music is too loud!', "That's my parking spot!", 'Your dog was on my lawn again!'],
      planeEye: ['MY EYE! I have cameras!'],
      planeHead: ['Hey! Get off my lawn!', "I'm calling the council!"],
      balloonHead: ['My hair! Is that from my hose?!'],
      balloonBody: ["I'm soaked! I'm calling the police!"],
      bananaHat: ['Keep your garbage on your side!'],
      slip: ['Whoa! My lawn!', 'Your bin is in my way!'],
      ko: ['Fine... play your music...', 'Keep it down... zzz...'],
      miss: ['Ha! Missed! Like your bin day!'],
    },
  },
  ex: {
    title: ['Ex', 'Ex'],
    voice: {},
    lines: {
      signature: ['Mwah! Miss me?', "You'll never find better.", 'Mwah!'],
      greet: ['Oh. You again.', "I've moved on. Clearly you haven't.", 'Can I have my hoodie back?'],
      planeEye: ['My eye! Typical!'],
      planeHead: ['Is that a love letter?', 'Still obsessed, huh?'],
      balloonHead: ['My hair! This is why we broke up!'],
      balloonBody: ['Wow. Real mature.'],
      bananaHat: ['You never did listen.'],
      slip: ['Whoa! You always made me fall... wait.'],
      ko: ["Fine... it was me, not you...", 'Okay... you win the breakup...'],
      miss: ['Missed! Just like our anniversary!', 'Ha! Still clumsy!'],
    },
  },
  karen: {
    title: ['Kevin', 'Karen'],
    tag: '',
    voice: { pitch: 0.05, rate: 0.1 },
    lines: {
      signature: ["I'm calling your manager!", 'I want to speak to your MANAGER!', 'Hello? Corporate?'],
      greet: ['I want to speak to the manager!', 'Excuse me? EXCUSE ME?', 'I know my rights!'],
      planeEye: ['MY EYE! Manager! MANAGER!'],
      planeHead: ['I am calling corporate!', 'Do you know who I am?!'],
      balloonHead: ['My haircut!! MANAGER!', 'Do you know what this cost?!'],
      balloonBody: ["I'm suing! I'm SUING!"],
      bananaHat: ['Is this organic?!'],
      slip: ['Where is the wet floor sign?!', "I'm leaving a review!"],
      ko: ['Get... me... the manager...', "I'll be back... with the manager..."],
      miss: ["Ha! You can't even do THAT right!", 'Missed! I want a refund for that!'],
    },
  },
};

export const TYPES = Object.keys(PACKS);

const isFemale = (look) => look.gender === 'female';

/** "Mom" / "Dad" etc. */
export function titleFor(type, gender) {
  const pack = PACKS[type] || PACKS.boss;
  return pack.title[gender === 'female' ? 1 : 0];
}

/** The lines for a reaction, with {male|female} words filled in. */
export function linesFor(look, key) {
  const pack = PACKS[look.type] || PACKS.boss;
  const list = pack.lines[key] || COMMON[key] || [];
  return list.map((l) => l.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, m, f) => (isFemale(look) ? f : m)));
}

/** Voice settings for speak(): gender plus the pack's small pitch/speed changes. */
export function voiceFor(look) {
  const pack = PACKS[look.type] || PACKS.boss;
  return { gender: isFemale(look) ? 'female' : 'male', ...pack.voice };
}

/**
 * Top line of the name sticker. With the type's own name it's "I AM YOUR" (MOM),
 * "I AM THE" (CUSTOMER) or "I AM" (KAREN). With a name you typed it's just "I AM" (DAVE).
 */
export function tagFor(look) {
  const pack = PACKS[look.type] || PACKS.boss;
  if (look.name !== titleFor(look.type, look.gender).toUpperCase()) return 'I AM';
  const word = pack.tag ?? 'YOUR';
  return word ? `I AM ${word}` : 'I AM';
}
