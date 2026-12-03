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
  pieBody: ['My clothes! So sticky!', 'Who throws a PIE?!', 'Yuck! Cream!'],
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
  slipperFace: ['Not the flip-flop!', 'OW! My face!', 'You threw a SLIPPER?!'],
  slipperBody: ['Hey! That was my slipper!', 'Ow! Stop that!'],
  remoteHead: ['I was watching that!', 'Ow! Where did the batteries go?', 'Give me back the remote!'],
  remoteBody: ['Hey! My show!', 'Who took the remote?!'],
  paperHead: ["Mmmph! I can't see!", 'Am I a mummy now?!', 'Toilet paper?! Really?!'],
  paperBody: ['Hey! Unwrap me!', "I'm not a present!", 'Is this... clean?!'],
  eggHead: ['An EGG?! Really?!', "Yuck! It's in my hair!", 'Who throws eggs?!'],
  eggBody: ['My shirt! Yolk!', 'Yuck, gooey!'],
  newsHead: ['Hey! I read that!', 'Bad! Bad person!', 'OW! Not the paper!'],
  newsBody: ["I'm not a fly!", 'Stop swatting me!'],
  mudFace: ['Mud?! In my FACE?!', 'Ugh! It tastes like dirt!', "I can't see!"],
  mudBody: ['My clothes! So muddy!', 'This was clean!'],
  eraserHead: ["*cough cough* Chalk!", "I can't breathe! Chalk!", 'My face is all white!'],
  eraserBody: ['My clothes! Chalk dust!', 'Hey! Not the eraser!'],
  jellyHead: ['Jelly?! On my FACE?!', "It's wobbling! Get it off!", 'Yuck! Lunch!'],
  jellyBody: ['Sticky jelly! Gross!', 'That was my lunch!'],
  ballHead: ['DODGEBALL!', 'Ow! Seeing stars!', "That's a foul!"],
  ballBody: ['Oof! Right in the belly!', "I'm out! I'm out!"],
  bookHead: ['OW! That book is HEAVY!', 'Ow! Knowledge hurts!', 'Not the textbook!'],
  pizzaHead: ["Pizza?! On my FACE?!", "It's so greasy!", "Extra cheese... thanks..."],
  pizzaBody: ["Grease stain! It'll never come out!", "My shirt smells like pepperoni!"],
  noodleHead: ["My hair is NOODLES!", "HOT! HOT! HOT!", "I can't see! Noodles!"],
  noodleBody: ["Noodles on my shirt!", "That was my dinner!"],
  frisbeeHead: ["OW! My forehead!", "Who throws a frisbee INDOORS?!", "BONK!"],
  frisbeeBody: ["Oof!", "Catch? No thanks!"],
  essayHead: ["Did you just throw your homework at me?", "Paper? Really?", "Is that an F?"],
  essayBody: ["Ha! That didn't hurt!", "Litter!"],
  staplerHead: ["A STAPLER?!", "There are staples in my hair!", "Ow ow ow!"],
  staplerBody: ["You stapled my shirt!", "That's office supplies abuse!"],
  laptopHead: ["My HEAD!", "That was a work laptop!", "Did you save your work?!"],
  laptopBody: ["OOF!", "That's coming out of your salary!"],
  coffeeHead: ["HOT HOT HOT!", "My face is coffee!", "I'm awake! I'm AWAKE!"],
  coffeeBody: ["My shirt! It's a latte now!", "HOT! HOT!"],
  notesHead: ["I can't see! Notes!", "TODO: get revenge!", "Are those my reminders?"],
  notesBody: ["I'm covered in memos!", "Stop it! Sticky!"],
  bookBody: ['Oof! Heavy reading!', "Hey! Read it, don't throw it!"],
  // Paths mode
  timeUp: ['Ha! Too slow!', "Time's up, loser!", 'Better luck next time!', 'Is that all you got?'],
  angry: ["That's it! Now I'm ANGRY!", 'You asked for it!', 'Now you made me mad!'],
  bossIntro: ['So. You made it this far.', "Let's see what you've got!", "You can't beat me!"],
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
      balloonBody: ['Yuck! Gross!', "You're paying for this!"],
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
  noisy: {
    title: ['Noisy neighbor', 'Noisy neighbor'],
    tag: 'THE',
    voice: { rate: 0.05 },
    lines: {
      signature: ['PARTY TIME!', 'Turn it UP!', "It's only 3 a.m.!", "Can you hear me? I CAN'T HEAR YOU!"],
      greet: ["WHAT?! I CAN'T HEAR YOU!", "Too loud? There's no such thing!", 'Wanna come to my party?'],
      planeEye: ['MY EYE! The music must go on!'],
      planeHead: ['Hey! I was dancing!'],
      balloonHead: ['My hair! It took an hour!', 'You splashed my speakers!'],
      balloonBody: ['My party shirt!'],
      bananaHat: ['Is this a party hat?'],
      slip: ['Whoa! Dance move!', 'Nailed it!'],
      ko: ['The party... is over...', "Okay... I'll turn it down..."],
      miss: ['Ha! Missed! Like the beat!', 'Too slow! Like your music!'],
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
  // ---------- Paths mode people (paths: true = not in Free play's Who list) ----------
  sister: {
    paths: true, title: ['Sister', 'Sister'], voice: { pitch: 0.15, rate: 0.05 },
    lines: {
      signature: ['Hold on, selfie!', 'Ugh, you ruined my photo!', 'This is SO going online.'],
      greet: ['Get out of my room!', 'Ugh. What?', "MOM! They're in my room!"],
      balloonHead: ['MY HAIR! I just straightened it!'],
      ko: ["I'm telling Mom...", 'Fine. You win. Whatever.'],
      miss: ['Ha! Loser!', 'Missed! Just like your haircut.'],
    },
  },
  mom: {
    paths: true, title: ['Dad', 'Mom'], voice: { pitch: 0.05 },
    lines: {
      signature: ['Do you want the SPOON?!', "Don't make me count to three!", 'ONE... TWO...'],
      greet: ['Did you clean your room?', "We have food at home.", "Don't use that tone with me!"],
      balloonHead: ['I just had my hair done!'],
      ko: ["I'm not angry... just disappointed...", 'Go to your room...'],
      miss: ['Ha! I raised you better than that!', 'Missed! Like your homework.'],
    },
  },
  dad: {
    paths: true, title: ['Dad', 'Mom'], voice: { pitch: -0.08 },
    lines: {
      signature: ["Hi hungry, I'm Dad!", 'Why did the scarecrow win an award? He was outstanding in his field!', "I'm reading a book on anti-gravity. Can't put it down!"],
      greet: ['Who left the lights on?!', 'Ask your mother.', "In my day, we didn't throw things."],
      ko: ['Ow... dad-feated...', "That's... tyre-ing..."],
      miss: ['Missed! Ha! Get it?', 'Swing and a miss, champ!'],
    },
  },
  delivery: {
    paths: true, title: ['Delivery guy', 'Delivery lady'], tag: 'THE', voice: { rate: 0.1 },
    lines: {
      signature: ['Delivered!', 'Oops. It said fragile?', 'Sorry I missed you! I was here, though.'],
      greet: ['Sign here. No, there. No, THERE.', 'Package for... somebody?', "You weren't home. I knocked very quietly."],
      ko: ['Return to sender...', 'Package... damaged...'],
      miss: ['Ha! Missed, like your delivery window!', 'Too slow! I have 200 stops!'],
    },
  },
  landlord: {
    paths: true, title: ['Landlord', 'Landlady'], tag: 'YOUR', voice: { pitch: -0.1, rate: -0.05 },
    lines: {
      signature: ['Rent is DUE!', 'Rent goes up next month!', 'That leak? Not my problem.'],
      greet: ['Rent. Now.', 'I fixed the heating. In my apartment.', "Is that a NAIL hole?! There goes your deposit!"],
      ko: ['Keep... the deposit...', 'Rent... is free... this month...'],
      miss: ['Missed! That costs extra!', 'Ha! Deducted from your deposit!'],
    },
  },
  hoa: {
    paths: true, title: ['HOA Kevin', 'HOA Karen'], tag: '', voice: { pitch: 0.05, rate: 0.05 },
    lines: {
      signature: ['Your grass is two millimetres too long!', 'VIOLATION!', 'That mailbox is the WRONG blue!'],
      greet: ["I've been watching you.", 'Is that a pink flamingo? NOT allowed!', "Section 4, rule 12!"],
      ko: ["I'm... writing myself up...", 'Meeting... adjourned...'],
      miss: ['Missing is against the rules!', 'Ha! Fined for bad aim!'],
      timeUp: ["Time's up! That's a fine!", 'Too slow! VIOLATION!'],
      angry: ["That's it! I'm calling an EMERGENCY meeting!", 'You are SO fined!'],
      bossIntro: ['I am the HOA. I am the LAW.', 'You have broken 47 rules today.'],
    },
  },
  lunchLady: {
    paths: true, title: ['Lunch man', 'Lunch lady'], tag: 'THE', voice: { pitch: -0.1, rate: -0.05 },
    lines: {
      signature: ["Eat it. It's good for you.", "It's meat. Probably.", 'Mystery meat Monday!'],
      greet: ['No seconds!', 'Keep the line moving!', "You'll eat what you're given."],
      ko: ['Lunch... is over...', 'Kitchen... closed...'],
      miss: ['Ha! Missed! Like breakfast!', 'Back of the line!'],
    },
  },
  english: {
    paths: true, title: ['English teacher', 'English teacher'], tag: 'YOUR', voice: { rate: -0.05 },
    lines: {
      signature: ['See me after class!', 'F! For... fabulous? No.', 'This essay is a tragedy. Like Hamlet.'],
      greet: ["It's WHOM, not who!", 'Is that a run-on sentence?', 'To be... or not to be... in detention.'],
      ko: ['Exit... stage left...', 'The end... full stop...'],
      miss: ['Missed! Like your commas!', 'Ha! Spelling mistake!'],
    },
  },
  math: {
    paths: true, title: ['Math teacher', 'Math teacher'], tag: 'YOUR', voice: { rate: 0.05 },
    lines: {
      signature: ['POP QUIZ!', 'Show your working!', 'Calculators away!'],
      greet: ['What is seven times eight?', "You'll need this in real life!", 'Wrong answer. Next.'],
      ko: ['Does not... compute...', 'Divided... by zero...'],
      miss: ['Missed! Bad angle!', 'Ha! Check your math!', 'You forgot to carry the one!'],
    },
  },
  principal: {
    paths: true, title: ['Principal', 'Principal'], tag: 'THE', voice: { pitch: -0.1, rate: -0.08 },
    lines: {
      signature: ['DETENTION!', 'My office. NOW.', 'This goes on your permanent record!'],
      greet: ['Running in the halls?', "I'm calling your parents.", "Where's your hall pass?"],
      ko: ['School... is cancelled...', 'Early... dismissal...'],
      miss: ['Ha! Another detention!', 'Missed! Suspended!'],
    },
  },
  bully: {
    paths: true, title: ['Bully', 'Bully'], tag: 'THE', voice: { pitch: -0.12 },
    lines: {
      signature: ['Give me your lunch money!', 'What are YOU looking at?', 'Wanna fight?'],
      greet: ['Nice shoes. Mine now.', 'Hey nerd!', 'You again?'],
      ko: ["Okay okay! I'm sorry!", 'Want your... lunch money back?', 'I want my mommy...'],
      miss: ['Ha! Weakling!', 'You throw like a baby!', 'Missed, nerd!'],
      timeUp: ["Ha! Too slow, nerd!", 'Lunch money. Now.'],
      angry: ["NOW you're gonna get it!", "That's it, nerd!"],
      bossIntro: ['Nobody messes with me!', 'This is MY playground!'],
    },
  },
  roommate: {
    paths: true, title: ['Roommate', 'Roommate'], tag: 'YOUR', voice: { rate: -0.08 },
    lines: {
      signature: ['Was this yours? Thanks!', 'Mmm, your noodles.', 'I ate your leftovers. All of them.'],
      greet: ['Dude. My socks are on your bed.', 'I used your towel.', "I'll clean it tomorrow."],
      ko: ['Nap time...', 'Five more minutes...'],
      miss: ['Ha! Missed!', 'Too slow, roomie!'],
    },
  },
  crush: {
    paths: true, title: ['Crush', 'Crush'], tag: 'YOUR', voice: { pitch: 0.05 },
    lines: {
      signature: ['Sorry, who are you?', "Do I know you?", "You're... nice."],
      greet: ["Oh. Hi... Steve? Dave?", "Let's be friends!", 'Wait, are you looking at me?'],
      ko: ['Fine... one date...', 'Maybe... call me...'],
      miss: ['Awkward!', 'Ha! Missed... like your chance!'],
    },
  },
  bff: {
    paths: true, title: ["Crush's BFF", "Crush's BFF"], tag: '', voice: { pitch: 0.1, rate: 0.1 },
    lines: {
      signature: ['Oh my god. LOL. Gross.', "I'm SO telling her.", 'She is SO out of your league.'],
      greet: ["She's busy. Forever.", "Um, who invited you?", 'Gross.'],
      ko: ["I'm telling everyone...", 'OMG... rude...'],
      miss: ['LOL! Missed!', 'OMG, that was SO bad.'],
    },
  },
  grandma: {
    paths: true, title: ['Grandma', 'Grandma'], tag: 'YOUR', voice: { pitch: 0.15, rate: -0.15 },
    lines: {
      signature: ['You look too thin! EAT!', 'Have another plate, sweetie!', 'Eat! Eat! EAT!'],
      greet: ["Oh, look how big you've grown!", 'Come here, let me pinch those cheeks!', 'Did you eat today?'],
      ko: ['Oh my... I need a little nap...', 'My knitting... ouch...'],
      miss: ['Missed! Are you eating enough?', 'Oh dear, even my aim is better!'],
    },
  },
  mailman: {
    paths: true, title: ['Mailman', 'Mail carrier'], tag: 'THE', voice: { rate: 0.05 },
    lines: {
      signature: ['Not my problem!', 'Oops. Your mail is in a puddle.', 'Sign here. No, there. Too late!'],
      greet: ['Got some bills for you!', 'More bills! Enjoy!', 'Your package? Never heard of it.'],
      ko: ['Return... to sender...', 'Mail... delayed...'],
      miss: ['Missed! Just like your packages!', 'Ha! Wrong address!'],
    },
  },
  coach: {
    paths: true, title: ['PE Coach', 'PE Coach'], tag: 'THE', voice: { pitch: -0.05, rate: 0.1 },
    lines: {
      signature: ['Drop and give me twenty!', 'Hustle! Hustle! Hustle!', 'Ten more laps!'],
      greet: ['Warm up first, rookie!', 'I can hear you breathing from here!', 'Faster! Faster!'],
      ko: ['Time... out...', 'Benched... for the season...'],
      miss: ['Missed! Ten laps!', 'Terrible form! Again!'],
    },
  },
  security: {
    paths: true, title: ['Campus security', 'Campus security'], tag: 'CAMPUS', voice: { pitch: -0.1 },
    lines: {
      signature: ["You can't park here!", 'Ticket! And another ticket!', 'Show me your student card!'],
      greet: ['Halt! Student card, please.', 'I am watching you.', 'Nobody gets past me.'],
      ko: ['Radio... for backup...', 'Off... duty...'],
      miss: ['Missed! Nice try, troublemaker!', 'Ha! Security wins!'],
    },
  },
  it: {
    paths: true, title: ['IT guy', 'IT support'], tag: 'THE', voice: { rate: -0.05 },
    lines: {
      signature: ['Have you tried turning it off and on again?', 'Did you restart it?', 'Works on my machine.'],
      greet: ['Ticket number, please.', 'Did you click the link again?', 'Your password expired. Again.'],
      ko: ['Rebooting...', 'Blue... screen...'],
      miss: ['Missed! User error.', 'Ha! Did you try aiming?'],
    },
  },
  librarian: {
    paths: true, title: ['Librarian', 'Librarian'], tag: 'THE', voice: { rate: -0.1 },
    lines: {
      signature: ['SHHHHH!', 'Quiet, please!', 'This is a LIBRARY.'],
      greet: ['That book is 40 years overdue!', 'Whisper. Please.', 'No food in the library.'],
      ko: ['shhh... shhh...', 'Library... closed...'],
      miss: ['Shh! Missed!', 'Ha! Quietly missed!'],
    },
  },
  professor: {
    paths: true, title: ['Professor', 'Professor'], tag: 'YOUR', voice: { pitch: -0.08, rate: -0.12 },
    lines: {
      signature: ["That's on the exam!", 'Read chapters one through forty by tomorrow.', 'As I wrote in my book...'],
      greet: ['You are late.', 'Ah. A student.', 'Office hours were at 6 a.m.'],
      ko: ['Class... dismissed...', 'Tenure... revoked...'],
      miss: ['Incorrect!', 'Missed! See you next semester!', 'Fail!'],
      timeUp: ['Pencils down! You fail!', 'Time is up. Zero points.'],
      angry: ['That will cost you a GRADE!', 'Enough! Final exam! NOW!'],
      bossIntro: ['Welcome to my final exam.', 'Nobody passes my class.'],
    },
  },
  manager: {
    paths: true, title: ['Manager', 'Manager'], tag: 'YOUR', voice: { rate: 0.08 },
    lines: {
      signature: ['Synergy! Circle back! ASAP!', "Let's take this offline.", 'Can you work this weekend?'],
      greet: ['Quick meeting? It will take 3 hours.', 'Per my last email...', "Let's touch base."],
      ko: ['Meeting... cancelled...', "Let's... circle back..."],
      miss: ["Missed! That's not a team player move!", 'Ha! Low performance!'],
    },
  },
  hr: {
    paths: true, title: ['HR', 'HR'], tag: '', voice: { rate: -0.05 },
    lines: {
      signature: ['This is a WRITTEN WARNING.', 'This goes in your file.', "Let's have a little chat."],
      greet: ['We need to talk.', 'Please fill in form 27-B.', 'I am here to help. Not you.'],
      ko: ['Filing... a complaint...', 'Incident... report...'],
      miss: ['Missed! Noted.', 'That goes in your file.'],
    },
  },
  you: {
    paths: true, title: ['You', 'You'], tag: '', voice: { rate: 0.05 },
    lines: {
      signature: ['Just one more episode...', 'Lights out. Like your motivation.', "Let's check the phone. Again.", 'Snooze. Again.'],
      greet: ["Oh. It's me.", 'Remember what you said in 2009?', "You'll never finish this.", 'Hey... me.'],
      dodge: ['I know all your moves!', 'Predictable. I would know.', 'Too slow, me!'],
      catch: ['Right back at us!', 'I saw that coming. Literally.'],
      block: ['Mirror, mirror!', 'Look in the mirror!'],
      taunt: ['You can\u2019t beat yourself!', 'Nice try, me!'],
      heal: ['Self-care time!', 'I deserve a break.', 'Treat yourself!'],
      miss: ['I knew you would miss. I am you.', 'Typical us!', 'Missed. As usual.'],
      ko: ['Okay... you win. We win?', 'Fine... go to bed.', 'Inner peace... achieved...'],
      timeUp: ['Out of time. Again. Typical.', 'Tomorrow. We will do it tomorrow.'],
      angry: ["Fine! Let's see what we've got!", 'Now I am REALLY annoyed with me!'],
      bossIntro: ['The final boss is... YOU.', 'You saved the worst for last.'],
    },
  },
};

export const TYPES = Object.keys(PACKS).filter((t) => !PACKS[t].paths); // Free play's Who list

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
  if (look.tag) return look.tag; // set by Paths mode people (paths.js)
  const pack = PACKS[look.type] || PACKS.boss;
  if (look.name !== titleFor(look.type, look.gender).toUpperCase()) return 'I AM';
  const word = pack.tag ?? 'YOUR';
  return word ? `I AM ${word}` : 'I AM';
}
