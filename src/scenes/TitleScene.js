import { Palette, hexToNum } from '../utils/Palette.js';
import { Constants } from '../utils/Constants.js';

const AVATARS = [
    { key: 'player_0', name: 'Classic Blue' },
    { key: 'player_1', name: 'Pink Power' },
    { key: 'player_2', name: 'Green Machine' },
    { key: 'player_3', name: 'Purple Reign' },
    { key: 'player_4', name: 'Sunset' },
    { key: 'player_5', name: 'Red Carpet' },
    { key: 'player_6', name: 'Ocean Breeze' },
];

export class TitleScene extends Phaser.Scene {
    constructor() {
        super('TitleScene');
    }

    create() {
        const cx = Constants.GAME_WIDTH / 2;
        const cy = Constants.GAME_HEIGHT / 2;

        this.selectedAvatar = 0;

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
        this.add.text(cx, 100, 'OUT OF OFFICE', {
            fontFamily: '"Press Start 2P"',
            fontSize: '28px',
            color: Palette.WHITE,
            stroke: Palette.DARK,
            strokeThickness: 4,
        }).setOrigin(0.5);

        // Subtitle
        this.add.text(cx, 145, 'A Dungeon Crawler for the Cubicle-Weary', {
            fontFamily: '"Press Start 2P"',
            fontSize: '8px',
            color: Palette.DIM,
        }).setOrigin(0.5);

        this.add.text(cx, 165, 'Floor 1 of Infinite \u00b7 Escape Is Not An Option', {
            fontFamily: '"Press Start 2P"',
            fontSize: '7px',
            color: Palette.TEAL,
        }).setOrigin(0.5);

        // Bouncing calendar invite
        this.calInvite = this.add.image(200, 280, 'calendar');
        this.calVx = 80;
        this.calVy = 60;

        // Bobbing coffee
        this.coffeeCup = this.add.image(600, 300, 'coffee');
        this.coffeeBaseY = 300;

        // ---- Avatar Selection ----
        this.add.text(cx, 230, 'CHOOSE YOUR AVATAR', {
            fontFamily: '"Press Start 2P"',
            fontSize: '8px',
            color: Palette.TEAL,
        }).setOrigin(0.5);

        // Left arrow
        this.arrowLeft = this.add.text(cx - 60, 290, '\u25C0', {
            fontFamily: '"Press Start 2P"',
            fontSize: '16px',
            color: Palette.WHITE,
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        // Right arrow
        this.arrowRight = this.add.text(cx + 60, 290, '\u25B6', {
            fontFamily: '"Press Start 2P"',
            fontSize: '16px',
            color: Palette.WHITE,
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        // Avatar preview sprite
        this.avatarPreview = this.add.image(cx, 290, AVATARS[0].key).setScale(2);

        // Avatar name label
        this.avatarName = this.add.text(cx, 325, AVATARS[0].name, {
            fontFamily: '"Press Start 2P"',
            fontSize: '9px',
            color: Palette.YELLOW,
        }).setOrigin(0.5);

        // Arrow click handlers
        this.arrowLeft.on('pointerdown', () => this.switchAvatar(-1));
        this.arrowRight.on('pointerdown', () => this.switchAvatar(1));

        // Keyboard left/right to pick avatar
        this.input.keyboard.on('keydown-LEFT', () => this.switchAvatar(-1));
        this.input.keyboard.on('keydown-RIGHT', () => this.switchAvatar(1));
        this.input.keyboard.on('keydown-A', () => this.switchAvatar(-1));
        this.input.keyboard.on('keydown-D', () => this.switchAvatar(1));

        // Instructions
        const startText = this.add.text(cx, 380, 'PRESS ENTER TO CLOCK IN', {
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
        this.add.text(cx, 415, 'WASD / Arrows to move  \u00b7  E to interact  \u00b7  Space to fire', {
            fontFamily: '"Press Start 2P"',
            fontSize: '7px',
            color: Palette.DIM,
        }).setOrigin(0.5);

        // High score
        const highScore = localStorage.getItem(Constants.HIGH_SCORE_KEY) || 0;
        this.add.text(cx, 460, `HIGH SCORE: ${highScore}`, {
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

        // Input — start game
        this.input.keyboard.on('keydown-ENTER', () => {
            const avatar = AVATARS[this.selectedAvatar].key;
            this.scene.start('GameScene', {
                floor: 1, score: 0, tokens: 0, coffeesConsumed: 0,
                enemiesEncountered: 0, avatar,
            });
        });
    }

    switchAvatar(dir) {
        this.selectedAvatar = (this.selectedAvatar + dir + AVATARS.length) % AVATARS.length;
        const av = AVATARS[this.selectedAvatar];
        this.avatarPreview.setTexture(av.key);
        this.avatarName.setText(av.name);

        // Quick pop animation
        this.tweens.add({
            targets: this.avatarPreview,
            scaleX: 2.4,
            scaleY: 2.4,
            duration: 80,
            yoyo: true,
            ease: 'Quad.easeOut',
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
