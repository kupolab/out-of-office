import { Constants } from '../utils/Constants.js';
import { Palette, hexToNum } from '../utils/Palette.js';

const FLAVOR_TEXT = {
    2: "Descending to Floor 2... where the meetings have catering.",
    3: "Floor 3. Someone microwaved fish again.",
    4: "FINAL FLOOR. The Mandatory Fun begins.",
};

export class TransitionScene extends Phaser.Scene {
    constructor() {
        super('TransitionScene');
    }

    init(data) {
        this.nextFloor = data.floor;
        this.score = data.score;
        this.tokens = data.tokens;
        this.coffeesConsumed = data.coffeesConsumed;
        this.enemiesEncountered = data.enemiesEncountered;
        this.endless = data.endless || false;
        this.isVictory = data.victory || false;
    }

    create() {
        this.cameras.main.setBackgroundColor(hexToNum(Palette.DARK));
        const cx = Constants.GAME_WIDTH / 2;
        const cy = Constants.GAME_HEIGHT / 2;

        if (this.isVictory) {
            this.add.text(cx, cy - 40, 'YOU ESCAPED.', {
                fontFamily: '"Press Start 2P"',
                fontSize: '20px',
                color: Palette.GREEN,
            }).setOrigin(0.5).setAlpha(0);

            const sub = this.add.text(cx, cy + 10, 'But did you though?\nThe elevator just goes deeper.', {
                fontFamily: '"Press Start 2P"',
                fontSize: '8px',
                color: Palette.DIM,
                align: 'center',
            }).setOrigin(0.5).setAlpha(0);

            // Fade in
            this.tweens.add({
                targets: this.children.list,
                alpha: 1,
                duration: 800,
            });

            this.time.delayedCall(3000, () => this.proceed());
        } else {
            const floorText = this.endless
                ? `FLOOR ${this.nextFloor}`
                : `FLOOR ${this.nextFloor}`;

            const title = this.add.text(cx, cy - 30, floorText, {
                fontFamily: '"Press Start 2P"',
                fontSize: '24px',
                color: Palette.WHITE,
            }).setOrigin(0.5).setAlpha(0);

            const flavor = FLAVOR_TEXT[this.nextFloor] ||
                `Floor ${this.nextFloor}. The office never ends.`;

            const sub = this.add.text(cx, cy + 20, flavor, {
                fontFamily: '"Press Start 2P"',
                fontSize: '7px',
                color: Palette.DIM,
                align: 'center',
                wordWrap: { width: 600 },
            }).setOrigin(0.5).setAlpha(0);

            this.tweens.add({
                targets: [title, sub],
                alpha: 1,
                duration: 500,
            });

            this.time.delayedCall(Constants.TRANSITION_DURATION, () => this.proceed());
        }
    }

    proceed() {
        this.cameras.main.fadeOut(300);
        this.time.delayedCall(300, () => {
            this.scene.start('GameScene', {
                floor: this.nextFloor,
                score: this.score,
                tokens: this.tokens,
                coffeesConsumed: this.coffeesConsumed,
                enemiesEncountered: this.enemiesEncountered,
                endless: this.endless,
            });
        });
    }
}
