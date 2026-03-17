import { Palette, hexToNum } from '../utils/Palette.js';
import { Constants } from '../utils/Constants.js';

export class TitleScene extends Phaser.Scene {
    constructor() {
        super('TitleScene');
    }

    create() {
        const cx = Constants.GAME_WIDTH / 2;
        const cy = Constants.GAME_HEIGHT / 2;

        // Background
        this.cameras.main.setBackgroundColor(hexToNum(Palette.DARK));

        // Animated floor tiles in background
        for (let x = 0; x < Constants.GAME_WIDTH; x += Constants.TILE_SIZE) {
            for (let y = 0; y < Constants.GAME_HEIGHT; y += Constants.TILE_SIZE) {
                const key = ((x / Constants.TILE_SIZE) + (y / Constants.TILE_SIZE)) % 2 === 0 ? 'floor_a' : 'floor_b';
                this.add.image(x + Constants.TILE_SIZE / 2, y + Constants.TILE_SIZE / 2, key).setAlpha(0.3);
            }
        }

        // Title
        this.add.text(cx, 120, 'OUT OF OFFICE', {
            fontFamily: '"Press Start 2P"',
            fontSize: '28px',
            color: Palette.WHITE,
            stroke: Palette.DARK,
            strokeThickness: 4,
        }).setOrigin(0.5);

        // Subtitle
        this.add.text(cx, 165, 'A Dungeon Crawler for the Cubicle-Weary', {
            fontFamily: '"Press Start 2P"',
            fontSize: '8px',
            color: Palette.DIM,
        }).setOrigin(0.5);

        this.add.text(cx, 185, 'Floor 1 of Infinite \u00b7 Escape Is Not An Option', {
            fontFamily: '"Press Start 2P"',
            fontSize: '7px',
            color: Palette.TEAL,
        }).setOrigin(0.5);

        // Bouncing calendar invite
        this.calInvite = this.add.image(200, 300, 'calendar');
        this.calVx = 80;
        this.calVy = 60;

        // Bobbing coffee
        this.coffeeCup = this.add.image(600, 320, 'coffee');
        this.coffeeBaseY = 320;

        // Player preview
        this.add.image(cx, 320, 'player');

        // Instructions
        const startText = this.add.text(cx, 420, 'PRESS ENTER TO CLOCK IN', {
            fontFamily: '"Press Start 2P"',
            fontSize: '12px',
            color: Palette.GREEN,
        }).setOrigin(0.5);

        // Blink
        this.tweens.add({
            targets: startText,
            alpha: 0.2,
            duration: 600,
            yoyo: true,
            repeat: -1,
        });

        // Controls hint
        this.add.text(cx, 460, 'WASD / Arrows to move  \u00b7  E to interact', {
            fontFamily: '"Press Start 2P"',
            fontSize: '7px',
            color: Palette.DIM,
        }).setOrigin(0.5);

        // High score
        const highScore = localStorage.getItem(Constants.HIGH_SCORE_KEY) || 0;
        this.add.text(cx, 500, `HIGH SCORE: ${highScore}`, {
            fontFamily: '"Press Start 2P"',
            fontSize: '9px',
            color: Palette.YELLOW,
        }).setOrigin(0.5);

        // Footer
        this.add.text(cx, Constants.GAME_HEIGHT - 20, 'A KUPOLAB PRODUCTION \u00b7 v1.0', {
            fontFamily: '"Press Start 2P"',
            fontSize: '7px',
            color: Palette.DIM,
        }).setOrigin(0.5);

        // Input
        this.input.keyboard.on('keydown-ENTER', () => {
            this.scene.start('GameScene', { floor: 1, score: 0, tokens: 0, coffeesConsumed: 0, enemiesEncountered: 0 });
        });
    }

    update(time, delta) {
        const dt = delta / 1000;

        // Bounce calendar
        this.calInvite.x += this.calVx * dt;
        this.calInvite.y += this.calVy * dt;
        if (this.calInvite.x < 20 || this.calInvite.x > 780) this.calVx *= -1;
        if (this.calInvite.y < 230 || this.calInvite.y > 380) this.calVy *= -1;

        // Bob coffee
        this.coffeeCup.y = this.coffeeBaseY + Math.sin(time / 400) * 5;
    }
}
