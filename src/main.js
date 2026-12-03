import Phaser from 'phaser';
import { MenuScene } from './scenes/MenuScene.js';
import { PathsScene } from './scenes/PathsScene.js';
import { GalleryScene } from './scenes/GalleryScene.js';
import { CreatorScene } from './scenes/CreatorScene.js';
import { StageScene } from './scenes/StageScene.js';

// Portrait phone-shaped stage. FIT scales it to any screen size.
const config = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#1b1b24',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 720,
    height: 1280,
  },
  scene: [MenuScene, PathsScene, GalleryScene, CreatorScene, StageScene], // the first one opens
};

new Phaser.Game(config);
