// Every throwable, by a short key. Paths list their 5 items by these keys (paths.js);
// Free play gets all of them (FREE_PLAY order = the item row's order).
import { paperPlane } from './paperPlane.js';
import { waterBalloon } from './waterBalloon.js';
import { bananaPeel } from './bananaPeel.js';
import { creamPie } from './creamPie.js';
import { tomato } from './tomato.js';
import { rubberChicken } from './rubberChicken.js';
import { pillow } from './pillow.js';
import { slipper } from './slipper.js';
import { tvRemote } from './tvRemote.js';
import { toiletPaper } from './toiletPaper.js';
import { egg } from './egg.js';
import { newspaper } from './newspaper.js';
import { mudBall } from './mudBall.js';
import { chalkEraser } from './chalkEraser.js';
import { jellyCup } from './jellyCup.js';
import { dodgeball } from './dodgeball.js';
import { textbook } from './textbook.js';
import { pizzaSlice } from './pizzaSlice.js';
import { noodleCup } from './noodleCup.js';
import { frisbee } from './frisbee.js';
import { crumpledEssay } from './crumpledEssay.js';
import { stapler } from './stapler.js';
import { laptop } from './laptop.js';
import { coffeeCup } from './coffeeCup.js';
import { stickyNotes } from './stickyNotes.js';

export const ITEMS = {
  plane: paperPlane,
  balloon: waterBalloon,
  banana: bananaPeel,
  pie: creamPie,
  tomato,
  chicken: rubberChicken,
  pillow,
  slipper,
  remote: tvRemote,
  toiletPaper,
  egg,
  newspaper,
  mudBall,
  eraser: chalkEraser,
  jelly: jellyCup,
  dodgeball,
  textbook,
  pizza: pizzaSlice,
  noodles: noodleCup,
  frisbee,
  essay: crumpledEssay,
  stapler,
  laptop,
  coffee: coffeeCup,
  stickyNotes,
};

export const FREE_PLAY = [
  'plane', 'balloon', 'egg', 'banana', 'slipper', 'newspaper', 'eraser', 'jelly', 'pie',
  'tomato', 'mudBall', 'dodgeball', 'textbook', 'chicken', 'pillow', 'remote', 'toiletPaper',
  'pizza', 'noodles', 'frisbee', 'essay', 'stapler', 'laptop', 'coffee', 'stickyNotes',
];

/** The item objects for a list of keys (unknown keys, i.e. items not built yet, are skipped). */
export function itemsFor(keys) {
  return keys.map((k) => ITEMS[k]).filter(Boolean);
}
