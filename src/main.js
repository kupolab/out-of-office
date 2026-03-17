import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { GameScene } from './scenes/GameScene.js';
import { HUDScene } from './scenes/HUDScene.js';
import { TransitionScene } from './scenes/TransitionScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { Constants } from './utils/Constants.js';
import { Palette } from './utils/Palette.js';

const config = {
    type: Phaser.CANVAS,
    width: Constants.GAME_WIDTH,
    height: Constants.GAME_HEIGHT,
    backgroundColor: Palette.DARK,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [BootScene, TitleScene, GameScene, HUDScene, TransitionScene, GameOverScene],
    pixelArt: true,
    roundPixels: true,
};

const game = new Phaser.Game(config);
