// PATHS MODE: the paths and their people. EDIT FREELY.
//
// - Paths are played top to bottom; people in a path easiest first. The last one is the boss.
// - Add, remove or reorder lines to change the line-up. Progress is saved by name, so
//   renaming someone makes them "not beaten yet".
// - name:   what their name sticker says
// - type:   who they are: their lines, signature move, prop, block object and starter look.
//           Free play types: parent, sibling, grandparent, boss, teacher, colleague, customer,
//           friend, neighbor, noisy, ex, karen. Paths-only types: sister, mom, dad, delivery,
//           landlord, hoa, lunchLady, english, math, principal, bully, roommate, crush, bff,
//           librarian, professor, manager, hr, grandma, mailman, coach, security, it
//           (lines.js PACKS, Behavior.js SIGNATURES).
// - gender: 'male' | 'female' (picks the voice and words like Mom/Dad)
// - tag:    optional words before the name on the sticker (default: "I AM YOUR")
// - room:   where they stand (if left out: the path's room)
// - look:   optional changes to their starter look (see look.js for the choices)
// Each path also has its own 5 throwables (items), by the keys in items/index.js.
// Items not built yet are skipped; a path with fewer than 3 built items uses Free play's items for now.
//
// Rooms (rooms.js + morerooms.js): office, classroom, home, yard, cafe, shop, bedroom, kitchen,
// garage, porch, doorstep, hallway, street, cafeteria, englishClass, mathClass, principal,
// playground, dorm, quad, library, lecture, meeting, ceo, parlor, gym, parking, server.

export const PATHS = [
  {
    name: 'HOME',
    items: ['pillow', 'chicken', 'slipper', 'remote', 'toiletPaper'],
    room: 'home',
    color: 0xf2a7b8,
    people: [
      { name: 'SISTER', type: 'sister', gender: 'female', room: 'bedroom' },
      { name: 'BROTHER', type: 'sibling', gender: 'male', room: 'home' },
      { name: 'MOM', type: 'mom', gender: 'female', room: 'kitchen' },
      { name: 'DAD', type: 'dad', gender: 'male', room: 'garage' },
      { name: 'GRANDMA', type: 'grandma', gender: 'female', room: 'parlor' },
      { name: 'GRANDPA', type: 'grandparent', gender: 'male', room: 'porch' },
    ],
  },
  {
    name: 'NEIGHBORHOOD',
    items: ['balloon', 'tomato', 'egg', 'newspaper', 'mudBall'],
    room: 'yard',
    color: 0x9ed89a,
    people: [
      { name: 'MAILMAN', type: 'mailman', gender: 'male', tag: 'I AM THE', room: 'street' },
      { name: 'BEST FRIEND', type: 'friend', gender: 'male', room: 'yard' },
      { name: 'DELIVERY GUY', type: 'delivery', gender: 'male', tag: 'I AM THE', room: 'doorstep' },
      { name: 'LANDLORD', type: 'landlord', gender: 'male', room: 'hallway' },
      { name: 'NOISY NEIGHBOR', type: 'noisy', gender: 'male', tag: 'I AM THE', room: 'yard' },
      { name: 'HOA KAREN', type: 'hoa', gender: 'female', tag: 'I AM', room: 'street' },
    ],
  },
  {
    name: 'SCHOOL',
    items: ['plane', 'eraser', 'jelly', 'dodgeball', 'textbook'],
    room: 'classroom',
    color: 0xffe08a,
    people: [
      { name: 'LUNCH LADY', type: 'lunchLady', gender: 'female', tag: 'I AM THE', room: 'cafeteria' },
      { name: 'ENGLISH TEACHER', type: 'english', gender: 'female', room: 'englishClass' },
      { name: 'MATH TEACHER', type: 'math', gender: 'male', room: 'mathClass' },
      { name: 'PE COACH', type: 'coach', gender: 'male', tag: 'I AM THE', room: 'gym' },
      { name: 'PRINCIPAL', type: 'principal', gender: 'male', tag: 'I AM THE', room: 'principal' },
      { name: 'BULLY', type: 'bully', gender: 'male', tag: 'I AM THE', room: 'playground' },
    ],
  },
  {
    name: 'UNIVERSITY',
    items: ['pie', 'pizza', 'noodles', 'frisbee', 'essay'],
    room: 'cafe',
    color: 0xb9a7f2,
    people: [
      { name: 'SECURITY', type: 'security', gender: 'male', tag: 'I AM CAMPUS', room: 'parking' },
      { name: 'ROOMMATE', type: 'roommate', gender: 'male', room: 'dorm' },
      { name: 'CRUSH', type: 'crush', gender: 'female', room: 'quad' },
      { name: "CRUSH'S BFF", type: 'bff', gender: 'female', tag: 'I AM', room: 'cafe' },
      { name: 'LIBRARIAN', type: 'librarian', gender: 'female', tag: 'I AM THE', room: 'library' },
      { name: 'PROFESSOR', type: 'professor', gender: 'male', room: 'lecture' },
    ],
  },
  {
    name: 'WORK',
    items: ['stapler', 'laptop', 'coffee', 'stickyNotes', 'banana'],
    room: 'office',
    color: 0x9ec5e8,
    people: [
      { name: 'COLLEAGUE', type: 'colleague', gender: 'male', room: 'office' },
      { name: 'IT GUY', type: 'it', gender: 'male', tag: 'I AM THE', room: 'server' },
      { name: 'MANAGER', type: 'manager', gender: 'female', room: 'meeting' },
      { name: 'HR', type: 'hr', gender: 'female', tag: 'I AM', room: 'office' },
      { name: 'CEO', type: 'boss', gender: 'male', tag: 'I AM THE', room: 'ceo', look: { hat: 'tophat', shirt: 0x555b6e } },
      { name: 'CUSTOMER', type: 'customer', gender: 'male', tag: 'I AM THE', room: 'shop' },
    ],
  },
  {
    // The final boss: yourself. One person, the hardest fight. Items: the best of each chapter.
    // final: true = FINAL BOSS banner, SELF-CARE heals, special ending. tuning: own numbers
    // (timePerHit: seconds added to the clock per hit).
    name: 'FINAL BOSS',
    items: ['pillow', 'egg', 'dodgeball', 'pie', 'laptop'],
    room: 'night',
    color: 0x8a7ad6,
    people: [
      { name: 'YOU', type: 'you', gender: 'male', tag: 'I AM', room: 'night', final: true,
        tuning: { hits: 16, seconds: 40, fightChance: 0.4, walkEvery: 1600, stillAfterHit: 900, timePerHit: 2 } },
    ],
  },
];
