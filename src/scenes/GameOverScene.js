import { Constants } from '../utils/Constants.js';
import { Palette, hexToNum } from '../utils/Palette.js';

const DEATH_FLAVOR = {
    calendar: "Died as they lived \u2014 double-booked.",
    replyall: "CCed into oblivion.",
    synergy: "Aligned to death.",
    passive: "The quiet hum of the office took them at last.",
    boss: "Mandatory Fun claimed another soul.",
};

export class GameOverScene extends Phaser.Scene {
    constructor() {
        super('GameOverScene');
    }

    init(data) {
        this.finalScore = data.score || 0;
        this.floor = data.floor || 1;
        this.coffeesConsumed = data.coffeesConsumed || 0;
        this.enemiesEncountered = data.enemiesEncountered || 0;
        this.lastDamageSource = data.lastDamageSource || 'passive';
    }

    create() {
        this.cameras.main.setBackgroundColor(hexToNum(Palette.DARK));
        const cx = Constants.GAME_WIDTH / 2;

        // Title
        this.add.text(cx, 80, 'SANITY DEPLETED', {
            fontFamily: '"Press Start 2P"',
            fontSize: '22px',
            color: Palette.CAL_RED,
        }).setOrigin(0.5);

        // Death flavor
        const flavor = DEATH_FLAVOR[this.lastDamageSource] || DEATH_FLAVOR.passive;
        this.add.text(cx, 130, flavor, {
            fontFamily: '"Press Start 2P"',
            fontSize: '8px',
            color: Palette.DIM,
            wordWrap: { width: 600 },
            align: 'center',
        }).setOrigin(0.5);

        // Stats
        const stats = [
            `SCORE: ${this.finalScore}`,
            `FLOORS REACHED: ${this.floor}`,
            `COFFEES CONSUMED: ${this.coffeesConsumed}`,
            `ENEMIES ENCOUNTERED: ${this.enemiesEncountered}`,
        ];

        stats.forEach((stat, i) => {
            this.add.text(cx, 200 + i * 25, stat, {
                fontFamily: '"Press Start 2P"',
                fontSize: '9px',
                color: Palette.WHITE,
            }).setOrigin(0.5);
        });

        // High score
        const prevHigh = parseInt(localStorage.getItem(Constants.HIGH_SCORE_KEY) || '0');
        if (this.finalScore > prevHigh) {
            localStorage.setItem(Constants.HIGH_SCORE_KEY, this.finalScore.toString());
            this.add.text(cx, 320, 'NEW HIGH SCORE!', {
                fontFamily: '"Press Start 2P"',
                fontSize: '12px',
                color: Palette.YELLOW,
            }).setOrigin(0.5);
        } else {
            this.add.text(cx, 320, `HIGH SCORE: ${prevHigh}`, {
                fontFamily: '"Press Start 2P"',
                fontSize: '9px',
                color: Palette.YELLOW,
            }).setOrigin(0.5);
        }

        // Restart
        const restartText = this.add.text(cx, 420, 'PRESS ENTER TO TRY AGAIN', {
            fontFamily: '"Press Start 2P"',
            fontSize: '10px',
            color: Palette.GREEN,
        }).setOrigin(0.5);

        this.tweens.add({
            targets: restartText,
            alpha: 0.2,
            duration: 600,
            yoyo: true,
            repeat: -1,
        });

        // Footer
        this.add.text(cx, Constants.GAME_HEIGHT - 20, 'A KUPOLAB PRODUCTION', {
            fontFamily: '"Press Start 2P"',
            fontSize: '7px',
            color: Palette.DIM,
        }).setOrigin(0.5);

        this.input.keyboard.on('keydown-ENTER', () => {
            this.scene.start('TitleScene');
        });
    }
}
